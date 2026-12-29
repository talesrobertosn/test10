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
.tabela{overflow-x:auto;margin-block:1rem;overflow-wrap:normal}table{width:100%;border-collapse:collapse;font-size:1rem}caption{text-align:left;padding-block:.35rem;font-weight:600}th,td{padding:.55rem .6rem;border-bottom:1px solid var(--linha);text-align:left;vertical-align:top}tbody th{font-weight:500;color:inherit}td{font-variant-numeric:tabular-nums}@media(max-width:30rem){table{font-size:.94rem}th,td{padding-inline:.3rem}}
.convite{margin-block:1.5rem;padding:1rem 1.2rem;border:1px solid var(--linha);border-radius:12px}.convite p{margin-top:0}.convite a+a{margin-left:1.2rem}
img{max-width:100%}li{margin-block:.35rem}
</style>`;
