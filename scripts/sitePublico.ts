import {temaSalvo,estilo} from "./tema.ts";
import {MARCA} from "../src/marca.ts";
import {dados,paginasPublicas} from "../src/sitePublico.ts";

const escapar=(s:string)=>s.replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");

export function cabecalho(html:string,p:ReturnType<typeof paginasPublicas>[number],base:string){
  const info=dados(p,base);
  info.image=base+"compartilhar.jpg";
  return html.replace(/<!-- inicio-ped -->[\s\S]*?<!-- fim-ped -->/,()=>`<!-- inicio-ped -->
    <title>${escapar(p.titulo)}</title>
    <style>.abertura-site{color:#18242E}.abertura-site a{display:inline-flex;align-items:center;min-height:44px;color:#09685F}[data-tema=escuro] .abertura-site{color:#E8F0F1}[data-tema=escuro] .abertura-site a{color:#80E2CE}</style>
    <meta name="description" content="${escapar(p.descricao)}">
    <meta name="robots" content="index,follow,max-image-preview:large">
    <link rel="canonical" href="${info.url}">
    <meta property="og:title" content="${escapar(p.titulo)}">
    <meta property="og:description" content="${escapar(p.descricao)}">
    <meta property="og:url" content="${info.url}">
    <meta property="og:image" content="${info.image}">
    <meta property="og:image:alt" content="${MARCA.nome}">
    <meta property="og:image:width" content="1200">
    <meta property="og:image:height" content="630">
    <meta property="og:type" content="website">
    <meta property="og:site_name" content="${MARCA.nome}">
    <meta property="og:locale" content="pt_BR">
    <meta name="twitter:card" content="summary_large_image">
    <script type="application/ld+json">${JSON.stringify(info).replaceAll("<","\\u003c")}</script>
    <!-- fim-ped -->`);
}

export function erro404(base:string){
  const raiz=new URL(base).pathname;
  return `<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">${temaSalvo}${estilo}
<title>Página não encontrada | ${MARCA.nome}</title>
<a href="${raiz}">Voltar ao ${MARCA.nome}</a>
<script>
const raiz=${JSON.stringify(raiz)};
const rota=location.pathname.slice(raiz.length).replace(/^\\/+|\\/+$/g,"");
if(location.pathname!==raiz) location.replace(raiz+(location.hash.startsWith("#/")?location.hash:"#/"+rota+location.search));
</script></html>`;
}
