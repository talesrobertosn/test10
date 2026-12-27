import {Topo} from "../../treino/cadernos/Comuns"
import {Medal} from "lucide-react"
import {lazy,Suspense,useEffect,useState} from "react"
import {lerConsulta} from "../../rota"
import {Medalha} from "../../treino/conquistas/Medalha"
import {limparRanking} from "../../treino/ranking/api"
import {ler} from "../cripta/local"
import {CHAVE_RECORDES,RECORDES_VAZIOS} from "../cripta/progresso"
import {Abas,Local,SemConta} from "./Comum"
import {consultar,usarConta} from "./conta"
import {classificar,recorde,type Linha,type Modo} from "./regras"

const Geral=lazy(()=>import("../../treino/ranking/Pagina"))
export function Ranking({rota}:{rota:string[]}){
  const conta=usarConta(),aba=rota[1]||lerConsulta().get("aba")
  if(aba==="cripta"||aba==="torre"||aba==="flashcards")return <RankingModalidade rota={rota}/>
  return <div className="cd-coluna ox-classificacao">
    {conta===null?<><Local/><div className="ox-sala"><Abas atual="ranking"/></div></>:
      <Suspense fallback={<p role="status">Carregando ranking...</p>}><Geral key={conta} navegacao={
        <div className="ox-sala"><Abas atual="ranking"/>
          <button onClick={()=>{limparRanking();window.dispatchEvent(new Event("anestesio:ranking"))}}>Atualizar ranking</button>
        </div>}/></Suspense>}
  </div>
}

export function RankingModalidade({rota}:{rota:string[]}){
  const conta=usarConta(),modo=rota[1]==="torre"||lerConsulta().get("aba")==="torre"?"torre":"cripta"
  return <Torneio key={modo+conta} modo={modo} conectado={conta!==null}/>
}
export const RankingCripta=RankingModalidade

function Torneio({modo,conectado}:{modo:Modo;conectado:boolean}){
  const [nivel,mudar]=useState("todos")
  const [vez,atualizar]=useState(0)
  const melhor=recorde(modo,ler(CHAVE_RECORDES,RECORDES_VAZIOS))
  return <div className="cd-coluna ox-classificacao">
    <Topo id="rk-modalidade" icone={Medal} cena="ranking" selo="Ranking" titulo={modo==="torre"?"Ranking da Torre":"Ranking da Cripta"}>
      <p>Seu recorde local em todas as dificuldades válidas<br/><strong>{melhor?"Andar "+melhor:"Nenhum andar registrado"}</strong></p>
      <a className="cd-acao" href={modo==="torre"?"#/cripta/torre":"#/cripta"}><strong>Jogar na {modo==="torre"?"Torre":"Cripta"}</strong></a>
    </Topo>
    <div className="ox-sala">
      <Abas atual={"ranking/"+modo}/>
      <section>
      {!conectado&&<SemConta/>}
      <div className="ox-linha">
        <a href="#/cripta/inventario">Inventário e recordes</a><a href="#/conquistas">Ver emblemas</a></div>
    </section>
    {conectado&&<>
      <div role="group" aria-label="Dificuldade">
        {[["todos","Todas"],["normal","Normal"],["dificil","Difícil"]].map(([id,n])=>
          <button key={id} aria-pressed={id===nivel} onClick={()=>mudar(id)}>{n}</button>)}
        <button onClick={()=>atualizar(v=>v+1)}>Atualizar</button>
      </div>
      <Placar key={nivel+vez} modo={modo} nivel={nivel}/>
    </>}
    <details open><summary>Como funciona</summary>
      <p>Vale o maior andar de cada modalidade em partidas normais ou difíceis. O servidor confere as rodadas. Em caso de empate, fica à frente quem chegou primeiro. O recorde local pode incluir partidas sem conexão.</p>
      <p>O placar mostra os 50 primeiros e a sua posição. Só participa quem escolhe um apelido no <a href="#/ranking">ranking geral</a>. Você pode sair por lá.</p>
    </details>
    </div>
  </div>
}
function Placar({modo,nivel}:{modo:Modo;nivel:string}){
  const [lista,definir]=useState<Linha[]|null>()
  useEffect(()=>{
    let vivo=true
    consultar("ped_torneio",{p_modo:modo,p_nivel:nivel}).then(classificar).then(l=>{if(vivo)definir(l)}).catch(()=>{if(vivo)definir(null)})
    return ()=>{vivo=false}
  },[modo,nivel])
  if(lista===undefined)return <p role="status">Carregando classificação...</p>
  if(lista===null)return <p role="alert">Classificação indisponível. O resultado acima é local. Use Atualizar para tentar novamente.</p>
  if(!lista.length)return <p>Nenhum resultado confirmado nesta modalidade.</p>
  const eu=lista.find(l=>l.voce),acima=lista.find(l=>l.posicao===(eu?.posicao??0)-1)
  const linha=(l:Linha)=><li key={l.posicao} className="ox-linha" data-eu={l.voce}>
    <b>{l.posicao}º</b><strong>{l.apelido}{l.voce?" (você)":""}</strong>
    {l.emblemas.map(id=><a key={id} href={"#/conquistas/"+id} aria-label={"Ver emblema "+id}><Medalha id={id} tamanho={36}/></a>)}
    <span>Andar {l.valor}</span><progress aria-label="Em relação ao líder" max={lista[0].valor} value={l.valor}/>
  </li>
  return <section><h2>Pódio</h2>
    {eu?<p>Você está em {eu.posicao}º lugar. {acima?"Chegue ao andar "+(acima.valor+1)+" para passar "+acima.apelido+".":eu.posicao===1?"Você lidera a classificação.":""}</p>:<p>Seu apelido ainda não aparece neste placar.</p>}
    <ol className="ox-grade ox-placar">{lista.slice(0,3).map(linha)}</ol>
    {lista.length>3&&<><h3>Classificação</h3><ol className="ox-placar" start={4}>{lista.slice(3).map(linha)}</ol></>}
  </section>
}
export default Ranking
