import {randomBytes, randomUUID, scryptSync, timingSafeEqual, createHash} from "node:crypto"
import {DatabaseSync} from "node:sqlite"
import {mkdirSync, writeFileSync} from "node:fs"
import {join} from "node:path"
import {PRECOS} from "../../supabase/functions/_shared/precos.ts"

export const agora=()=>new Date().toISOString()
export const depois=ms=>new Date(Date.now()+ms).toISOString()
export const dia=86400000
export const segredo=()=>randomBytes(32).toString("base64url")
export function exigir(ok,message="acesso_negado",status=403,code="42501"){
  if(!ok)throw Object.assign(Error(message),{status,code})
}
export const validar=(ok,m="dados_invalidos")=>exigir(ok,m,400,"23514")
export const ausente=()=>exigir(false,"contrato_ausente",404,"PGRST202")
export const local=url=>/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(url)
const hash=(senha,id)=>scryptSync(senha,id,32)
export const digest=t=>createHash("sha256").update(t).digest("base64url")

export function assinar(plano,meio){
  const fim=new Date()
  const d=fim.getUTCDate()
  fim.setUTCMonth(fim.getUTCMonth()+PRECOS[plano].meses,1)
  fim.setUTCDate(Math.min(d,new Date(Date.UTC(fim.getUTCFullYear(),fim.getUTCMonth()+1,0)).getUTCDate()))
  return {id:randomUUID(),ativa:true,plano,meio,inicio:agora(),ate:fim.toISOString(),renova:meio==="cartao",
    desistir_ate:depois(7*dia),desistir_centavos:PRECOS[plano].centavos}
}
function criar(email,senha,nome,data={},confirmado=true){
  const id=randomUUID()
  return {id,email,hash:hash(senha,id).toString("hex"),criado:agora(),confirmado,meta:{nome,...data},
    assinatura:nome==="assinante"?assinar("mensal","cartao"):null,admin:nome==="administrador",visitante:nome==="visitante",
    cotas:{questao:[],flashcard:[]},preferencias:{estudo:true,conquistas:true,relatorio:true,acesso:true,novidades:false}}
}
function semente(pasta){
  const linhas=[]
  const contas=["visitante","gratuito","assinante","administrador"].map(nome=>{
    const email=nome+"@exemplo.invalid",senha=segredo().slice(0,20)
    linhas.push(email+" "+senha)
    return criar(email,senha,nome)
  })
  writeFileSync(join(pasta,"acessos.txt"),linhas.join("\n")+"\n",{flag:"wx",mode:0o600})
  return {contas,sessoes:[],links:[],edicoes:[],provas:[],avisos:[],relatos:[],avaliacoes:[],emails:[],pedidos:[],
    metas:[],anotacoes:[],visitas:[],fora:[],notas:[],config:{vendas:true,limite:true,questoes:10,flashcards:10,
      atualizado:agora(),antigas_antes:null,antigas_ate:null,antigas:0,mudancas:[]}}
}

// Uma transação por requisição, inclusive para comparar a versão e gravar a cópia.
export function abrir(pasta){
  const correio=join(pasta,"emails")
  mkdirSync(correio,{recursive:true,mode:0o700})
  const db=new DatabaseSync(join(pasta,"local.sqlite"))
  db.exec("CREATE TABLE IF NOT EXISTS estado (id INTEGER PRIMARY KEY, dados TEXT NOT NULL)")
  const ler=db.prepare("SELECT dados FROM estado WHERE id=1")
  const gravar=db.prepare("INSERT OR REPLACE INTO estado VALUES(1,?)")
  if(!ler.get())gravar.run(JSON.stringify(semente(pasta)))
  function executar(fn){
    db.exec("BEGIN IMMEDIATE")
    try{
      const original=ler.get().dados,b=JSON.parse(original)
      function carta(modelo,para,conta,conteudo){
        const registro={id:randomUUID(),modelo,assunto:"Teste local de "+modelo,para,conta:conta??null,criado:agora(),situacao:"entregue",erro:null}
        writeFileSync(join(correio,registro.id+".json"),JSON.stringify({...registro,conteudo},null,2),{flag:"wx",mode:0o600})
        b.emails.unshift(registro)
      }
      const resposta=fn(b,carta)
      const novo=JSON.stringify(b)
      if(novo!==original)gravar.run(novo)
      db.exec("COMMIT")
      return resposta
    }catch(e){db.exec("ROLLBACK");throw e}
  }
  return {executar,fechar:()=>db.close(),db}
}

function usuario(u){
  return {id:u.id,aud:"authenticated",role:u.visitante?"anon":"authenticated",email:u.email,created_at:u.criado,
    email_confirmed_at:u.confirmado?u.criado:null,confirmed_at:u.confirmado?u.criado:null,
    user_metadata:u.meta,app_metadata:{provider:"email",providers:["email"]},identities:[{id:u.id,provider:"email"}]}
}
export function permitida(u,id){
  return !!u&&!!id&&(u.atual===id||(!u.admin&&u.anterior===id))
}
function emitir(b,u,anterior){
  const refresh_token=segredo(),exp=Math.floor(Date.now()/1000)+3600
  const id=anterior?.id??randomUUID()
  const parte=x=>Buffer.from(JSON.stringify(x)).toString("base64url")
  // O servidor reconhece apenas o token exato registrado na sessão.
  const access_token=parte({typ:"JWT",alg:"HS256"})+"."+parte({sub:u.id,session_id:id,exp,role:usuario(u).role})+"."+segredo()
  b.sessoes=b.sessoes.filter(s=>s!==anterior)
  b.sessoes.push({id,conta:u.id,acesso:digest(access_token),renovar:digest(refresh_token),exp})
  u.ultimo=agora()
  if(!anterior){
    u.anterior=u.admin?undefined:u.atual
    u.atual=id
  }
  return {access_token,refresh_token,token_type:"bearer",expires_in:3600,expires_at:exp,user:usuario(u)}
}
export const emailValido=e=>typeof e==="string"&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)
export function auth({b,carta,u,s,p,q,metodo},rota){
  const email=String(p.email??"").trim().toLowerCase()
  let alvo=b.contas.find(c=>c.email===email)
  const senha=()=>validar(typeof p.password==="string"&&p.password.length>=6,"weak_password")
  if(rota==="settings")return {external:{email:true,google:false},disable_signup:false,mailer_autoconfirm:false}
  if(rota==="token"){
    const tipo=q.get("grant_type")
    if(tipo==="refresh_token"){
      const anterior=b.sessoes.find(x=>x.renovar===digest(String(p.refresh_token)))
      const conta=anterior&&b.contas.find(c=>c.id===anterior.conta&&permitida(c,anterior.id))
      exigir(conta,"refresh_token_not_found",400,"refresh_token_not_found")
      return emitir(b,conta,anterior)
    }
    if(tipo==="pkce"){
      const link=b.links.find(x=>x.codigo===digest(String(p.auth_code))&&x.fim>Date.now())
      validar(link&&(!link.desafio||link.desafio===(link.plain?p.code_verifier:digest(String(p.code_verifier)))),"otp_expired")
      b.links=b.links.filter(x=>x!==link)
      alvo=b.contas.find(c=>c.id===link.conta)
      alvo.confirmado=true
    }else{
      exigir(tipo==="password"&&alvo&&typeof p.password==="string"&&timingSafeEqual(hash(p.password,alvo.id),Buffer.from(alvo.hash,"hex")),
        "Invalid login credentials",400,"invalid_credentials")
      exigir(alvo.confirmado,"Email not confirmed",400,"email_not_confirmed")
    }
    return emitir(b,alvo)
  }
  if(["signup","otp","resend","recover"].includes(rota)){
    validar(emailValido(email),"email_invalido")
    if(rota==="signup"){
      senha()
      exigir(!alvo,"User already registered",422,"user_already_exists")
      alvo=criar(email,p.password,"",p.data,false)
      b.contas.push(alvo)
    }
    if(!alvo)return {}
    const destino=new URL(q.get("redirect_to")||"http://127.0.0.1:5173/?ped_login=1")
    validar(local(destino.origin)&&!destino.username&&!destino.password)
    const codigo=segredo()
    destino.searchParams.set("code",codigo)
    b.links.push({codigo:digest(codigo),conta:alvo.id,fim:Date.now()+3600000,desafio:p.code_challenge,plain:p.code_challenge_method==="plain"})
    carta(rota,email,alvo.id,{link:destino.href})
    return rota==="signup"?usuario(alvo):{}
  }
  exigir(u&&(permitida(u,s.id)||rota==="logout"&&q.get("scope")==="local"),"sessao",401)
  if(rota==="logout"){
    if(q.get("scope")!=="local"){
      u.atual=u.anterior=undefined
    }else if(u.atual===s.id){
      u.atual=u.anterior
      u.anterior=undefined
    }else if(u.anterior===s.id){
      u.anterior=undefined
    }
    b.sessoes=b.sessoes.filter(x=>x.conta!==u.id||(q.get("scope")==="local"&&x!==s))
    return {}
  }
  if(rota==="user"){
    if(metodo==="PUT"){
      if(p.password!==undefined){senha();u.hash=hash(p.password,u.id).toString("hex")}
      if(p.email!==undefined){validar(emailValido(email)&&(!alvo||alvo===u));u.email=email}
      u.meta={...u.meta,...p.data}
    }
    return usuario(u)
  }
  ausente()
}
