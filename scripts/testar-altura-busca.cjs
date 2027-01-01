// Chrome no Mac. Pode conferir a versão publicada passando a origem como argumento.
const { chromium } = require("playwright")
const assert = require("node:assert/strict")
const origem = process.argv[2] || "http://localhost:5186"

async function testar(browser, width, tema) {
  const p = await browser.newPage({viewport:{width,height:844}, reducedMotion:"reduce", serviceWorkers:"block"})
  try {
    await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
    await p.goto(origem+"/resumos/")
    const campo=p.locator(".bb-busca input")
    const altura=async height=>{
      await p.setViewportSize({width,height})
      await p.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
    }
    const centro=()=>campo.evaluate(e=>e.scrollIntoView({block:"center",behavior:"instant"}))
    const posicao=()=>p.evaluate(()=>scrollY)
    const visivel=()=>campo.evaluate(e=>{
      const r=e.getBoundingClientRect()
      return e===document.activeElement && r.top>=0 && r.bottom<=innerHeight &&
        document.elementFromPoint(r.x+10,r.y+10)===e
    })
    await campo.fill("anest")
    await p.locator(".bb-sug [role=option]").first().waitFor()
    await p.evaluate(()=>document.fonts.ready)
    await campo.press("ArrowDown")
    const ativa=await campo.getAttribute("aria-activedescendant")
    assert(ativa)
    await centro()
    await altura(320)
    assert(await visivel(),width+" "+tema)
    assert.equal(await campo.getAttribute("aria-activedescendant"),ativa)
    assert(await p.evaluate(id=>{
      const opcao=document.getElementById(id)
      if(opcao?.getAttribute("aria-selected")!=="true")return false
      const r=opcao.getBoundingClientRect()
      return opcao.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    },ativa))
    if(process.env.PRINTS)await p.screenshot({path:process.env.PRINTS+"/busca-"+width+tema+".png"})
    await campo.press("Escape")
    assert.equal(await campo.getAttribute("aria-expanded"),"false")
    assert.equal(await campo.inputValue(),"anest")
    assert(await visivel())
    await campo.press("Escape")
    assert.equal(await campo.inputValue(),"")
    assert(await visivel())
    await centro()
    const inicio=await posicao()
    await altura(350)
    assert.equal(await posicao(),inicio)
    await altura(844)
    await campo.blur()
    await centro()
    const semFoco=await posicao()
    await altura(320)
    assert.equal(await posicao(),semFoco)
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    console.log(width,tema,"OK")
  } finally {await p.close()}
}

;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try {
    for(const width of [320,390,641,1440])for(const tema of ["claro","escuro"])await testar(b,width,tema)
  } finally {await b.close()}
})()
