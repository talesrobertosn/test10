import { useMemo, useRef, useState, useLayoutEffect, type CSSProperties } from "react";
import { movimento, type Quadro } from "../arte/animada/movimentos";
import { aquarela } from "../arte/animada/aquarela";
import { usePalco } from "../arte/animada/relogio";
import { useTurma } from "./Turma";
import type { Quem } from "./Personagem";
import "./Animado.css";

export type Acao = "parado" | "aceno" | "comemora" | "pensa" | "pagina" | "ambulancia" | "fareja"
  | "lupa" | "aponta" | "vitoria" | "escuta" | "concorda" | "surpresa";
export const proprias = {azul:"pagina",verde:"ambulancia",ambar:"fareja"} as const;
/** O desenho de cada cena. São os mesmos nanquins, só o corpo se move. */
const desenho:Record<Acao,string> = {parado:"parado",aceno:"aceno",comemora:"festa",pensa:"pensa",pagina:"livro",ambulancia:"prancheta",
  fareja:"lupa",lupa:"lupa",aponta:"prancheta",vitoria:"trofeu",escuta:"parado",concorda:"parado",surpresa:"parado"};
const bancos = import.meta.glob("../arte/banco/*.webp", { eager:true, import:"default" }) as Record<string,string>;
export const bancoDe=(quem:Quem,acao:Acao)=>bancos["../arte/banco/"+desenho[acao]+"-"+quem+".webp"];
const num=(n:number)=>Math.round(n*100)/100;

/** O corpo do Banco no instante do quadro. Na volta completa o desenho espelha a cada passo, como animação feita à mão. */
export function corpo(q:Quadro){
  const lado=Math.floor(Math.abs(q.giro)/36)%2?-1:1;
  return `translateX(${num(q.rola/2)}%) rotate(${num(q.inclina)}deg) scale(${lado},${num(1+q.altura/200)})`;
}
function montar(quem:Quem, acao:Acao) {
  let el:HTMLSpanElement|null=null, img:HTMLImageElement|null=null, tela:HTMLCanvasElement|null=null, t=0, feito="";
  const pintar=aquarela({semente:{azul:1.3,verde:4.7,ambar:8.2}[quem]+desenho[acao].length});
  function desenhar(dt:number) {
    t+=dt;
    const novo=corpo(movimento(acao,quem,t));
    if(el&&novo!==feito)el.style.transform=feito=novo;
    const viva=pintar(dt,img,tela)?"true":"false";
    if(el&&el.dataset.viva!==viva)el.dataset.viva=viva;
  }
  const camadas=<span ref={no=>{el=no;feito=""}} className="banco-desenho"><canvas ref={no=>{tela=no}}/><img ref={no=>{img=no}} src={bancoDe(quem,acao)} alt="" width={480} height={480} decoding="async" loading="lazy" draggable={false}/></span>;
  return {desenhar,camadas};
}

export function Animado({personagem,acao="parado",tamanho=160,quieto=false}:{
  personagem:Quem; acao?:Acao; tamanho?:number|string; quieto?:boolean; compacto?:boolean
}) {
  // A tela de erro aparece fora do provedor da turma: ali o Banco fica parado.
  const turma=useTurma()??{pausa:true}, pausa=turma.pausa || quieto;
  const {desenhar,camadas}=useMemo(()=>montar(personagem,acao),[personagem,acao]);
  const {ref,visivel}=usePalco(pausa,desenhar);
  return <span ref={ref} className="personagem animado" aria-hidden="true" data-ator={personagem} data-acao={acao}
    style={{"--largura":typeof tamanho==="number"?tamanho+"px":tamanho} as CSSProperties}>
    {visivel && <span key={personagem+acao+pausa} className="plano-turma">{camadas}</span>}
  </span>;
}

const temWebgl=typeof window!=="undefined"&&"WebGLRenderingContext" in window;
const fundos = import.meta.glob("../arte/cenarios/*.webp", { eager:true, import:"default" }) as Record<string,string>;
const minis = import.meta.glob("../arte/cenarios/mini/*.webp", { eager:true, import:"default" }) as Record<string,string>;
const proporcoes = { quarto:16/9, celular:9/16, quintal:3, patio:3 };
type Lugar = keyof typeof proporcoes;
type Cena = `${Lugar}-${"dia"|"noite"}`;
const fundo = (nome:Cena) => fundos["../arte/cenarios/"+nome+".webp"];

/** A pintura e, por baixo, a miniatura que já vem no código, para a cena não abrir vazia. */
const camadasDoFundo = (nome:Cena) => [fundo(nome),minis["../arte/cenarios/mini/"+nome+".webp"]].filter(Boolean).map(u=>`url("${u}")`).join(", ");

/** A sala com a luz do dia ou da noite. A pintura se refaz em aquarela viva. */
function montarAmbiente(nome:Cena) {
  const noite=nome.endsWith("noite");
  let img:HTMLImageElement|null=null,tela:HTMLCanvasElement|null=null,antes=0;
  const pintar=aquarela({cena:true,noite,semente:2.4,maximo:1100});
  const partes=<><img ref={no=>{img=no}} className="cena-fonte" src={fundo(nome)} alt="" width={1600} height={900} decoding="async" loading="lazy"/><canvas ref={no=>{tela=no}} className="cena-viva"/></>;
  function desenhar(t:number) {
    const dt=Math.max(0,t-antes);antes=t;
    if(tela)tela.style.opacity=pintar(dt,img,tela)?"1":"0";
  }
  return {nome,desenhar,partes};
}

export function Ambiente({quintal=false}:{quintal?:boolean}) {
  const {pausa,escuro}=useTurma();
  const media=useMemo(()=>matchMedia("(max-width:600px)"),[]);
  const [pequeno,ajustar]=useState(media.matches);
  const lugar:Lugar=quintal ? pequeno?"patio":"quintal" : pequeno?"celular":"quarto";
  const destino:Cena=`${lugar}-${escuro?"noite":"dia"}`;
  const [base,definir]=useState(destino);
  const [entrada,receber]=useState<Cena>();
  const anterior=useMemo(()=>montarAmbiente(base),[base]);
  const nova=useMemo(()=>entrada && montarAmbiente(entrada),[entrada]);
  const tempo=useRef(0);
  const mistura=useRef(0);
  const frente=useRef<HTMLSpanElement>(null);
  const desenhar=useMemo(()=> (dt:number)=>{
    tempo.current+=dt;
    anterior.desenhar(tempo.current);
    if (!nova || !frente.current) return;
    nova.desenhar(tempo.current);
    // Inverter a troca no meio do gesto conserva a luz daquele instante.
    const sentido=destino===nova.nome?1:-1;
    const f=mistura.current=Math.max(0,Math.min(1,mistura.current+sentido*dt/.6));
    frente.current.style.opacity=String(f*f*(3-2*f));
    if (f===1 || (f===0 && sentido<0)) {
      if (f===1) definir(nova.nome);
      receber(undefined);
      mistura.current=0;
    }
  },[anterior,nova,destino]);
  const {ref,visivel}=usePalco(pausa,desenhar);

  useLayoutEffect(()=>{
    const atualizar=()=>ajustar(media.matches);
    media.addEventListener("change",atualizar);
    return ()=>media.removeEventListener("change",atualizar);
  },[media]);

  useLayoutEffect(()=>{
    const el=ref.current!;
    const proporcao=proporcoes[lugar];
    const dimensionar=()=>{
      const {clientWidth:w,clientHeight:h}=el.parentElement!;
      const largura=Math.max(w,h*proporcao);
      el.style.width=largura+"px";
      el.style.height=largura/proporcao+"px";
      el.style.left=(w-largura)/2+"px";
      el.style.top=(h-largura/proporcao)*(quintal ? .9 : pequeno ? .5 : .6)+"px";
    };
    const tamanho=new ResizeObserver(dimensionar);
    tamanho.observe(el.parentElement!);
    dimensionar();
    return ()=>tamanho.disconnect();
  },[lugar,pequeno,quintal,ref]);

  useLayoutEffect(()=>{
    if (!visivel || pausa || !base.startsWith(lugar)) {
      definir(destino);
      receber(undefined);
      mistura.current=0;
      return;
    }
    if (base===destino || entrada) return;
    let cancelado=false;
    const imagem=new Image();
    imagem.src=fundo(destino);
    imagem.decode().then(()=>{ if (!cancelado) receber(destino); }).catch(()=>{ /* Mantém a pintura anterior. */ });
    return ()=>{ cancelado=true; };
  },[base,destino,entrada,lugar,pausa,visivel]);

  function plano(cena:ReturnType<typeof montarAmbiente>,sobrepor=false) {
    return <span className="plano-turma" key={cena.nome} ref={sobrepor?frente:undefined}
      style={{backgroundImage:visivel&&!pausa&&temWebgl?undefined:camadasDoFundo(cena.nome),backgroundSize:"100% 100%",opacity:sobrepor?0:1}}>
      {visivel && !pausa && <span className="plano-turma" >{cena.partes}</span>}
    </span>;
  }
  return <span aria-hidden="true" className="ambiente animado" ref={ref}>
    {plano(anterior)}{nova && plano(nova,true)}
  </span>;
}
