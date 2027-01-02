import {useLayoutEffect,useRef} from "react";
import type {Avaliacao} from "./motor";

const OPCOES:[Avaliacao,string][]=[["certa","Acertei"],["parcial","Parcial"],["errada","Errei"]];
const DEPOIS:Record<Avaliacao,string>={
  certa:"Você marcou que acertou.",
  parcial:"Você marcou que acertou em parte: ela volta antes para revisão.",
  errada:"Você marcou que errou: ela entra na Revisão de hoje."
};
/** Discursiva (do Orto): ninguém corrige por você. Depois de ler a resposta esperada, você diz como foi. */
export function Autoavaliacao({valor,avaliar,porItem}:{valor?:Avaliacao;porItem?:boolean;avaliar:(v:Avaliacao)=>void}){
  const escolhido=useRef<HTMLButtonElement|null>(null);
  const aviso=useRef<HTMLParagraphElement>(null);
  useLayoutEffect(()=>{
    if(!valor||!escolhido.current)return;
    // A gravação pode terminar depois que a pessoa já moveu o foco.
    if(!escolhido.current.isConnected&&document.activeElement===document.body)aviso.current?.focus();
    escolhido.current=null;
  },[valor]);
  if(valor) return <p ref={aviso} tabIndex={-1} className={porItem?undefined:"ped-aviso"} role="status">
    {porItem?OPCOES.find(([v])=>v===valor)?.[1]:DEPOIS[valor]}
  </p>;
  return <div className="ped-auto" role="group" aria-label="Autoavaliação">
    <strong>Comparando com a resposta esperada, você:</strong>
    <div className="ped-linha">{OPCOES.map(([v,nome])=><button key={v} type="button" onClick={e=>{escolhido.current=e.currentTarget;avaliar(v)}}>{nome}</button>)}</div>
  </div>;
}
