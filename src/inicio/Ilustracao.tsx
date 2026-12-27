import {useEffect,useMemo,useState,type CSSProperties} from "react";
import {useBalao} from "../componentes/conversa";
import {aquarela} from "../arte/animada/aquarela";
import {usePalco} from "../arte/animada/relogio";
import {useTurma} from "../componentes/Turma";

const imagens=import.meta.glob("./cenas/podio-*.webp",{eager:true,import:"default"}) as Record<string,string>;
const poses=import.meta.glob("../arte/banco/heroi-*.webp",{eager:true,import:"default"}) as Record<string,string>;
const chave="anestesio:inicio:bilhete";
/** O desenho de cada gesto. Subir, descer e girar são movimento do mesmo desenho, em inicio.css. */
const desenho:Record<string,string>={desconfiado:"biombo",girando:"parado",entediado:"pensa",encolhendo:"parado",dormindo:"soneca"};

function Banco(){
  const balao=useBalao();
  const pose=balao?.ancora.matches(".ini-heroi button.palco")?balao.fala.gesto:"parado";
  const [bilhete,exibir]=useState(()=>{
    try{return !localStorage.getItem(chave)}catch{return true}
  });
  useEffect(()=>{
    try{localStorage.setItem(chave,"lido")}catch{ /* Só nesta visita. */ }
  },[]);
  useEffect(()=>{if(pose!=="parado")exibir(false)},[pose]);
  return <span className="ini-banco" aria-hidden="true">
    <span key={pose} className="ini-banco__corpo" data-gesto={pose}>{["pe","assento"].map(parte=>
      <img key={parte} data-parte={parte} src={poses["../arte/banco/heroi-"+(desenho[pose]??"parado")+".webp"]} alt="" width={760} height={760} decoding="async" draggable={false} {...{fetchpriority:"high"}}/>)}</span>
    {bilhete&&pose==="parado"&&<span className="ini-bilhete">Pode tocar. Ele finge que não gosta.</span>}
  </span>;
}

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
  return cena==="abertura"?<Banco/>:<Podio/>;
}
function Podio(){
  const {escuro,pausa}=useTurma();
  const base="./cenas/podio-"+(escuro?"noite":"dia")+"-";
  const pintura=useMemo(()=>montar(escuro),[escuro]);
  const {ref}=usePalco(pausa,pintura.desenhar);
  return <span ref={ref} className="ini-ilustracao-viva" data-cena="podio" data-parada={pausa} style={{"--forma":1200/341} as CSSProperties}>
    <picture key={base} ref={pintura.caixa} className="ini-ilustracao">
      <source media="(max-width: 660px)" srcSet={imagens[base+"660.webp"]}/>
      <img ref={pintura.img} src={imagens[base+"1200.webp"]} alt="" width={1200} height={341}
        loading="lazy" decoding="async" {...{fetchpriority:"low"}} draggable={false}/>
      <canvas ref={pintura.tela} aria-hidden="true"/>
    </picture>
  </span>;
}
