import {useEffect,useState} from 'react'
import {carregarAcervo} from '../dados/acervo'
import {useCarga} from '../../../flashcards/baralhos'
import {montarFila,proximo} from '../../../flashcards/fila'
import {responderCartao,useProgresso} from '../../../flashcards/progresso'
import {NOTAS,prazo} from '../../../flashcards/agenda'
import {HUMOR,avancarSerie,humorDe,SERIE_VAZIA,somDoHumor,type Humor} from './ClimaEstudo'
export function Estudo({primeiro,aoHumor,aoTranquilo}:{primeiro:string[];aoHumor:(h:Humor)=>void;aoTranquilo:(v:boolean)=>void;reduzido:boolean;aoAmpliar:(i:{src:string;legenda:string})=>void}){
  const {valor}=useCarga('cartas',carregarAcervo), p=useProgresso()
  const [fila,mudar]=useState(primeiro),[serie,definir]=useState(SERIE_VAZIA),[aberto,abrir]=useState(false)
  const id=fila[0]??proximo(montarFila(valor?.map(c=>c.id)??[],p),p)
  const c=valor?.find(c=>c.id===id)
  useEffect(()=>aoHumor(humorDe(serie)),[serie,aoHumor])
  useEffect(()=>{
    if(!c||aberto)return
    const timer=setTimeout(()=>definir(s=>({...s,parado:true})),HUMOR.paradoSegundos*1000)
    return ()=>clearTimeout(timer)
  },[id,aberto,c])
  return <section className="ox-estudo"><a href="#/flashcards">Baralhos</a> · <a href="#/flashcards/agenda">Calendário</a>
    <label><input type="checkbox" onChange={e=>aoTranquilo(e.target.checked)}/> Leitura tranquila</label>
    {c?<><h2>{c.frente}</h2>{c.imagem&&(aberto||c.imagem.lado==='frente')&&<img width={960} height={720} decoding="async" loading="lazy" src={import.meta.env.BASE_URL+c.imagem.arquivo} alt={aberto?c.imagem.legenda:'Figura'}/>}
    {aberto?<><p>{c.resposta}</p><p>{c.explicacao}</p>{NOTAS.map(n=><button key={n.id} onClick={()=>{
      const nova=avancarSerie(serie,n.id==='denovo'?'errei':n.id==='dificil'?'hesitei':'sabia')
      somDoHumor(humorDe(serie),humorDe(nova));definir(nova)
      responderCartao(c.id,n.id);abrir(false);mudar(fila.slice(1))
    }}>{n.nome} · {prazo(p.cartoes[c.id]?.r,n.id)}</button>)}</>:<button onClick={()=>abrir(true)}>Mostrar verso</button>}</>:<p>{valor===null?'Não foi possível carregar os cartões.':valor?'Sem cartões pendentes.':'Carregando cartões'}</p>}
  </section>
}
