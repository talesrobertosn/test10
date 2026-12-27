import {useEffect,useState} from 'react'
import {AparenciaFlashcards} from './componentes/AparenciaFlashcards'
import {Arena} from './componentes/Arena'
import {Entrada} from './componentes/Entrada'
import {Inventario} from './componentes/Inventario'
import {Peca} from './componentes/Sprite'
import {chaveFlashcards,useProgresso} from '../../flashcards/progresso'
import './cripta.css'

function Impacto(){
  const [ponto,mostrar]=useState<{x:number;y:number}|null>(null)
  useEffect(()=>{
    let t=0
    function receber(e:Event){
      mostrar((e as CustomEvent).detail)
      clearTimeout(t)
      t=window.setTimeout(()=>mostrar(null),260)
    }
    window.addEventListener('ox-impacto',receber)
    return ()=>{clearTimeout(t);window.removeEventListener('ox-impacto',receber)}
  },[])
  return ponto?<div aria-hidden="true" className="ox-impacto" style={{left:ponto.x,top:ponto.y}}><Peca nome="impacto"/></div>:null
}
export function PaginaCripta({rota}:{rota:string[]}){
  useProgresso()
  const secao=rota[1]
  return <div className="ox-cripta" key={chaveFlashcards()+secao}><AparenciaFlashcards>
    {secao==='inventario'||secao==='ranking'?<Inventario/>:secao==='torre'?<Arena modo="torre"/>:
      ['jogar','masmorra','cripta','estudo'].includes(secao)?<Arena abrirEstudo={secao==='estudo'}/>:<Entrada/>}
    <Impacto/>
  </AparenciaFlashcards></div>
}
export default PaginaCripta
