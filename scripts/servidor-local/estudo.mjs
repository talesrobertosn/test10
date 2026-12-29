import {randomUUID} from "node:crypto"
import {APLICATIVO_DADOS} from "../../src/marca.ts"
import {agora,ausente,dia,exigir,validar} from "./base.mjs"

export function progresso({u,q,p,metodo,req}){
  exigir(u)
  const filtro=(k,v)=>!q.has(k)||q.get(k)==="eq."+v
  let linha=u.copia
  if(!filtro("usuario",u.id)||!filtro("versao",linha?.versao))linha=null
  if(metodo==="POST"||metodo==="PATCH"){
    exigir((metodo==="PATCH"&&p.usuario===undefined)||p.usuario===u.id)
    if(metodo==="POST")exigir(!u.copia,"duplicado",409,"23505")
    const d=p.dados
    validar(/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(p.versao)&&d?.aplicativo===APLICATIVO_DADOS&&
      d.versao===1&&Array.isArray(d.historico)&&Array.isArray(d.favoritas)&&d.notas&&typeof d.notas==="object"&&
      !Array.isArray(d.notas)&&Buffer.byteLength(JSON.stringify(d))<=8388608)
    if(metodo==="POST"||linha){
      linha=u.copia={usuario:u.id,versao:p.versao,dados:p.dados}
    }
  }else validar(metodo==="GET")
  const campos=q.get("select")
  if(linha&&campos&&campos!=="*")linha=Object.fromEntries(Object.entries(linha).filter(([k])=>campos.split(",").includes(k)))
  if(req.headers.accept?.includes("vnd.pgrst.object")){
    exigir(linha,"The result contains 0 rows",406,"PGRST116")
    return linha
  }
  return linha?[linha]:[]
}
export const historico=u=>(u.copia?.dados.historico??[]).filter(t=>typeof t?.id==="string"&&Number.isFinite(t.data)&&t.data>=0&&t.data<=Date.now()+dia)
const diferentes=l=>new Set(l.map(t=>t.id)).size
const validas=u=>historico(u).filter(t=>/^[a-z0-9-]{3,80}:\d{1,4}$/.test(t.id)&&typeof t.certa==="boolean")
const data=t=>new Date(t-10800000).toISOString().slice(0,10)
function sequencia(c){
  if(!c.mostra_dias)return 0
  const totais=Object.groupBy(validas(c),t=>data(t.data))
  const vale=t=>totais[data(t)]?.length>=5
  let t=Date.now(),dias=0
  if(!vale(t))t-=dia
  while(vale(t)){dias++;t-=dia}
  return dias
}
function movimento(c,periodo,posicao,antes){
  const hoje=data(Date.now()),semana=data(Date.now()-7*dia)
  c.posicoes??={geral:[],semana:[]}
  const l=c.posicoes[periodo].filter(x=>x.dia<hoje&&x.dia>=data(Date.now()-30*dia))
  const ontem=l.at(-1),anterior=l.findLast(x=>x.dia<=semana)
  c.posicoes[periodo]=[...l,{dia:hoje,posicao}]
  return {dia:ontem?ontem.posicao-posicao:null,semana:anterior?anterior.posicao-posicao:null,desde:ontem?.dia??null,novo:antes&&!ontem}
}
export function pontos(u){
  const h=validas(u)
  return {geral:diferentes(h),semana:diferentes(h.filter(x=>x.data>=Date.now()-7*dia))}
}
export function ranking({b,u,p},n){
  if(n==="ranking_participar"){
    const nome=p.participa?String(p.apelido??"").trim().replace(/\s+/g," "):null
    if(p.participa){
      validar(/^[\p{L}\p{N}][\p{L}\p{N} .'-]{0,22}[\p{L}\p{N}.]$/u.test(nome))
      exigir(!b.contas.some(c=>c!==u&&c.apelido?.toLowerCase()===nome.toLowerCase()),"duplicado",409,"23505")
    }
    if(!u.apelido)u.desde=agora()
    u.apelido=nome
    return !!nome
  }
  if(n==="ranking_vitrine"){
    if(!u.apelido)return false
    validar(Array.isArray(p.emblemas)&&p.emblemas.length<=3&&p.emblemas.every(i=>Number.isInteger(i)&&i>=1&&i<=48))
    u.emblemas=p.emblemas
    u.mostra_dias=!!p.mostra_dias
    return true
  }
  const anon=n==="ranking_visitante"
  if(!anon&&n!=="ranking")ausente()
  const periodo=p.periodo==="semana"?"semana":"geral"
  const linhas=b.contas.filter(c=>c.apelido&&!c.oculto).map(c=>({c,...pontos(c)}))
    .filter(l=>l.geral>=5&&l[periodo]>0).sort((a,b)=>b[periodo]-a[periodo]||a.c.desde.localeCompare(b.c.desde)||a.c.id.localeCompare(b.c.id))
  const antes=linhas.some(({c})=>c.posicoes?.[periodo].some(x=>x.dia<data(Date.now())))
  const iniciais=nome=>nome.split(" ").map(x=>x.match(/[\p{L}\p{N}]/u)?.[0]).filter(Boolean).slice(0,2).map(x=>x.toUpperCase()+".").join(" ")
  const todas=linhas.length<3?[]:linhas.map(({c,...l},i)=>({posicao:i+1,apelido:anon?iniciais(c.apelido):c.apelido,
    total:l[periodo],voce:!anon&&c===u,...movimento(c,periodo,i+1,antes),...!anon&&{emblemas:c.emblemas??[],dias:sequencia(c)}}))
  const linha=todas.find(l=>l.voce)??null
  return {minimo:5,gente:3,movimento:true,participantes:linhas.length,atualizado:agora(),lista:todas.slice(0,anon?50:100),
    ...!anon&&{voce:{...pontos(u),dias:sequencia(u),apelido:u.apelido??null,posicao:linha?.posicao??null,linha,emblemas:u.emblemas,mostra_dias:u.mostra_dias}}}
}
export function turma({b,p},n){
  const mapa=new Map()
  for(const c of b.contas){
    const vistos=new Set()
    for(const t of historico(c).sort((a,b)=>a.data-b.data)){
      if(vistos.has(t.id)||typeof t.certa!=="boolean")continue
      vistos.add(t.id)
      const a=mapa.get(t.id)??{id:t.id,respondentes:0,acertos:0,com_letra:0,letras:{}}
      a.respondentes++
      if(t.certa)a.acertos++
      if(/^[A-E]$/.test(t.resposta)){
        a.com_letra++
        a.letras[t.resposta]=(a.letras[t.resposta]??0)+1
      }
      mapa.set(t.id,a)
    }
  }
  if(n==="turma_acervo")return [...mapa.values()].filter(a=>a.respondentes>=3&&Math.round(100*a.acertos/a.respondentes)<50)
    .map(({id,respondentes,acertos})=>({id,respondentes,acertos}))
  const a=mapa.get(p.item)
  return a?.respondentes>=3?{...a,letras:a.com_letra>=3?a.letras:null}:{respondentes:a?.respondentes??0}
}
export function edicoes({b,u,p},n){
  const lista=b.edicoes.filter(e=>e.dados)
  if(n==="edicoes")return Object.fromEntries(lista.map(({questao,dados:{comentario,...dados}})=>[questao,{...dados,...comentario&&{comentado:true}}]))
  const e=b.edicoes.find(x=>x.questao===p.item)??{questao:p.item,versao:null,dados:null,historico:[]}
  if(n==="edicao_comentario")return e.dados?.comentario??null
  exigir(u?.admin)
  if(p.acao==="listar")return lista.map(({questao,dados,historico:[{quando,quem}]})=>({questao,dados,quando,quem}))
  validar(typeof p.item==="string")
  if(p.acao!=="abrir"){
    validar(["salvar","desfazer"].includes(p.acao))
    exigir((p.esperada??null)===e.versao,"conflito",409,"P0001")
    if(p.acao==="salvar"){
      const campos=["enunciado","alternativas","gabarito","area","tema","subtema","imagem","figuras","comentario"]
      validar(p.novos&&typeof p.novos==="object"&&Object.keys(p.novos).length&&Object.keys(p.novos).every(k=>campos.includes(k))&&
        Buffer.byteLength(JSON.stringify(p.novos))<=120000&&(!("comentario" in p.novos)||p.novos.comentario&&
        typeof p.novos.comentario==="object"&&!Array.isArray(p.novos.comentario)))
    }
    e.dados=p.acao==="salvar"?p.novos:null
    e.versao=e.dados?randomUUID():null
    e.historico.unshift({acao:p.acao,dados:e.dados,quando:agora(),quem:u.email})
    if(!b.edicoes.includes(e))b.edicoes.push(e)
  }
  return e
}
