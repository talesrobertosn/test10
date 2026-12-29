import {useEffect,useMemo,useRef,useState,type CSSProperties} from "react";
import {useBalao} from "../componentes/conversa";
import {aquarela} from "../arte/animada/aquarela";
import {usePalco} from "../arte/animada/relogio";
import {useTurma} from "../componentes/Turma";

const imagens=import.meta.glob("./cenas/podio-*.webp",{eager:true,import:"default"}) as Record<string,string>;
const poses=import.meta.glob("../arte/banco/heroi-*.webp",{eager:true,import:"default"}) as Record<string,string>;
const chave="anestesio:inicio:bilhete";
const desenhos:Record<string,string>={desconfiado:"biombo",entediado:"pensa",dormindo:"soneca"};
const foto=(nome:string)=>poses["../arte/banco/heroi-"+nome+".webp"];

function Banco(){
  const balao=useBalao();
  const [automatico,agir]=useState("parado");
  const pausa=useTurma()?.pausa??true;
  const interacao=balao?.ancora.matches(".ini-heroi button.palco")?balao.fala.gesto:"parado";
  const banco=useRef<HTMLSpanElement>(null);
  const gesto=interacao==="parado"?automatico:interacao;
  const ciclo=useRef(0);
  const voltas=useRef(new Map<string,number>());
  // Só baixa cada pintura no primeiro uso. Enquanto carrega, conserva a pose anterior.
  const [prontas,carregar]=useState<string[]>([]);
  const [pose,mudar]=useState({gesto:"parado",variacao:0});
  const [bilhete,exibir]=useState(()=>{
    try{return !localStorage.getItem(chave)}catch{return true}
  });
  const pronta=!desenhos[gesto]||prontas.includes(gesto);
  useEffect(()=>{
    if(gesto!=="parado")exibir(false);
    if(!pronta)return;
    const variacao=voltas.current.get(gesto)??0;
    if(gesto!=="parado")voltas.current.set(gesto,(variacao+1)%3);
    mudar(anterior=>anterior.gesto===gesto?anterior:{gesto,variacao});
  },[gesto,pronta]);
  useEffect(()=>{
    const alvo=banco.current;
    if(!alvo||typeof IntersectionObserver==="undefined")return;
    const sequencia=["encolhendo","desconfiado","girando","entediado","dormindo"];
    let visivel=false,timer=0;
    const atualizar=()=>{
      window.clearTimeout(timer);
      agir("parado");
      if(!visivel||document.hidden||pausa||interacao!=="parado")return;
      const mover=()=>{
        agir(sequencia[ciclo.current++%sequencia.length]);
        timer=window.setTimeout(()=>{agir("parado");timer=window.setTimeout(mover,5600)},2700);
      };
      timer=window.setTimeout(mover,3200);
    };
    const observar=new IntersectionObserver(([entrada])=>{
      visivel=entrada.isIntersecting;
      alvo.toggleAttribute("data-fora",!visivel);
      atualizar();
    });
    observar.observe(alvo);
    document.addEventListener("visibilitychange",atualizar);
    return ()=>{observar.disconnect();window.clearTimeout(timer);document.removeEventListener("visibilitychange",atualizar)};
  },[pausa,interacao]);
  useEffect(()=>{
    try{localStorage.setItem(chave,"lido")}catch{ /* Só nesta visita. */ }
  },[]);

  return <span ref={banco} className="ini-banco" aria-hidden="true">
    <span className="ini-banco__corpo" data-gesto={pose.gesto} data-variacao={pose.variacao}>
      <span className="ini-banco__base" data-ativa={!desenhos[pose.gesto]}>
        {["pe","assento"].map(parte=>
          <img key={parte} data-parte={parte} src={foto("parado")} alt="" width={760} height={760} decoding="async" draggable={false} {...{fetchpriority:"high"}}/>)}
      </span>
      {Object.entries(desenhos).map(([nome,arquivo])=>(gesto===nome||prontas.includes(nome))&&
        <img key={nome} data-parte={nome} data-ativa={nome===pose.gesto} src={foto(arquivo)} alt="" width={760} height={760}
          decoding="async" loading="lazy" draggable={false} onLoad={()=>carregar(lista=>[...lista,nome])}/>)}
    </span>
    {bilhete&&gesto==="parado"&&<span className="ini-bilhete">Pode tocar. Ele finge que não gosta.</span>}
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
