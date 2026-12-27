import {expect,test} from "vitest"
import {build} from "vite"

test("o pacote de produção não inclui o servidor nem a semente",async()=>{
  // A entrada real é empacotada em memória sem executar geradores de acervo.
  const modulos=new Set()
  const saida=await build({
    configFile:false,envDir:false,publicDir:false,mode:"production",logLevel:"silent",
    cacheDir:"scripts/servidor-local/.cache",
    plugins:[{name:"conferir-isolamento",moduleParsed(info){modulos.add(info.id.replaceAll("\\","/"))}}],
    build:{write:false,minify:false,reportCompressedSize:false,rollupOptions:{input:"src/main.tsx"}}
  })
  expect([...modulos].some(id=>id.endsWith("/src/main.tsx"))).toBe(true)
  expect([...modulos].filter(id=>id.includes("/scripts/servidor-local/"))).toEqual([])
  for(const resultado of [saida].flat())for(const arquivo of resultado.output){
    if(arquivo.type==="chunk")expect(/acessos\.txt|local\.sqlite|dados-locais|node:sqlite|127\.0\.0\.1:54321|@exemplo\.invalid/.test(arquivo.code),arquivo.fileName).toBe(false)
  }
},60000)
