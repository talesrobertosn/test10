const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base="http://localhost:"+(process.env.PORTA||5196)

async function conferir(b,width,tema){
  const p=await b.newPage({viewport:{width,height:width===1440?900:844},deviceScaleFactor:2,hasTouch:width<640,reducedMotion:"reduce",serviceWorkers:"block"})
  p.setDefaultTimeout(12000)
  await p.addInitScript(t=>{
    localStorage.setItem("anestesio:tema",t==="noite"?"escuro":"claro")
    localStorage.setItem("anestesio:leitor:visual:v2",JSON.stringify({tema:t}))
  },tema)
  // Só marcadores neutros. A prévia e o corte são calculados pelo leitor.
  const livro={id:"z",arquivo:"z.json",titulo:"Z",area:"X",subtemas:[],referencias:["X"],
    secoes:[{id:"b0",titulo:"X",nivel:2}],abertura:{partes:1,blocos:8},minutos:1,palavras:12,volume:1,cor:"#12766C"}
  const texto="# Z\n\n## X\n\n"+"Z\n\n".repeat(8)+"| X | Y [[Fonte A]] | Z [[Fonte B]] |\n|---|---|---|\n| A | B | C |\n\n| X | Y | Z |\n|---|---|---|\n| A | B | C |\n\n"+"Z\n\n".repeat(100)+"ZZ_FINAL"
  await p.route("**/*",async r=>{
    const u=new URL(r.request().url())
    if(u.origin!==base||r.request().method()!=="GET")return r.abort()
    if(u.pathname.startsWith("/leituras/indice"))return r.fulfill({json:{livros:[livro]}})
    if(u.pathname==="/leituras/z.json")return r.fulfill({json:{texto,referencias:[]}})
    if(u.pathname.startsWith("/provas/"))return r.abort()
    return r.continue()
  })
  await p.goto(base+"/resumos/z/")
  const corte=p.locator(".lr .corte-conta")
  await corte.waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const alvos=p.locator(".te-tabela thead button.te-curta")
  await alvos.first().waitFor({state:"attached"})
  assert.equal(await alvos.count(),2)
  assert.equal(await p.locator('td[data-rotulo*="[["]').count(),0)
  if(width===1440){
    await alvos.first().locator("..").evaluate(e=>e.scrollIntoView({block:"center"}))
    assert.equal(await alvos.first().isVisible(),false)
    assert.equal(await p.locator("thead cite.te-fonte:visible").count(),2)
    if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/tabela-"+width+"-"+tema+".png"})
  }else for(const [i,letra] of ["A","B"].entries()){
    const alvo=alvos.nth(i)
    await alvo.waitFor({state:"attached",timeout:4000})
    await alvo.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}))
    for(const espera of [0,450]){
      await p.waitForTimeout(espera)
      const m=await alvo.evaluate(e=>{
        const r=e.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
        const pontos=vertical=>Array.from({length:44},(_,i)=>i-21.5).filter(d=>
          e.contains(document.elementFromPoint(x+(vertical?0:d),y+(vertical?d:0)))).length
        return [pontos(true),pontos(false),getComputedStyle(e.closest("thead")).clip]
      })
      assert.deepEqual(m,[44,44,"auto"])
    }
    const simples=p.locator(".te-tabela thead").nth(1)
    assert.equal(await simples.evaluate(e=>getComputedStyle(e).clip!=="auto"),width<=640)
    assert.equal(await p.getByText("ZZ_FINAL",{exact:true}).count(),0)
    assert(await p.locator(".lr-rolagem").evaluate(e=>e.scrollWidth===e.clientWidth))
    await alvo.focus()
    await p.keyboard.press("Shift+Tab")
    await p.keyboard.press("Tab")
    assert(await alvo.evaluate(e=>e===document.activeElement))
    if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/tabela-"+width+"-"+tema+".png"})
    const fechar=async()=>{
      const dialog=p.locator(".te-referencia[open]")
      await dialog.waitFor({timeout:3500})
      assert((await dialog.innerText()).includes("Fonte "+letra))
      await p.keyboard.press("Escape")
      await dialog.waitFor({state:"detached"})
    }
    await p.keyboard.press("Enter")
    await fechar()
    if(width<640){
      await alvo.tap()
      await fechar()
    }
  }
  assert(await corte.isVisible())
  console.log(width,tema,"OK")
  await p.close()
}
;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try{for(const w of [390,320,1440])for(const tema of ["claro","noite"])await conferir(b,w,tema)}
  finally{await b.close()}
})().catch(e=>{console.error(e.message.slice(0,180));process.exitCode=1})
