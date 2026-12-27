import {useEffect,useRef,useState,type KeyboardEvent,type PointerEvent} from "react";
import {ZoomIn,ZoomOut} from "lucide-react";
import {aproximar,conter,INICIAL,MAXIMO,medir,type Ponto,type Vista} from "./calculo";
import "./lupa.css";

/**
 * Figura ampliada: pinça ou dois toques no celular, roda do mouse ou clique no computador, botões e teclado em todos.
 * Fica dentro da Janela da questão, que cuida do foco e de fechar.
 */
export function Lupa({url,titulo,tamanho}:{url:string;titulo:string;tamanho?:[number,number]}){
  const [vista,mudar]=useState<Vista>(INICIAL);
  const [arrastando,arrastar]=useState(false);
  const palco=useRef<HTMLDivElement>(null),atual=useRef(vista);
  atual.current=vista;
  const dedos=useRef(new Map<number,Ponto>());
  const inicio=useRef<{medida:ReturnType<typeof medir>;vista:Vista}|null>(null);
  const moveu=useRef(false),toque=useRef(0);

  function mostrar(v:Vista){
    const el=palco.current!;
    atual.current=conter(v,el.clientWidth,el.clientHeight);
    mudar(atual.current);
  }
  function doCentro(p:Ponto):Ponto{
    const r=palco.current!.getBoundingClientRect();
    return {x:p.x-r.left-r.width/2,y:p.y-r.top-r.height/2};
  }
  // O onWheel do React é passivo e não impede a página de rolar.
  useEffect(()=>{
    const el=palco.current!;
    const rodar=(e:WheelEvent)=>{
      e.preventDefault();
      const passo=e.deltaMode===1?.05:e.ctrlKey?.01:.0018;
      mostrar(aproximar(atual.current,atual.current.s*Math.exp(-e.deltaY*passo),doCentro({x:e.clientX,y:e.clientY})));
    };
    el.addEventListener("wheel",rodar,{passive:false});
    return ()=>el.removeEventListener("wheel",rodar);
  },[]);

  const recomecar=()=>{inicio.current=dedos.current.size?{medida:medir([...dedos.current.values()]),vista:atual.current}:null};
  function apertar(e:PointerEvent<HTMLDivElement>){
    if(e.pointerType==="mouse"&&e.button!==0)return;
    if(!dedos.current.size)moveu.current=false;
    e.currentTarget.setPointerCapture(e.pointerId);
    dedos.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    if(dedos.current.size>1)moveu.current=true;
    arrastar(true);recomecar();
  }
  function mover(e:PointerEvent<HTMLDivElement>){
    if(!dedos.current.has(e.pointerId)||!inicio.current)return;
    dedos.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
    const {medida,vista:base}=inicio.current,agora=medir([...dedos.current.values()]);
    const dx=agora.x-medida.x,dy=agora.y-medida.y;
    if(Math.hypot(dx,dy)>6)moveu.current=true;
    const levada={s:base.s,x:base.x+dx,y:base.y+dy};
    if(medida.distancia&&agora.distancia)mostrar(aproximar(levada,base.s*agora.distancia/medida.distancia,doCentro(agora)));
    else if(base.s>1)mostrar(levada);
  }
  function soltar(e:PointerEvent<HTMLDivElement>){
    if(!dedos.current.delete(e.pointerId))return;
    recomecar();
    if(dedos.current.size)return;
    arrastar(false);
    if(moveu.current||e.type==="pointercancel")return;
    if(e.pointerType!=="mouse"){
      const segundo=e.timeStamp-toque.current<320;
      toque.current=segundo?0:e.timeStamp;
      if(!segundo)return;
    }
    mostrar(atual.current.s>1?INICIAL:aproximar(atual.current,2.5,doCentro({x:e.clientX,y:e.clientY})));
  }
  function teclar(e:KeyboardEvent){
    const v=atual.current,seta={ArrowLeft:[60,0],ArrowRight:[-60,0],ArrowUp:[0,60],ArrowDown:[0,-60]}[e.key];
    if(e.key==="+"||e.key==="=")mostrar(aproximar(v,v.s*1.5));
    else if(e.key==="-")mostrar(aproximar(v,v.s/1.5));
    else if(e.key==="0")mostrar(INICIAL);
    else if(seta&&v.s>1)mostrar({s:v.s,x:v.x+seta[0],y:v.y+seta[1]});
    else return;
    e.preventDefault();e.stopPropagation();
  }
  const ampliada=vista.s>1;
  return <div className="lupa" onKeyDown={teclar}>
    <div className="ped-linha">
      <button type="button" disabled={!ampliada} aria-label="Diminuir" onClick={()=>mostrar(aproximar(vista,vista.s/1.5))}><ZoomOut/></button>
      <button type="button" aria-label={"Tamanho em "+Math.round(vista.s*100)+"%. Voltar ao inicial"} onClick={()=>mostrar(INICIAL)}>{Math.round(vista.s*100)}%</button>
      <button type="button" disabled={vista.s>=MAXIMO} aria-label="Aumentar" onClick={()=>mostrar(aproximar(vista,vista.s*1.5))}><ZoomIn/></button>
    </div>
    <div ref={palco} className="lupa__palco" tabIndex={0} role="group" aria-label={titulo+" ampliada. Use mais, menos e as setas."}
      data-ampliada={ampliada||undefined} data-gesto={arrastando||undefined} style={{aspectRatio:tamanho?.join("/")??"4/3"}}
      onPointerDown={apertar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
      <img src={url} alt={titulo} draggable={false} width={tamanho?.[0]??800} height={tamanho?.[1]??600} decoding="async" {...{fetchpriority:"high"}}
        style={{transform:`translate(${vista.x}px,${vista.y}px) scale(${vista.s})`}}/>
    </div>
    <p className="lupa__dica"><span>{ampliada?"Arraste para mover. Dois toques voltam ao inicial.":"Abra com dois dedos ou toque duas vezes para aproximar."}</span>
      <span>{ampliada?"Arraste para mover. Clique para voltar ao inicial.":"Use a roda do mouse ou clique para aproximar."}</span></p>
  </div>;
}
