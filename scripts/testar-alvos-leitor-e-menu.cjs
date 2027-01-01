const { chromium } = require("playwright")
const assert = require("node:assert/strict")
const origem = process.argv[2] || "http://localhost:5186"
async function testar(browser, largura, tema) {
  const inicio = largura === 1440
  const tela = await browser.newPage({
    viewport:{width:largura,height:inicio?900:844},serviceWorkers:"block",
    deviceScaleFactor:2,hasTouch:!inicio,reducedMotion:"reduce"
  })
  try {
    await tela.addInitScript(t=>{
      localStorage.setItem("anestesio:tema",t)
      localStorage.setItem("anestesio:leitor:visual:v2",JSON.stringify({tema:t==="claro"?t:"noite"}))
    },tema)
    const seletor=inicio?".nav-link.trilho__mais,.nav-link--menu":".lr button.te-curta,.lr button.te-questao"
    await tela.goto(origem+(inicio?"/":"/resumos/anestesia-em-cirurgia-toracica/"))
    await tela.locator(seletor).first().waitFor()
    await tela.evaluate(()=>document.fonts.ready)
    await tela.waitForTimeout(800)
    const resultado=await tela.evaluate(sel=>{
      const controles=[...document.querySelectorAll(sel)].filter(el=>el.offsetWidth)
      const erros=[]
      for(const [i,el] of controles.entries()){
        el.scrollIntoView({block:"center",behavior:"instant"})
        const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2
        let h=0,v=0
        for(let d=-21.5;d<22;d++){
          if(el.contains(document.elementFromPoint(x+d,y)))h++
          if(el.contains(document.elementFromPoint(x,y+d)))v++
        }
        if(v<44||h<44)erros.push([i,el.className,h,v])
      }
      const pagina=document.querySelector(".lr-rolagem")||document.documentElement
      return {n:controles.length,erros,excesso:pagina.scrollWidth-pagina.clientWidth}
    },seletor)
    console.log(largura,tema,resultado.n,resultado.erros.slice(0,6),resultado.excesso)
    const botao=tela.locator(inicio?".trilho__mais":"button.te-curta").first()
    if(!inicio)await botao.evaluate(el=>el.scrollIntoView({block:"center",behavior:"instant"}))
    if(process.env.CAPTURAS)await tela.screenshot({path:process.env.CAPTURAS+"/Toque-"+largura+"-"+tema+".png"})
    await botao.scrollIntoViewIfNeeded();await botao.focus()
    await botao.press("Enter")
    if(inicio) {
      await tela.locator('.trilho__mais[aria-expanded="false"]').waitFor()
      await botao.press("Enter")
      await tela.locator('.trilho__mais[aria-expanded="true"]').waitFor()
      const menu=tela.locator(".nav-link--menu")
      await menu.press("Enter")
      await tela.locator('.nav-link--menu[aria-expanded="true"]').waitFor()
      await tela.locator("dialog.pt--janela[open]").waitFor()
      await tela.keyboard.press("Escape")
      await tela.locator('.nav-link--menu[aria-expanded="false"]').waitFor()
    }else{
      await tela.locator(".te-referencia[open]").waitFor()
      await tela.keyboard.press("Escape")
    }
    assert(inicio?resultado.n===2:resultado.n>2)
    assert.equal(resultado.excesso,0)
    return resultado.erros.length
  }finally{await tela.close()}
}
;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try{
    let falhas=0
    for(const w of [1440,390,320])for(const tema of ["claro","escuro"])falhas+=await testar(b,w,tema)
    assert.equal(falhas,0)
  }finally{await b.close()}
})()
