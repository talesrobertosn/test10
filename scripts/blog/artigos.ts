import {MARCA} from "../../src/marca.ts";
import {escapar,link,lista,pagina,type PaginaDeBusca} from "../busca/pagina.ts";

/** Um artigo do blog: os de estudo (guias.ts) e os das provas (busca/guiasDeProva.ts) têm o mesmo formato de página. */
export const CATEGORIAS=["Sobre a prova","O que estudar","Como estudar"] as const;
export type Categoria=typeof CATEGORIAS[number];
export type Artigo={caminho:string;titulo:string;resumo:string;categoria:Categoria;relacionados:string[];
  /** Títulos das partes, com a âncora de cada uma: viram o sumário. */
  partes:[string,string][];corpo:string;tipo:"Article"|"BlogPosting";data?:string};

export const minutos=(a:Pick<Artigo,"corpo"|"resumo">)=>
  Math.max(1,Math.ceil((a.resumo+" "+a.corpo.replace(/<[^>]+>/g," ")).split(/\s+/).filter(Boolean).length/200));

export function cartao(base:string,a:Artigo,nivel:2|3=2){
  return `<li data-categoria="${escapar(a.categoria)}" data-busca="${escapar([a.titulo,a.resumo,a.categoria,...a.partes.map(p=>p[1])].join(" "))}">`+
    `<p class="meta">${escapar(a.categoria)} · ${minutos(a)} min de leitura</p><h${nivel}>${link(base,a.caminho,a.titulo)}</h${nivel}><p>${escapar(a.resumo)}</p></li>`;
}

const convite=(base:string)=>`<aside class="convite"><p><strong>Próximo passo:</strong> resolva um bloco curto de questões e volte às que errar.</p>${
  link(base,"#/treinar","Treinar questões")} ${link(base,"#/conta/criar","Criar conta")}</aside>`;

export function paginaDoArtigo(base:string,a:Artigo,todos:Artigo[]):PaginaDeBusca{
  const relacionados=a.relacionados.flatMap(c=>todos.filter(o=>o.caminho===c));
  const data=a.data?` · Atualizado em ${a.data.split("-").reverse().join("/")}`:"";
  const sumario=`<nav class="sumario" aria-label="Neste artigo"><p>Neste artigo</p>${lista(a.partes.map(([id,t])=>`<a href="#${id}">${escapar(t)}</a>`))}</nav>`;
  const corpo=`<article>${sumario}${a.corpo}</article>`+(a.corpo.includes('class="convite"')?"":convite(base))+
    (relacionados.length?`<section><h2>Artigos relacionados</h2><ul class="cartoes">${relacionados.map(o=>cartao(base,o,3)).join("")}</ul></section>`:"")+
    `<p><a class="voltar" href="${escapar(new URL(base).pathname)}blog/">← Voltar ao blog</a></p>`;
  return pagina(base,a.caminho,a.titulo,a.resumo,corpo,["blog/","Blog"],a.tipo,
    {headline:a.titulo,image:base+"compartilhar.jpg",articleSection:a.categoria,timeRequired:"PT"+minutos(a)+"M",
      author:{"@type":"Organization",name:MARCA.nome,url:base},mainEntityOfPage:base+a.caminho,isPartOf:{"@type":"Blog",url:base+"blog/"},
      ...a.data?{datePublished:a.data,dateModified:a.data}:{}},
    {meta:`${a.categoria} · ${minutos(a)} min de leitura${data}`});
}
