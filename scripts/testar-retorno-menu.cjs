const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const origem=process.argv[2]||"http://localhost:5186"

async function teste(b,tema,width) {
  const p=await b.newPage({viewport:{width,height:844},hasTouch:width===390,serviceWorkers:"block",reducedMotion:"reduce"})
  try {
    await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
    await p.goto(origem+"/")
    const botao=p.locator("button.navegacao-mobile__menu:visible,button.nav-link--menu:visible").last()
    const dialogo=p.locator("dialog.pt--janela[open]")
    const trocar=()=>p.setViewportSize({width:p.viewportSize().width===390?1440:390,height:844})
    const conferir=async alvo=>{
      await dialogo.waitFor({state:"detached"})
      await alvo.evaluate(el=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
      assert(await alvo.evaluate(el=>document.activeElement===el&&el.offsetWidth>0))
    }
    await botao.press("Enter")
    await dialogo.waitFor()
    await trocar()
    await p.keyboard.press("Escape")
    await conferir(botao)
    if(process.env.PRINTS)await p.screenshot({path:process.env.PRINTS+"/menu-"+p.viewportSize().width+tema+".png"})
    const fixo=p.locator("a.pular").first()
    await fixo.focus()
    await p.keyboard.press("Control+k")
    await dialogo.waitFor()
    await trocar()
    await p.keyboard.press("Escape")
    await conferir(fixo)
    if(width===390)await botao.tap()
    else await botao.click()
    await dialogo.locator(".pt-fechar").click()
    await conferir(botao)
    console.log(width,tema,"OK")
  }finally{await p.close()}
}
;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try{for(const tema of ["claro","escuro"])for(const width of [390,1440])await teste(b,tema,width)}
  finally{await b.close()}
})()
