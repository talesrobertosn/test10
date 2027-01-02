// Somente no Vite local. Duas abas descartáveis e um livro fictício, sem conta.
const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base="http://localhost:"+(process.env.PORTA||5186)
const html=`<!doctype html><meta name="viewport" content="width=device-width"><div id="root"></div>
<script type="module">
import refresh from "/@react-refresh"
refresh.injectIntoGlobalHook(window)
window.$RefreshReg$=()=>{}
window.$RefreshSig$=()=>t=>t
window.__vite_plugin_react_preamble_installed__=true
const {createElement}=(await import("/node_modules/.vite/deps/react.js")).default
const {createRoot}=(await import("/node_modules/.vite/deps/react-dom_client.js")).default
await import("/src/estilo.css")
await import("/src/casa.css")
const {Caderno}=await import("/src/biblioteca/Caderno.tsx")
const {montar}=await import("/src/biblioteca/dados.ts")
const livros=montar([{id:"ficticio",titulo:"Resumo de exemplo",area:"Farmacologia",texto:"# Exemplo\\n\\n## Seção de exemplo\\n\\nTexto neutro."}])
createRoot(document.getElementById("root")).render(createElement(Caderno,{livros}))
</script>`
async function conferir(b,width,tema){
  const ctx=await b.newContext({viewport:{width,height:844},reducedMotion:"reduce",serviceWorkers:"block"})
  const url=base+"/testecad.html"
  const chave="anestesio:leitor:v1:ficticio"
  await ctx.route("**/*",r=>{
    const u=r.request().url()
    if(u===url)return r.fulfill({contentType:"text/html",body:html})
    return new URL(u).origin===base?r.continue():r.abort()
  })
  const a=await ctx.newPage(),z=await ctx.newPage()
  for(const p of [a,z]){
    p.on("pageerror",e=>console.error(e.message))
    p.setDefaultTimeout(8000)
    await p.addInitScript(k=>{
      if(!localStorage[k])localStorage[k]=JSON.stringify([1,2,3].map(i=>({
        id:"m"+i,cor:"verde",nota:"N"+i,ancora:{trechos:[{bloco:"b2",exato:"M"+i}]}
      })))
    },chave)
    await p.goto(url)
    await p.evaluate(t=>document.documentElement.dataset.tema=t,tema)
    await p.locator("textarea").first().waitFor()
  }
  await a.getByText("Revisar em sequência").click()
  await a.keyboard.press("ArrowRight")
  await z.locator(".bb-nota-item").first().getByLabel("Remover o destaque").click()
  await a.locator(".bb-revisao__conta").filter({hasText:"1 de 2"}).waitFor()
  assert.equal(await a.locator(".bb-revisao blockquote").innerText(),"M2")
  if(process.env.PRINTS)await a.screenshot({path:process.env.PRINTS+"/cad"+width+tema+".png"})
  await a.keyboard.press("Escape")
  await a.locator(".bb-nota-item").filter({hasText:"M2"}).locator("textarea").fill("Nova")
  await z.getByText("Desfazer a remoção").click()
  await a.locator("textarea").nth(2).waitFor()
  assert.deepEqual(await a.evaluate(k=>JSON.parse(localStorage[k]).map(x=>x.nota),chave),["N1","Nova","N3"])
  await ctx.close()
  console.log(width,tema,"OK")
}
;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try{for(const width of [390,1440])for(const tema of ["claro","escuro"])await conferir(b,width,tema)}
  finally{await b.close()}
})()
