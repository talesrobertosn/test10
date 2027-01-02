// Perfil descartável, sem conta e sem requisições externas. O Chrome só recebe marcadores.
// Executar da raiz com Playwright disponível.
const {chromium}=require("playwright")
const {buildSync}=require('esbuild')
const assert=require("node:assert/strict")
const fonte=`
import {createRoot} from "react-dom/client"
import {createElement,useState} from "react"
import {Backup} from "./src/treino/Backup.tsx"
import {lerDados,gravar,chaveDados} from "./src/treino/historico.ts"
const mapa=new Map(["x","y"].map(id=>[id,{id,numero:1,prova:{id:"z",nome:"Modelo Z"}}]))
function Painel(){
 const [dados,atualizar]=useState(lerDados)
 function salvar(acao,persistir){
  const novo=acao(lerDados())
  const ok=persistir?persistir(novo):gravar(chaveDados,novo)
  if(persistir&&!ok)return false
  atualizar(novo)
  window.dispatchEvent(new Event("anestesio:alteracao"))
  return ok
 }
 return createElement(Backup,{dados,mapa,salvar,aberto:true})
}
createRoot(document.getElementById("app")).render(createElement(Painel))
`
const script=buildSync({stdin:{contents:fonte,resolveDir:process.cwd()},jsx:"automatic",bundle:true,write:false,define:{"import.meta.env":"{}","import.meta.env.PROD":"true","import.meta.env.BASE_URL":'"/"'}}).outputFiles[0].text
const base="http://127.0.0.1:5399/"
const dados=id=>({historico:[{id,data:id==="x"?1:2,modo:"treino",resposta:"A",segundos:1,certa:null}],favoritas:[id],notas:{[id]:id.toUpperCase()}})
const a={
 "anestesio:estudo:v1":dados("x"),
 "anestesio:flashcards:v1:pessoais":[{id:"meu-00000000-0000-0000-0000-000000000001",assunto:"X",frente:"Y",verso:"Z",em:1}],
 "anestesio:leitor:v1:x":[{id:"1840000000001",nota:"X",cor:"verde",ancora:{capitulo:"x",versao:1,prefixo:"a ",sufixo:" de",trechos:[{bloco:"b1",inicio:2,fim:7,exato:"abcde"}]}}],
 "anestesio:livros:favoritos":["x"],
 "anestesio:livros:lidos":["x"],
 "anestesio:leitor:v1:x:pos":"b1",
 "anestesio:livros:leituras":{x:{bloco:"b1",fracao:0.2,progresso:20,em:1}},
 "anestesio:perfil:v1":{nome:"X",etapa:"",prova:""},
 "anestesio:conquistas:v1":{ganhas:{},avisos:true,pendentes:[]},
 "anestesio:ritmo:v1":{minutos:30},
 "anestesio:flashcards:v1":{versao:1,cartoes:{"x-x":{em:1,marcado:true}},limites:{novos:20,revisoes:200,em:0}}}
const b={"anestesio:estudo:v1":dados("y"),
 "anestesio:livros:favoritos":["y"],
 "anestesio:leitor:v1:y:pos":"b2",
 "anestesio:tema":"X"}
async function abrir(ctx,semente){
 const p=await ctx.newPage()
 p.setDefaultTimeout(5000)
 await p.route("**/*",r=>{
  const u=r.request().url()
  if(u===base)return r.fulfill({contentType:"text/html",body:'<div id="app"></div><script src="/x.js"></script>'})
  if(u===base+"x.js")return r.fulfill({contentType:"application/javascript",body:script})
  if(u===base+"leituras/indice.json")return r.fulfill({json:{livros:[{id:"x",titulo:"X"},{id:"y",titulo:"Y"}]}})
  return r.abort()
 })
 await p.goto(base)
 if(semente){
  await p.evaluate(o=>{for(const [k,v] of Object.entries(o))localStorage.setItem(k,JSON.stringify(v))},semente)
  await p.reload()
 }
 await p.locator("input[type=file]").waitFor()
 return p
}
const estado=p=>p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).map(([k,v])=>[k,JSON.parse(v)])))
async function exportar(p){
 const d=p.waitForEvent("download")
 await p.getByRole("button",{name:"Baixar cópia"}).click()
 const download=await d,partes=[]
 for await(const chunk of await download.createReadStream())partes.push(chunk)
 await download.delete()
 return JSON.parse(Buffer.concat(partes))
}
async function importar(p,texto,valido=true){
 await p.locator("input[type=file]").setInputFiles({name:"x.json",mimeType:"application/json",buffer:Buffer.from(texto)})
 const unir=p.getByRole("button",{name:"Unir ao meu histórico"})
 if(!valido){await p.getByRole("alert").waitFor();assert.equal(await unir.count(),0);return}
 await unir.click()
 await p.waitForFunction(()=>document.querySelector('details:first-of-type [role=alert]')||document.querySelector('details:first-of-type [role=status]')?.textContent.includes("integrada"))
}
;(async()=>{
 const chrome=await chromium.launch({executablePath:process.env.CHROME||"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{
  const origem=await chrome.newContext({serviceWorkers:"block"})
  const inicial=await abrir(origem,a)
  const arquivo=await exportar(inicial)
  assert.equal(arquivo.cartoesPessoais.length,1)
  assert.equal(arquivo.estudo.posicoes.x,"b1")
  assert.equal(arquivo.flashcards.cartoes["x-x"].marcado,true)
  await inicial.evaluate(()=>localStorage.setItem("anestesio:flashcards:v1","{"))
  let baixou=false
  inicial.on("download",()=>{baixou=true})
  await inicial.getByRole("button",{name:"Baixar cópia"}).click()
  await inicial.getByRole("alert").waitFor()
  assert(!baixou)
  await origem.close()
  for(const width of [320,390,1440])for(const tema of ["claro","escuro"]){
    const ctx=await chrome.newContext({serviceWorkers:"block",reducedMotion:"reduce",viewport:{width,height:844}})
    const p=await abrir(ctx,{"anestesio:estudo:v1":{...dados("x"),notas:{x:"Z"}},"anestesio:ritmo:v1":{teto:15}})
    await p.evaluate(t=>{
      document.documentElement.dataset.tema=t
      document.querySelector("#app").className="cad-backup"
      document.body.className="cad"
      document.body.style.maxWidth="720px"
      document.body.style.margin="auto"
    },tema)
    for(const path of ["src/estilo.css","src/treino/minha-pagina.css"])await p.addStyleTag({path})
    const campo=p.locator("input[type=file]"),caixa=p.locator("input[type=checkbox]")
    const mesmo={name:"x.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify({...arquivo,ritmo:{teto:15,retomadaEm:"2027-01-31"}}))}
    for(const fonte of [16,32]){
      await p.evaluate(f=>document.body.style.fontSize=document.documentElement.style.fontSize=f+"px",fonte)
      await campo.setInputFiles(mesmo)
      await caixa.waitFor()
      await campo.focus()
      await p.keyboard.press("Tab")
      assert.ok(await caixa.evaluate(e=>e===document.activeElement))
      await p.keyboard.press("Space")
      assert.ok(await caixa.isChecked())
      await p.keyboard.press("Tab")
      assert.ok(await p.evaluate(()=>document.activeElement.matches(".copia-local section details summary")))
      await p.keyboard.press("Space")
      await p.keyboard.press("Tab")
      assert.ok(await p.evaluate(()=>document.activeElement.matches(".copia-local select")))
      await p.locator(".copia-local select").selectOption("arquivo")
      assert.equal(await p.locator(".copia-local select").inputValue(),"arquivo")
      assert.ok(await p.getByText(/1 resposta, 1 favorita e 1 nota/).isVisible())
      const medidas=await p.evaluate(()=>{
        const caixa=document.querySelector(".copia-local input[type=checkbox]")
        caixa.scrollIntoView({block:"center",behavior:"instant"})
        const r=caixa.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
        const pontos=Array.from({length:44},(_,i)=>document.elementFromPoint(x,y+i-21.5)?.closest("label")===caixa.closest("label")).filter(Boolean).length
        const seletor=document.querySelector(".copia-local select")
        const horizontal=Array.from({length:44},(_,i)=>document.elementFromPoint(x+i-21.5,y)?.closest("label")===caixa.closest("label")).filter(Boolean).length
        const ctx=document.createElement("canvas").getContext("2d")
        ctx.font=getComputedStyle(seletor).font
        const cabem=[...seletor.options].every(o=>ctx.measureText(o.text).width+16<=seletor.clientWidth)
        return [pontos,horizontal,seletor.offsetHeight,document.documentElement.scrollWidth-innerWidth,cabem]
      })
      console.log(width,tema,fonte,medidas)
      if(process.env.CAPTURAS){
        await p.locator(".copia-local select").evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}))
        await p.screenshot({path:process.env.CAPTURAS+"/copia-"+width+"-"+tema+"-"+fonte+".png"})
      }
      assert.deepEqual(medidas.slice(0,2),[44,44])
      assert.ok(medidas[2]>=44)
      assert.equal(medidas[3],0)
      assert.ok(medidas[4])
      await p.keyboard.press("Tab")
      await p.keyboard.press("Tab")
      assert.equal(await p.evaluate(()=>document.activeElement.textContent),"Cancelar")
      await p.keyboard.press("Space")
      await p.waitForFunction(()=>document.activeElement===document.querySelector("input[type=file]")&&!document.activeElement.value)
    }
    await ctx.close()
  }
  for(const chave of ["anestesio:leitor:v1:x","anestesio:livros:favoritos","anestesio:livros:lidos","anestesio:livros:leituras","anestesio:perfil:v1","anestesio:flashcards:v1"]){
   const c=await chrome.newContext({serviceWorkers:"block"})
   const t=await abrir(c,a),par=await abrir(c)
   const previa=await exportar(t)
   const conteudo=JSON.stringify(previa)
   await t.locator("input[type=file]").setInputFiles({name:"antiga.json",mimeType:"application/json",buffer:Buffer.from(conteudo)})
   const confirmar=t.getByRole("button",{name:"Unir ao meu histórico"})
   await confirmar.waitFor()
   await par.evaluate(k=>{
    if(k==="anestesio:perfil:v1")localStorage.setItem(k,JSON.stringify({nome:"",etapa:"",prova:""}))
    else localStorage.removeItem(k)
    if(k==="anestesio:livros:leituras")localStorage.removeItem("anestesio:leitor:v1:x:pos")
   },chave)
   const editado=await estado(par)
   await confirmar.click()
   assert.match(await t.getByRole("alert").innerText(),/mudaram/)
   await t.reload()
   const depois=await exportar(t)
   assert.deepEqual(await estado(t),editado,chave+" voltou sem autorização")
   assert.notDeepEqual({...depois,exportadoEm:null},{...previa,exportadoEm:null})
   await importar(t,conteudo)
   assert.deepEqual((await estado(t))[chave],a[chave])
   await c.close()
  }
  console.log("6 exclusões durante a prévia, reabertura e restauração intencional OK")
  const texto=JSON.stringify(arquivo)
  const ctx=await chrome.newContext({serviceWorkers:"block"})
  const p=await abrir(ctx,b)
  for(const invalido of [texto.slice(0,-3),JSON.stringify({...arquivo,notas:undefined}),JSON.stringify({...arquivo,estudo:{...arquivo.estudo,posicoes:null}})]){
   await importar(p,invalido,false);assert.deepEqual(await estado(p),b)
  }
  console.log("incompletos OK")
  await p.setViewportSize({width:320,height:900})
  await p.evaluate(()=>{document.querySelector("#app").className="cad-backup";document.body.className="cad"})
  for(const path of ["src/estilo.css","src/treino/minha-pagina.css"])await p.addStyleTag({path})
  const nome="x".repeat(100)+".json"
  const selecionar=()=>p.locator("input[type=file]").setInputFiles({name:nome,mimeType:"application/json",buffer:Buffer.from(texto)})
  await selecionar()
  await p.locator(".copia-local__nome").waitFor()
  assert.equal(await p.locator(".copia-local__nome").textContent(),nome)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert(await p.locator(".copia-local :is(button,input[type=file])").evaluateAll(itens=>
   itens.length===4&&itens.every(e=>e.offsetHeight>=44)))
  for(const width of [390,1440])for(const tema of ["claro","escuro"]){
   await p.setViewportSize({width,height:width===390?844:900})
   await p.evaluate(t=>document.documentElement.dataset.tema=t,tema)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
   if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/cop"+width+tema+".png"})
  }
  await p.getByRole("button",{name:"Cancelar"}).click()
  await p.waitForFunction(()=>document.querySelector('input[type=file]').files.length===0)
  assert.deepEqual(await estado(p),b)
  await importar(p,texto)
  const resultado=await estado(p)
  assert.deepEqual(resultado["anestesio:estudo:v1"].favoritas,["y","x"])
  const alvos=Object.keys(resultado).filter(k=>JSON.stringify(resultado[k])!==JSON.stringify(b[k]))
  assert.equal(alvos.length,11)
  assert.equal(resultado["anestesio:estudo:v1"].historico.length,2)
  assert.deepEqual(resultado["anestesio:livros:favoritos"],["y","x"])
  assert.equal(resultado["anestesio:flashcards:v1:pessoais"].length,1)
  assert.equal(resultado["anestesio:leitor:v1:y:pos"],"b2")
  assert.equal(resultado["anestesio:leitor:v1:x:pos"],"b1")
  await importar(p,texto)
  assert.deepEqual(await estado(p),resultado)
  await p.close()
  const nova=await abrir(ctx)
  assert.deepEqual(await estado(nova),resultado)
  console.log("repetir OK")
  await ctx.close()
  for(const chave of alvos){
   const c=await chrome.newContext({serviceWorkers:"block"})
   const t=await abrir(c,b)
   const anterior=await exportar(t)
   await t.evaluate(k=>{
    window.eventos=0
    for(const evento of ["anestesio:flashcards","anestesio:cartoes-pessoais","anestesio:perfil-alterado","anestesio:alteracao"])window.addEventListener(evento,()=>window.eventos++)
    const salvar=Storage.prototype.setItem
    Storage.prototype.setItem=function(nome,v){
     if(nome===k){Storage.prototype.setItem=salvar;throw new DOMException("X","QuotaExceededError")}
     return salvar.call(this,nome,v)
    }
   },chave)
   await importar(t,texto)
   const apos=await estado(t)
   assert.equal(await t.getByRole("alert").count(),1)
   assert.equal(await t.evaluate(()=>window.eventos),0)
   assert.deepEqual(apos,b)
   const outra=await exportar(t)
   assert.deepEqual({...outra,exportadoEm:null},{...anterior,exportadoEm:null})
   await t.getByRole("button",{name:"Unir ao meu histórico"}).click()
   await t.waitForFunction(()=>document.querySelector('details:first-of-type [role=status]')?.textContent.includes("integrada"))
   assert.deepEqual(await estado(t),resultado)
   assert.equal(await t.evaluate(()=>window.eventos),4)
   await t.reload()
   assert.deepEqual(await estado(t),resultado)
   await c.close()
  }
  console.log(alvos.length,"recusas e novas tentativas OK")
  for(const alteracao of ["nota","ritmo"]){
   const c=await chrome.newContext({serviceWorkers:"block"})
   const t=await abrir(c,b),outra=await abrir(c)
   await t.locator("input[type=file]").setInputFiles({name:"x.json",mimeType:"application/json",buffer:Buffer.from(texto)})
   const confirmar=t.getByRole("button",{name:"Unir ao meu histórico"})
   await confirmar.waitFor()
   await outra.evaluate(alvo=>{
    if(alvo==="ritmo")localStorage.setItem("anestesio:ritmo:v1",JSON.stringify({minutos:45}))
    else{
     const local=JSON.parse(localStorage.getItem("anestesio:estudo:v1"))
     local.notas.x="Z"
     localStorage.setItem("anestesio:estudo:v1",JSON.stringify(local))
    }
   },alteracao)
   const antes=await estado(outra)
   await confirmar.click()
   await t.getByRole("alert").waitFor()
   assert.deepEqual(await estado(t),antes)
   await c.close()
  }
  console.log("alterações em outra aba OK")
  for(const modo of ["recusa","concorrente","ilegível"]){
   const ctx=await chrome.newContext({serviceWorkers:"block"})
   const aba=await abrir(ctx,b)
   await aba.evaluate(m=>{
    if(m==="ilegível"){localStorage.setItem("anestesio:flashcards:v1","{");return}
    const gravar=Storage.prototype.setItem
    const remover=Storage.prototype.removeItem
    Storage.prototype.setItem=function(k,v){
     if(k==="anestesio:estudo:v1"){
      if(m==="concorrente")gravar.call(this,"anestesio:livros:favoritos",'["z"]')
      throw Error()
     }
     gravar.call(this,k,v)
    }
    Storage.prototype.removeItem=function(k){
     if(m==="recusa"&&k==="anestesio:perfil:v1")throw Error()
     remover.call(this,k)
    }
   },modo)
   await importar(aba,texto)
   const aviso=await aba.getByRole("alert").innerText()
   if(modo==="ilegível"){
    assert.match(aviso,/conferir/)
    assert.equal(await aba.evaluate(()=>localStorage.getItem("anestesio:flashcards:v1")),"{")
   }else{
    assert.match(aviso,/desfazer/)
    assert.deepEqual(await estado(aba),modo==="recusa"?{...b,"anestesio:perfil:v1":a["anestesio:perfil:v1"]}:{...b,"anestesio:livros:favoritos":["z"]})
   }
   await ctx.close()
  }
  console.log("reversão recusada, gravação concorrente e leitura inválida OK")
  const legado=await chrome.newContext({serviceWorkers:"block"})
  const t=await abrir(legado,b)
  await importar(t,JSON.stringify({aplicativo:arquivo.aplicativo,versao:1,...dados("x")}))
  assert.deepEqual(await estado(t),{...b,"anestesio:estudo:v1":resultado["anestesio:estudo:v1"]})
  await legado.close()
  console.log("cópia anterior OK")
 }finally{await chrome.close()}
})().catch(e=>{console.error(e.message.slice(0,150));process.exitCode=1})
