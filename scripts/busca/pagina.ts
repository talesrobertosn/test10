import {MARCA} from "../../src/marca.ts";
import {temaSalvo} from "../tema.ts";
import {casca} from "../blog/casca.ts";

export type PaginaDeBusca={caminho:string;titulo:string;descricao:string;html:string;data?:string};
export type Link=[string,string];
export const escapar=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
export const link=(base:string,caminho:string,nome:string)=>`<a href="${escapar(new URL(base).pathname+caminho)}">${escapar(nome)}</a>`;
export const lista=(itens:string[])=>itens.length?"<ul>"+itens.map(i=>`<li>${i}</li>`).join("")+"</ul>":"";

export function pagina(base:string,caminho:string,titulo:string,descricao:string,corpo:string,pai?:Link,tipo="WebPage",extra:{dateModified?:string;[k:string]:unknown}={},opcoes:{meta?:string;largo?:boolean}={}):PaginaDeBusca{
  const url=base+caminho;
  const trilha:Link[]=[["",MARCA.nome],...pai?[pai]:[],[caminho,titulo]];
  const dados={"@context":"https://schema.org","@type":tipo,url,name:titulo,description:descricao,inLanguage:"pt-BR",
    about:MARCA.slogan,publisher:{"@type":"Organization",name:MARCA.nome,url:base},...extra,
    breadcrumb:{"@type":"BreadcrumbList",itemListElement:trilha.map(([c,name],i)=>({"@type":"ListItem",position:i+1,name,item:base+c}))}};
  // O Google corta o título perto de 60 letras: a marca só entra se couber.
  const comMarca=`${titulo} | ${MARCA.nome}`;
  const tituloDaAba=comMarca.length<=62||titulo.length<30?comMarca:titulo;
  const {cabeca,topo,rodape}=casca(base,caminho);
  const trilhaNaTela=`<nav class="trilha" aria-label="Você está em"><ol>${trilha.map(([c,n],i)=>
    i===trilha.length-1?`<li aria-current="page">${escapar(c==="blog/"?"Blog":n)}</li>`:`<li>${link(base,c,i?n:"Início")}</li>`).join("")}</ol></nav>`;
  const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${temaSalvo}${cabeca}
<title>${escapar(tituloDaAba)}</title>
<meta name="description" content="${escapar(descricao)}">
<link rel="canonical" href="${escapar(url)}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta property="og:type" content="${tipo==="BlogPosting"||tipo==="Article"?"article":"website"}">
<meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="${MARCA.nome}">
<meta property="og:title" content="${escapar(titulo)}"><meta property="og:description" content="${escapar(descricao)}">
<meta property="og:url" content="${escapar(url)}"><meta property="og:image" content="${escapar(base)}compartilhar.jpg">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${MARCA.nome}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(dados).replaceAll("<","\\u003c")}</script>
</head><body>${topo}
<main id="conteudo"${opcoes.largo?' class="largo"':""}>${trilhaNaTela}${opcoes.meta?`<p class="meta">${escapar(opcoes.meta)}</p>`:""}<h1>${escapar(titulo)}</h1><p class="lead">${escapar(descricao)}</p>${corpo}</main>
${rodape}</body></html>`;
  return {caminho,titulo,descricao,html,...extra.dateModified?{data:extra.dateModified}:{}};
}
