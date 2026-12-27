export const temaSalvo=`<script>
function aplicarTema(){
  try{document.documentElement.dataset.tema=localStorage.getItem("anestesio:tema")==="escuro"?"escuro":"claro"}catch{}
}
aplicarTema();
window.addEventListener("pageshow",aplicarTema);
window.addEventListener("storage",aplicarTema);
</script>`;

export const estilo=`<style>
:root{background:#F7F8F8;color:#18242E;--titulo:#104456;--acao:#09685F;--linha:#cad7da}
[data-tema=escuro]{color-scheme:dark;background:#0f1c24;color:#e8f0f1;--titulo:#c7e8f2;--acao:#80e2ce;--linha:#37515a}
body{margin:auto;max-width:46rem;padding:1rem 6vw 4rem;font:1.08rem/1.65 system-ui,sans-serif;overflow-wrap:anywhere}
header,nav{display:flex;align-items:center;justify-content:space-between;gap:1rem;flex-wrap:wrap}
header,section,article{border-bottom:1px solid var(--linha);padding-block:1rem}
h1,h2,h3,strong{color:var(--titulo);line-height:1.22}
h1{font-size:clamp(1.8rem,5vw,2.45rem)}
a,summary{display:inline-flex;align-items:center;min-height:44px;color:var(--acao);font-weight:600;text-underline-offset:.2em}
summary{display:list-item;cursor:pointer}
img{max-width:100%}li{margin-block:.35rem}
</style>`;
