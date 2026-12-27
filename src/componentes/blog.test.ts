import {expect,test} from "vitest";
import {blog} from "../../scripts/blog";
import type {Fonte} from "../../scripts/conteudo";
import {MARCA} from "../marca";
import {idDaQuestao} from "../treino/identidade";

const livro={id:"guia",titulo:"Resumo de exemplo",area:"Exemplo"};
const dados:Record<string,unknown>={
  "biblioteca.json":[{...livro,texto:"Texto de exemplo. ".repeat(120)}],
  "provas/catalogo.json":[{id:"modelo",tipo:"objetiva",modalidade:"tea",nome:"Modelo",banca:"SBA"},{id:"teste",tipo:"simulado",nome:"Simulado de exemplo"}],
  "provas/modelo.json":[{numero:1,enunciado:"Item de exemplo"}],
  "provas/teste.json":[{numero:1,enunciado:"Simulação de exemplo"}],
  "provas/comentarios/modelo.json":{1:{comentario:"Comentário de exemplo"}},
  "provas/temas.json":{[idDaQuestao("modelo",1)]:{tema:"Tema",subtema:"Exemplo"}},
  "flashcards/indice.json":{baralhos:[{area:"Área",subtema:"Exemplo",ids:["exemplo"]}]}
};
function montar(acervo:Record<string,unknown>,modo:Fonte["modo"]="publico"){
  const fonte:Fonte={modo,caminho:n=>n,privado:()=>null,ler<T>(n:string,p?:T){
    if(modo==="privado")throw Error("Leitura indevida");
    return (acervo[n]??p) as T;
  }};
  const plugin=blog(fonte,MARCA.dominio,[livro]);
  const arquivos=new Map<string,string>();
  const html="<!-- inicio-ped --><!-- fim-ped --><div><div id=\"ped-retomar\"></div></div>";
  const source=Reflect.apply(plugin.transformIndexHtml as Function,null,[html,{path:"/"}]);
  arquivos.set("index.html",source);
  const emitFile=({fileName,source}:{fileName:string;source:string})=>arquivos.set(fileName,source);
  Reflect.apply(plugin.generateBundle as Function,{emitFile},[{},{"index.html":{type:"asset",source}}]);
  return arquivos;
}
test("acervo vazio deixa apenas início e guias no mapa",()=>{
  const arquivos=montar({
    "provas/catalogo.json":[{id:"vazia",tipo:"simulado"}],
    "provas/vazia.json":[],
    "flashcards/indice.json":{baralhos:[{ids:[]}]},
    "biblioteca.json":[{...livro,texto:" "}]
  });
  expect(arquivos.get("index.html")).toContain("Guias de estudo");
  expect([...arquivos.keys()].filter(k=>!k.startsWith("blog/")).sort()).toEqual(["404.html","index.html","robots.txt","sitemap.xml"]);
  expect(arquivos.get("sitemap.xml")).not.toMatch(/resumos|temas|provas|flashcards|simulados|calculadoras/);
});
test("modo privado não lê o acervo nem publica guias, mapa ou provas",()=>{
  const arquivos=montar(dados,"privado");
  expect([...arquivos.keys()].sort()).toEqual(["404.html","index.html","robots.txt"]);
  expect(arquivos.get("robots.txt")).toContain("Disallow: /");
  expect(arquivos.get("index.html")).toContain("<h1>");
  expect(arquivos.get("index.html")).not.toMatch(/Modelo|exemplo|blog\//);
});
test("cada link e cada entrada no mapa têm destino, mesmo sem acervo",()=>{
  for(const acervo of [{},dados]){
    const arquivos=montar(acervo);
    const mapa=arquivos.get("sitemap.xml")!;
    if(acervo===dados)for(const rota of ["resumos/guia/","temas/","simulados/","flashcards/","tea/"])expect(mapa).toContain(MARCA.dominio+rota);
    for(const [nome,html] of arquivos){
      expect(html).not.toMatch(/pediatr|revalida|\bTEP\b|\bR[14]\b|exantema|vacina/i);
      if(nome.endsWith("index.html")){
        expect(html).toContain("<h1>");
        expect(mapa).toContain("<loc>"+MARCA.dominio+nome.slice(0,-10)+"</loc>");
      }
      for(const m of html.matchAll(/(?:href="|<loc>)([^"<]+)/g)){
        const url=new URL(m[1],MARCA.dominio+nome);
        const destino=url.pathname.slice(1).replace(/index\.html$/,"")+"index.html";
        expect(arquivos.has(destino),nome+" aponta para "+destino).toBe(true);
        if(url.hash&&!url.hash.startsWith("#/"))expect(arquivos.get(destino)).toContain('id="'+url.hash.slice(1)+'"');
      }
    }
  }
});
