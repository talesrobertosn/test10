const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://localhost:5186'
async function caso(b,width,tema,menu){
 const p=await b.newPage({viewport:{width,height:844},reducedMotion:'reduce',serviceWorkers:'block'})
 try{
  await p.route('**/*',r=>r.request().method()==='GET'&&new URL(r.request().url()).origin===base?r.continue():r.abort())
  await p.addInitScript(t=>localStorage.setItem('anestesio:tema',t),tema)
  await p.goto(base+'/resumos/')
  await p.locator('.bb-busca input').first().waitFor()
  if(menu)await p.keyboard.press('Control+k')
  const campo=p.locator((menu?'.pt-busca':'.bb-busca')+' input:visible').first()
  await campo.fill('neuro')
  await p.waitForTimeout(750)
  const estado=()=>campo.evaluate(e=>[e.value,e.getAttribute('aria-activedescendant'),e.getAttribute('aria-expanded'),document.activeElement===e,location.href])
  const antes=await estado()
  assert.equal(antes[2],'true')
  for(const [isComposing,keyCode] of [[true,229],[false,229],[true,0]]){
   for(const key of ['ArrowDown','ArrowUp','Enter','Escape']){
    await campo.evaluate((e,init)=>e.dispatchEvent(new KeyboardEvent('keydown',{...init,bubbles:true,cancelable:true})),{key,isComposing,keyCode})
    await p.waitForTimeout(60)
    assert.deepEqual(await estado(),antes,key)
   }
  }
  await campo.press('ArrowDown')
  assert.notEqual((await estado())[1],antes[1])
  if(menu){
   await campo.press('Escape')
   assert.equal(await campo.inputValue(),'')
  }else{
   await campo.press('Enter')
   await p.locator('.bb-inspecao').waitFor({timeout:3000})
  }
  console.log(width,tema,menu?'Menu':'Biblioteca','OK')
 }finally{await p.close()}
}
;(async()=>{
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'})
 try{
  for(const w of [390,1440])for(const t of ['claro','escuro']){
   const res=await Promise.allSettled([false,true].map(m=>caso(b,w,t,m)))
   for(const r of res)if(r.status==='rejected'){console.error(r.reason);process.exitCode=1}
   if(process.exitCode)break
  }
 }finally{await b.close()}
})()
