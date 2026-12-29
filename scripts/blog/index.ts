import type {Plugin} from "vite";
import {MARCA} from "../../src/marca.ts";
import {paginasPublicas} from "../../src/sitePublico.ts";
import {cabecalho,erro404} from "../sitePublico.ts";
import type {Fonte} from "../conteudo.ts";
import {aberturasDosResumos,comTexto,paginasDeBusca,textoDaTela,textoInicial,type PaginaDeBusca} from "../busca/index.ts";
import {escapar,link,lista,pagina,type Link} from "../busca/pagina.ts";
import {guias} from "./guias.ts";

type Publicas=ReturnType<typeof paginasPublicas>;
const blogLink:Link=["blog/","Guias de estudo para o TEA e o TSA"];
function validar(base:string){
  if(![MARCA.dominio,"http://localhost/",process.env.ANESTESIO_URL_PUBLICA].includes(base)||
    !/^https?:\/\/[^?#"<>]+\/$/.test(base)||new URL(base).href!==base)throw Error("Origem do blog inválida");
}
function disponiveis(publicas:Publicas,busca:PaginaDeBusca[]){
  return publicas.filter(p=>p.caminho==="temas/"?busca.some(b=>b.caminho==="questoes/"):
    p.caminho==="resumos/"?publicas.some(r=>r.nome&&r.caminho?.startsWith("resumos/")):true);
}
function menu(publicas:Publicas,busca:PaginaDeBusca[]):Link[]{
  return [...publicas,...busca].flatMap(p=>p.caminho&&/^[^/]+\/$/.test(p.caminho)&&!p.caminho.startsWith("curso-")?
    [[p.caminho,p.titulo.split(" | ")[0]] as Link]:[]);
}

export function gerar(base:string=MARCA.dominio,publicas=paginasPublicas([]),busca:PaginaDeBusca[]=[],conteudo?:Fonte){
  validar(base);
  const arquivos=new Map<string,string>();
  arquivos.set("404.html",erro404(base));
  if(conteudo?.modo==="privado"){
    arquivos.set("robots.txt","User-agent: *\nDisallow: /\n");
    return arquivos;
  }
  publicas=disponiveis(publicas,busca);
  const datas=new Map<string,string|undefined>(conteudo?.ler<{id:string;geradoEm?:string}[]>("biblioteca.json",[]).map(l=>["resumos/"+l.id+"/",/^\d{4}-\d\d-\d\d/.exec(l.geradoEm??"")?.[0]]));
  const caminhos=new Set(publicas.map(p=>p.caminho??""));
  function emitir(p:PaginaDeBusca){
    if(caminhos.has(p.caminho))throw Error("Endereço repetido: "+p.caminho);
    caminhos.add(p.caminho);
    if(p.data)datas.set(p.caminho,p.data);
    arquivos.set(p.caminho+"index.html",p.html);
  }
  busca.forEach(emitir);
  const rota=(g:typeof guias[number])=>"blog/"+g.slug+"/";
  const outros=(atual?:typeof guias[number])=>guias.filter(g=>g!==atual).map(g=>
    `<section><h2>${link(base,rota(g),g.titulo)}</h2><p>${escapar(g.resumo)}</p></section>`).join("");
  const links=lista(menu(publicas,busca).map(([c,n])=>link(base,c,n)));
  emitir(pagina(base,...blogLink,"Use o banco de questões de anestesiologia para planejar o treino e revisar erros antes da prova de título.",
    outros()+links,undefined,"Blog",{blogPost:guias.map(g=>({"@type":"BlogPosting",url:base+rota(g),headline:g.titulo}))}));
  for(const g of guias){
    const sumario=lista(g.passos.map(([t],i)=>`<a href="#passo-${i}">${escapar(t)}</a>`));
    const passos=g.passos.map(([t,...ps],i)=>`<h2 id="passo-${i}">${escapar(t)}</h2>`+ps.map(p=>`<p>${escapar(p)}</p>`).join("")).join("");
    emitir(pagina(base,rota(g),g.titulo,g.resumo,`<article>${sumario}${passos}</article>${outros(g)}${links}`,blogLink,"BlogPosting",
      {headline:g.titulo,author:{"@type":"Organization",name:MARCA.nome,url:base},isPartOf:{"@type":"Blog",url:base+"blog/"}}));
  }
  const urls=[...caminhos].map(c=>`<url><loc>${escapar(base+c)}</loc>${datas.get(c)?`<lastmod>${datas.get(c)}</lastmod>`:""}</url>`);
  arquivos.set("sitemap.xml",`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("\n")}</urlset>`);
  arquivos.set("robots.txt","User-agent: *\nAllow: /\nSitemap: "+base+"sitemap.xml\n");
  return arquivos;
}

export function blog(conteudo:Fonte,base:string,livros:Parameters<typeof paginasPublicas>[0]):Plugin{
  validar(base);
  const privado=conteudo.modo==="privado";
  const busca=paginasDeBusca(base,conteudo);
  const resumos=aberturasDosResumos(conteudo);
  const abertos=privado?[]:livros.filter(l=>resumos.has(l.id));
  for(const {id} of abertos)if(!/^[a-z0-9-]+$/.test(id)||id==="caderno")throw Error("Endereço de resumo inválido: "+id);
  const publicas=disponiveis(paginasPublicas(abertos),busca);
  if(privado)publicas[0].descricao=MARCA.slogan+". "+MARCA.promessa;
  const inicial=textoInicial(base,privado?[]:[blogLink,...menu(publicas,busca)]);
  const arquivos=gerar(base,publicas,busca,conteudo);
  function abertura(p:Publicas[number]){
    const id=p.caminho?.split("/")[1];
    // Livros curtos podem não ter um parágrafo inteiro na prévia aberta.
    const previa=id&&resumos.get(id);
    return `<h1>${escapar(p.nome??p.titulo.split(" | ")[0])}</h1>`+(id?previa||`<p>${escapar(p.descricao)}</p>`:
      `<p>${escapar(p.descricao)}</p>`+(p.caminho==="resumos/"?lista(abertos.map(l=>link(base,"resumos/"+l.id+"/",l.titulo))):textoDaTela(p.caminho,base,busca)));
  }
  return {
    name:"blog-anestesio",enforce:"post",
    transformIndexHtml(html,ctx){
      const p=publicas.find(p=>ctx?.path===new URL(base).pathname+p.caminho)??publicas[0];
      const pagina=cabecalho(html,p,base);
      return comTexto(privado?pagina.replace("index,follow,max-image-preview:large","noindex,nofollow"):pagina,p.caminho?abertura(p):inicial);
    },
    generateBundle(_,bundle){
      const inicio=bundle["index.html"];
      if(inicio?.type!=="asset")throw Error("Faltou a página inicial");
      for(const p of publicas.slice(1)){
        const source=cabecalho(String(inicio.source),p,base).replace(inicial,()=>abertura(p));
        this.emitFile({type:"asset",fileName:p.caminho+"index.html",source});
      }
      for(const [fileName,source] of arquivos)this.emitFile({type:"asset",fileName,source});
    },
    configureServer(server){
      server.middlewares.use((req,res,next)=>{
        const raiz=new URL(base).pathname;
        const url=req.url?.split("?")[0]??"";
        const caminho=url.slice(url.startsWith(raiz)?raiz.length:1);
        const nome=caminho.endsWith("/")?caminho+"index.html":caminho;
        const arquivo=arquivos.get(nome);
        if(!arquivo)return next();
        res.setHeader("Content-Type",(nome.endsWith(".xml")?"application/xml":nome.endsWith(".txt")?"text/plain":"text/html")+"; charset=utf-8");
        res.end(arquivo);
      });
    }
  };
}
