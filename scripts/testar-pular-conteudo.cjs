const { chromium } = require("playwright")
const assert = require("node:assert/strict")
const origem = process.argv[2] || "http://localhost:5186"

async function conferir(browser, largura, tema, caminho) {
  const pagina = await browser.newPage({
    viewport: {width: largura, height: 844}, deviceScaleFactor: 2,
    reducedMotion: "reduce", serviceWorkers: "block"
  })
  try {
    await pagina.addInitScript(t => localStorage.setItem("anestesio:tema", t), tema)
    await pagina.goto(origem + caminho)
    const atalho = pagina.locator("a.pular")
    await atalho.waitFor({state:"attached"})
    await pagina.locator(".cabecalho").waitFor()
    await pagina.evaluate(() => document.fonts.ready)
    await pagina.keyboard.press("Tab")
    await pagina.waitForSelector("a.pular:focus", {timeout: 3000})
    const medir = () => atalho.evaluate(a => {
      const r = a.getBoundingClientRect()
      const x = r.left + r.width / 2, y = r.top + r.height / 2
      let pontos = 0
      for (let i = -21.5; i < 22; i++) {
        if (a.contains(document.elementFromPoint(x,y+i))) pontos++
      }
      const faixa = [r.left+3,x,r.right-3].every(px => a.contains(document.elementFromPoint(px,y)))
      return {pontos, faixa, altura:r.height, largura:r.width, dentro:r.left>=0 && r.right<=innerWidth,
        semRolagem:document.documentElement.scrollWidth<=innerWidth}
    })
    const r = await medir()
    console.log(largura, tema, caminho, r.pontos, r.altura, r.faixa)
    if (process.env.PRINTS) await pagina.screenshot({
      path: process.env.PRINTS+"/pular-"+largura+"-"+tema+(caminho==="/"?"-inicio":"-resumos")+".png"
    })
    assert(r.faixa && r.pontos===44 && r.altura>=44 && r.largura>=44 && r.dentro && r.semRolagem)
    await pagina.keyboard.press("Tab")
    assert(!await atalho.evaluate(a => a===document.activeElement))
    await pagina.keyboard.press("Shift+Tab")
    assert(await atalho.evaluate(a => a===document.activeElement))
    assert.deepEqual(await medir(), r)
    const url = pagina.url()
    await pagina.keyboard.press("Enter")
    await pagina.waitForSelector("#conteudo:focus", {timeout:3000})
    assert.equal(url,pagina.url())
    assert(await atalho.evaluate(a => a.getBoundingClientRect().right<0))
  } finally {
    await pagina.close()
  }
}

;(async () => {
  const browser = await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try {
    for (const largura of [1440,390,320])
      for (const tema of ["claro","escuro"])
        for (const caminho of ["/","/resumos/"]) await conferir(browser,largura,tema,caminho)
  } finally { await browser.close() }
})().catch(erro => { console.error(erro); process.exitCode=1 })
