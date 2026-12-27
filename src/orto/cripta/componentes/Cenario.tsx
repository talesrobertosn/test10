import {useEffect,useState} from 'react'
import {climaDoCiclo,INTERVALO_CEU} from '../efeitos/cicloExterior'
import {estacaoBiblioteca} from '../biblioteca/estacoes'
import {Peca} from './Sprite'
export function Cenario({cena,clima,reduzido}:{cena:string;clima?:string;reduzido:boolean}){
  const [etapa,mudar]=useState(0)
  useEffect(()=>{
    if(reduzido)return
    const t=setInterval(()=>mudar(n=>n+1),INTERVALO_CEU)
    return ()=>clearInterval(t)
  },[reduzido])
  return <div className="ox-fundo" aria-hidden="true"><Peca nome={'sala-'+cena}/><Peca nome={etapa?climaDoCiclo(etapa):clima??'dia'}/><Peca nome={estacaoBiblioteca(new Date())}/></div>
}
export function TampoMesa({cenario}:{cenario:string}){return <span aria-hidden="true" className="ox-tampo"><Peca nome="mesa"/></span>}
