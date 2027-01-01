// Origem local com --mode servidor-local ou domínio publicado. Perfil novo, sem sessão.
const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base=process.argv[2]||"http://localhost:5196"
async function conferir(browser,width,tema){
  const p=await browser.newPage({viewport:{width,height:844},hasTouch:true,deviceScaleFactor:2,reducedMotion:"reduce",serviceWorkers:"block"})
  p.setDefaultTimeout(12000)
  await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
  await p.goto(base+"/#/admin")
  const porta=p.locator("main.pn-porta")
  await porta.getByText("Acesso restrito",{exact:true}).waitFor()
  await p.evaluate(()=>document.fonts.ready)
  assert.equal(await p.locator(".pn-lateral,.pn-barra,.gx-agora").count(),0)
  const entrar=porta.getByRole("link",{name:"Entrar com a conta de administrador"})
  const voltar=porta.getByRole("link",{name:"Voltar ao início"})
  await entrar.focus()
  await p.keyboard.press("Tab")
  assert(await voltar.evaluate(e=>e===document.activeElement&&e.matches(":focus-visible")))
  const medidas=await porta.locator("a").evaluateAll(links=>links.map(e=>{
    const r=e.getBoundingClientRect()
    const teste=vertical=>Array.from({length:44},(_,i)=>i-21.5).filter(d=>e.contains(document.elementFromPoint(
      r.x+r.width/2+(vertical?0:d),r.y+r.height/2+(vertical?d:0)))).length
    return [teste(true),teste(false)]
  }))
  console.log(width,tema,medidas)
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/Porta-"+width+"-"+tema+".png"})
  assert(medidas.flat().every(n=>n===44))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  await p.keyboard.press("Enter")
  await p.waitForURL(url=>!url.hash.includes("admin"))
  await p.close()
}
;(async()=>{
  const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
  try{for(const w of [320,390,720,1440])for(const tema of ["claro","escuro"])await conferir(b,w,tema)}
  finally{await b.close()}
})()
