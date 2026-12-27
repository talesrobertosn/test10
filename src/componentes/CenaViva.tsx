import {useMemo} from "react";
import {aquarela} from "../arte/animada/aquarela";
import {usePalco} from "../arte/animada/relogio";
import {useTurma} from "./Turma";
import "./CenaViva.css";

const artes=import.meta.glob("../arte/cenarios/cena-*.webp",{eager:true,import:"default"}) as Record<string,string>;
/** Os cenários da abertura, um por lugar, para não repetir o banco que já está em cena. */
const desenho={quarto:"estacao",observatorio:"monitor",aquario:"bancada",rio:"bloqueio",
  treinar:"bancada",cronograma:"caderno",desempenho:"monitor",resumos:"caderno",biblioteca:"caderno",revisao:"caderno",calculadoras:"carro",varanda:"estacao",quintal:"bloqueio",ranking:"podio",provas:"provas"} as const;

function montar(src:string,noite:boolean){
  let img:HTMLImageElement|null=null,tela:HTMLCanvasElement|null=null,caixa:HTMLSpanElement|null=null;
  const pintar=aquarela({cena:true,noite,semente:2.4,maximo:1200});
  const desenhar=(dt:number)=>{
    const viva=String(pintar(dt,img,tela));
    if(caixa&&caixa.dataset.viva!==viva)caixa.dataset.viva=viva;
  };
  return {desenhar,camadas:<span ref={no=>{caixa=no}} className="cena-viva__folha">
    <canvas ref={no=>{tela=no}}/>
    <img ref={no=>{img=no}} src={src} alt="" width={1600} height={900} decoding="async" {...{fetchpriority:"high"}}/>
  </span>};
}
/** O cenário em nanquim que se pinta sozinho: primeiro o traço, depois a aguada, que continua respirando. */
export function CenaViva({lugar}:{lugar:keyof typeof desenho}){
  const {escuro,pausa}=useTurma();
  const src=artes[`../arte/cenarios/cena-${desenho[lugar]}-${escuro?"noite":"dia"}.webp`];
  const {desenhar,camadas}=useMemo(()=>montar(src,escuro),[src,escuro]);
  const {ref}=usePalco(pausa,desenhar);
  return <span ref={ref} className="cena-viva-palco" aria-hidden="true" data-noite={escuro} data-parada={pausa}>
    <span key={src} style={{display:"contents"}}>{camadas}</span>
  </span>;
}
