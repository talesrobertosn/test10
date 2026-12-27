import {readFileSync} from "node:fs"
import {MARCA} from "../../src/marca.ts"
import {test,vi,expect} from "vitest"
import {site} from "../functions/_shared/site.ts"
import {central} from "../functions/_shared/central.ts"

// Os testes das funções usam só Deno.test e injetam a rede simulada.
vi.stubGlobal("Deno",{test})
try{
 await import("./cartas_test.ts")
 await import("./checkout_test.ts")
 await import("./correio_test.ts")
 await import("./painel_acoes_test.ts")
}finally{vi.unstubAllGlobals()}

test("o site precisa ser uma origem HTTPS exata",async()=>{
 const http=vi.fn()
 for(const valor of ["","http://site.example","https://site.example/","https://site.example?","https://site.example#x","https://nome@site.example","https://site.example/pasta","null"]){
  const env=()=>valor
  expect(site(env)).toBeNull()
  const r=await central(new Request("https://funcao.example"),{env,http})
  expect(r.status).toBe(503)
  expect(await r.json()).toEqual({erro:"configuracao"})
 }
 expect(http).not.toHaveBeenCalled()
 expect(site(()=>"https://site.example:8443")).toBe("https://site.example:8443")
})

test("os nove modelos de autenticação mantêm os campos em HTML e texto",()=>{
 const ler=(nome:string)=>readFileSync("supabase/templates/"+nome,"utf8")
 const assuntos:Record<string,string>=JSON.parse(ler("assuntos.json"))
 expect(Object.keys(assuntos)).toHaveLength(9)
 for(const [nome,assunto] of Object.entries(assuntos)){
  const html=ler(nome+".html"),texto=ler(nome+".txt")
  expect(html).toContain("<title>"+assunto+"</title>")
  for(const modelo of [html,texto]){
   expect(modelo).toContain(MARCA.nome)
   expect(modelo).not.toMatch(/<img|https?:\/\/|[\u2013\u2014]|\p{Extended_Pictographic}/iu)
   expect(modelo).toContain("{{ .Email }}")
   if(nome==="reautenticacao"){
    expect(modelo).toContain("{{ .SiteURL }}")
    expect(modelo).toContain("{{ .Token }}")
   }else expect(modelo).toContain("{{ .ConfirmationURL }}")
  }
 }
})
