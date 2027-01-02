const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base="http://localhost:"+(process.env.PORTA||5186)

// Vite local e perfis descartáveis. Nenhum pedido sai do servidor de testes.
async function conferir(b,width,tema,modo="rolagem"){
  const ctx=await b.newContext({viewport:{width,height:width===1440?900:844},deviceScaleFactor:2,hasTouch:width<640,reducedMotion:"reduce",serviceWorkers:"block"})
  const p=await ctx.newPage()
  p.setDefaultTimeout(12000)
  await p.addInitScript(({t,modo})=>{
    localStorage.setItem("anestesio:tema",t==="noite"?"escuro":"claro")
    localStorage.setItem("anestesio:leitor:visual:v2",JSON.stringify({tema:t,fonte:28,modo}))
  },{t:tema,modo})
  // Só marcadores neutros. O cache do histórico precisa preservar a página do leitor.
  const livro={id:"z",arquivo:"z.json",titulo:"Z",area:"X",subtemas:[],referencias:["X"],
    secoes:[{id:"b0",titulo:"X",nivel:2}],abertura:{partes:1,blocos:8},minutos:1,palavras:12,volume:1,cor:"#12766C"}
  let texto="# Z\n\n## X\n\n"+"X\n\n".repeat(100)
  if(modo==="rolagem")texto=texto.split("\n\n").map((v,i)=>i===11?"X ".repeat(1600):v).join("\n\n")
  await p.route("**/*",async r=>{
    const u=new URL(r.request().url())
    if(u.origin!==base||r.request().method()!=="GET")return r.abort()
    if(u.pathname==="/fora")return r.fulfill({contentType:"text/html",body:"X"})
    if(u.pathname.startsWith("/leituras/indice"))return r.fulfill({json:{livros:[livro]}})
    if(u.pathname==="/leituras/z.json")return r.fulfill({json:{texto,referencias:[]}})
    if(u.pathname.startsWith("/provas/"))return r.fulfill({json:{provas:[],itens:[],temas:{}}})
    return r.continue()
  })
  await p.goto(base+"/#/resumos/z?bloco=b10")
  await p.waitForSelector(".lr [data-bloco=b75]",{state:"attached"})
  await p.evaluate(()=>document.fonts.ready)
  await p.waitForFunction(()=>!!localStorage["anestesio:leitor:v1:z:pos"])
  const outra=await ctx.newPage()
  await outra.route("**/*",r=>r.fulfill({contentType:"text/html",body:"X"}))
  await outra.goto(base+"/fora")
  await p.bringToFront()
  const vis="anestesio:leitor:visual:v2",mar="anestesio:leitor:v1:z"
  const falhar=k=>p.evaluate(k=>{
    const set=Storage.prototype.setItem
    Storage.prototype.setItem=function(key,v){
      if(key===k){Storage.prototype.setItem=set;throw new DOMException("Quota","QuotaExceededError")}
      return set.call(this,key,v)
    }
  },k)
  const repetir=()=>p.getByRole("button",{name:"Tentar de novo"}).click()
  await falhar(vis)
  await p.locator('[data-guia="lr-aparencia"]').click()
  await p.getByLabel("Diminuir a letra").click()
  await p.keyboard.press("Escape")
  await outra.evaluate(k=>localStorage[k]=JSON.stringify({...JSON.parse(localStorage[k]),espaco:1.95}),vis)
  await repetir()
  const v=await outra.evaluate(k=>JSON.parse(localStorage[k]),vis)
  await falhar(mar)
  await p.locator('[data-guia="lr-marcar"]').click()
  await outra.evaluate(k=>localStorage[k]=JSON.stringify([{id:"outra",nota:"X",ancora:{capitulo:"z",versao:1,prefixo:"",sufixo:"",trechos:[{bloco:"b1",inicio:0,fim:1,exato:"X"}]},cor:"verde",criadaEm:1}]),mar)
  await repetir()
  const m=await outra.evaluate(k=>JSON.parse(localStorage[k]),mar)
  console.log(width,tema,v.fonte,v.espaco,m.length)
  assert.equal(v.fonte,27);assert.equal(v.espaco,1.95)
  assert.equal(m.length,2);assert(m.some(x=>x.id==="outra"))
  // A outra aba altera o próprio marcador enquanto a remoção aguarda nova tentativa.
  await falhar(mar)
  await p.locator('[data-guia="lr-marcar"]').click()
  await outra.evaluate(k=>{
    const lista=JSON.parse(localStorage[k])
    localStorage[k]=JSON.stringify(lista.filter(x=>x.id!=="outra").map(x=>({...x,nota:"Y"})))
  },mar)
  await repetir()
  const final=await outra.evaluate(k=>JSON.parse(localStorage[k]),mar)
  assert.equal(final.length,1)
  assert.equal(final[0].nota,"Y")
  await ctx.close()
}
;(async()=>{
 const b=await chromium.launch({ignoreDefaultArgs:["--disable-back-forward-cache"],executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{
   for(const width of [390,1440])for(const tema of ["claro","noite"])
     await conferir(b,width,tema,tema==="claro"?"rolagem":"paginas")
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
