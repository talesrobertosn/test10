// Chrome e Vite locais. Sessão descartável com dois marcadores neutros.
const {chromium}=require("playwright"),assert=require("node:assert/strict")
const base="http://localhost:"+(process.env.PORTA||5186)
const pagina=`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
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
const questoes=[1,2].map(numero=>({id:"x:00"+numero,numero,prova:{id:"x",nome:"X",ano:2020,tipo:"X"},enunciado:"X",alternativas:["M1","M2","M3","M4"],comentada:true,conceito:"X",area:"X",tema:"X",subtema:"X"}))
window.eventos=[]
const noop=()=>{}
ReactDOM.createRoot(document.querySelector("#root")).render(React.createElement(React.Fragment,null,React.createElement(Sessao,{questoes,acervo:questoes,dados:{historico:[],favoritas:[],notas:{}},chave:"x",titulo:"X",modo:"treino",minutos:1,registrar:l=>window.eventos.push(...l),iniciar:noop,sair:noop,reiniciar:noop,favoritar:noop,anotar:noop})))
</script></html>`
async function conferir(b,width,fonte,tema){
 const entrada=await (await fetch(base+"/src/main.tsx")).text()
 const html=pagina.replace(/\/node_modules\/\.vite\/deps\/react(-dom_client)?\.js/g,nome=>entrada.split('"').find(u=>u.startsWith(nome+"?"))||nome)
 const p=await b.newPage()
 await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
 p.setDefaultTimeout(6000)
 p.on("pageerror",e=>console.log(e.message))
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
 await p.addStyleTag({content:"html{font-size:"+fonte+"px!important}"})
 await p.locator(".ped-opcao button").first().click()
 const itens=p.locator(".ped-segmentos button")
 await itens.first().focus()
 await p.evaluate(()=>document.fonts.ready)
 let erros=[]
 for(let i=0;i<3;i++){
  await p.keyboard.press("Space")
  assert.equal(await itens.nth(i).getAttribute("aria-pressed"),"true")
  await itens.nth(i).evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}))
  const dados=await itens.nth(i).evaluate(e=>{
   const r=e.getBoundingClientRect()
   const alvo=Array.from({length:44},(_,j)=>e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2+j-21.5))).every(Boolean)
   return [e.scrollWidth-e.clientWidth,alvo,r.width,document.activeElement===e]
  })
  if(dados[0]||!dados[1]||dados[2]<44||!dados[3])erros.push([i,...dados])
  if(i===0&&fonte===32&&process.env.PRINTS)await p.screenshot({path:process.env.PRINTS+"/conf"+width+tema+".png"})
  await p.keyboard.press("Tab")
 }
 console.log(width,tema,fonte,erros)
 assert.equal(await p.locator(".ped-responder:focus").count(),1)
 assert.equal(await p.locator(".ped-segmentos button[aria-pressed=true]").count(),1)
 if(erros.length)process.exitCode=1
 await p.close()
}
;(async()=>{
 const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{for(const width of [320,390,1440])for(const tema of ["claro","escuro"])for(const fonte of [32,16])await conferir(b,width,fonte,tema)}
 finally{await b.close()}
})()
