import {randomBytes,randomUUID} from "node:crypto"
import {cenario,diaDe,escrever,selecionar,sortear} from "../../supabase/functions/_shared/cartas.ts"
import {agora,digest,exigir,validar} from "./base.mjs"
import {historico,pontos} from "./estudo.mjs"

const dia=t=>diaDe(new Date(t))
export function estado(b){
  return b.cartas??={ligado:false,convites:false,visto:null,mudou:null,envios:[],itens:[]}
}
function perfil(b,c,hoje){
  const h=historico(c).sort((a,b)=>a.data-b.data)
  const mesAnterior=dia(Date.parse(hoje.slice(0,7)+"-01T12:00Z")-86400000).slice(0,7)
  const mes=h.filter(x=>dia(x.data).startsWith(mesAnterior))
  const a=c.assinatura
  const prova=b.provas.find(e=>e.publicado&&e.inscricoes.some(x=>x.id===c.id))
  const r=prova?.partes.find(x=>x.id===c.id)?.resultado
  return {id:c.id,nome:String(c.meta.nome??""),email:c.email,criada:dia(c.criado),bloqueio:c.admin?"equipe":!c.confirmado?"sem_confirmar":null,
    questoes:pontos(c).geral,avaliadas:h.filter(x=>typeof x.certa==="boolean").length,certas:h.filter(x=>x.certa).length,
    primeira:h.length?dia(h[0].data):null,ultima:h.length?dia(h.at(-1).data):null,semana:pontos(c).semana,anterior:null,retomada:null,
    mes:{respostas:mes.length,avaliadas:mes.filter(x=>typeof x.certa==="boolean").length,certas:mes.filter(x=>x.certa).length,
      dias:new Set(mes.map(x=>dia(x.data))).size,antes:h.filter(t=>dia(t.data).slice(0,7)<mesAnterior).length},
    data_prova:null,cronograma:false,assinante:!!a?.ativa&&Date.parse(a.ate)>Date.now(),
    acesso:a?{plano:a.plano,meio:a.meio,fim:dia(a.ate),renova:a.renova}:null,preferencias:c.preferencias,
    simulado:prova?{edicao:prova.edicao,titulo:prova.titulo,abre:dia(prova.abre_em),fecha:dia(prova.fecha_em),entregue:!!r,
      acertos:r?.acertos??null,total:r?.total??null}:null,cartas:c.recebidas??[],no_envio:!!c.recebidas?.some(x=>x.em===hoje)}
}
export function cartas({b,u,req,p,carta}){
  exigir(u.admin)
  const painel=estado(b),{ligado,convites}=painel,vendas=b.config.vendas
  const site=req.headers.origin??"http://127.0.0.1:5173"
  const cond={agora:new Date(),site,vendas,convites},hoje=diaDe(cond.agora)
  const prontas=[],excluidas={}
  for(const c of b.contas){
    const pessoa=perfil(b,c,hoje)
    const {carta:opcao,motivo}=selecionar(pessoa,cond)
    if(opcao)prontas.push({pessoa,...opcao,versao:sortear(pessoa,opcao,cond).id})
    else if(motivo)excluidas[motivo]=(excluidas[motivo]??0)+1
  }
  if(p.acao==="preparar")return {ligado,convites,vendas,correio:true,relogio:false,prontas,excluidas}
  validar(p.acao==="iniciar"&&Array.isArray(p.itens))
  exigir(ligado,"desligado")
  const resumo={entraram:0,ja_estavam:0,mudaram:0}
  const envio=painel.envios.find(x=>x.dia===hoje)??{dia:hoje,criado:agora(),pausado:false,contagem:{enviado:0}}
  exigir(!envio.pausado,"pausado")
  for(const i of p.itens){
    const c=b.contas.find(x=>x.id===i.usuario)
    if(c?.recebidas?.some(x=>x.em===hoje)){resumo.ja_estavam++;continue}
    const x=prontas.find(x=>x.pessoa.id===i.usuario&&x.tipo===i.tipo)
    if(!x){resumo.mudaram++;continue}
    const texto=escrever(x.pessoa,x,cond,i.versao)
    const assunto=i.assunto??texto.assunto,corpo=i.corpo??texto.corpo
    const token=randomBytes(32).toString("hex"),categoria=cenario(i.tipo).categoria
    c.saidas=[...(c.saidas??[]),{categoria,hash:digest(token)}]
    carta(i.tipo,c.email,c.id,{assunto,corpo,sair:site+"/#/emails?u="+c.id+"&c="+categoria+"&t="+token})
    c.recebidas??=[]
    c.recebidas.push({tipo:i.tipo,versao:texto.versao,ref:x.ref,em:hoje})
    painel.itens.unshift({id:randomUUID(),conta:c.id,nome:x.pessoa.nome,tipo:i.tipo,assunto,estado:"enviado",motivo:null,automatica:false,atualizado:agora()})
    resumo.entraram++
    envio.contagem.enviado++
  }
  if(resumo.entraram&&!painel.envios.includes(envio))painel.envios.unshift(envio)
  return resumo
}
