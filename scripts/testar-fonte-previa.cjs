// Vite com --mode servidor-local e VITE_LIMITES_HABILITADOS=true, ou a origem publicada. Perfil sem conta.
const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base=process.argv[2]||"http://localhost:5196"

async function conferir(b,width,tema){
  const p=await b.newPage({viewport:{width,height:width===1440?900:844},deviceScaleFactor:2,hasTouch:width<640,reducedMotion:"reduce",serviceWorkers:"block"})
  p.setDefaultTimeout(12000)
  await p.addInitScript(t=>{
    localStorage.setItem("anestesio:tema",t==="noite"?"escuro":"claro")
    localStorage.setItem("anestesio:leitor:visual:v2",JSON.stringify({tema:t}))
  },tema)
  await p.goto(base+"/resumos/anestesia-em-cirurgia-abdominal/")
  const corte=p.locator(".lr .corte-conta")
  await corte.waitFor()
  await p.evaluate(()=>document.fonts.ready)
  const fonte=p.locator(".lr .te-curta").last()
  await corte.evaluate(e=>e.scrollIntoView({block:"center"}))
  await p.waitForTimeout(250)
  const m=await fonte.evaluate(e=>{
    const r=e.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2
    const atinge=(x,y)=>e.contains(document.elementFromPoint(x,y))
    const contar=vertical=>Array.from({length:44},(_,i)=>i-21.5).filter(d=>atinge(x+(vertical?0:d),y+(vertical?d:0))).length
    const leitor=e.closest(".lr"),rolagem=leitor.querySelector(".lr-rolagem"),fim=leitor.querySelector(".corte-conta")
    return {aberta:!!e.closest("[data-bloco]")&&!!(e.compareDocumentPosition(fim)&Node.DOCUMENT_POSITION_FOLLOWING),
      horizontal:contar(false),vertical:contar(true),largura:r.width,x,y,
      excesso:Math.max(document.documentElement.scrollWidth-innerWidth,rolagem.scrollWidth-rolagem.clientWidth)}
  })
  console.log(width,tema,m)
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/Fonte-"+width+"-"+tema+".png"})
  assert(m.aberta)
  assert.equal(m.excesso,0)
  if(width<=640){
    assert.equal(m.vertical,44)
    assert.equal(m.horizontal,44)
    await p.touchscreen.tap(m.x,m.y+20)
    const dialog=p.locator(".te-referencia[open]")
    await dialog.waitFor()
    await p.keyboard.press("Escape")
    await dialog.waitFor({state:"hidden"})
    await fonte.focus()
    await p.keyboard.press("Enter")
    await dialog.waitFor()
    // Força a reabertura no mesmo turno, antes de close chegar à página.
    await fonte.evaluate(el=>{
      const caixa=document.querySelector(".te-referencia[open]")
      caixa.close()
      el.click()
    })
    await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
    assert.equal(await dialog.count(),1)
    await dialog.getByText("Fechar",{exact:true}).click()
    await dialog.waitFor({state:"hidden"})
  }else{
    assert.equal(m.largura,0)
    assert(await p.locator(".lr .te-fonte").last().isVisible())
  }
  assert(await corte.locator(".corte-conta__cartao").isVisible())
  assert.equal(await p.locator(".lr .lr-fim").count(),0)
  await p.close()
}
;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try{for(const w of [390,320,1440])for(const tema of ["claro","noite"])await conferir(b,w,tema)}
  finally{await b.close()}
})()
