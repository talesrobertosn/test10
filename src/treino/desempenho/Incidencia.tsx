import type {Estado} from "./metricas";
import type {edicoesSba} from "./frequencia";
import {Temas} from "../temas/Temas";

type Edicoes=ReturnType<typeof edicoesSba>;
export function Edicao({edicoes,valor,mudar,todas=false}:{edicoes:Edicoes;valor:string;mudar:(v:string)=>void;todas?:boolean}) {
  return <select aria-label="Edição da SBA" value={valor} onChange={e=>mudar(e.target.value)}>
    {todas&&<option value="todas">Todas as provas</option>}
    <option value="sba">SBA · múltipla escolha</option>
    {!todas&&[5,10].map(n=><option key={n} value={n}>Últimas {n} com temas</option>)}
    {edicoes.map(e=><option key={e.id} value={e.id}>{e.nome}{!todas&&!e.contadas.length?" · sem temas":""}</option>)}
  </select>;
}
/** A tela "Temas que mais caem" mora em ../temas; aqui fica só a entrada usada pelo Desempenho. */
export function Incidencia(props:{itens:Estado[];comecar:(lista:Estado[])=>void}) {
  return <Temas {...props}/>;
}
