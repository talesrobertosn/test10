// Rode com Playwright e Chrome no Mac. Informe a origem do Vite ou do site público.
const {chromium}=require("playwright")
const assert=require("node:assert/strict")
const base=process.argv[2]||"http://localhost:5186"
;(async()=>{
 const browser=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{
 for(const width of [390,1440])for(const tema of ["claro","noite"]){
  const p=await browser.newPage({viewport:{width,height:width===390?844:900},deviceScaleFactor:2,hasTouch:width===390,reducedMotion:"reduce",serviceWorkers:"block"})
  await p.addInitScript(t=>{
    if(!localStorage.getItem("anestesio:tema"))localStorage.setItem("anestesio:tema",t==="noite"?"escuro":"claro")
    localStorage.setItem("anestesio:leitor:visual:v2",JSON.stringify({tema:t}))
  },tema)
  p.setDefaultTimeout(12000)
  for(const [url,campos] of [["resumos/",[".bbc-filtro",".bbc-fileira__tudo"]],["resumos/anestesia-em-cirurgia-toracica/",[".lr-ferr",".lr-voltar",...(width===390?[".te-curta"]:[])]]]){
   await p.goto(base+"/"+url)
   await p.locator(campos[0]).first().waitFor()
   await p.evaluate(()=>document.fonts.ready)
   for(const seletor of campos){
    const el=p.locator(seletor+":visible").first()
    await el.evaluate(e=>e.scrollIntoView({block:"center"}))
    await p.keyboard.press("Tab")
    await el.focus()
    if(seletor===".bbc-filtro")assert(await p.locator(seletor).evaluateAll(a=>a.every(e=>e.scrollWidth<=e.clientWidth+1)),"filtro cortado")
    const m=await el.evaluate(e=>{
     const r=e.getBoundingClientRect(),s=getComputedStyle(e),b=getComputedStyle(e,"::before")
     const centro=r.top+r.height/2
     return [r.width,r.height,b.content,b.height,s.color,s.backgroundColor,s.outline,document.documentElement.scrollWidth,[-21,21].map(y=>e.contains(document.elementFromPoint(r.left+r.width/2,centro+y)))]
    })
    const minimo=await p.locator(seletor+":visible").evaluateAll(items=>items.every(e=>{
     const r=e.getBoundingClientRect()
     const area=getComputedStyle(e,"::before")
     return r.width>=44&&(r.height>=44||(area.content!=="none"&&parseFloat(area.height)>=44))
    }))
    assert(minimo,seletor+" menor que 44 px")
    assert(m[8].every(Boolean),seletor+" tem área coberta")
    assert(m[7]<=width,"rolagem horizontal")
    assert(await el.evaluate(e=>e.matches(":focus-visible")&&parseFloat(getComputedStyle(e).outlineWidth)>=2))
    const contraste=await el.evaluate(e=>{
     const rgb=s=>s.match(/[0-9.]+/g).map(Number)
     const luminancia=cor=>cor.slice(0,3).map(v=>v/255).reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0)
     let b=e
     while(b.parentElement&&rgb(getComputedStyle(b).backgroundColor)[3]===0)b=b.parentElement
     const f=luminancia(rgb(getComputedStyle(e).color)),g=luminancia(rgb(getComputedStyle(b).backgroundColor))
     return (Math.max(f,g)+.05)/(Math.min(f,g)+.05)
    })
    console.log(width,tema,seletor,m[0],m[1],contraste.toFixed(1))
    assert(contraste>=4.5,seletor+" com contraste abaixo de 4,5")
    if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/"+width+"-"+tema+seletor+".png"})
   }
  }
  await p.evaluate(t=>localStorage.setItem("anestesio:tema",t==="claro"?"escuro":"claro"),tema)
  await p.goto(base+"/resumos/anestesicos-inalatorios/")
  const grifo=p.locator(".lr .te-destaque").first()
  await grifo.waitFor()
  await grifo.evaluate(e=>e.scrollIntoView({block:"center"}))
  const taxa=await grifo.evaluate(e=>{
    const ctx=document.createElement("canvas").getContext("2d")
    const luz=c=>{
     ctx.fillStyle=c
     ctx.fillRect(0,0,1,1)
     return Array.from(ctx.getImageData(0,0,1,1).data.slice(0,3)).map(v=>v/255).reduce((a,v,i)=>a+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4),0)
    }
    luz(getComputedStyle(e.closest(".lr")).backgroundColor)
    const b=luz(getComputedStyle(e).backgroundColor),a=luz(getComputedStyle(e).color)
    return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)
  })
  assert(taxa>=4.5,"contraste do destaque em temas opostos")
  assert(await p.evaluate(()=>document.querySelector(".lr-rolagem").getBoundingClientRect().bottom<=document.querySelector(".lr-pilula").getBoundingClientRect().top+1),"tempo sobre o texto")
  assert(await p.locator(".lr table").evaluateAll(a=>a.every(t=>!t.rows[0]?.cells[1]||t.rows[0].cells[1].getBoundingClientRect().left<innerWidth)),"segunda coluna fora da tela")
  console.log(width,tema,"temas opostos",taxa.toFixed(1))
  if(process.env.CAPTURAS)await p.screenshot({path:process.env.CAPTURAS+"/"+width+"-"+tema+"-opostos.png"})
  await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
