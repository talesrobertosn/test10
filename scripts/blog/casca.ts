import {createHash} from "node:crypto";
import {MARCA} from "../../src/marca.ts";
import {GUIAS_PUBLICOS,LINKS,RODAPE} from "../../src/componentes/portal/navegacao.ts";

/**
 * O cabeçalho, o rodapé, o estilo e o pequeno script das páginas estáticas (blog, guias e páginas de busca).
 * O menu e as colunas do rodapé vêm do mesmo catálogo do aplicativo (portal/navegacao.ts).
 */
const escapar=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

/** Copiadas de src/arte para a pasta blog na publicação (scripts/blog/index.ts). */
export const ARTE={"blog/marca.webp":"src/arte/marca-504.webp","blog/marca-noite.webp":"src/arte/marca-noite-504.webp"} as const;

export const css=`:root{--fundo:#F7F8F8;--cartao:#fff;--cartao-2:#eef2f3;--texto:#18242E;--texto-2:#4d5d66;--titulo:#104456;--acao:#09685F;--sobre:#fff;--linha:#cad7da;--veu:#e1efed;color-scheme:light}
[data-tema=escuro]{--fundo:#0f1a21;--cartao:#18262f;--cartao-2:#20323d;--texto:#e8f0f1;--texto-2:#a9bdc4;--titulo:#c7e8f2;--acao:#8adccd;--sobre:#0b2420;--linha:#37515a;--veu:#17373d;color-scheme:dark}
*{box-sizing:border-box}
body{margin:0;background:var(--fundo);color:var(--texto);font:400 1.0625rem/1.65 Inter,system-ui,sans-serif;overflow-wrap:anywhere}
a{color:var(--acao);text-underline-offset:.2em}
a:focus-visible,button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid var(--acao);outline-offset:2px}
h1,h2,h3,strong{color:var(--titulo);line-height:1.22}
h1{font-size:clamp(1.75rem,5vw,2.4rem);margin:.4rem 0 .6rem}
h2{font-size:1.35rem;margin:2rem 0 .6rem;scroll-margin-top:1rem}
img{max-width:100%;height:auto}
li{margin-block:.25rem}
.pular{position:absolute;left:-999px}.pular:focus{left:8px;top:8px;background:var(--cartao);padding:.6rem 1rem;z-index:9}
.topo{background:var(--cartao);border-bottom:2px solid var(--linha)}
.topo__dentro{max-width:70rem;margin:auto;padding:.4rem 1.25rem;display:flex;align-items:center;gap:.25rem 1.25rem;flex-wrap:wrap}
.marca{display:inline-flex;align-items:center;min-height:44px}.marca img{width:150px;height:50px;object-fit:contain}
.marca .noite,[data-tema=escuro] .marca .dia{display:none}[data-tema=escuro] .marca .noite{display:inline}
.topo nav{display:flex;gap:0 1.1rem;flex-wrap:wrap}
.topo a:not(.marca),.topo button{display:inline-flex;align-items:center;min-height:44px;color:var(--texto);font-weight:600;font-size:.95rem;text-decoration:none}
.topo a[aria-current]{color:var(--acao);text-decoration:underline}
.topo__acoes{margin-left:auto;display:flex;align-items:center;gap:1rem}
.topo button{background:none;border:1px solid var(--linha);border-radius:999px;padding:0 .9rem;font-family:inherit;cursor:pointer}
main{max-width:46rem;margin:auto;padding:1.25rem 1.25rem 3rem}
main.largo{max-width:70rem}
main>ul a,.sumario a,section>ul a,.fontes a{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
main section{border-top:1px solid var(--linha);margin-top:1.5rem}
.trilha ol{display:flex;flex-wrap:wrap;gap:0 .5rem;list-style:none;margin:0;padding:0;font-size:.875rem}
.trilha li{display:flex;align-items:center;min-height:44px;margin:0}
.trilha li+li::before{content:"›";margin-right:.5rem;color:var(--texto-2)}
.trilha a{display:inline-flex;align-items:center;min-height:44px}
.lead{font-size:1.15rem;color:var(--texto-2);margin-top:0}
.meta{font-size:.875rem;color:var(--texto-2);margin:.25rem 0}
.sumario{background:var(--cartao);border:1px solid var(--linha);border-radius:14px;padding:.75rem 1.2rem;margin-block:1.5rem}
.sumario p{margin:0;font-weight:700}.sumario ul{margin:0;padding-left:1.1rem}
.tabela{overflow-x:auto;margin-block:1rem;overflow-wrap:normal}table{width:100%;border-collapse:collapse;font-size:1rem}caption{text-align:left;padding-block:.35rem;font-weight:600}th,td{padding:.55rem .6rem;border-bottom:1px solid var(--linha);text-align:left;vertical-align:top}tbody th{font-weight:500}td{font-variant-numeric:tabular-nums}
summary{cursor:pointer;min-height:44px;color:var(--acao);font-weight:600;padding-block:.5rem}
.convite{margin-block:1.75rem;padding:1.1rem 1.25rem;border-radius:14px;background:var(--veu)}.convite p{margin-top:0}
.convite a,.botao{display:inline-flex;align-items:center;min-height:44px;padding:0 1.1rem;margin:0 .6rem .5rem 0;border-radius:12px;border:2px solid var(--acao);font-weight:700;text-decoration:none}
.convite a:first-of-type,.botao{background:var(--acao);color:var(--sobre)}
.voltar{display:inline-flex;align-items:center;min-height:44px;font-weight:600}
.busca input{width:100%;min-height:48px;padding:0 1rem;border:2px solid var(--linha);border-radius:12px;background:var(--cartao);color:var(--texto);font:inherit}
.busca label{display:block;font-weight:600;margin-bottom:.35rem}
.filtros{display:flex;flex-wrap:wrap;gap:.5rem;margin-block:.9rem}
.filtros button{min-height:44px;padding:0 1.1rem;border-radius:999px;border:1px solid var(--linha);background:var(--cartao);color:var(--texto);font:600 .95rem/1 inherit;font-family:inherit;cursor:pointer}
.filtros button[aria-pressed=true]{background:var(--acao);border-color:var(--acao);color:var(--sobre)}
.cartoes{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,17rem),1fr));gap:1rem;list-style:none;padding:0;margin:1rem 0}
.cartoes li{position:relative;margin:0;padding:1.1rem 1.2rem;background:var(--cartao);border:1px solid var(--linha);border-radius:16px}
.cartoes li:hover{border-color:var(--acao)}
.cartoes h2,.cartoes h3{font-size:1.1rem;margin:.3rem 0}
.cartoes h2 a,.cartoes h3 a{color:var(--titulo);text-decoration:none}
.cartoes a::after{content:"";position:absolute;inset:0}
.cartoes p{margin:.3rem 0}
[hidden]{display:none!important}
.pe{background:var(--cartao-2);border-top:2px solid var(--linha);padding:2rem 1.25rem 1.5rem;font-size:.95rem}
.pe__dentro{max-width:70rem;margin:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));gap:1.5rem}
.pe p{margin:.25rem 0}.pe__titulo{font-weight:700;color:var(--titulo)}
.pe a{display:flex;align-items:center;min-height:44px;text-decoration:none}
.pe .pe__base{max-width:70rem;margin:1.5rem auto 0;color:var(--texto-2);font-size:.85rem}
@media(max-width:40rem){.topo nav{order:3;width:100%;flex-wrap:nowrap;overflow-x:auto;white-space:nowrap}.marca img{width:120px;height:40px}table{font-size:.92rem}th,td{padding-inline:.3rem}.pe__dentro{grid-template-columns:1fr 1fr}}
@media(prefers-reduced-motion:reduce){*{scroll-behavior:auto!important}}
`;

/** Troca de tema (a mesma chave do aplicativo) e a busca com filtros da capa. Sem script, tudo continua visível. */
export const js=`(function(){
var raiz=document.documentElement,luz=document.getElementById("luz");
function rotulo(){if(luz)luz.textContent=raiz.dataset.tema==="escuro"?"Modo dia":"Modo noite"}
if(luz){luz.hidden=false;rotulo();luz.addEventListener("click",function(){
  raiz.dataset.tema=raiz.dataset.tema==="escuro"?"claro":"escuro";
  try{localStorage.setItem("anestesio:tema",raiz.dataset.tema)}catch(e){}rotulo()});
  window.addEventListener("pageshow",rotulo);window.addEventListener("storage",rotulo)}
var campo=document.getElementById("busca");
if(!campo)return;
var limpo=function(s){return s.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").toLowerCase().replace(/(oes|aes)(?![a-z])/g,"ao")};
var botoes=[].slice.call(document.querySelectorAll("[data-filtro]")),cartoes=[].slice.call(document.querySelectorAll("[data-busca]"));
var categoria="";
function filtrar(){
  var termos=limpo(campo.value).split(/\\s+/).filter(Boolean),n=0;
  cartoes.forEach(function(c){
    var texto=limpo(c.getAttribute("data-busca"));
    var ok=(!categoria||c.getAttribute("data-categoria")===categoria)&&termos.every(function(t){return texto.indexOf(t)>=0});
    c.hidden=!ok;if(ok)n++});
  document.getElementById("contagem").textContent=n===1?"1 artigo":n+" artigos";
  document.getElementById("vazio").hidden=n>0;
}
[].forEach.call(document.querySelectorAll("[data-controle]"),function(e){e.hidden=false});
campo.addEventListener("input",filtrar);
botoes.forEach(function(b){b.addEventListener("click",function(){
  categoria=b.getAttribute("data-filtro");
  botoes.forEach(function(o){o.setAttribute("aria-pressed",String(o===b))});filtrar()})});
filtrar();
})();
`;

const versao=(s:string)=>createHash("sha256").update(s).digest("hex").slice(0,8);

export function casca(base:string,caminho:string){
  const raiz=new URL(base).pathname;
  const a=(destino:string,nome:string,extra="")=>`<a href="${escapar(raiz+destino)}"${extra}>${escapar(nome)}</a>`;
  const app=(destino:string,nome:string,extra="")=>a("#"+destino,nome,extra);
  const blog=caminho.startsWith("blog/")?' aria-current="page"':"";
  return {
    cabeca:`<link rel="icon" type="image/png" sizes="32x32" href="${raiz}icone-32.png">
<link rel="stylesheet" href="${raiz}blog/estilo.css?v=${versao(css)}">
<script defer src="${raiz}blog/pagina.js?v=${versao(js)}"></script>`,
    topo:`<a class="pular" href="#conteudo">Pular para o conteúdo</a><header class="topo"><div class="topo__dentro">
<a class="marca" href="${raiz}" aria-label="${escapar(MARCA.nome)}, página inicial"><img class="dia" src="${raiz}blog/marca.webp" alt="" width="150" height="50"><img class="noite" src="${raiz}blog/marca-noite.webp" alt="" width="150" height="50"></a>
<nav aria-label="Site">${LINKS.map(l=>app(l.destino,l.curto??l.rotulo)).join("")}${a("blog/","Blog",blog)}</nav>
<div class="topo__acoes">${app("/planos","Planos")}${app("/conta","Entrar")}<button type="button" id="luz" hidden>Modo noite</button></div>
</div></header>`,
    rodape:`<footer class="pe"><div class="pe__dentro">${RODAPE.map(c=>`<nav aria-label="${escapar(c.titulo)}"><p class="pe__titulo">${escapar(c.titulo)}</p>${
      c.titulo==="Estudar"?a("temas-que-mais-caem-anestesiologia/","O que mais cai nas provas"):""}${
      c.titulo==="Projeto"?a("blog/","Blog do "+MARCA.nome):""}${c.links.map(([d,n])=>app(d,n)).join("")}</nav>`).join("")}
<nav aria-label="Guias das provas"><p class="pe__titulo">Guias das provas</p>${GUIAS_PUBLICOS.map(([d,n])=>a(d,n)).join("")}</nav></div>
<p class="pe__base">${escapar(MARCA.independencia)} Ferramentas de apoio ao estudo e ao plantão; não substituem o julgamento clínico.</p></footer>`
  };
}
