import type {ReactNode} from "react";
import {LIMITES} from "../treino/cota";
import {usarAcesso,type Recurso} from "../treino/niveis";
import {CorteConta,type Motivo} from "./ConviteConta";
import {EsperaTurma} from "./EsperaTurma";

/** O que só abre para quem assina. Com os limites desligados, a página aparece como sempre. */
export function SoPlano({recurso,motivo,titulo,texto,children}:{recurso:Recurso;motivo:Motivo;titulo:string;texto:string;children:ReactNode}){
  const acesso=usarAcesso(recurso);
  if(!LIMITES||acesso==="livre") return <>{children}</>;
  if(acesso==="conferindo") return <EsperaTurma>Conferindo o seu acesso</EsperaTurma>;
  return <section className="cd-coluna so-plano"><h1>{titulo}</h1><p>{texto}</p><CorteConta motivo={motivo}/></section>;
}
