// Chrome no Mac, com origem local ou publicada como primeiro argumento.
const { chromium } = require("playwright")
const assert = require("node:assert/strict")
const base = process.argv[2] || "http://localhost:5186"

async function testar(browser, width, tema) {
  const pagina = await browser.newPage({
    viewport: { width, height: width === 1440 ? 900 : 844 },
    hasTouch: width < 1440, deviceScaleFactor: 2, reducedMotion: "reduce", serviceWorkers: "block",
  })
  pagina.setDefaultTimeout(12000)
  await pagina.addInitScript(t => localStorage.setItem("anestesio:tema", t), tema)
  await pagina.goto(base + "/resumos/")
  const campo = pagina.locator(".bb-busca input")
  const limpar = pagina.getByRole("button", {name:"Limpar a busca", exact:true})
  const fileiras = pagina.locator(".bbc-fileira")
  await fileiras.first().waitFor()
  await pagina.evaluate(() => document.fonts.ready)
  const total = await fileiras.count()
  assert.equal(await limpar.count(), 0)
  await campo.fill("zzbusca")
  await limpar.waitFor()
  await fileiras.first().waitFor({state:"hidden"})
  await limpar.evaluate(e => e.scrollIntoView({block:"center"}))
  const medidas = await limpar.evaluate(e => {
    const r = e.getBoundingClientRect()
    const x = r.left + r.width/2, y = r.top + r.height/2
    const pontos = [[-21,0],[21,0],[0,-21],[0,21]]
    return {
      largura:r.width, altura:r.height,
      ativo:pontos.every(([dx,dy]) => e.contains(document.elementFromPoint(x+dx,y+dy))),
      separado:e.parentElement.querySelector("input").getBoundingClientRect().right <= r.left,
      lateral:document.documentElement.scrollWidth - innerWidth,
    }
  })
  console.log(width, tema, JSON.stringify(medidas))
  assert(medidas.largura>=44 && medidas.altura>=44 && medidas.ativo && medidas.separado)
  assert.equal(medidas.lateral, 0)
  if(process.env.CAPTURAS) await pagina.screenshot({path:process.env.CAPTURAS+"/"+width+"-"+tema+".png"})
  if(width < 1440) await limpar.tap()
  else {
    await campo.press("Tab")
    assert(await limpar.evaluate(e => e.matches(":focus-visible")))
    await limpar.press("Enter")
  }
  await limpar.waitFor({state:"detached"})
  await fileiras.first().waitFor()
  assert.equal(await fileiras.count(), total)
  assert.equal(await campo.inputValue(), "")
  assert(await campo.evaluate(e => document.activeElement===e))
  assert.equal(await campo.getAttribute("aria-expanded"), "false")
  await pagina.close()
}

;(async()=>{
  const browser=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try {
    for(const width of [390,320,1440]) for(const tema of ["claro","escuro"]) await testar(browser,width,tema)
  } finally { await browser.close() }
})().catch(e=>{console.error(e);process.exitCode=1})
