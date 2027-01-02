// Chrome e Vite locais. Sessão descartável com dois marcadores neutros.
const {chromium}=require("playwright"),assert=require("node:assert/strict")
const base="http://localhost:"+(process.env.PORTA||5186)
const pagina=modo=>`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<main id="conteudo"><div class="folha" id="root"></div></main><script type="module">import { injectIntoGlobalHook } from "/@react-refresh"; injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;</script><script type="module">
import React from "/node_modules/.vite/deps/react.js"
import ReactDOM from "/node_modules/.vite/deps/react-dom_client.js"
import "/node_modules/@fontsource/inter/400.css"
import "/node_modules/@fontsource/inter/600.css"
import "/node_modules/@fontsource/inter/700.css"
import "/src/estilo.css"
import "/src/casa.css"
import "/src/paginas/Treinar.css"
import "/src/ficha.css"
import "/src/treino/sessao.css"
import {Sessao} from "/src/treino/Sessao.tsx"
const questoes=[1,2].map(numero=>({id:"x:00"+numero,numero,prova:{id:"x",nome:"X",ano:2020,tipo:"X"},enunciado:"X",alternativas:["M1","M2","M3","M4"],formato:"vf",gabarito:"VFFV",comentada:true,conceito:"X",area:"X",tema:"X",subtema:"X"}))
window.eventos=[]
const noop=()=>{}
ReactDOM.createRoot(document.querySelector("#root")).render(React.createElement(React.Fragment,null,React.createElement(Sessao,{questoes,acervo:questoes,dados:{historico:[],favoritas:[],notas:{}},chave:"x",titulo:"X",modo:"${modo}",minutos:1,registrar:l=>window.eventos.push(...l),iniciar:noop,sair:noop,reiniciar:noop,favoritar:noop,anotar:noop})))
</script></html>`
async function conferir(b,width,modo,tema){
 const entrada=await (await fetch(base+"/src/main.tsx")).text()
 const html=pagina(modo).replace(/\/node_modules\/\.vite\/deps\/react(-dom_client)?\.js/g,nome=>entrada.split('"').find(u=>u.startsWith(nome+"?"))||nome)
 const p=await b.newPage({deviceScaleFactor:2,reducedMotion:"reduce"})
 await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
 p.setDefaultTimeout(6000)
 const erros=[]
 p.on("pageerror",e=>erros.push(e.message))
 await p.route("**/*",r=>{
  const u=new URL(r.request().url())
  if(u.origin!==base||r.request().method()!=="GET")return r.abort()
  if(u.pathname==="/teste")return r.fulfill({contentType:"text/html",body:html.replace('<html lang="pt-BR"', '<html lang="pt-BR" data-tema="'+tema+'"')})
  if(u.pathname==="/leituras/marcador.json")return r.fulfill({json:{1:{discursiva:true,conceito:"X",itens:[{pergunta:"X",resposta:"Y"},{pergunta:"Z",resposta:"W"}]}}})
  if(u.pathname.startsWith("/leituras/"))return r.fulfill({json:{livros:[],tamanho:10,lotes:{}}})
  if(u.pathname.startsWith("/provas/"))return r.fulfill({json:{provas:[],itens:[],temas:{}}})
  return r.continue()
 })
 await p.setViewportSize({width,height:844})
 await p.goto(base+"/teste")
 const linhas=p.locator(".ped-linha-vf"),op=(i,m=0)=>linhas.nth(i).locator(".ped-vf").nth(m)
 const limpar=i=>linhas.nth(i).locator(".ped-vf-limpar"),tudo=p.getByRole("button",{name:"Limpar o bloco"})
 const foco=alvo=>alvo.evaluate(e=>e===document.activeElement)
 const recusar=sim=>p.evaluate(sim=>{window.recusar=sim},sim)
 await p.evaluate(()=>{
  const salvar=Storage.prototype.setItem
  Storage.prototype.setItem=function(k,v){
   if(window.recusar&&this===localStorage&&v.includes('"itens"'))throw new DOMException("Cota","QuotaExceededError")
   return salvar.call(this,k,v)
  }
 })
 for(const i of [1,3]){
  await op(i,1).click()
  await recusar(true)
  await limpar(i).press("Enter")
  await p.getByText(/Não foi possível salvar esta sessão/).waitFor()
  assert(await foco(limpar(i)))
  assert.equal(await op(i,1).getAttribute("aria-pressed"),"true")
  await recusar(false)
  await limpar(i).press("Enter")
  await limpar(i).waitFor({state:"detached"})
  console.log(width,modo,tema,i,await p.evaluate(()=>document.activeElement.tagName))
  assert(await foco(op(i)))
  if(process.env.PRINTS&&modo==="treino"&&i===1)await p.screenshot({path:process.env.PRINTS+"/vf"+width+tema+".png"})
  await p.keyboard.press("Tab")
  assert(await foco(op(i,1)))
 }
 await op(1).click()
 await op(3).click()
 await recusar(true)
 await tudo.press("Enter")
 await p.getByText(/Não foi possível salvar esta sessão/).waitFor()
 assert(await foco(tudo))
 assert.equal(await p.locator(".ped-vf-limpar").count(),2)
 await recusar(false)
 await tudo.press("Enter")
 await tudo.waitFor({state:"detached"})
 assert(await foco(op(0)))
 await op(1).click()
 await op(0,1).focus()
 await limpar(1).evaluate(e=>e.click())
 await limpar(1).waitFor({state:"detached"})
 assert(await foco(op(0,1)))
 assert.deepEqual(erros,[])
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{for(const largura of [390,1440])for(const tema of ["claro","escuro"])for(const modo of ["treino","simulado"])await conferir(b,largura,modo,tema)}
 finally{await b.close()}
})()
