// Marcador neutro interceptado no navegador. Nenhuma figura é enviada ao servidor.
const origem=process.argv[2]||"http://localhost:5186"
const {chromium}=require("playwright"),assert=require("node:assert/strict")
;(async()=>{
 const b=await chromium.launch({executablePath:"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"})
 try{
 for(const width of [320,390,1440])for(const tema of ["claro","escuro"]){
 const page=await b.newPage({viewport:{width,height:844},serviceWorkers:"block",reducedMotion:"reduce"})
 await page.addInitScript(t=>localStorage.setItem("anestesio:tema",t),tema)
 page.setDefaultTimeout(20000)
 await page.route("**/leituras/resumo-*.json*",async r=>{
  const livros={referencias:[]}
  // Volume neutro suficiente para testar o primeiro bloco também na prévia de visitante.
  livros.texto=['# Marcador','## Teste {radar=fundamento}','!figura 1 imagem=teste/marca.jpeg\nFonte: teste local\n!fim','## Final','Texto de teste. '.repeat(600)].join('\n\n')
  await r.fulfill({json:livros})
 })
 let erro=false
 await page.route("**/figuras/teste/marca.jpeg",async r=>{
  await new Promise(ok=>setTimeout(ok,550))
  if(erro)return r.abort()
  await r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#226666"/></svg>'})
 })
 const goto=()=>page.goto(origem+"/resumos/anestesia-ambulatorial/",{waitUntil:'domcontentloaded'})
 await goto()
 const btn=page.locator('.fig-editorial>button[aria-label]').first()
 const tab=async()=>{
  await btn.evaluate(el=>{const a=document.createElement('button');a.textContent='Antes';el.parentElement.before(a);a.focus()})
  await page.keyboard.press('Tab')
 }
 const medir=()=>btn.evaluate(el=>[el===document.activeElement,el.offsetWidth,el.offsetHeight,el.parentElement.querySelector('figcaption').offsetTop,el.querySelector('img')?.complete])
 await tab();const antes=await medir()
 await btn.locator('img').evaluate(e=>e.decode())
 const depois=await medir()
 assert(antes[0]&&!antes[4]&&antes[1]>=44&&antes[2]>=44)
 assert.deepEqual(antes.slice(0,4),depois.slice(0,4))
 assert.equal(depois[1],Math.min(400,await btn.evaluate(e=>e.parentElement.clientWidth)))
 if(process.env.PRINTS)await page.screenshot({path:process.env.PRINTS+"/fig-"+width+tema+".png"})
 console.log(width,tema,antes,depois)
 await page.keyboard.press('Enter');await page.waitForSelector('dialog[open]');await page.keyboard.press('Escape');assert(await btn.evaluate(el=>el===document.activeElement))
 erro=true
 await goto()
 await tab()
 await page.keyboard.press("Enter")
 await page.locator(".fig-editorial [role=alert]").waitFor()
 assert.equal(await page.locator("dialog[open]").count(),0)
 assert(await btn.evaluate(el=>el===document.activeElement))
 erro=false
 await page.keyboard.press("Enter")
 await btn.locator("img").evaluate(e=>e.decode())
 assert.deepEqual(await medir(),depois)
 await page.close()
 }
 }finally{await b.close()}
})()
