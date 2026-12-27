// Junta as provas do build privado num arquivo só, para abrir no site publicado. O arquivo sai FORA do repositório e
// não deve ser enviado para o GitHub nem para nenhum serviço: ele contém os cadernos da Biblioteca.
import {existsSync,readFileSync,readdirSync,writeFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {join,relative,resolve} from "node:path";
import {gzipSync} from "node:zlib";

const origem=resolve(process.env.ANESTESIO_SAIDA_PRIVADA||join(process.cwd(),"..","app-local"));
const destino=resolve(process.argv[2]||join(process.cwd(),"..","AnestesioQuestoes-acervo.anestesio"));
if(!relative(process.cwd(),destino).startsWith(".."))throw Error("O acervo privado precisa ficar fora do repositório.");
if(!existsSync(join(origem,"treino.json")))throw Error("Rode antes: npm run build:privado");
const listar=(pasta,ext)=>existsSync(join(origem,pasta))?readdirSync(join(origem,pasta)).filter(n=>n.endsWith(ext)).sort().map(n=>pasta+"/"+n):[];
const nomes=["treino.json","provas/indicadores.json","provas/catalogo.json","provas/temas.json",...listar("provas/textos",".json"),...listar("provas/figuras",".webp")];
const linhas=nomes.map(n=>{
  const dados=readFileSync(join(origem,n)),t=n.endsWith("webp")?"webp":"json";
  return JSON.stringify({n,t,d:dados.toString(t==="webp"?"base64":"utf8")});
});
const banco=JSON.parse(readFileSync(join(origem,"treino.json"),"utf8"));
const total=banco.itens.reduce((n,p)=>n+p.length,0);
if(!total)throw Error("O build privado está sem questões.");
const versao=createHash("sha256").update(linhas.join("\n")).digest("hex").slice(0,16);
const saida=gzipSync([JSON.stringify({formato:"anestesio-acervo",v:1,versao,total,provas:banco.provas.length,arquivos:linhas.length}),...linhas].join("\n"),{level:9});
writeFileSync(destino,saida);
console.log(`${total} questões de ${banco.provas.length} provas em ${destino} (${(saida.length/1048576).toFixed(1)} MB)`);
