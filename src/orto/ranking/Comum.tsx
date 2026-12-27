import {useState} from "react"
import {lerDados} from "../../treino/historico"
import {contaPed} from "../../treino/imagens"
import {guardarVoltar,rotaAtual} from "../../treino/passagem"
import {diferentes} from "./regras"
import "./estilo.css"

export function Abas({atual}:{atual:string}){
  return <nav aria-label="Classificações">{[["ranking","Questões"],["ranking/cripta","Cripta"],["ranking/torre","Torre"],["ligas","Ligas"],["conquistas","Conquistas"],["banquinhos","Banquinhos"]].map(([id,nome])=>
    <a key={id} aria-current={atual===id?"page":undefined} href={"#/"+id}>{nome}</a>)}</nav>
}
export function Periodo({semana,mudar}:{semana:boolean;mudar:(s:boolean)=>void}){
  return <div role="group" aria-label="Período">{["Geral","Últimos 7 dias"].map((nome,i)=>
    <button key={nome} aria-pressed={semana===!!i} onClick={()=>mudar(!!i)}>{nome}</button>)}</div>
}
export function SemConta(){
  return <p role="status">Só o seu resultado neste aparelho está disponível. {contaPed()?
    <a href="#/conta" onClick={()=>guardarVoltar({rota:rotaAtual()})}>Entrar na conta</a>:"O serviço de contas não está configurado."}</p>
}
export function Local(){
  const [semana,mudar]=useState(false)
  return <section><h2>Seu resultado local</h2><Periodo semana={semana} mudar={mudar}/>
    <p>Questões diferentes com correção <strong>{diferentes(lerDados().historico,semana)}</strong></p>
    <SemConta/><a href="#/treinar">Continuar estudando</a></section>
}
