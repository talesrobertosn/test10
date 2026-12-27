import {createContext,useContext,useEffect,useState,type ReactNode} from "react"
import {formacao} from "../../treino/formacao"
import {usarMeta} from "../../treino/situacaoConta"
import {chaveDados,gravar,ler} from "../../treino/historico"
import type {Periodo,Ranking} from "../../treino/ranking/api"
import {consultar} from "./conta"

type Resposta={meu:string|null;lista:{apelido:string;servico:string}[]}
const Contexto=createContext(new Map<string,string>())

export function SeloServico({apelido}:{apelido:string}){
  const servico=useContext(Contexto).get(apelido)
  const [aberto,mudar]=useState(false)
  if(!servico)return null
  return <span className="ox-servico"><button type="button" aria-expanded={aberto} title={servico}
    onClick={()=>mudar(!aberto)}>{aberto?servico:"Serviço"}</button></span>
}

export function Servicos({ranking,periodo,children}:{ranking:Ranking|null;periodo:Periodo;children:ReactNode}){
  const [resposta,definir]=useState<Resposta>(),[erro,falhar]=useState(false),[ocupado,bloquear]=useState(false)
  const [campeao,mostrar]=useState("")
  const servico=formacao(usarMeta().ped_formacao).servico
  const lider=ranking?.lista[0]?.apelido
  useEffect(()=>{
    if(!lider)return
    const chave=chaveDados+":lider:"+periodo,antes=ler(chave,"")
    gravar(chave,lider)
    if(!antes||antes===lider)return
    mostrar(lider)
    const fim=setTimeout(()=>mostrar(""),4200)
    return ()=>{clearTimeout(fim);mostrar("")}
  },[lider,periodo])
  useEffect(()=>{
    let vivo=true
    definir(undefined);falhar(false);bloquear(false)
    if(ranking)consultar<Resposta>("ped_servicos",{periodo}).then(d=>{if(vivo)definir(d)}).catch(()=>{})
    return ()=>{vivo=false}
  },[ranking,periodo])
  async function alterar(){
    bloquear(true);falhar(false)
    try{definir(await consultar<Resposta>("ped_servicos",{periodo,publicar:!resposta?.meu}))}
    catch{falhar(true)}finally{bloquear(false)}
  }
  return <Contexto.Provider value={new Map(resposta?.lista.map(l=>[l.apelido,l.servico]))}>
    <div className="ox-sala">
      {campeao&&<p role="status" className="ox-destaque">Nova liderança de {campeao} no ranking {periodo==="semana"?"dos últimos sete dias":"geral"}.</p>}
      {ranking?.voce.apelido&&resposta&&<section>
        <h2>Privacidade do serviço</h2>
        <p>Seu serviço fica oculto até você escolher mostrá-lo ao lado do apelido. Esta opção é independente das ligas.</p>
        {resposta.meu||servico?<button type="button" aria-pressed={!!resposta.meu} disabled={ocupado} onClick={alterar}>
          {resposta.meu?"Ocultar "+resposta.meu:"Mostrar "+servico+" no ranking"}</button>:<a href="#/minha-pagina">Preencher serviço no perfil</a>}
        {erro&&<p role="alert">Não foi possível alterar a visibilidade. Tente novamente.</p>}
      </section>}
    </div>
    {children}
  </Contexto.Provider>
}
