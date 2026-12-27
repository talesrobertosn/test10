import {agora,dia,validar,exigir,ausente} from "./base.mjs"

const publico=({edicao,titulo,tipo,abre_em,fecha_em,duracao_min,itens})=>({edicao,titulo,tipo,abre_em,fecha_em,duracao_min,total:itens.length})
const item=({ordem,id_questao,permutacao})=>({ordem,id_questao,permutacao})
const letra=i=>String.fromCharCode(65+i.permutacao.indexOf(i.gabarito_original))
const mostrar=n=>n>=10?n:null
const vencida=r=>Date.parse(r.prazo_em)+300000<Date.now()
const media=lista=>lista.length?lista.reduce((s,n)=>s+n,0)/lista.length:null
const inscricao=(e,u)=>e.inscricoes.find(i=>i.id===u?.id)?.em??null
const tentativa=(e,u)=>e.partes.find(i=>i.id===u?.id)
const agrupado=e=>Object.entries(Object.groupBy(e.itens,i=>i.area))
function entregar(e,r){
  const por_area=Object.fromEntries(agrupado(e).map(([area,itens])=>[area,{
    certas:itens.filter(i=>r.respostas[i.id_questao]===letra(i)).length,total:itens.length}]))
  r.entregue_em=agora()
  r.resultado={acertos:Object.values(por_area).reduce((s,a)=>s+a.certas,0),total:e.itens.length,
    segundos:Math.floor((Date.now()-Date.parse(r.iniciado_em))/1000),no_tempo:!vencida(r),por_area}
}
function ordem(e,area){
  return e.partes.filter(r=>r.resultado?.no_tempo).map(r=>{
    const a=area?r.resultado.por_area[area]:null
    return {id:r.id,apelido:"Participante "+(e.partes.indexOf(r)+1),acertos:a?.certas??r.resultado.acertos,
      total:a?.total??r.resultado.total,segundos:r.resultado.segundos}
  }).sort((a,b)=>b.acertos-a.acertos||a.segundos-b.segundos)
}
const percentual=lista=>media(lista.map(x=>100*x.acertos/x.total))
function resumo({partes,inscricoes,...e}){
  const lista=ordem({...e,partes})
  return {...e,total:e.itens.length,ids:e.itens.map(i=>i.id_questao),inscritos:inscricoes.length,
    participantes:partes.length,entregas:partes.filter(r=>r.resultado).length,media:percentual(lista)}
}
function admin(b,e,n,p){
  if(n==="listar")return b.provas.map(resumo)
  if(n==="salvar"&&!e){
    validar(typeof p.p_edicao==="string"&&p.p_edicao.length)
    e={edicao:p.p_edicao,inscricoes:[],partes:[],config:{},aberto_a_todos:true,destaque_inicio:true}
    b.provas.push(e)
  }
  validar(e,"edicao_invalida")
  switch(n){
    case "salvar":
      validar(!e.partes.length,"com_participantes")
      validar(["mensal","vespera"].includes(p.p_tipo)&&/^\d{4}-(0[1-9]|1[0-2])$/.test(e.edicao.slice(0,7))&&
        (p.p_tipo==="mensal"?e.edicao.length===7:/^-vespera-[a-z0-9]+(-[a-z0-9]+)*$/.test(e.edicao.slice(7))),"edicao_invalida")
      validar(p.p_duracao_min>=10&&p.p_duracao_min<=360,"duracao_invalida")
      Object.assign(e,{tipo:p.p_tipo,duracao_min:p.p_duracao_min,itens:p.p_itens,config:p.p_config??{},publicado:!!p.p_publicar})
      break
    case "config":break
    case "datas":break
    case "publicar":e.publicado=!!p.p_publicado;break
    case "trocar_item":
      validar(!e.partes.length&&e.itens.some(i=>i.ordem===p.p_ordem))
      e.itens=e.itens.map(i=>i.ordem===p.p_ordem?{...p.p_item,ordem:i.ordem}:i)
      break
    case "estatisticas":{
      const lista=ordem(e)
      return {...resumo(e),no_tempo:lista.length,por_area:agrupado(e).map(([area])=>{
        const linhas=ordem(e,area)
        return {area,certas:linhas.reduce((s,l)=>s+l.acertos,0),total:linhas.reduce((s,l)=>s+l.total,0),media:percentual(linhas)}
      }),mais_erradas:e.itens.map(i=>({id_questao:i.id_questao,ordem:i.ordem,total:lista.length,
        erros:e.partes.filter(r=>r.resultado?.no_tempo&&r.respostas[i.id_questao]!==letra(i)).length})).sort((a,b)=>b.erros-a.erros)}
    }
    default:ausente()
  }
  if(["salvar","config"].includes(n))Object.assign(e,{titulo:p.p_titulo,descricao:p.p_descricao??null,
    destaque_inicio:p.p_destaque_inicio??true,aberto_a_todos:p.p_aberto_a_todos??e.aberto_a_todos})
  if(["salvar","datas"].includes(n))Object.assign(e,{abre_em:p.p_abre_em,fecha_em:p.p_fecha_em})
  validar(Date.parse(e.abre_em)<Date.parse(e.fecha_em)&&Number.isInteger(e.duracao_min)&&e.duracao_min>0,"datas_invalidas")
  validar(Array.isArray(e.itens)&&e.itens.length>=10&&e.itens.length<=200&&new Set(e.itens.map(i=>i.id_questao)).size===e.itens.length&&
    e.itens.every(i=>typeof i.id_questao==="string"&&/^[A-E]{2,5}$/.test(i.permutacao)&&
      [...i.permutacao].sort().join("")==="ABCDE".slice(0,i.permutacao.length)&&/^[A-E]$/.test(i.gabarito_original)&&
      i.permutacao.includes(i.gabarito_original)),"itens_invalidos")
  return resumo(e)
}

export function nacional({b,p,u},n){
  const t=Date.now(),aberta=e=>Date.parse(e.abre_em)<=t&&Date.parse(e.fecha_em)>=t
  for(const e of b.provas)for(const r of e.partes)if(!r.resultado&&vencida(r))entregar(e,r)
  if(n.startsWith("admin_")){
    exigir(u?.admin)
    return admin(b,b.provas.find(x=>x.edicao===p.p_edicao),n.slice(6),p)
  }
  const disponiveis=b.provas.filter(x=>x.publicado).sort((a,b)=>Date.parse(a.abre_em)-Date.parse(b.abre_em))
  if(n==="questao_em_prova")return disponiveis.some(e=>{
    const r=tentativa(e,u)
    return r&&!r.resultado&&e.itens.some(i=>i.id_questao===p.p_id)
  })
  const proximas=disponiveis.filter(x=>Date.parse(x.abre_em)>t),ativas=disponiveis.filter(aberta)
  const encerradas=disponiveis.filter(x=>Date.parse(x.fecha_em)<t).sort((a,b)=>Date.parse(b.fecha_em)-Date.parse(a.fecha_em))
  const e=p.p_edicao?b.provas.find(x=>x.edicao===p.p_edicao&&(x.publicado||u?.admin&&["obter","ranking"].includes(n))):
    ativas.findLast(x=>x.tipo==="vespera")??ativas.at(-1)??proximas[0]??encerradas[0]
  let r=e&&tentativa(e,u)
  if(n==="destaque_inicio")return e?.destaque_inicio&&Date.parse(e.abre_em)<=t+7*dia&&Date.parse(e.fecha_em)>=t?
    {...publico(e),inscrito:!!inscricao(e,u),minha_situacao:r?r.resultado?"entregue":"andamento":null}:null
  if(n==="obter")return {
    edicao:null,titulo:null,tipo:null,abre_em:null,fecha_em:null,duracao_min:null,total:null,config:null,
    descricao:null,destaque_inicio:null,aberto_a_todos:null,inscritos:null,participantes:null,minha_inscricao:null,por_area:[],
    ...e&&{...publico(e),config:{provas:e.config.provas,cotas:e.config.cotas},descricao:e.descricao,destaque_inicio:e.destaque_inicio,
      aberto_a_todos:e.aberto_a_todos,inscritos:mostrar(e.inscricoes.length),participantes:mostrar(resumo(e).entregas),
      minha_inscricao:inscricao(e,u),por_area:agrupado(e).map(([area,l])=>({area,n:l.length}))},
    agora:agora(),proximas:proximas.filter(x=>x!==e).map(publico),tambem_no_ar:ativas.filter(x=>x!==e).map(publico),
    anteriores:encerradas.slice(0,12).map(x=>({...publico(x),minha:tentativa(x,u)?.resultado??null})),
    minha:r?{iniciado_em:r.iniciado_em,prazo_em:r.prazo_em,entregue_em:r.entregue_em??null,acertos:null,total:null,
      segundos:null,no_tempo:null,...r.resultado,respondidas:Object.values(r.respostas).filter(Boolean).length}:null}
  validar(e,"edicao_invalida")
  const lista=ordem(e,p.p_area),posicao=lista.findIndex(l=>l.id===u?.id)+1
  if(n==="ranking"){
    if(lista.length<10)return {colocados:0,top:[],voce:null,melhores_por_area:[]}
    const linhas=lista.map(({id,...l},i)=>({...l,posicao:i+1,eh_voce:id===u?.id}))
    return {colocados:lista.length,top:linhas.slice(0,Math.min(100,p.p_limite??10)),voce:linhas[posicao-1]??null,
      melhores_por_area:mostrar(lista.length)?agrupado(e).map(([area])=>{
        const {acertos,total,apelido}=ordem(e,area)[0]
        return {area,certas:acertos,total,apelido}
      }):[]}
  }
  exigir(u)
  if(n==="inscrever"||n==="cancelar_inscricao"){
    if(n==="inscrever"){
      validar(t<=Date.parse(e.fecha_em),"edicao_fechada")
      if(!inscricao(e,u))e.inscricoes.push({id:u.id,em:agora()})
    }else e.inscricoes=e.inscricoes.filter(x=>x.id!==u.id)
    return {inscrito_em:inscricao(e,u),inscritos:mostrar(e.inscricoes.length)}
  }
  if(n==="iniciar"){
    validar(!r?.resultado,"ja_entregue")
    if(!r){
      validar(aberta(e),t<Date.parse(e.abre_em)?"edicao_nao_aberta":"edicao_fechada")
      r={id:u.id,iniciado_em:agora(),prazo_em:new Date(Math.min(t+60000*e.duracao_min,Date.parse(e.fecha_em)+dia)).toISOString(),respostas:{},revisar:[]}
      e.partes.push(r)
    }
    return {...publico(e),agora:agora(),iniciado_em:r.iniciado_em,prazo_em:r.prazo_em,itens:e.itens.map(item),respostas:r.respostas,revisar:r.revisar}
  }
  validar(r,"nao_iniciado")
  if(n==="entregar"&&r.resultado)return r.resultado
  if(n==="salvar"||n==="entregar"){
    validar(!r.resultado,"ja_entregue")
    if(p.p_respostas){
      for(const [id,v] of Object.entries(p.p_respostas)){
        const i=e.itens.find(x=>x.id_questao===id)
        validar(i&&(v===null||typeof v==="string"&&v.length===1&&"ABCDE".slice(0,i.permutacao.length).includes(v)),"respostas_invalidas")
      }
      r.respostas={...r.respostas,...p.p_respostas}
    }
    if(p.p_revisar)r.revisar=p.p_revisar
    if(n==="salvar")return {salvo_em:agora()}
    entregar(e,r)
    return r.resultado
  }
  validar(r.resultado,"nao_entregue")
  if(n==="gabarito")return e.itens.map(i=>({...item(i),gabarito:letra(i),marcada:r.respostas[i.id_questao]??null}))
  if(n==="resultado")return {...r.resultado,entregue_em:r.entregue_em,encerrada:t>Date.parse(e.fecha_em),posicao:posicao||null,
    colocados:lista.length,percentil:posicao?Math.round(100-100*(posicao-1)/Math.max(1,lista.length-1)):null,media:percentual(lista),
    media_segundos:media(lista.map(x=>x.segundos)),por_area:Object.entries(r.resultado.por_area).map(([area,a])=>({...a,area,media:percentual(ordem(e,area))}))}
  ausente()
}
