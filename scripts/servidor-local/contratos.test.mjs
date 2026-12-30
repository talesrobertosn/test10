import {afterAll,beforeAll,expect,test} from "vitest"
import {once} from "node:events"
import {randomUUID} from "node:crypto"
import {mkdtempSync,readFileSync,readdirSync,rmSync,statSync} from "node:fs"
import {join} from "node:path"
import {createClient} from "@supabase/supabase-js"
import {idDaQuestao} from "../../src/treino/identidade"
import {APLICATIVO_DADOS} from "../../src/marca"
import {definicoes} from "../../src/admin/dados/fontes"
import {lerAssinatura,lerEstado,lerPix} from "../../src/vendas/cobranca"
import {iniciar} from "./servidor.mjs"
import {nacional} from "./nacional.mjs"

const pasta=mkdtempSync(join(import.meta.dirname,"teste-"))
const chave="sb_publishable_desenvolvimento_local"
const conta=nome=>nome+"@exemplo.invalid"
const acesso=join(pasta,"acessos.txt")
const correio=join(pasta,"emails")
let servidor,url,a,g,s
function cliente(){
  return createClient(url,chave,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,flowType:"pkce",storageKey:randomUUID()}})
}
async function ligar(){
  servidor=iniciar(pasta,0)
  await once(servidor,"listening")
  expect(servidor.address().address).toBe("127.0.0.1")
  url="http://127.0.0.1:"+servidor.address().port
}
const fechar=()=>new Promise(resolve=>servidor.close(resolve))
async function entrar(nome){
  // Apenas a semente descartável gerada pelo próprio teste.
  const email=conta(nome)
  const password=readFileSync(acesso,"utf8").split("\n").find(l=>l.startsWith(email+" ")).split(" ")[1]
  const c=cliente()
  const {error}=await c.auth.signInWithPassword({email,password})
  expect(error).toBeNull()
  return c
}
const id=async c=>(await c.auth.getSession()).data.session.user.id
async function rpc(c,n,p={}){
  const {data,error}=await c.rpc(n,p)
  expect(error,n).toBeNull()
  return data
}
beforeAll(async()=>{
  await ligar()
  a=await entrar("administrador")
  g=await entrar("gratuito")
  s=await entrar("assinante")
})
afterAll(async()=>{
  await fechar()
  rmSync(pasta,{recursive:true,force:true})
})
test("origem, perfis e renovação",async()=>{
  expect((await fetch(url,{headers:{Origin:"https://exemplo.invalid"}})).status).toBe(403)
  expect((await fetch(url,{method:"OPTIONS",headers:{Origin:"http://localhost:5173"}})).status).toBe(204)
  expect((await cliente().rpc("ped_painel")).error.code).toBe("42501")
  const visitante=await entrar("visitante")
  expect((await visitante.from("ped_progresso").select()).error.code).toBe("42501")
  expect((await rpc(visitante,"ped_ranking_visitante")).lista).toEqual([])
  expect((await g.rpc("ped_painel")).error.code).toBe("42501")
  expect(await rpc(a,"ped_sou_admin")).toBe(true)
  expect(await rpc(g,"ped_sou_admin")).toBe(false)
  expect(lerAssinatura(await rpc(s,"ped_minha_assinatura")).ativa).toBe(true)
  expect((await g.auth.refreshSession()).error).toBeNull()
  expect((await g.auth.updateUser({data:{nome:"Exemplo",admin:true}})).error).toBeNull()
  expect(await rpc(g,"ped_sou_admin")).toBe(false)
  expect((await g.auth.getUser()).data.user.user_metadata.nome).toBe("Exemplo")
  expect((await rpc(a,"ped_painel")).cadastros).toBe(4)
})
const item=idDaQuestao("exemplo",1)
const copia=()=>({versao:randomUUID(),dados:{aplicativo:APLICATIVO_DADOS,versao:1,notas:{},favoritas:[],historico:Array.from({length:5},(_,i)=>({id:idDaQuestao("exemplo",i+1),data:Date.now(),certa:false}))}})
test("cópias privadas, disputa de versão e ranking optativo",async()=>{
  const usuario=await id(g),v=copia()
  expect((await g.from("ped_progresso").insert({usuario,...v}).select("versao").maybeSingle()).data).toEqual({versao:v.versao})
  expect((await g.from("ped_progresso").insert({usuario,...v})).error.code).toBe("23505")
  expect((await s.from("ped_progresso").insert({usuario,...v})).error.code).toBe("42501")
  expect((await a.from("ped_progresso").select("dados").eq("usuario",usuario)).data).toEqual([])
  const resultados=await Promise.all([1,2].map(()=>g.from("ped_progresso").update(copia()).eq("usuario",usuario).eq("versao",v.versao).select("versao").maybeSingle()))
  expect(resultados.filter(r=>r.data)).toHaveLength(1)
  for(const [i,c] of [g,s,a].entries()){
    if(i)expect((await c.from("ped_progresso").insert({usuario:await id(c),...copia()})).error).toBeNull()
    await rpc(c,"ped_ranking_participar",{participa:true,apelido:"Exemplo "+i})
  }
  expect((await rpc(g,"ped_ranking")).voce.geral).toBe(5)
  await rpc(g,"ped_ranking_vitrine",{emblemas:[1],mostra_dias:true})
  expect((await rpc(g,"ped_ranking",{periodo:"semana"})).voce.dias).toBe(1)
  expect((await rpc(g,"ped_turma_da_questao",{item})).respondentes).toBe(3)
  const anon=await rpc(cliente(),"ped_ranking_visitante")
  expect(anon.lista).toHaveLength(3)
  expect(JSON.stringify(anon)).not.toContain("Exemplo")
})
test("cotas e edições com histórico e conflito",async()=>{
  const pedido={tipo:"questao",itens:[{id:item,chave:randomUUID()}]}
  for(let i=0;i<2;i++)expect((await rpc(g,"ped_autorizar",pedido)).usadas).toBe(1)
  const dados={acao:"salvar",item,esperada:null,novos:{enunciado:"Enunciado de exemplo 1"}}
  expect((await s.rpc("ped_edicoes_admin",dados)).error.code).toBe("42501")
  const salvo=await rpc(a,"ped_edicoes_admin",dados)
  expect((await a.rpc("ped_edicoes_admin",dados)).error.code).toBe("P0001")
  expect((await (await fetch(url+"/rest/v1/rpc/ped_edicoes")).json())[item]).toEqual(dados.novos)
  expect((await rpc(a,"ped_edicoes_admin",{acao:"desfazer",item,esperada:salvo.versao})).historico).toHaveLength(2)
})
test("agenda pública, acesso administrativo e validação do nacional",async()=>{
  expect((await rpc(cliente(),"sn_obter")).edicao).toBeNull()
  expect(await rpc(a,"sn_admin_listar")).toEqual([])
  expect((await g.rpc("sn_admin_listar")).error.code).toBe("42501")
  expect((await g.rpc("sn_iniciar",{p_edicao:"exemplo"})).error.message).toBe("edicao_invalida")
})
test("ciclo do nacional em memória sem itens e sem exposição de outra participação",()=>{
  const edicao="2026-12",t=Date.now()
  const b={provas:[{edicao,tipo:"mensal",titulo:"Exemplo",publicado:true,destaque_inicio:true,config:{},duracao_min:60,
    abre_em:new Date(t-60000).toISOString(),fecha_em:new Date(t+60000).toISOString(),inscricoes:[],partes:[],itens:[]}]}
  const chamar=(n,id="um",p={})=>nacional({b,u:{id},p:{p_edicao:edicao,...p}},n)
  expect(chamar("inscrever").inscrito_em).toBeTruthy()
  expect(chamar("destaque_inicio").inscrito).toBe(true)
  expect(chamar("cancelar_inscricao").inscrito_em).toBeNull()
  expect(chamar("iniciar").itens).toEqual([])
  expect(chamar("obter","dois").minha).toBeNull()
  expect(chamar("salvar","um",{p_respostas:{}}).salvo_em).toBeTruthy()
  expect(()=>chamar("gabarito")).toThrow("nao_entregue")
  expect(chamar("entregar").no_tempo).toBe(true)
  expect(chamar("resultado").entregue_em).toBeTruthy()
  expect(chamar("ranking").top).toEqual([])
  expect(()=>chamar("resultado","dois")).toThrow("nao_iniciado")
})
test("armazenamento aceita upload apenas da equipe e recusa sobrescrita",async()=>{
  const bucket="anestesio-questoes",caminho="exemplo/1/arquivo.png"
  const arquivo=new Blob(["exemplo"],{type:"image/png"})
  const enviar=c=>c.storage.from(bucket).upload(caminho,arquivo)
  expect((await enviar(g)).error).toBeTruthy()
  expect((await enviar(a)).error).toBeNull()
  expect((await enviar(a)).error).toBeTruthy()
  const r=await fetch(a.storage.from(bucket).getPublicUrl(caminho).data.publicUrl)
  expect(await r.text()).toBe("exemplo")
})
test("aviso publicado, conflito de edição e retirada",async()=>{
  const publicar={acao:"publicar",mensagem:"Aviso de exemplo",cor:"info",esperado:null}
  const [x]=await rpc(a,"ped_avisos_admin",publicar)
  expect((await rpc(cliente(),"ped_aviso_atual")).id).toBe(x.id)
  expect((await a.rpc("ped_avisos_admin",publicar)).error.code).toBe("P0001")
  await rpc(a,"ped_avisos_admin",{acao:"retirar",esperado:x.id})
  expect(await rpc(cliente(),"ped_aviso_atual")).toBeNull()
})
test("suporte e cadastro com confirmação PKCE local",async()=>{
  const c=cliente(),email=conta("teste")
  expect((await c.functions.invoke("suporte",{body:{email,mensagem:"Mensagem de exemplo"}})).data.ok).toBe(true)
  const password=randomUUID()
  expect((await c.auth.signUp({email,password,options:{emailRedirectTo:"http://localhost:5173/?ped_login=1"}})).error).toBeNull()
  const carta=readdirSync(correio).map(f=>JSON.parse(readFileSync(join(correio,f),"utf8"))).find(x=>x.modelo==="signup")
  const codigo=new URL(carta.conteudo.link).searchParams.get("code")
  expect((await c.auth.exchangeCodeForSession(codigo)).error).toBeNull()
  expect(await rpc(c,"ped_excluir_minha_conta",{conta_exibida:await id(c),confirmacao:"EXCLUIR"})).toBe(true)
  expect((await c.rpc("ped_meu_acesso")).error).toBeTruthy()
})
test("Pix local, desistência e cartão sem redirecionamento externo",async()=>{
  const body={plano:"mensal",aceite_confirmado:true,aceite_termos_versao:"2026-12-30",cpf:"12345678909"}
  const pix=lerPix((await g.functions.invoke("criar-pix",{body})).data)
  const consultar=c=>c.functions.invoke("criar-pix",{body:{pedido_id:pix.pedido}})
  expect((await consultar(s)).error).toBeTruthy()
  for(const estado of ["pending","approved"])expect(lerEstado((await consultar(g)).data)).toBe(estado)
  expect((await rpc(g,"ped_meu_acesso")).assinante).toBe(true)
  expect((await g.functions.invoke("gerenciar-assinatura",{body:{acao:"desistir"}})).data.ok).toBe(true)
  const checkout=(await g.functions.invoke("criar-checkout",{body})).data.url
  expect(new URL(checkout).origin).toBe(url)
  expect((await fetch(checkout,{method:"POST"})).ok).toBe(true)
  expect((await rpc(g,"ped_minha_assinatura")).renova).toBe(true)
  expect((await g.functions.invoke("gerenciar-assinatura",{body:{acao:"cancelar"}})).data.ok).toBe(true)
})
test("cartas ficam no disco e o descadastro altera apenas a preferência escolhida",async()=>{
  const chamar=async body=>(await a.functions.invoke("cartas",{body})).data
  await rpc(a,"ped_cartas_admin",{acao:"ligar"})
  const {prontas}=await chamar({acao:"preparar"})
  const usuario=await id(g),x=prontas.find(x=>x.pessoa.id===usuario)
  expect(x).toBeTruthy()
  const pedido={acao:"iniciar",itens:[{usuario,tipo:x.tipo,versao:x.versao}]}
  expect((await chamar(pedido)).entraram).toBe(1)
  expect((await chamar(pedido)).ja_estavam).toBe(1)
  const carta=readdirSync(correio).map(f=>JSON.parse(readFileSync(join(correio,f),"utf8"))).find(x=>x.conteudo.sair)
  const dados=Object.fromEntries(new URLSearchParams(carta.conteudo.sair.split("?")[1]))
  expect((await cliente().functions.invoke("cartas",{body:{acao:"descadastrar",...dados}})).data.ok).toBe(true)
  expect((await rpc(g,"ped_preferencias_email"))[dados.c]).toBe(false)
})
test("fontes do painel passam nos validadores do aplicativo",async()=>{
  for(const [nome,f] of Object.entries(definicoes)){
    expect(f.valida(await rpc(a,f.funcao,f.argumentos)),nome).toBe(true)
    expect((await g.rpc(f.funcao,f.argumentos)).error.code,nome).toBe("42501")
  }
})
test("reinício preserva a semente e os dados, a terceira sessão revoga a mais antiga",async()=>{
  const preferencias=await rpc(g,"ped_preferencias_email",{novas:{novidades:true}})
  const marca=statSync(acesso).mtimeMs
  await fechar()
  await ligar()
  expect(statSync(acesso).mtimeMs).toBe(marca)
  const c=await entrar("gratuito")
  expect(await rpc(c,"ped_preferencias_email")).toEqual(preferencias)
  expect((await c.from("ped_progresso").select("dados").maybeSingle()).data.dados.historico).toHaveLength(5)
  const segunda=await entrar("gratuito")
  expect(await rpc(c,"ped_sessao_atual")).toBe(true)
  expect(await rpc(segunda,"ped_sessao_atual")).toBe(true)
  expect((await c.auth.refreshSession()).error).toBeNull()
  expect((await segunda.from("ped_progresso").select("dados").maybeSingle()).data.dados.historico).toHaveLength(5)
  const nova=await entrar("gratuito")
  expect(await rpc(segunda,"ped_sessao_atual")).toBe(true)
  expect(await rpc(c,"ped_sessao_atual")).toBe(false)
  expect(await rpc(nova,"ped_sessao_atual")).toBe(true)
  expect((await c.from("ped_progresso").select()).error.code).toBe("42501")
  expect((await c.auth.refreshSession()).error).toBeTruthy()
  expect((await nova.auth.signOut({scope:"local"})).error).toBeNull()
  expect(await rpc(segunda,"ped_sessao_atual")).toBe(true)
  const reentrada=await entrar("gratuito")
  expect(await rpc(reentrada,"ped_sessao_atual")).toBe(true)
  expect(await rpc(segunda,"ped_sessao_atual")).toBe(true)
  expect(await rpc(c,"ped_sessao_atual")).toBe(false)
  expect((await segunda.auth.signOut()).error).toBeNull()
})
test("a equipe continua com uma sessão por vez",async()=>{
  const anterior=await entrar("administrador")
  const atual=await entrar("administrador")
  expect(await rpc(anterior,"ped_sessao_atual")).toBe(false)
  expect(await rpc(atual,"ped_sessao_atual")).toBe(true)
})
