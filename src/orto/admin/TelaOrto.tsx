import {lazy,Suspense} from "react";
import type {Parte} from "../../admin/rotas";
import {Cabeca,Carregando} from "../../admin/ui/kit";
import type {IdOrto} from "./rotas";
import "./painel.css";

const telas={
  presente:lazy(()=>import("./PresenteNatalAdmin")),
  opinioes:lazy(()=>import("./Opinioes")),
  videos:lazy(()=>import("./VideosAdmin")),
  shorts:lazy(()=>import("./ShortsAdmin")),
  classificacoes:lazy(()=>import("./ClassificacoesAdmin")),
  seguranca:lazy(()=>import("./Seguranca"))
} satisfies Record<IdOrto,unknown>;

export function TelaOrto({parte,versao}:{parte:Parte;versao:number}){
  if(!Object.hasOwn(telas,parte.id))return null;
  const Modulo=telas[String(parte.id) as IdOrto];
  return <><Cabeca parte={parte}/><div className="painel-adicional">
    <Suspense fallback={<Carregando/>}><Modulo key={versao}/></Suspense>
  </div></>;
}
