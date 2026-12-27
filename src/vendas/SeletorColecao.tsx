import {cartao} from "../componentes/pinturas";
import {useState} from "react";
import {ArrowRight,ChevronLeft,ChevronRight} from "lucide-react";
import {ehColecao,listaColecoes,colecoes,urlColecao,type Colecao} from "../treino/colecoes";

const artes=import.meta.glob<string>("../arte/colecoes/*.webp",{eager:true,import:"default"});
const areas:Colecao[]=listaColecoes.filter(id=>id!=="geral");

/** As coleções na venda: uma por vez, com uma arte só, grande. */
export function SeletorColecao(){
  const [area,mudar]=useState<Colecao>("trimestral");
  const ir=(passo:number)=>mudar(areas[(areas.indexOf(area)+passo+areas.length)%areas.length]);
  return <div className="vd-colecoes" role="group" aria-label="Provas da especialização por coleção" data-revelar>
    <img key={area} {...cartao(artes,`../arte/colecoes/${area}.webp`,1050)} alt="" width="900" height="600" loading="lazy" decoding="async"/>
    <div className="vd-colecoes__escolha">
      <label>Coleção de provas<select value={area} onChange={e=>{if(ehColecao(e.target.value))mudar(e.target.value)}}>
        {areas.map(id=><option key={id} value={id}>{colecoes[id]}</option>)}</select></label>
      <button type="button" aria-label="Coleção anterior" onClick={()=>ir(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
      <button type="button" aria-label="Próxima coleção" onClick={()=>ir(1)}><ChevronRight size={20} aria-hidden="true"/></button>
    </div>
    <div aria-live="polite"><h3>{colecoes[area]}</h3><p>As provas da SBA dessa coleção, do primeiro ao terceiro ano, separadas das outras.</p></div>
    <a className="botao botao--largo vd-botao-verde" href={urlColecao(undefined,area)}>Treinar essa coleção <ArrowRight size={16} aria-hidden="true"/></a>
  </div>;
}
