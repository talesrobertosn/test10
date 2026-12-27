import {randomUUID} from "node:crypto"
import {agora,ausente,depois,dia,exigir,validar} from "./base.mjs"
import {historico,pontos} from "./estudo.mjs"
import {ativa} from "./compras.mjs"
import {estado} from "./cartas.mjs"

const data=t=>new Date(+new Date(t)-10800000).toISOString().slice(0,10)
const hoje=()=>data(Date.now())
const hora=t=>new Date(t-10800000).getUTCHours()
const instante=t=>t?new Date(t.data).toISOString():null
const contar=(l,fn)=>l.filter(fn).length
const acertos=h=>contar(h,t=>t.certa===true)
const avaliadas=h=>contar(h,t=>typeof t.certa==="boolean")
const ordenar=c=>historico(c).sort((a,b)=>a.data-b.data)
const nome=c=>String(c.meta.nome??"")
function medidas(h){
  return {respostas:h.length,questoes:new Set(h.map(t=>t.id)).size,avaliadas:avaliadas(h),certas:acertos(h)}
}
function pessoa(c){
  const h=ordenar(c)
  return {id:c.id,nome:nome(c),email:c.email,etapa:c.meta.ped_formacao?.etapa??null,prova:c.meta.ped_formacao?.prova??null,
    cadastro:c.criado,equipe:c.admin,teste:c.especial?.tipo==="teste",
    confirmado:c.confirmado,copia:!!c.copia,hoje:contar(h,t=>data(t.data)===hoje()),semana:contar(h,t=>t.data>Date.now()-7*dia),
    dias:new Set(h.map(t=>data(t.data))).size,tentativas:h.length,...medidas(h),corrigidas:avaliadas(h),acertos:acertos(h),
    primeira:instante(h[0]),ultima:instante(h.at(-1)),login:c.ultimo??null}
}
function ficha({b,u,p},n){
  const c=b.contas.find(x=>x.id===p.conta)
  validar(c)
  c.registros??=[]
  if(n==="ficha_acao"){
    const d=p.d??{}
    switch(p.acao){
      case "teste":case "cortesia":c.especial={tipo:p.acao,ate:d.ate?d.ate+"T03:00:00Z":null,vale:true};break
      case "retirar_teste":case "retirar_cortesia":c.especial=null;break
      case "ocultar_ranking":case "mostrar_ranking":c.oculto=p.acao==="ocultar_ranking";break
      case "desconectar":
        exigir(!c.admin)
        b.sessoes=b.sessoes.filter(s=>s.conta!==c.id)
        break
      case "observacao":validar(typeof d.texto==="string");break
      default:ausente()
    }
    c.registros.unshift({id:c.registros.length+1,acao:p.acao,detalhe:d,situacao:"feito",quando:agora(),autor:u.email})
    return {ok:true}
  }
  const h=ordenar(c),pedidos=b.pedidos.filter(x=>x.conta===c.id).map(({codigo,...x})=>x)
  return {conta:{...pessoa(c),confirmado:c.confirmado?c.criado:null,google:false,favoritas:0,notas:0},
    dias:Object.entries(Object.groupBy(h,t=>data(t.data))).map(([dia,l])=>({dia,...medidas(l)})),
    horas:Array.from({length:24},(_,i)=>contar(h,t=>hora(t.data)===i)),estudos:[],
    questoes:Object.entries(Object.groupBy(h,t=>t.id)).map(([id,l])=>[id,+!!l[0].certa,+!!l.at(-1).certa]),
    visto:c.visto??null,acessos:c.ultimo?[{criado:c.ultimo,aparelho:null}]:[],
    emails:b.emails.filter(x=>x.conta===c.id).map(x=>({...x,estado:x.situacao})),assinatura:c.assinatura,
    pedidos,pagamentos:pedidos.filter(x=>x.aprovado).map(x=>({...x,pedido:x.id,atualizado:x.aprovado,inicio:x.aprovado,fim:null})),
    avisos:[],especial:c.especial??null,limite:{ligado:b.config.limite,questoes:b.config.questoes,usadas:c.cotas.questao.length},
    ranking:{apelido:c.apelido??null,oculto:!!c.oculto},registros:c.registros}
}
function notas(lista){
  return Object.entries(Object.groupBy(lista,x=>x.id_questao)).map(([id_questao,l])=>{
    const valores=l.map(x=>x.nota),media=valores.reduce((s,n)=>s+n,0)/l.length
    return {id_questao,n:l.length,media,minima:Math.min(...valores),maxima:Math.max(...valores),
      desvio:Math.sqrt(valores.reduce((s,v)=>s+(v-media)**2,0)/l.length),mensagens:contar(l,x=>x.observacao),legado:0,
      ultima_em:l[0].atualizado_em,motivos:Object.fromEntries(Object.entries(Object.groupBy(l.filter(x=>x.motivo),x=>x.motivo)).map(([k,v])=>[k,v.length])),versoes:[]}
  })
}
function atividade(contas,n){
  const todos=contas.flatMap(c=>ordenar(c).map(t=>({...t,conta:c.id})))
  const dias=Object.entries(Object.groupBy(todos,t=>data(t.data))).map(([dia,l])=>({dia,pessoas:new Set(l.map(x=>x.conta)).size,respostas:l.length}))
  if(n==="jornada_admin")return {dias,contas:contas.map(c=>{
    const h=ordenar(c)
    return {conta:c.id,primeira:instante(h[0]),decima:instante(h[9]),ultima:instante(h.at(-1)),cartoes:0}
  })}
  if(n==="desempenho_questoes_admin")return Object.entries(Object.groupBy(todos,t=>t.id)).map(([questao,l])=>{
    const grupos=Object.values(Object.groupBy(l,t=>t.conta))
    return {questao,pessoas:grupos.length,acertos:acertos(grupos.map(g=>g[0])),agora:acertos(grupos.map(g=>g.at(-1)))}
  })
  const ontem=data(Date.now()-dia),antes=todos.filter(x=>data(x.data)===ontem)
  return {dia:hoje(),horas:Array.from({length:24},(_,i)=>{
    const total=d=>contar(todos,t=>hora(t.data)===i&&data(t.data)===d)
    return {hora:i,hoje:total(hoje()),ontem:total(ontem),semana:total(data(Date.now()-7*dia))}
  }),ontem:{estudaram:new Set(antes.map(x=>x.conta)).size,respostas:antes.length,cadastros:contar(contas,c=>data(c.criado)===ontem)},
    estudaram:Object.entries(Object.groupBy(todos.filter(t=>data(t.data)===hoje()),t=>t.conta)).map(([conta,l])=>({conta,inicio:instante(l[0]),fim:instante(l.at(-1)),...medidas(l)}))}
}
export function painel(ctx,n){
  const {b,u,p}=ctx,{contas,config}=b
  switch(n){
    case "painel":return {cadastros:contas.length,recentes:contar(contas,c=>Date.parse(c.ultimo)>Date.now()-7*dia),copias:contar(contas,c=>c.copia),atualizado:agora()}
    case "estudo_admin":
      if(p.modo==="pessoas")return contas.map(pessoa)
      validar(p.modo==="dias")
      return [...new Set(contas.flatMap(c=>[data(c.criado),...c.ultimo?[data(c.ultimo)]:[]]))].map(dia=>({dia,
        cadastros:contar(contas,c=>data(c.criado)===dia),acessos:contar(contas,c=>c.ultimo&&data(c.ultimo)===dia)}))
    case "ficha_admin":case "ficha_acao":return ficha(ctx,n)
    case "jornada_admin":case "desempenho_questoes_admin":case "agora_admin":return atividade(contas,n)
    case "visitas_planos_admin":return b.visitas
    case "avaliacoes_comentario_admin":return b.avaliacoes
    case "notas_comentarios_admin":return notas(b.avaliacoes)
    case "relatos_admin":
      if(p.acao==="situacao"){
        const r=b.relatos.find(x=>x.id===p.relato)
        validar(r&&["aberto","resolvido","descartado"].includes(p.nova))
        r.situacao=p.nova
      }
      return b.relatos
    case "relatos_notas_admin":
      if(p.relato){
        b.notas=b.notas.filter(x=>x.relato!==p.relato)
        if(p.nota)b.notas.push({relato:p.relato,nota:p.nota,mudou:agora()})
      }
      return b.notas
    case "avisos_admin":{
      const atual=b.avisos.find(x=>!x.retirado&&(!x.fim||Date.parse(x.fim)>Date.now()))
      if(["publicar","retirar"].includes(p.acao)){
        exigir((p.esperado??null)===(atual?.id??null),"conflito",409,"P0001")
        if(atual)atual.retirado=agora()
        if(p.acao==="publicar")b.avisos.unshift({id:randomUUID(),texto:p.mensagem,tom:p.cor,destino:p.link??null,rotulo:p.legenda??null,
          fim:p.dias?depois(p.dias*dia):null,criado:agora(),retirado:null,autor:u.id})
      }
      return b.avisos
    }
    case "metas_admin":
      if(p.acao==="salvar"||p.acao==="remover")b.metas=b.metas.filter(x=>x.mes!==p.mes)
      if(p.acao==="salvar")b.metas.push({cadastros:null,assinaturas:null,recebido:null,ativos:null,mensal:null,...p.meta,mes:p.mes,editado:agora()})
      return b.metas
    case "anotacoes_admin":
      if(p.anotacao)b.anotacoes=b.anotacoes.filter(x=>x.id!==p.anotacao)
      if(p.acao==="salvar")b.anotacoes.push({id:p.anotacao??Date.now(),dia:p.dia,texto:p.texto})
      return b.anotacoes
    case "fora_publico_admin":
      for(const conta of p.contas??[]){
        b.fora=b.fora.filter(x=>x.conta!==conta)
        if(p.acao==="marcar")b.fora.push({conta,motivo:p.motivo??null,marcada:agora()})
      }
      return b.fora
    case "config_comercial_admin":return {pagamentos_ativos:config.vendas,limite_ativo:config.limite,limite_diario:config.questoes,atualizado:config.atualizado}
    case "acesso_admin":return config
    case "acesso_mudar_admin":{
      exigir(config.atualizado===p.esperado,"conflito",409,"P0001")
      const {vendas,limite,questoes,flashcards}=p
      validar([vendas,limite].every(x=>typeof x==="boolean")&&[questoes,flashcards].every(x=>Number.isInteger(x)&&x>=0))
      const novo={vendas,limite,questoes,flashcards},{mudancas,...antes}=config
      mudancas.unshift({autor:u.email,em:agora(),antes,depois:novo})
      return Object.assign(config,novo,{atualizado:agora()})
    }
    case "servidor_plano_admin":
      if(p.novo)b.plano={plano:p.novo,mudou:agora()}
      return b.plano??{plano:null,mudou:null}
    case "emails_admin":return b.emails.filter(x=>p.modo!=="hoje"||data(x.criado)===hoje())
    case "assinantes_admin":return contas.filter(c=>c.assinatura).map(c=>{
      const a=c.assinatura
      return {id:a.id,conta:c.id,nome:nome(c),email:c.email,plano:a.plano,situacao:ativa(c)?"ativa":a.cancelada?"cancelada":"vencida",
        meio:a.meio,centavos:a.desistir_centavos,inicio:a.inicio,vence:a.ate,renova:a.renova,cancelada:a.cancelada??null,motivo:null}
    })
    case "cobrancas_admin":return b.pedidos.map(x=>{
      const c=contas.find(c=>c.id===x.conta)
      return {id:x.id,conta:x.conta,nome:nome(c),email:c.email,plano:x.plano,centavos:x.centavos,devolvidos:x.estado==="refunded"?x.centavos:0,
        situacao:({approved:"aprovada",pending:"pendente",refunded:"estornada"})[x.estado]??"recusada",meio:x.meio,criada:x.criado,paga:x.aprovado??null,primeira:true,motivo:null}
    })
    case "sinais_admin":return contas.map(c=>{
      const x=b.pedidos.findLast(x=>x.conta===c.id),a=ativa(c)
      return {conta:c.id,plano:a?.plano??null,ate:a?.ate??null,renova:!!a?.renova,venceu:null,especial:c.especial?.tipo??null,especial_ate:c.especial?.ate??null,
        visto:c.visto??null,oculto:!!c.oculto,usadas:c.cotas.questao.length,bateu:c.cotas.questao.length>=config.questoes,compra:x?.criado??null,
        compra_meio:x?.meio??null,compra_plano:x?.plano??null,compra_centavos:x?.centavos??null,compra_estado:x?.estado??null,compra_expira:x?.expira??null,
        semana:pontos(c).semana,anterior:0,mes:contar(historico(c),t=>t.data>Date.now()-30*dia)}
    })
    case "avisos_pagamento_admin":case "auditoria_pagamentos_admin":return []
    case "avisos_decisoes_admin":return b.decisoes??[]
    case "aviso_decidir_admin":
      b.decisoes??=[]
      b.decisoes.unshift({id:b.decisoes.length+1,aviso:p.aviso,decisao:p.decisao,nota:p.nota??null,quando:agora(),autor:u.email})
      return b.decisoes
    case "cartas_admin":{
      const c=estado(b)
      if(c.envios[0]&&["pausar","retomar"].includes(p.acao))c.envios[0].pausado=p.acao==="pausar"
      if(["ligar","desligar","convites_ligar","convites_desligar"].includes(p.acao)){
        c[p.acao.startsWith("convites")?"convites":"ligado"]=!p.acao.includes("desligar")
        c.mudou=agora()
      }
      return {...c,hoje:hoje()}
    }
    case "uso_supabase_admin":return {medido:agora(),banco_bytes:Buffer.byteLength(JSON.stringify(b)),arquivos_bytes:0,contas:contas.length,
      ativas_30_dias:contar(contas,c=>Date.parse(c.ultimo)>Date.now()-30*dia),limites:{banco_bytes:null,arquivos_bytes:null,ativas:null},tabelas:[],baldes:[]}
    case "crescimento_admin":return {semanas:[],origens:[],horas:Object.entries(Object.groupBy(contas.flatMap(historico),t=>new Date(t.data-10800000).getUTCDay()+"."+hora(t.data)))
      .map(([k,l])=>({dia:Number(k.split(".")[0]),hora:Number(k.split(".")[1]),respostas:l.length}))}
    default:ausente()
  }
}
