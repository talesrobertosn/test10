import {site} from "./site.ts"
import { emailPed, type EventoEmailPed } from "./emails-ped.ts"

// Apenas endereço de simulação do Resend. O chamador deve fornecer o ID persistente do evento.
export async function testarResend(evento:EventoEmailPed,id:string,chave:string, enviar:typeof fetch=fetch, env:(nome:string)=>string=()=>"" ) {
  const origem=site(env),remetente=env("EMAIL_REMETENTE")
  if(!origem||!remetente||!chave.trim() || !/^[a-zA-Z0-9_-]{1,100}$/.test(id)) throw Error("configuracao_invalida")
  const modelo=emailPed({...evento,nome:"Estudante"},origem)
  const resposta=await enviar("https://api.resend.com/emails",{
    method:"POST",redirect:"error",signal:AbortSignal.timeout(8000),
    headers:{Authorization:"Bearer "+chave,"Content-Type":"application/json",
      "Idempotency-Key":"anestesio-teste/"+evento.tipo+"/"+id},
    body:JSON.stringify({from:remetente,to:["delivered@resend.dev"],
      subject:modelo.assunto,html:modelo.html,text:modelo.texto}),
  })
  if (!resposta.ok) throw Error("resend_http_"+resposta.status)
  const r=await resposta.json()
  if(!r?.id) throw Error("resend_sem_recibo")
  return r.id as string
}
