import {tabularDialogo} from "./usarFocoModal";
import {useRef,useState} from "react";
import {ZoomIn,X} from "lucide-react";
import {caminhoFigura} from "../../scripts/resumos/blocos.mjs";
import "./figura-editorial.css";

type Props={numero:string;arquivo:string;legenda:string;largura?:number;altura?:number};
export function FiguraEditorial({numero,arquivo,legenda,largura,altura}:Props){
  const caixa=useRef<HTMLDialogElement>(null);
  const [estado,definir]=useState<"carregando"|"pronta"|"falha">("carregando");
  const falha=estado==="falha";
  const valido=caminhoFigura(arquivo);
  const url=import.meta.env.BASE_URL+"figuras/"+arquivo;
  const titulo="Figura "+numero;
  const alt=titulo+". "+legenda.replace(/^Fonte:\s*/,"");
  return <figure className="fig-editorial">
    {!valido?<p role="alert">{titulo} indisponível.</p>:
      <button type="button" aria-label={(falha?"Tentar carregar ":"Ampliar ")+titulo}
        aria-busy={estado==="carregando"} onClick={()=>{
          if(falha)definir("carregando");
          else caixa.current?.showModal();
        }}>
        {!falha&&<img src={url} alt={alt} width={largura} height={altura}
          onLoad={()=>definir("pronta")} onError={()=>{caixa.current?.close();definir("falha")}}
          decoding="async" loading="lazy"/>}
        {falha?<span role="alert">{titulo} indisponível. Tentar de novo</span>:<span><ZoomIn size={17}/> Ampliar</span>}
      </button>}
    <figcaption><b>{titulo}.</b> {legenda}</figcaption>
    <dialog onKeyDown={tabularDialogo} ref={caixa} aria-label={titulo} onClick={e=>{if(e.target===caixa.current)caixa.current.close()}}>
      <button type="button" onClick={()=>caixa.current?.close()}><X size={18}/> Fechar</button>
      <div>{valido&&!falha&&<img src={url} alt={alt} data-dimensoes="reserva" width={largura??800} height={altura??600} decoding="async" loading="lazy"/>}</div>
    </dialog>
  </figure>;
}
