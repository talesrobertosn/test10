import {lazy} from "react";
import {publicado as classificacoes} from "./catalogo";
import {publicado as atlas} from "../atlas-casos/catalogo";
import {publicado as ultrassom} from "../ultrassom/catalogo";
import {publicado as planejador} from "../planejador/catalogo";

const ferramentas=[
  {id:"classificacoes",nome:"Classificações",publicado:classificacoes,Pagina:lazy(()=>import("./index"))},
  {id:"atlas-casos",nome:"Atlas de casos",publicado:atlas,Pagina:lazy(()=>import("../atlas-casos"))},
  {id:"ultrassom",nome:"Ultrassom",publicado:ultrassom,Pagina:lazy(()=>import("../ultrassom"))},
  {id:"planejador",nome:"Planejador",publicado:planejador,Pagina:lazy(()=>import("../planejador"))}
];
export const menuFerramentas=ferramentas.filter(f=>f.publicado).map(({id,nome})=>({nome,href:"#/"+id}));
export function paginaFerramenta(rota:string[]){
  const item=ferramentas.find(f=>f.id===rota[0]);
  if(!item)return null;
  const {Pagina}=item;
  return <Pagina rota={rota}/>;
}
