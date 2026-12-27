import {figurasDoComentario} from "./comentarios/publicacao.mjs";
import {existsSync,readFileSync,readdirSync,writeFileSync} from "node:fs";
import {caminhoFigura} from "./resumos/blocos.mjs";
import {createHash} from "node:crypto";

// SAIDA permite empacotar também o build privado, que fica fora do repositório.
const saida=(process.env.SAIDA||(process.env.ANESTESIO_CONTEUDO==="privado"?"../app-local":"dist"))+"/";
const existe=nome=>existsSync(saida+nome);
// Incluir só o aplicativo estático e os dados públicos usados pelas páginas de estudo.
const listar=(pasta,ext)=>(existe(pasta)?readdirSync(saida+pasta):[]).filter(nome=>ext.test(nome)).sort().map(n=>pasta+"/"+n);
// Só as figuras citadas no que foi publicado. A mesma imagem pode ser reutilizada.
const comentarios=listar("provas/comentarios",/\.json$/);
const ler=nome=>JSON.parse(readFileSync(saida+nome,"utf8"));
// Somente os baralhos que aparecem no índice público, nunca rascunhos ou cartões pessoais.
const indiceCartoes="flashcards/indice.json";
const baralhos=(existe(indiceCartoes)?ler(indiceCartoes).baralhos:[]).map(({caminho})=>{
  if(typeof caminho!=="string"||!/^[\w-]+\/[\w-]+$/.test(caminho))throw Error("Caminho de baralho inválido");
  return "flashcards/"+caminho+".json";
});
const figuras=new Set();
for(const arquivo of comentarios) for(const c of Object.values(ler(arquivo)))
  for(const {arquivo} of figurasDoComentario(c)) if(arquivo.startsWith("figuras/") && caminhoFigura(arquivo.slice(8))) figuras.add(arquivo);
for(const livro of (existe("biblioteca.json")?ler("biblioteca.json"):[]).flatMap(l=>l.aprofundamento?[l,l.aprofundamento]:[l]))
  for(const m of livro.texto.matchAll(/^!figura\s+\S+\s+imagem=(\S+)/gm))
    if(caminhoFigura(m[1])) figuras.add("figuras/"+m[1]);
const investigacao=["achados","doencas","casos"].map(nome=>"investiga/"+nome+".json");
for(const d of (existe("exantemas/doencas.json")?ler("exantemas/doencas.json"):[]))
  for(const f of d.figuras??[]) if(caminhoFigura(f.arquivo)) figuras.add("figuras/"+f.arquivo);
const nomes=[
  indiceCartoes,...new Set(baralhos),
  "exantemas/achados.json","exantemas/doencas.json","exantemas/casos.json",
  ...(investigacao.every(nome=>existsSync(saida+nome))?investigacao:[]),
  "index.html","vacinas/calendario.json","treino.json","provas/catalogo.json","provas/temas.json",
  "provas/indicadores.json","provas/acertos.json",
  "icone-180.png","icone-16.png","icone-32.png","icone-48.png",
  ...listar("assets",/\.(js|css|webp|woff2)$/),
  ...listar("leituras",/\.json$/),...[...figuras].sort(),
  ...listar("provas/figuras",/\.webp$/)
].filter(existe);
const arquivos=nomes.map(nome=>{
  const bytes=readFileSync(saida+nome);
  return {nome,bytes:bytes.length,integridade:"sha256-"+createHash("sha256").update(bytes).digest("base64")};
});
const versao=createHash("sha256").update(JSON.stringify(arquivos)).digest("hex").slice(0,12);
writeFileSync(saida+"pacote.json",JSON.stringify({versao,arquivos}));
