import {existsSync} from "node:fs";
import {expect,test} from "vitest";
import {blog} from "../../scripts/blog";
import type {Fonte} from "../../scripts/conteudo";
import {MARCA} from "../marca";
import {caminhosDosGuias} from "../../scripts/busca/guiasDeProva";
import {GUIAS_PUBLICOS,ROTAS_DO_SITE} from "./portal/rotas";
import {ARTE} from "../../scripts/blog/casca";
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
test("acervo vazio deixa apenas início, guias de estudo e guias das provas no mapa",()=>{
  const arquivos=montar({
    "provas/catalogo.json":[{id:"vazia",tipo:"simulado"}],
    "provas/vazia.json":[],
    "flashcards/indice.json":{baralhos:[{ids:[]}]},
    "biblioteca.json":[{...livro,texto:" "}]
  });
  expect(arquivos.get("index.html")).toContain("Guias de estudo");
  expect([...arquivos.keys()].filter(k=>!k.startsWith("blog/")&&!caminhosDosGuias.some(c=>k===c+"index.html")).sort()).toEqual(["404.html","index.html","robots.txt","sitemap.xml"]);
  const mapa=arquivos.get("sitemap.xml")!;
  expect(mapa).not.toMatch(/\/(resumos|temas|provas-anteriores|questoes|flashcards|simulados|calculadoras)\//);
  for(const c of caminhosDosGuias)expect(mapa).toContain("<loc>"+MARCA.dominio+c+"</loc><lastmod>");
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
      // "Anestesia em Pediatria" é o ponto 47 do programa da SBA.
      expect(html.replaceAll("Anestesia em Pediatria","")).not.toMatch(/pediatr|revalida|\bTEP\b|\bR[14]\b|exantema|vacina/i);
      if(nome.endsWith("index.html")){
        expect(html).toContain("<h1>");
        expect(mapa).toContain("<loc>"+MARCA.dominio+nome.slice(0,-10)+"</loc>");
      }
      for(const m of html.matchAll(/(?:href="|<loc>)([^"<]+)/g)){
        const url=new URL(m[1],MARCA.dominio+nome);
        if(url.hostname==="www.sbahq.org")continue;
        const caminho=decodeURIComponent(url.pathname.slice(1));
        // Link para o aplicativo: a rota depois do # precisa existir.
        if(url.hash.startsWith("#/"))expect(ROTAS_DO_SITE,nome+" aponta para "+url.hash).toContain(url.hash.slice(2).split(/[/?]/)[0]);
        if(arquivos.has(caminho)||(caminho&&!caminho.endsWith("/")&&existsSync("public/"+caminho)))continue;
        const destino=caminho.replace(/index\.html$/,"")+"index.html";
        expect(arquivos.has(destino),nome+" aponta para "+destino).toBe(true);
        if(url.hash&&!url.hash.startsWith("#/"))expect(arquivos.get(destino)).toContain('id="'+url.hash.slice(1)+'"');
      }
    }
  }
});
test("o rodapé só aponta para páginas públicas que existem",()=>{
  const arquivos=montar({});
  for(const [destino] of GUIAS_PUBLICOS)expect([...arquivos.keys()]).toContain(destino+"index.html");
});
test("cada guia de prova tem título, descrição, dados e fonte próprios",()=>{
  const arquivos=montar({}),titulos=new Set<string>(),descricoes=new Set<string>();
  for(const c of caminhosDosGuias){
    const html=arquivos.get(c+"index.html")!;
    const titulo=html.match(/<title>(.+?)<\/title>/)![1],descricao=html.match(/name="description" content="(.+?)"/)![1];
    titulos.add(titulo);descricoes.add(descricao);
    expect(titulo.length,titulo).toBeLessThanOrEqual(65);
    expect(descricao.length,descricao).toBeLessThanOrEqual(160);
    expect(html.match(/<h1>/g)).toHaveLength(1);
    expect(html).toContain('rel="canonical" href="'+MARCA.dominio+c+'"');
    expect(JSON.parse(html.match(/ld\+json">(.+?)<\/script>/)![1]).dateModified).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(html).not.toMatch(/[\u2013\u2014]/);
  }
  expect(titulos.size).toBe(caminhosDosGuias.length);
  expect(descricoes.size).toBe(caminhosDosGuias.length);
});

test("a capa lista todos os artigos com categoria, tempo de leitura, busca e filtros",()=>{
  const arquivos=montar({}),capa=arquivos.get("blog/index.html")!;
  expect(capa.match(/data-busca=/g)).toHaveLength(caminhosDosGuias.length+3);
  for(const c of caminhosDosGuias)expect(capa).toContain('href="/'+c+'"');
  expect(capa).toContain('type="search"');
  expect(capa).toContain('data-filtro="Sobre a prova"');
  expect(capa).toMatch(/\d+ min de leitura/);
  expect(()=>new Function(arquivos.get("blog/pagina.js")!)).not.toThrow();
});
test("cada artigo tem sumário com âncoras válidas, relacionados, próximo passo e volta ao blog",()=>{
  const arquivos=montar({});
  const artigos=[...arquivos.keys()].filter(k=>/^blog\/.+\/index\.html$/.test(k)||caminhosDosGuias.some(c=>k===c+"index.html"));
  expect(artigos).toHaveLength(caminhosDosGuias.length+3);
  for(const nome of artigos){
    const html=arquivos.get(nome)!,caminho=nome.slice(0,-10);
    expect(html).toContain('rel="canonical" href="'+MARCA.dominio+caminho+'"');
    const ancoras=[...html.matchAll(/href="#([^"/]+)"/g)].map(m=>m[1]);
    expect(ancoras.length,nome).toBeGreaterThan(2);
    for(const id of ancoras)expect(html,nome).toContain('id="'+id+'"');
    for(const s of ["Artigos relacionados","Voltar ao blog",'href="/#/treinar"','class="topo"','class="pe"'])expect(html,nome).toContain(s);
    for(const m of html.matchAll(/src="\/([^"?]+)/g))expect(m[1] in ARTE||m[1]==="blog/pagina.js",nome+" usa "+m[1]).toBe(true);
  }
  for(const origem of Object.values(ARTE))expect(existsSync(origem)).toBe(true);
});
