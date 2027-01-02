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
const questoes=[1,2].map(numero=>({id:"x:00"+numero,numero,prova:{id:"x",nome:"X",ano:2020,tipo:"X"},enunciado:"X",alternativas:["M1","M2","M3","M4"],comentada:true,conceito:"X",area:"X",tema:"X",subtema:"X"}))
window.eventos=[]
const noop=()=>{}
ReactDOM.createRoot(document.querySelector("#root")).render(React.createElement(Turma,null,React.createElement(Sessao,{questoes,acervo:questoes,dados:{historico:[],favoritas:[],notas:{}},chave:"x",titulo:"X",modo:"simulado",minutos:1,registrar:l=>window.eventos.push(...l),iniciar:noop,sair:noop,reiniciar:noop,favoritar:noop,anotar:noop})))
</script></html>`
async function conferir(b,ms,acao,tema="claro"){
 const entrada=await (await fetch(base+"/src/main.tsx")).text()
 const html=pagina.replace(/\/node_modules\/\.vite\/deps\/react(-dom_client)?\.js/g,nome=>entrada.split('"').find(u=>u.startsWith(nome+"?"))||nome)
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:"reduce",serviceWorkers:"block"})
 await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
 p.setDefaultTimeout(6000)
 p.on("pageerror",e=>console.log(e.message))
 await p.route("**/*",r=>{
  const u=new URL(r.request().url())
  if(u.origin!==base||r.request().method()!=="GET")return r.abort()
  if(u.pathname==="/teste")return r.fulfill({contentType:"text/html",body:html.replace('<html lang="pt-BR"', '<html lang="pt-BR" data-tema="'+tema+'"')})
  if(u.pathname.startsWith("/leituras/"))return r.fulfill({json:{livros:[],tamanho:10,lotes:{}}})
  if(u.pathname.startsWith("/provas/"))return r.fulfill({json:{provas:[],itens:[],temas:{}}})
  return r.continue()
 })
 await p.addInitScript(()=>{
 let t=Date.now(),inicio=t;window.mover=ms=>t=inicio+ms
 Date.now=()=>t
 let oculta=false
 Object.defineProperty(document,'visibilityState',{get:()=>oculta?'hidden':'visible'})
 window.marcar=(seg,o)=>{t=inicio+seg*1000;oculta=o;document.dispatchEvent(new Event('visibilitychange'))}
 })
 await p.goto(base+"/teste")
 await p.locator(".ped-sessao").waitFor({state:"attached"})
 await p.waitForTimeout(100)
 await p.evaluate(({ms,acao})=>{
   mover(ms)
   if(acao==='pausa') document.querySelector('[aria-label="Pausar sessão"]').click()
   else if(acao==='marcar')document.querySelector('.ped-opcao button').click()
   else {marcar(50,true);marcar(ms/1000,false)}
 },{ms,acao})
 await p.waitForTimeout(250)
 const e=await p.evaluate(()=>Object.values(localStorage).map(x=>{try{return JSON.parse(x)}catch{}}).find(x=>x?.assinatura))
 console.log(ms,acao,e?.fim,e?.pausada,e?.decorrido)
 await p.close()
 return e
}
;(async()=>{const b=await chromium.launch({channel:'chrome'});try{
 for(const acao of ['pausa','marcar'])for(const ms of [59999,60000,60001,60500]){
   const e=await conferir(b,ms,acao)
   assert.equal(e.fim,ms>=60000)
   assert.equal(e.pausada,acao==='pausa'&&ms<60000)
   assert.equal(!!e.itens['x:001'].valor,acao==='marcar'&&ms<60000)
 }
 for(const ms of [65000,90000,120000]){
   const e=await conferir(b,ms,'ocultar')
   assert.equal(e.fim,true)
   assert.equal(e.decorrido,60000)
   assert.equal(e.itens['x:001'].tempo,50000)
 }
}finally{await b.close()}})()
