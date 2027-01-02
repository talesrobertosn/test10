// Somente no Vite local. Duas abas descartáveis e um livro fictício, sem conta.
const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base="http://localhost:"+(process.env.PORTA||5186)
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><div id="root"></div>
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
const root=createRoot(document.getElementById("root"))
function exibir(){root.render(location.hash==="#outro"?createElement("p",{},"Outra tela"):createElement(Caderno,{livros}))}
addEventListener("hashchange",exibir)
exibir()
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
      if(location.protocol!=="http:")return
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
  const nota=a.locator("textarea").nth(1)
  await a.addInitScript(k=>{
    const salvar=Storage.prototype.setItem
    Storage.prototype.setItem=function(nome,valor){
      if(this===localStorage&&nome===k&&!window.liberar)throw new DOMException("Cota","QuotaExceededError")
      return salvar.call(this,nome,valor)
    }
  },chave)
  await a.reload()
  await a.evaluate(t=>document.documentElement.dataset.tema=t,tema)
  await nota.fill("Rascunho")
  await nota.pressSequentially(" local")
  const digitado=await nota.inputValue()
  a.on("dialog",d=>d.accept())
  assert.equal(digitado,"Rascunho local")
  assert.equal(await z.locator("textarea").nth(1).inputValue(),"Nova")
  const tentar=a.getByRole("button",{name:"Tentar salvar novamente"})
  await tentar.scrollIntoViewIfNeeded()
  assert((await tentar.boundingBox()).height>=44)
  assert(await a.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  if(process.env.PRINTS)await a.screenshot({path:process.env.PRINTS+"/recusa"+width+tema+".png"})
  // A travessia interna desmonta o componente sem descarregar o documento.
  await a.evaluate(()=>location.hash="outro")
  await a.getByText("Outra tela").waitFor()
  await a.goBack()
  await nota.waitFor()
  assert.equal(await nota.inputValue(),digitado)
  await a.goForward()
  await a.getByText("Outra tela").waitFor()
  await a.goBack()
  await nota.waitFor()
  assert.equal(await nota.inputValue(),digitado)
  await a.goto("about:blank")
  await a.goBack()
  await nota.waitFor()
  const voltou=await nota.inputValue()
  await a.reload()
  await nota.waitFor()
  const recarga=await nota.inputValue()
  console.log(width,tema,{digitado,voltou,recarga})
  assert.equal(voltou,digitado)
  assert.equal(recarga,digitado)
  await a.evaluate(()=>window.liberar=true)
  await tentar.click()
  assert.equal(await a.evaluate(k=>JSON.parse(localStorage[k])[1].nota,chave),digitado)
  await a.reload()
  assert.equal(await nota.inputValue(),digitado)
  assert.equal(await tentar.count(),0)
  await nota.fill("Minha alteração")
  await z.locator("textarea").nth(1).fill("Alteração externa")
  await a.getByText(/A nota mudou em outra aba/).waitFor()
  assert.equal(await nota.inputValue(),"Minha alteração")
  await a.evaluate(()=>window.liberar=true)
  await nota.pressSequentially("!")
  assert.equal(await a.evaluate(k=>JSON.parse(localStorage[k])[1].nota,chave),"Alteração externa")
  await z.getByLabel("Remover o destaque").nth(1).click()
  assert.equal(await a.getByLabel("Rascunho fora da lista").inputValue(),"Minha alteração!")
  await z.getByText("Desfazer a remoção").click()
  await a.getByText(/A nota mudou em outra aba/).waitFor()
  assert.equal(await nota.inputValue(),"Minha alteração!")
  assert.equal(await z.locator("textarea").nth(1).inputValue(),"Alteração externa")
  await z.locator("textarea").nth(1).fill("Minha alteração!")
  await a.getByText(/A nota mudou em outra aba/).waitFor({state:"detached",timeout:1800})
  assert.equal(await nota.inputValue(),"Minha alteração!")
  assert.equal(await a.getByText("Descartar rascunho",{exact:true}).count(),0)
  assert.equal(await a.getByLabel("Rascunho fora da lista").count(),0)
  // Com as duas áreas de armazenamento recusadas, preservar em memória e alertar.
  await a.evaluate(()=>{
    window.liberar=false
    const gravar=Storage.prototype.setItem
    Storage.prototype.setItem=function(k,v){
      if(this===sessionStorage)throw new DOMException("Cota","QuotaExceededError")
      return gravar.call(this,k,v)
    }
  })
  await a.locator("textarea").first().fill("Só em memória")
  await a.getByText(/Copie seu texto antes de sair/).waitFor()
  await a.evaluate(()=>location.hash="outro")
  await a.getByText("Outra tela").waitFor()
  await a.goBack()
  await a.getByText(/Copie seu texto antes de sair/).waitFor()
  assert.equal(await a.locator("textarea").first().inputValue(),"Só em memória")
  await ctx.close()
  console.log(width,tema,"OK")
}
;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try{for(const width of [390,1440])for(const tema of ["claro","escuro"])await conferir(b,width,tema)}
  finally{await b.close()}
})()
