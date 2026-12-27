import {useEffect,useRef,useState} from "react"
import {Animado,type Acao} from "../../componentes/Animado"
import {nomes} from "../../componentes/Turma"
import {chaveDados,gravar,ler} from "../../treino/historico"
import medalha from "../../arte/estudo/medalha.webp"
import {FUSO_DIA} from "../../util/dia"
import {Abas} from "../ranking/Comum"
import {cartas,chegada,cores,filtrar,ids,poses,segredo,sortear,toque,type Cor,type Id,type Pose} from "./album"
import "./sala.css"

const imagens=import.meta.glob("../../arte/banco/*.webp",{eager:true,import:"default"}) as Record<string,string>
const acoes:Partial<Record<Pose,Acao>>={aceno:"aceno",livro:"pagina",lupa:"lupa",pensa:"pensa",prancheta:"aponta",festa:"comemora",trofeu:"vitoria"}
const lista=Object.keys(poses) as Pose[]
const textos={
  azul:["Estudo","Toque na medalha.","Cada questão diferente conta uma vez no ranking.","No ranking, escolha entre o total e os últimos sete dias.","A vitrine comporta até três emblemas."],
  verde:["Revisão","Toque três vezes para uma pausa.","Os cartões têm uma fila de revisão própria.","A Cripta e a Torre têm recordes separados.","As conquistas secretas revelam o critério depois do desbloqueio."],
  ambar:["Convites","Toque quatro vezes para mudar de pose.","O apelido de uma liga vale só para ela.","O código da liga permite convidar colegas.","A coleção fica neste navegador."]
}
const chave=()=>chaveDados+":banquinhos:v1"
const lerAlbum=()=>filtrar(ler(chave(),[]))
const evento="anestesio:banquinhos"
function descobrir(id:Id){
  const anterior=lerAlbum()
  if(!anterior.includes(id)&&!gravar(chave(),[...anterior,id]))return false
  window.dispatchEvent(new Event(evento))
  return true
}
const reduzido=()=>typeof window==="undefined"||!!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
function Foto({cor,pose}:{cor:Cor;pose:Pose}){
  return <img decoding="async" loading="lazy" width="100" height="100" alt={nomes[cor]+", "+poses[pose]} src={imagens["../../arte/banco/"+pose+"-"+cor+".webp"]}/>
}

export function SalaBanquinhos({convites=false}:{convites?:boolean}){
  const [sorte]=useState(()=>chegada())
  const [cena,exibir]=useState<{cor:Cor;pose:Pose;texto:string}>()
  const tempos=useRef<number[]>([]),vez=useRef(0),faixa=useRef<HTMLElement>(null)
  function revelar(id:Id){
    const c=cartas[id]
    exibir({...c,texto:descobrir(id)?c.nome:c.nome+". Não foi possível salvar a descoberta."})
  }
  useEffect(()=>{
    if(convites)return
    if(sorte.ouro)revelar("ouro")
    const visita=sorte.visita&&!reduzido()?window.setTimeout(()=>{if(!document.hidden)revelar("visita")},8500):0
    let teclas:string[]=[],ultima="",timer=0
    function digitar(e:KeyboardEvent){
      if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||document.activeElement?.closest("input,textarea,select,[contenteditable=true]"))return
      teclas=[...teclas,e.key.toLowerCase()].slice(-10)
      const id=segredo(teclas)
      if(id){teclas=[];revelar(id)}
    }
    const hora=new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",hourCycle:"h23",timeZone:FUSO_DIA})
    function agendar(inicio:boolean){
      const min=inicio?8:window.matchMedia?.("(max-width:60rem)").matches?60:35
      timer=window.setTimeout(()=>{
        const r=faixa.current?.getBoundingClientRect()
        if(!document.hidden&&r&&r.bottom>0&&r.top<innerHeight){
          const d=new Date(),s=sortear(d,Number(hora.format(d)),ultima,reduzido())
          ultima=s.id
          if(s.carta)revelar(s.carta)
          else{
            const cor=cores[Number(s.id)%3]
            exibir({cor,pose:lista[Number(s.id)%lista.length],texto:textos[cor][2+Number(s.id)%3]})
          }
        }
        agendar(false)
      },1000*(min+Math.random()*(inicio?6:min)))
    }
    agendar(true)
    window.addEventListener("keydown",digitar)
    return ()=>{clearTimeout(timer);clearTimeout(visita);window.removeEventListener("keydown",digitar)}
  },[convites,sorte])
  function tocar(cor:Cor){
    if(convites&&cor==="verde")return revelar("equipe")
    if(cor===(convites?"ambar":"verde")){
      tempos.current=toque(tempos.current,Date.now(),convites?5000:6000)
      if(!tempos.current.length)return revelar(convites?"encontro":"pausa")
    }
    if(cor==="ambar"&&++vez.current%4===0)exibir({cor,pose:"pilha",texto:poses.pilha})
    else exibir({cor,pose:"pensa",texto:textos[cor][2+Math.floor(Math.random()*3)]})
  }
  return <div className="ox-sala"><section ref={faixa}>
    <h2>{convites?"Área de convites":"Sala dos Banquinhos"}</h2>
    <div className="ox-linha">
      <button aria-label="Medalha" onClick={()=>revelar(convites?"convite":"marca")}><img decoding="async" loading="lazy" src={medalha} width="56" height="56" alt=""/></button>
      {cores.map(c=><button key={c} aria-label={nomes[c]} onClick={()=>tocar(c)}>
        <Foto cor={c} pose={cena?.cor===c?cena.pose:"parado"}/></button>)}
    </div>
    <p role="status">{cena?.texto??"Toque na medalha ou em um Banco para explorar a coleção."}</p>
    <a href="#/banquinhos">Ver álbum e pistas</a>
  </section></div>
}

function Ficha({cor}:{cor:Cor}){
  const [i,mudar]=useState(0),[vez,repetir]=useState(0),[fala,trocar]=useState(()=>Math.floor(Math.random()*3))
  const pose=lista[i],acao=acoes[pose],texto=textos[cor]
  return <article className="ox-ficha">
    <h2>{nomes[cor]}</h2><small>{texto[0]} · {texto[1]}</small>
    <div key={vez} className="ox-foto">{acao&&!reduzido()?<Animado personagem={cor} acao={acao} tamanho={130}/>:<Foto cor={cor} pose={pose}/>}</div>
    <div role="group" aria-label={"Poses de "+nomes[cor]}>
      <button aria-label="Pose anterior" onClick={()=>mudar((i+lista.length-1)%lista.length)}>‹</button>
      <select aria-label="Escolher pose" value={i} onChange={e=>mudar(Number(e.target.value))}>{lista.map((p,n)=><option key={p} value={n}>{poses[p]}</option>)}</select>
      <button aria-label="Próxima pose" onClick={()=>mudar((i+1)%lista.length)}>›</button>
    </div>
    <small aria-live="polite">Pose {i+1} de {lista.length}</small>
    <button onClick={()=>repetir(v=>v+1)}>Repetir pose</button>
    <p aria-live="polite">{texto[fala+2]}</p>
    <button onClick={()=>trocar(n=>(n+1+Math.floor(Math.random()*2))%3)}>Outra fala</button>
  </article>
}

export function Banquinhos({rota}:{rota:string[]}){
  const [vistas,mudar]=useState(lerAlbum)
  useEffect(()=>{
    const lerNovas=()=>mudar(lerAlbum())
    lerNovas()
    window.addEventListener(evento,lerNovas);window.addEventListener("storage",lerNovas)
    return ()=>{window.removeEventListener(evento,lerNovas);window.removeEventListener("storage",lerNovas)}
  },[])
  return <div className="ox-sala"><Abas atual={rota[0]}/><h1>Banquinhos</h1>
    <p>Explore as {lista.length*cores.length} variações do Banco. As descobertas ficam neste navegador e não alteram o ranking.</p>
    <div className="ox-grade">{cores.map(c=><Ficha key={c} cor={c}/>)}</div>
    <SalaBanquinhos/><SalaBanquinhos convites/>
    <h2>Álbum de raridades</h2>
    <p aria-live="polite">{vistas.length} de {ids.length} descobertas</p>
    <ul className="ox-grade">{ids.map(id=>{
      const c=cartas[id],vista=vistas.includes(id)
      return <li key={id}><article><Foto cor={c.cor} pose={vista?c.pose:"parado"}/>
        <strong>{vista?c.nome:"Ainda não encontrada"}</strong><span>{vista?"Descoberta registrada.":c.pista}</span></article></li>
    })}</ul><a href="#/">Voltar ao início</a>
  </div>
}
export default Banquinhos
