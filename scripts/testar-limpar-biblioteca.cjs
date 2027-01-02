const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base=process.argv[2]||"http://localhost:5186"
;(async()=>{
 const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{
  for(const width of [390,1440]) for(const tema of ["claro","escuro"]){
   const p=await b.newPage({viewport:{width,height:844},reducedMotion:"reduce",serviceWorkers:"block"})
   await p.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
   await p.route("**/*",r=>r.request().method()==="GET"&&new URL(r.request().url()).origin===base?r.continue():r.abort())
   await p.goto(base+"/resumos/")
   const campo=p.locator(".bb-busca input")
   await campo.fill("zzcontrole000")
   const limpar=p.locator(".bb-vazio button")
   await limpar.waitFor({timeout:10000})
   await p.keyboard.press("Escape")
   await limpar.focus()
   await p.keyboard.press("Enter")
   await limpar.waitFor({state:"detached",timeout:3000})
   assert.equal(await campo.inputValue(),"")
   assert.equal(await p.evaluate(()=>document.activeElement.tagName),"INPUT")
   assert.ok(await campo.evaluate(e=>e===document.activeElement))
   console.log(width,tema,"busca")
   await p.close()
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
