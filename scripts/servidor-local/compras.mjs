import {randomUUID} from "node:crypto"
import {cartas} from "./cartas.mjs"
import {PRECOS} from "../../supabase/functions/_shared/precos.ts"
import {conferirAnexos} from "../../supabase/functions/_shared/suporte.ts"
import {agora,assinar,ausente,depois,dia,digest,emailValido,exigir,segredo,validar} from "./base.mjs"

export const ativa=u=>u.assinatura?.ativa&&Date.parse(u.assinatura.ate)>Date.now()?u.assinatura:null
export function acesso({u,b,p},n){
  const a=ativa(u),c=b.config
  if(n==="minha_assinatura")return a??{ativa:false,plano:null,ate:null,renova:false}
  const especial=u.especial&&(!u.especial.ate||Date.parse(u.especial.ate)>Date.now())?u.especial:null
  const assinante=!!a||especial?.tipo==="cortesia",limite_ativo=c.limite||especial?.tipo==="teste"
  function saldo(tipo){
    const l=u.cotas[tipo]
    if(l.length&&l[0].em+dia<=Date.now())l.length=0
    return {limite:tipo==="questao"?c.questoes:c.flashcards,usadas:l.length,libera_em:l.length?new Date(l[0].em+dia).toISOString():null}
  }
  if(n==="meu_acesso")return {limite_ativo,assinante,ate:a?.ate??especial?.ate??null,questoes:saldo("questao"),flashcards:saldo("flashcard")}
  validar(["questao","flashcard"].includes(p.tipo)&&Array.isArray(p.itens)&&p.itens.length<=200)
  const {limite}=saldo(p.tipo),lista=u.cotas[p.tipo],permitidas=[]
  for(const {chave,id} of p.itens){
    validar(typeof chave==="string"&&typeof id==="string")
    if(!assinante&&limite_ativo&&!lista.some(i=>i.chave===chave)){
      if(lista.length>=limite)continue
      lista.push({chave,em:Date.now()})
    }
    permitidas.push(chave)
  }
  return {...saldo(p.tipo),permitidas}
}

function aprovar({b,carta},pedido){
  const conta=b.contas.find(x=>x.id===pedido.conta)
  validar(conta&&pedido.estado==="pending"&&!ativa(conta)&&Date.parse(pedido.expira)>Date.now(),"pedido")
  pedido.estado="approved"
  pedido.aprovado=agora()
  conta.assinatura=assinar(pedido.plano,pedido.meio)
  pedido.assinatura=conta.assinatura.id
  carta("assinatura",conta.email,conta.id,{plano:pedido.plano,meio:pedido.meio,simulada:true})
}
export function checkout(ctx,codigo){
  const pedido=ctx.b.pedidos.find(x=>x.codigo===digest(codigo))
  validar(pedido,"pedido")
  if(ctx.metodo==="GET")return '<!doctype html><meta charset="utf-8"><title>Teste local</title><form method="post"><button>Confirmar assinatura simulada sem cobrança</button></form>'
  aprovar(ctx,pedido)
  return "Teste confirmado. Volte ao aplicativo."
}
export function funcao(ctx,n){
  const {u,b,carta,p,origem}=ctx
  if(n==="suporte"){
    if(p.site)return {ok:true}
    validar(typeof p.mensagem==="string"&&p.mensagem.trim().length>=10,"mensagem_curta")
    validar(emailValido(p.email||u?.email),"email_invalido")
    const {anexos,erro}=conferirAnexos(p.imagens)
    validar(!erro,erro)
    carta("suporte","suporte@exemplo.invalid",u?.id,{nome:p.nome??u?.meta.nome,email:p.email||u.email,mensagem:p.mensagem,
      motivo:p.motivo,questao:p.questao,campos:p.campos,exclusao:p.exclusao,anexos,contexto:p.contexto})
    return {ok:true}
  }
  if(n==="cartas"&&p.acao==="descadastrar"){
    const alvo=b.contas.find(x=>x.id===p.u)
    validar(alvo?.saidas?.some(x=>x.categoria===p.c&&x.hash===digest(String(p.t))),"invalido")
    for(const k of Object.keys(alvo.preferencias))if(p.tudo||k===p.c)alvo.preferencias[k]=false
    return {ok:true}
  }
  exigir(u,"sessao",401)
  if(n==="cartas")return cartas(ctx)
  if(n==="painel-acoes"){
    exigir(u.admin)
    const alvo=b.contas.find(x=>x.id===p.conta)
    validar(alvo)
    if(p.acao==="escrever")carta("manual",alvo.email,alvo.id,{assunto:p.assunto,corpo:p.corpo})
    else if(p.acao==="encerrar"&&ativa(alvo)){
      validar(alvo.assinatura.renova,"sem_renovacao")
      alvo.assinatura.renova=false
      alvo.assinatura.cancelada=agora()
      carta("cancelar",alvo.email,alvo.id,{simulada:true})
    }else if(p.acao==="reembolsar"){
      validar(p.confirma==="REEMBOLSAR","confirme")
      const pedido=b.pedidos.find(x=>x.conta===alvo.id&&x.id===p.pagamento&&x.estado==="approved")
      validar(pedido&&pedido.centavos===p.centavos,"valor")
      pedido.estado="refunded"
      if(alvo.assinatura?.id===pedido.assinatura)Object.assign(alvo.assinatura,{ativa:false,renova:false,cancelada:agora()})
      carta("reembolso",alvo.email,alvo.id,{simulada:true})
    }
    else ausente()
    return {ok:true,avisado:true}
  }
  if(n==="gerenciar-assinatura"){
    const a=ativa(u)
    validar(a,"sem_plano")
    if(p.acao==="cancelar")validar(a.renova,"sem_renovacao")
    else{
      validar(p.acao==="desistir"&&Date.parse(a.desistir_ate)>=Date.now(),"prazo")
      a.ativa=false
      const pedido=b.pedidos.find(x=>x.assinatura===a.id)
      if(pedido)pedido.estado="refunded"
    }
    a.renova=false
    a.cancelada=agora()
    carta(p.acao,u.email,u.id,{simulada:true})
    return {ok:true}
  }
  if(n!=="criar-pix"&&n!=="criar-checkout")ausente()
  const meio=n==="criar-pix"?"pix":"cartao"
  const meus=b.pedidos.filter(x=>x.conta===u.id)
  for(const x of meus)if(x.estado==="pending"&&Date.parse(x.expira)<=Date.now())x.estado="expired"
  if(meio==="pix"&&p.pedido_id){
    const pedido=meus.find(x=>x.id===p.pedido_id&&x.meio==="pix")
    validar(pedido,"pedido")
    if(pedido.estado==="pending"&&pedido.consultado)aprovar(ctx,pedido)
    pedido.consultado=true
    return {status:pedido.estado}
  }
  validar(b.config.vendas,"vendas_fechadas")
  validar(p.aceite_confirmado===true&&p.aceite_termos_versao==="2026-12-30","condicoes")
  validar(Object.hasOwn(PRECOS,p.plano),"plano")
  validar(!ativa(u),"plano_existente")
  if(meio==="pix"){
    const cpf=String(p.cpf??"").replace(/[.\s-]/g,"")
    validar(/^\d{11}$/.test(cpf)&&! /^(\d)\1{10}$/.test(cpf)&&[9,10].every(n=>{
      const soma=[...cpf.slice(0,n)].reduce((s,v,i)=>s+Number(v)*(n+1-i),0)
      return soma*10%11%10===Number(cpf[n])
    }),"cpf")
  }
  let pedido=meus.find(x=>x.estado==="pending")
  if(pedido)validar(pedido.plano===p.plano&&pedido.meio===meio,"pedido_em_andamento")
  else{
    pedido={id:randomUUID(),conta:u.id,meio,plano:p.plano,centavos:PRECOS[p.plano].centavos,criado:agora(),expira:depois(1800000),estado:"pending"}
    b.pedidos.push(pedido)
  }
  if(meio==="pix")return {pedido_id:pedido.id,qr_code:"000201TESTELOCAL"+pedido.id,expira_em:pedido.expira,
    qr_code_base64:"iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII="}
  const codigo=segredo()
  pedido.codigo=digest(codigo)
  return {url:origem+"/checkout/"+codigo}
}
