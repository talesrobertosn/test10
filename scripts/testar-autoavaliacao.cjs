// Chrome e Vite locais. Sessão descartável com dois marcadores neutros.
const {chromium}=require("playwright"),assert=require("node:assert/strict")
const base="http://localhost:"+(process.env.PORTA||5186)
const pagina=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<div id="root"></div><script type="module">import { injectIntoGlobalHook } from "/@react-refresh"; injectIntoGlobalHook(window);window.$RefreshReg$=()=>{};window.$RefreshSig$=()=>type=>type;</script><script type="module">
import React from "/node_modules/.vite/deps/react.js"
import ReactDOM from "/node_modules/.vite/deps/react-dom_client.js"
import "/src/estilo.css"
import "/src/ficha.css"
import "/src/treino/sessao.css"
import {Sessao} from "/src/treino/Sessao.tsx"
import {Turma} from "/src/componentes/Turma.tsx"
const questoes=[1,2].map(numero=>({id:"x:00"+numero,numero,prova:{id:"x",nome:"X",ano:2020,tipo:"discursiva"},formato:"discursiva",enunciado:"X",alternativas:[],comentada:true,conceito:"X",area:"X",tema:"X",subtema:"X"}))
window.eventos=[]
const noop=()=>{}
ReactDOM.createRoot(document.querySelector("#root")).render(React.createElement(Turma,null,React.createElement(Sessao,{questoes,acervo:questoes,dados:{historico:[],favoritas:[],notas:{}},chave:"x",titulo:"X",modo:"treino",registrar:l=>window.eventos.push(...l),iniciar:noop,sair:noop,reiniciar:noop,favoritar:noop,anotar:noop})))
</script></html>`
async function conferir(b,width,tema,itens=false){
 const entrada=await (await fetch(base+"/src/main.tsx")).text()
 const html=pagina.replace(/\/node_modules\/\.vite\/deps\/react(-dom_client)?\.js/g,nome=>entrada.split('"').find(u=>u.startsWith(nome+"?"))||nome)
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:"reduce",serviceWorkers:"block"})
 await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
 p.setDefaultTimeout(6000)
 p.on("pageerror",e=>console.log(e.message))
 await p.route("**/*",r=>{
  const u=new URL(r.request().url())
  if(u.origin!==base||r.request().method()!=="GET")return r.abort()
  if(u.pathname==="/teste")return r.fulfill({contentType:"text/html",body:html.replace('<html lang="pt-BR"', '<html lang="pt-BR" data-tema="'+tema+'"')})
  if(u.pathname==="/leituras/marcador.json")return r.fulfill({json:{1:{discursiva:true,conceito:"X",itens:[{pergunta:"X",resposta:"Y"},{pergunta:"Z",resposta:"W"}]}}})
  if(u.pathname.startsWith("/leituras/"))return r.fulfill({json:{livros:[],tamanho:10,lotes:itens?{x:{0:"marcador.json"}}:{}}})
  if(u.pathname.startsWith("/provas/"))return r.fulfill({json:{provas:[],itens:[],temas:{}}})
  return r.continue()
 })
 await p.goto(base+"/teste")
 try{
 await p.locator(".ped-responder").click()
 assert.equal(await p.evaluate(()=>document.documentElement.dataset.tema),tema)
 if(itens){
   const detalhes=p.locator(".ped-modelo")
   for(let i=0;i<2;i++){
     await detalhes.nth(i).locator("summary").click()
     const avaliar=detalhes.nth(i).getByRole("button",{name:"Acertei"})
     await avaliar.focus()
     await p.keyboard.press("Enter")
     await detalhes.nth(i).locator('[role="status"]:focus').waitFor()
     assert.equal(await p.evaluate(()=>window.eventos.length),i)
     await p.keyboard.press("Tab")
     if(!i)assert(await detalhes.nth(1).locator("summary").evaluate(e=>e===document.activeElement))
   }
   return
 }
 const botao=p.getByRole("button",{name:"Parcial",exact:true})
 await botao.focus()
 await p.evaluate(()=>document.fonts.ready)
 await botao.evaluate(e=>e.scrollIntoView({block:"center"}))
 const tamanhos=await p.locator(".ped-auto button").evaluateAll(els=>els.map(e=>{
   const r=e.getBoundingClientRect()
   return [r.height,Array.from({length:44},(_,i)=>e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2+i-21.5))).filter(Boolean).length]
 }))
 assert(tamanhos.every(([h,n])=>h>=44&&n===44),JSON.stringify(tamanhos))
 if(process.env.PRINTS)await p.screenshot({path:process.env.PRINTS+"/auto"+width+tema+".png"})
 await p.keyboard.press("Enter")
 await p.waitForTimeout(500)
 console.log(width,tema,tamanhos,await p.evaluate(()=>[document.activeElement.tagName,document.activeElement.className,window.eventos.length]))
 const aviso=p.locator('[role=status]:focus')
 assert.match(await aviso.innerText(),/acertou em parte/)
 assert.equal(await p.evaluate(()=>window.eventos.length),1)
 await p.keyboard.press("Tab")
 assert.ok(await p.locator(".ped-anotacoes summary").evaluate(e=>e===document.activeElement))
 }catch(e){console.error((await p.locator("body").innerText()).slice(0,260));throw e}finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{for(const width of [390,1440])for(const t of ["claro","escuro"]){await conferir(b,width,t);await conferir(b,width,t,true)}}
 finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
