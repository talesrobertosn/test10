type Ambiente=(nome:string)=>string

/** Aceita apenas a origem canônica, sem barra final, caminho ou credenciais. */
export function site(env:Ambiente){
 const valor=env("ANESTESIO_SITE")
 try{
  const url=new URL(valor)
  return url.protocol==="https:"&&url.origin===valor?valor:null
 }catch{return null}
}
export const erroConfiguracao=()=>Response.json({erro:"configuracao"},{status:503})

export function respostas(origem:string){
 const headers={"Access-Control-Allow-Origin":origem,"Access-Control-Allow-Headers":"authorization, apikey, x-client-info, content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Cache-Control":"no-store"}
 const resp=(corpo:unknown,status=200)=>Response.json(corpo,{status,headers})
 const erro=(codigo:string,n:number)=>resp({erro:codigo},n)
 return {headers,resp,erro}
}
