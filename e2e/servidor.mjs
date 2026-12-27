import {createServer} from "node:http";
import {readFile,realpath} from "node:fs/promises";
import {extname,resolve,sep} from "node:path";
import {once} from "node:events";

const tipos={".html":"text/html; charset=utf-8",".js":"text/javascript",".mjs":"text/javascript",".css":"text/css",
  ".webmanifest":"application/manifest+json",".json":"application/json",".webp":"image/webp",".png":"image/png",
  ".jpg":"image/jpeg",".jpeg":"image/jpeg",".ico":"image/x-icon",".svg":"image/svg+xml",".woff2":"font/woff2",
  ".avif":"image/avif",".wasm":"application/wasm",".mp3":"audio/mpeg",".pdf":"application/pdf"};
const base="/test10/";
export async function respostaEstatica(raiz,url){
  try{
    const caminho=decodeURIComponent(new URL(url,"http://localhost").pathname);
    const nome=caminho.slice(base.length)+(caminho.endsWith("/")?"index.html":"");
    const tipo=tipos[extname(nome)];
    if(!caminho.startsWith(base)||!tipo||nome.split("/").some(p=>!p||p.startsWith(".")||/[\\:]/.test(p)))return null;
    // O preload do índice público não pode consultar um banco local.
    if(/^(provas\/indicadores|treino)\.json$/i.test(nome)){
      return {tipo,dados:'{"provas":[],"temas":{},"itens":[]}'};
    }
    // O pacote público traz apenas o índice vazio. Nunca abrir a classificação local.
    if(nome==="provas/temas.json")return {tipo,dados:'{}'};
    if(/^provas\/(textos|figuras|catalogo|temas)/i.test(nome))throw Error();
    const arquivo=await realpath(resolve(raiz,nome));
    if(!arquivo.startsWith(raiz+sep))throw Error();
    return {tipo,dados:await readFile(arquivo)};
  }catch{return null}
}
export async function servir(){
  const raiz=await realpath(process.env.SAIDA||"dist");
  const servidor=createServer(async(req,res)=>{
    const resposta=await respostaEstatica(raiz,req.url);
    if(!resposta)return res.writeHead(404).end();
    res.writeHead(200,{"Content-Type":resposta.tipo}).end(resposta.dados);
  });
  servidor.listen(0,"127.0.0.1");
  await once(servidor,"listening");
  return {base:"http://127.0.0.1:"+servidor.address().port+base,fechar:()=>servidor.close()};
}
