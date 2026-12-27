import {Topo} from "../../treino/cadernos/Comuns"
import {Medal} from "lucide-react"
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
  return <p role="status">Aqui aparece só o seu resultado. {contaPed()?
    <a href="#/conta" onClick={()=>guardarVoltar({rota:rotaAtual()})}>Entrar na conta</a>:"Por enquanto, a contagem fica só neste aparelho."}</p>
}
export function Local(){
  const [semana,mudar]=useState(false)
  return <Topo id="rk-local" cena="ranking" selo="Ranking" titulo="Seu resultado neste aparelho" icone={Medal}>
    <Periodo semana={semana} mudar={mudar}/>
    <p className="ox-total"><strong>{diferentes(lerDados().historico,semana)}</strong> questões diferentes com correção</p>
    <SemConta/><a className="botao principal" href="#/treinar">Treinar questões</a></Topo>
}
