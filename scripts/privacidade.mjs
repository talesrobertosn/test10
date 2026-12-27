// Trava de privacidade: falha se o acervo privado aparecer em public, em dist ou no que o Git vai enviar.
// O que é procurado: sequências de nove palavras dos textos das provas, cópias das figuras, o pacote .anestesio, PDFs e livros.
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {existsSync,readFileSync,readdirSync,statSync} from "node:fs";
import {basename,extname,join} from "node:path";
import {pathToFileURL} from "node:url";

const JANELA=9,TEXTO=new Set([".json",".js",".mjs",".cjs",".ts",".tsx",".html",".css",".md",".txt",".csv",".sql",".py",".xml",".webmanifest",".yml"]);
const palavras=t=>t.replace(/\\[nrt]/g," ").replace(/<[^>]{1,80}>/g," ").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().match(/[a-z0-9]+/g)??[];
// Só vale trecho com seis palavras diferentes de três letras ou mais; "a b c d" e listas de números não são prova.
const texto=p=>new Set(p.filter(x=>/^[a-z]{3,}$/.test(x))).size>=6;
const resumo=dados=>createHash("sha256").update(dados).digest("hex");
const arquivos=pasta=>existsSync(pasta)?readdirSync(pasta,{recursive:true}).map(a=>join(pasta,String(a))).filter(a=>statSync(a).isFile()):[];

export function digitais(acervo){
  const trechos=new Set(),figuras=new Set();
  const colher=v=>{
    if(typeof v==="string"){const p=palavras(v);if(p.length>=JANELA+3)for(let i=0;i+JANELA<=p.length;i+=3){const t=p.slice(i,i+JANELA);if(texto(t))trechos.add(t.join(" "))}}
    else if(v&&typeof v==="object")Object.values(v).forEach(colher);
  };
  for(const a of arquivos(join(acervo,"provas/textos")))if(a.endsWith(".json"))colher(JSON.parse(readFileSync(a,"utf8")));
  for(const a of arquivos(join(acervo,"provas/figuras")))figuras.add(resumo(readFileSync(a)));
  return {trechos,figuras};
}
/** Devolve a lista de vazamentos, sem repetir o conteúdo encontrado. */
export function conferir(lista,{trechos,figuras}){
  const falhas=[];
  for(const a of lista){
    const ext=extname(a).toLowerCase();
    if([".anestesio",".pdf",".epub",".mobi",".djvu"].includes(ext)){falhas.push(a+": arquivo do acervo ou livro");continue}
    const dados=readFileSync(a);
    if(figuras.has(resumo(dados))){falhas.push(a+": figura de prova");continue}
    if(!TEXTO.has(ext))continue;
    const p=palavras(dados.toString("utf8"));let n=0;
    for(let i=0;i+JANELA<=p.length;i++)if(trechos.has(p.slice(i,i+JANELA).join(" ")))n++;
    if(n)falhas.push(a+": "+n+" trechos de prova");
  }
  return falhas;
}
export function saidas(){
  const git=execFileSync("git",["ls-files","-z","--cached","--others","--exclude-standard"],{encoding:"utf8",maxBuffer:1<<26}).split("\0").filter(a=>a&&existsSync(a));
  return [...new Set([...git,...arquivos("public"),...arquivos("dist")])];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const acervo=process.env.ANESTESIO_SAIDA_PRIVADA||join("..","app-local"),d=digitais(acervo),lista=saidas(),falhas=conferir(lista,d);
  console.log(`${lista.length} arquivos conferidos contra ${d.trechos.size} trechos e ${d.figuras.size} figuras de ${basename(acervo)}.`);
  if(!d.trechos.size)console.log("Acervo privado ausente nesta máquina: só os tipos de arquivo foram conferidos.");
  if(falhas.length){console.error(falhas.join("\n"));process.exit(1)}
  console.log("Nada do acervo privado está no que vai a público.");
}
