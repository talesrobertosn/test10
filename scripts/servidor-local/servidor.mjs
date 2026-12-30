import {createServer} from "node:http"
import {fileURLToPath} from "node:url"
import {abrir,permitida,auth,agora,ausente,digest,exigir,local,validar} from "./base.mjs"
import {edicoes,progresso,ranking,turma} from "./estudo.mjs"
import {acesso,checkout,funcao} from "./compras.mjs"
import {nacional} from "./nacional.mjs"
import {painel} from "./painel.mjs"

function rpc(ctx,n){
  const {u,b,p,s}=ctx
  if(n==="ped_sessao_atual")return permitida(u,s?.id)
  if(n.startsWith("sn_"))return nacional(ctx,n.slice(3))
  if(!n.startsWith("ped_"))ausente()
  n=n.slice(4)
  if(n==="aviso_atual"){
    const a=b.avisos.find(x=>!x.retirado&&(!x.fim||Date.parse(x.fim)>Date.now()))
    return a?{id:a.id,texto:a.texto,tom:a.tom,destino:a.destino,rotulo:a.rotulo,fim:a.fim}:null
  }
  if(["edicoes","edicao_comentario","edicoes_admin"].includes(n))return edicoes(ctx,n)
  if(n==="ranking_visitante")return ranking(ctx,n)
  exigir(u)
  if(n.startsWith("ranking"))return ranking(ctx,n)
  if(["turma_da_questao","turma_acervo"].includes(n))return turma(ctx,n)
  if(["minha_assinatura","meu_acesso","autorizar"].includes(n))return acesso(ctx,n)
  switch(n){
    case "sou_admin":return u.admin
    case "presenca":
      u.visto=agora()
      if(!p.listar)return null
      exigir(u.admin)
      return b.contas.filter(c=>Date.parse(c.visto)>Date.now()-180000).map(c=>({id:c.id,eu:c===u,equipe:c.admin,nome:c.meta.nome||c.email.split("@")[0]}))
    case "preferencias_email":
      for(const [k,v] of Object.entries(p.novas??{})){
        validar(Object.hasOwn(u.preferencias,k)&&typeof v==="boolean")
        u.preferencias[k]=v
      }
      return u.preferencias
    case "vi_planos":{
      const v=b.visitas.find(x=>x.conta===u.id)??{conta:u.id,aberturas:0}
      if(!v.aberturas)b.visitas.push(v)
      v.aberturas++
      v.ultima=agora()
      return null
    }
    case "relatar_erro":
      validar(typeof p.item==="string"&&typeof p.texto==="string")
      b.relatos.unshift({id:b.relatos.length+1,quem:u.email,questao:p.item,tipo:p.tipo,texto:p.texto,situacao:"aberto",criado:agora()})
      return true
    case "avaliar_comentario":
      validar(Number.isInteger(p.nota)&&p.nota>=0&&p.nota<=10&&typeof p.item==="string")
      b.avaliacoes=b.avaliacoes.filter(a=>a.conta!==u.id||a.id_questao!==p.item)
      b.avaliacoes.unshift({conta:u.id,usuario:u.email,id_questao:p.item,nota:p.nota,util:p.nota>=6,motivo:p.motivo??null,
        observacao:p.observacao??null,comentario_em:p.versao??null,atualizado_em:agora()})
      return true
    case "excluir_minha_conta":
      exigir(p.conta_exibida===u.id&&p.confirmacao==="EXCLUIR")
      exigir(!u.assinatura?.renova,"cartao",409,"55000")
      b.contas=b.contas.filter(c=>c!==u)
      for(const k of ["sessoes","links","pedidos","visitas","avaliacoes","fora"])b[k]=b[k].filter(x=>x.conta!==u.id)
      for(const e of b.provas)for(const k of ["inscricoes","partes"])e[k]=e[k].filter(x=>x.id!==u.id)
      for(const r of b.relatos)if(r.quem===u.email)r.quem=null
      return true
    default:
      exigir(u.admin)
      return painel(ctx,n)
  }
}

async function corpo(req){
  const partes=[]
  let tamanho=0
  for await(const parte of req){
    tamanho+=parte.length
    exigir(tamanho<=12000000,"pedido",413,"413")
    partes.push(parte)
  }
  return Buffer.concat(partes)
}
async function imagem(req,res,url,buf,banco){
  const prefixo="/storage/v1/object/",leitura=req.method==="GET"
  const base=prefixo+(leitura?"public/":"")+"anestesio-questoes/"
  validar(url.pathname.startsWith(base))
  const chave=url.pathname.slice(base.length)
  validar(/^[\w%./-]+\.(png|webp|jpe?g)$/i.test(chave))
  if(leitura){
    const img=banco.db.prepare("SELECT * FROM imagens WHERE chave=?").get(chave)
    exigir(img,"imagem",404,"404")
    res.setHeader("Content-Type",img.tipo)
    return res.end(img.dados)
  }
  validar(req.method==="POST")
  const form=await new Response(buf,{headers:{"Content-Type":req.headers["content-type"]}}).formData()
  const arq=form.get("")
  validar(arq&&["image/jpeg","image/webp","image/png"].includes(arq.type))
  const dados=Buffer.from(await arq.arrayBuffer())
  banco.executar(b=>{
    const {u,s}=sessao(b,req)
    exigir(u?.admin&&u.atual===s.id)
  })
  const r=banco.db.prepare("INSERT OR IGNORE INTO imagens VALUES(?,?,?)").run(chave,arq.type,dados)
  exigir(r.changes,"duplicada",409,"23505")
  res.end(JSON.stringify({Key:chave,Id:String(r.lastInsertRowid)}))
}
function sessao(b,req){
  const token=req.headers.authorization?.replace(/^Bearer /i,"")
  const s=token&&b.sessoes.find(x=>x.acesso===digest(token)&&x.exp>Date.now()/1000)
  const u=s&&b.contas.find(c=>c.id===s.conta)
  return {s,u}
}
function atender(ctx,rota){
  const {u,s,metodo}=ctx
  if(rota.startsWith("/auth/v1/")){
    validar(metodo==="POST"||rota.endsWith("/user")&&["GET","PUT"].includes(metodo)||rota.endsWith("/settings")&&metodo==="GET")
    return auth(ctx,rota.slice(9))
  }
  if(rota==="/rest/v1/rpc/ped_sessao_atual")return rpc(ctx,"ped_sessao_atual")
  if(u)exigir(permitida(u,s.id))
  if(u?.visitante)ctx.u=null
  if(rota==="/rest/v1/ped_progresso")return progresso(ctx)
  if(rota.startsWith("/rest/v1/rpc/")){
    const n=rota.slice(13)
    validar(metodo==="POST"||metodo==="GET"&&["ped_edicoes","ped_edicao_comentario","ped_aviso_atual"].includes(n))
    return rpc(ctx,n)
  }
  if(rota.startsWith("/functions/v1/")&&metodo==="POST")return funcao(ctx,rota.slice(14))
  if(rota.startsWith("/checkout/")&&["GET","POST"].includes(metodo))return checkout(ctx,rota.slice(10))
  ausente()
}

export function iniciar(pasta,porta=54321){
  validar(Number.isInteger(porta)&&porta>=0&&porta<=65535&&porta!==5391)
  const banco=abrir(pasta)
  banco.db.exec("CREATE TABLE IF NOT EXISTS imagens(chave TEXT PRIMARY KEY,tipo TEXT,dados BLOB)")
  const servidor=createServer(async(req,res)=>{
    res.setHeader("Content-Type","application/json; charset=utf-8")
    res.setHeader("Cache-Control","no-store")
    res.setHeader("X-Content-Type-Options","nosniff")
    res.setHeader("Referrer-Policy","no-referrer")
    try{
      const host="127.0.0.1:"+req.socket.localPort,origem="http://"+host
      exigir(req.headers.host===host)
      const origin=req.headers.origin
      if(origin){
        exigir(local(origin))
        res.setHeader("Access-Control-Allow-Origin",origin)
        res.setHeader("Vary","Origin")
        res.setHeader("Access-Control-Allow-Headers",req.headers["access-control-request-headers"]||"authorization,apikey,content-type")
        res.setHeader("Access-Control-Allow-Methods","GET, POST, PATCH, PUT, OPTIONS")
      }
      const metodo=req.method
      if(metodo==="OPTIONS"){res.statusCode=204;return res.end()}
      const url=new URL(req.url,origem),q=url.searchParams,rota=url.pathname
      const buf=await corpo(req)
      if(rota.startsWith("/storage/v1/object/"))return await imagem(req,res,url,buf,banco)
      const pagina=rota.startsWith("/checkout/")
      const p=metodo==="GET"?Object.fromEntries(q):buf.length&&!pagina?JSON.parse(buf.toString()):{}
      validar(p&&typeof p==="object"&&!Array.isArray(p))
      const resposta=banco.executar((b,carta)=>atender({b,carta,...sessao(b,req),req,origem,q,p,metodo},rota))
      if(pagina)res.setHeader("Content-Type","text/html; charset=utf-8")
      res.end(pagina?resposta:JSON.stringify(resposta))
    }catch(e){
      res.statusCode=e.status??(e instanceof SyntaxError?400:500)
      const message=e.status?e.message:"falha_local"
      res.end(JSON.stringify({erro:message,error:message,message,msg:message,code:e.status?e.code:"local",error_code:e.status?e.code:"local"}))
    }
  })
  servidor.once("close",banco.fechar)
  return servidor.listen(porta,"127.0.0.1")
}
if(import.meta.main)iniciar(fileURLToPath(new URL("../../../dados-locais/",import.meta.url)))
