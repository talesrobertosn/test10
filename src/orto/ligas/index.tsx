import {useEffect,useState} from "react"
import {MARCA} from "../../marca"
import {lerConsulta} from "../../rota"
import {conferirApelido} from "../../treino/ranking/api"
import {Abas,Local,Periodo} from "../ranking/Comum"
import {consultar,usarConta} from "../ranking/conta"
import {codigoValido,mensagem,meta,nomeValido,type Linha} from "./regras"

type Liga={id:string;nome:string;dono:boolean;membros:number;placar?:{lider:string;posicao:number}}
type Respostas={
  lista:{liberado:boolean;ligas:Liga[]}
  previa:{liberado:boolean;inscrito:boolean;criador:string;id:string;nome:string;membros:number}
  placar:{codigo:string;linhas:Linha[];dono:boolean;nome:string}
}
type Dados={[T in keyof Respostas]:Respostas[T]&{tipo:T}}[keyof Respostas]
const destino=(id:string)=>"#/ligas?liga="+encodeURIComponent(id)
const quantidade=(n:number)=>n+(n===1?" membro":" membros")
const plano=<p>O acesso às ligas requer assinatura. <a href="#/planos">Ver planos</a></p>
const pedir=<T,>(acao:string,d:Record<string,string>)=>consultar<T>("ped_ligas",{acao,d})

export function Ligas({rota}:{rota:string[]}){
  const conta=usarConta(),consulta=lerConsulta()
  const codigo=(consulta.get("entrar")||"").trim().toUpperCase(),id=consulta.get("liga")||rota[1]||""
  return <div className="ox-sala">
    <Abas atual="ligas"/>
    <h1>Ligas por serviço</h1>
    <p>Compare o total de questões diferentes com os colegas do seu serviço. Só membros veem a classificação. O apelido vale apenas nesta liga.</p>
    {conta===null?<Local/>:<Painel key={JSON.stringify([conta,codigo,id])} id={id} codigo={codigo} nova={consulta.has("nova")}/>}
  </div>
}

function Painel({id,codigo,nova}:{id:string;codigo:string;nova:boolean}){
  const [semana,mudar]=useState(false),[vez,recarregar]=useState(0)
  const [dados,definir]=useState<Dados>(),[erro,avisar]=useState(""),[ocupado,bloquear]=useState(false)
  const [nome,escrever]=useState(""),[apelido,escolher]=useState(""),[convite,digitar]=useState("")
  const [copiado,copiar]=useState(false)
  const acao=codigo?"previa":id?"placar":"lista"
  useEffect(()=>{
    let vivo=true
    avisar("")
    if(codigo&&!codigoValido(codigo)){avisar(mensagem(Error("convite_invalido")));return}
    pedir<Respostas[typeof acao]>(acao,{...(id&&!codigo?{id}:{}),codigo,periodo:semana?"semana":"geral"}).then(r=>{
      if(!vivo)return
      if(acao==="previa"&&"inscrito" in r){
        if(r.inscrito)location.replace(destino(r.id))
        else definir({...r,tipo:"previa"})
      }else if(acao==="lista"&&"ligas" in r&&Array.isArray(r.ligas))definir({...r,tipo:"lista"})
      else if(acao==="placar"&&"linhas" in r&&Array.isArray(r.linhas))definir({...r,tipo:"placar"})
      else throw Error("resposta_invalida")
    }).catch(e=>{if(vivo)avisar(mensagem(e))})
    return ()=>{vivo=false}
  },[id,codigo,acao,semana,vez])
  useEffect(()=>{
    if(!copiado)return
    const t=setTimeout(()=>copiar(false),2500)
    return ()=>clearTimeout(t)
  },[copiado])
  function atualizar(){definir(undefined);recarregar(n=>n+1)}
  async function executar(tipo:string,d:Record<string,string>){
    if(ocupado)return
    bloquear(true);avisar("")
    try{
      const valor=await pedir<string|boolean>(tipo,d)
      if(typeof valor==="string")location.hash=destino(valor)+(tipo==="criar"?"&nova=1":"")
      else if(tipo==="sair")location.hash="#/ligas"
      else atualizar()
    }catch(e){avisar(mensagem(e))}finally{bloquear(false)}
  }
  function sair(grupo:string,dono:boolean){
    if(window.confirm(dono?"Encerrar a liga para todos? Esta ação é permanente.":"Sair desta liga?"))void executar("sair",{id:grupo})
  }
  const aviso=erro&&<p role="alert">{erro}</p>
  const voltar=<a href="#/ligas">Minhas ligas</a>
  if(!dados)return <section>{erro?<>{aviso}<button onClick={atualizar}>Tentar novamente</button>{voltar}</>:<p role="status">Carregando liga...</p>}</section>
  const validado=conferirApelido(apelido)
  const formulario=<form onSubmit={e=>{
    e.preventDefault()
    if("apelido" in validado&&(codigo||nomeValido(nome)))void executar(codigo?"entrar":"criar",{nome:nome.trim(),apelido:validado.apelido,codigo})
  }}>
    {!codigo&&<label>Nome da nova liga<input required minLength={3} maxLength={60} value={nome} onChange={e=>escrever(e.target.value)}/></label>}
    {nome&&!nomeValido(nome)&&<small>Use de 3 a 60 caracteres, sem sinais de marcação ou arroba.</small>}
    <label>Seu apelido na liga<input required maxLength={24} value={apelido} onChange={e=>escolher(e.target.value)}/></label>
    {apelido&&"erro" in validado&&<small>{validado.erro}</small>}
    <small>Os membros verão seu apelido e seus totais geral e semanal. Quem receber o convite verá o apelido de quem criou a liga.</small>
    <button type="submit" disabled={ocupado||"erro" in validado||(!codigo&&!nomeValido(nome))}>{ocupado?"Aguarde...":codigo?"Entrar na liga":"Criar liga"}</button>
  </form>
  if(dados.tipo==="previa")return <section><h2>Convite para {dados.nome}</h2>
    <p>Liga de {dados.criador} · {quantidade(dados.membros)}</p>{dados.liberado?formulario:plano}{aviso}{voltar}</section>
  if(dados.tipo==="lista")return <>
    <section><h2>Minhas ligas</h2>{aviso}
      {!dados.ligas.length&&<p>Você ainda não participa de uma liga.</p>}
      {dados.ligas.map(l=><div className="ox-linha" key={l.id}>
        {dados.liberado?<a href={destino(l.id)}>{l.nome}</a>:<strong>{l.nome}</strong>}
        <span>{quantidade(l.membros)}{l.dono?" · criada por você":""}</span>
        {l.placar&&<small>Você em {l.placar.posicao}º · Liderança de {l.placar.lider}</small>}
        {!dados.liberado&&<button disabled={ocupado} onClick={()=>sair(l.id,l.dono)}>{l.dono?"Encerrar":"Sair"}</button>}
      </div>)}
      <button onClick={atualizar}>Atualizar</button>
    </section>
    {dados.liberado?<div className="ox-grade">
      <section><h2>Criar liga</h2>{formulario}</section>
      <section><h2>Recebeu um convite?</h2><form onSubmit={e=>{e.preventDefault();if(codigoValido(convite))location.hash="#/ligas?entrar="+convite}}>
        <label>Código de 12 caracteres<input value={convite} maxLength={12} onChange={e=>digitar(e.target.value.trim().toUpperCase())}/></label>
        <button type="submit" disabled={!codigoValido(convite)}>Ver convite</button>
      </form></section>
    </div>:plano}
  </>
  const link=location.origin+location.pathname+"#/ligas?entrar="+dados.codigo
  const texto=encodeURIComponent("Convite para a liga "+dados.nome+" no "+MARCA.nome+". "+link)
  async function copiarLink(){
    try{await navigator.clipboard.writeText(link);copiar(true)}catch{window.prompt("Copie o convite",link)}
  }
  return <>
    <section><h2>{dados.nome}</h2><p>{quantidade(dados.linhas.length)}</p>
      <Periodo semana={semana} mudar={s=>{if(s!==semana){definir(undefined);mudar(s)}}}/>
      <p className="ox-destaque">{meta(dados.linhas)}</p>{aviso}
      <ol className="ox-placar">{dados.linhas.map(l=><li className="ox-linha" key={l.posicao} data-eu={l.voce}>
        <b>{l.posicao}º</b><strong>{l.apelido}{l.voce?" (você)":""}{l.dono?" · criou a liga":""}</strong>
        <span>{l.total.toLocaleString("pt-BR")}</span>
        {dados.dono&&l.ficha&&!l.voce&&<button disabled={ocupado} aria-label={"Remover "+l.apelido} onClick={()=>{
          if(l.ficha&&window.confirm("Remover "+l.apelido+" da liga?"))void executar("remover",{id,ficha:l.ficha})
        }}>Remover</button>}
        <progress aria-label="Em relação ao líder" value={l.total} max={Math.max(1,dados.linhas[0].total)}/>
      </li>)}</ol>
      <small>Cada questão diferente com resposta corrigida conta uma vez por período.</small>
      <button onClick={atualizar}>Atualizar</button>
    </section>
    <section><h2>{nova?"Liga criada. Convide seus colegas":"Convidar colegas"}</h2>
      <p>Código <b>{dados.codigo}</b>. Compartilhe apenas com o seu serviço. Quem tiver acesso às ligas e o código poderá entrar.</p>
      <div className="ox-linha"><button onClick={copiarLink}>{copiado?"Link copiado":"Copiar link"}</button>
        <a href={"https://wa.me/?text="+texto} target="_blank" rel="noreferrer">Convidar pelo WhatsApp</a></div>
    </section>
    <div className="ox-linha">{voltar}
      <button disabled={ocupado} onClick={()=>{
        const valor=window.prompt("Novo apelido na liga",dados.linhas.find(l=>l.voce)?.apelido)
        if(valor===null)return
        const r=conferirApelido(valor)
        if("erro" in r)avisar(r.erro)
        else void executar("apelido",{id,apelido:r.apelido})
      }}>Alterar apelido</button>
      {dados.dono&&<button disabled={ocupado} onClick={()=>{
        const valor=window.prompt("Novo nome da liga",dados.nome)?.trim()
        if(valor===undefined||valor===dados.nome)return
        if(!nomeValido(valor))avisar("Use de 3 a 60 caracteres, sem sinais de marcação ou arroba.")
        else void executar("renomear",{id,nome:valor})
      }}>Renomear</button>}
      <button disabled={ocupado} onClick={()=>sair(id,dados.dono)}>{dados.dono?"Encerrar liga":"Sair da liga"}</button>
    </div>
  </>
}
export default Ligas
