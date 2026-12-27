import {useEffect,useState} from "react";
import type {Vista} from "../classificacoes/modelo";

interface Props {vistas:Vista[]; indice:number; escolher:(i:number)=>void}

export function Cortes({vistas,indice,escolher}:Props){
  const [rodando,rodar]=useState(false);
  const [tempo,ajustar]=useState(1500);
  const total=vistas.length;
  useEffect(()=>{
    if(!rodando)return;
    const timer=window.setTimeout(()=>{
      if(indice+1===total)rodar(false);
      else escolher(indice+1);
    },tempo);
    return ()=>window.clearTimeout(timer);
  },[rodando,tempo,indice,total,escolher]);
  function iniciar(){
    if(!rodando && indice===total-1)escolher(0);
    rodar(!rodando);
  }
  return <div className="ft-barra" onKeyDown={e=>{
    if(e.key==="Escape")rodar(false);
  }}>
    <label>Corte {indice+1} de {total}
      <input type="range" min={0} max={total-1} value={indice}
        onChange={e=>{rodar(false);escolher(+e.target.value);}}/>
    </label>
    <label>Intervalo <select value={tempo} onChange={e=>ajustar(+e.target.value)}>
      <option value={1000}>1 segundo</option>
      <option value={1500}>1,5 segundo</option>
      <option value={3000}>3 segundos</option>
    </select></label>
    <button aria-pressed={rodando} onClick={iniciar}>{rodando?"Parar varredura":"Varrer cortes"}</button>
    {vistas.map((v,i)=><button key={i} aria-pressed={indice===i}
      onClick={()=>{rodar(false);escolher(i);}}>{v.nome}</button>)}
  </div>;
}
