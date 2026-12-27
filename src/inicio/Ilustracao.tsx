import {useMemo,type CSSProperties} from "react";
import {aquarela} from "../arte/animada/aquarela";
import {usePalco} from "../arte/animada/relogio";
import {useTurma} from "../componentes/Turma";

const imagens=import.meta.glob("./cenas/*.webp",{eager:true,import:"default"}) as Record<string,string>;

/** A pintura parada fica no lugar; a tela por cima a repinta em aquarela enquanto a cena está à vista. */
function montar(noite:boolean){
  let img:HTMLImageElement|null=null,tela:HTMLCanvasElement|null=null,caixa:HTMLElement|null=null;
  const pintar=aquarela({cena:true,noite,semente:5.1,maximo:1200});
  return {
    desenhar:(dt:number)=>{const viva=String(pintar(dt,img,tela));if(caixa&&caixa.dataset.viva!==viva)caixa.dataset.viva=viva},
    caixa:(no:HTMLElement|null)=>{caixa=no},img:(no:HTMLImageElement|null)=>{img=no},tela:(no:HTMLCanvasElement|null)=>{tela=no},
  };
}
export function Ilustracao({cena}:{cena:"abertura"|"podio"}){
  const {escuro,pausa}=useTurma();
  const base="./cenas/"+cena+"-"+(escuro?"noite":"dia")+"-";
  const pintura=useMemo(()=>montar(escuro),[escuro]);
  const {ref}=usePalco(pausa,pintura.desenhar);
  return <span ref={ref} className="ini-ilustracao-viva" data-cena={cena} data-parada={pausa} style={{"--forma":cena==="podio"?1200/341:1200/757} as CSSProperties}>
    <picture key={base} ref={pintura.caixa} className="ini-ilustracao">
      <source media="(max-width: 660px)" srcSet={imagens[base+"660.webp"]}/>
      <img ref={pintura.img} src={imagens[base+"1200.webp"]} alt="" width={1200} height={cena==="podio"?341:757}
        loading={cena==="podio"?"lazy":"eager"} decoding="async" {...{fetchpriority:cena==="podio"?"low":"high"}} draggable={false}/>
      <canvas ref={pintura.tela} aria-hidden="true"/>
    </picture>
  </span>;
}
