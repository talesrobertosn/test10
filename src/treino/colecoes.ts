import type {Categoria} from "./categorias";
import type {Prova} from "./tipos";

/** Coleções de provas da SBA dentro de cada ano da especialização. */
export const colecoes={
  trimestral:"Trimestrais",
  quadrimestral:"Quadrimestrais",
  substitutiva:"Substitutivas",
  nacional:"Prova Nacional",
  geral:"Outras coleções"
} as const;
export type Colecao=keyof typeof colecoes;
export const listaColecoes=Object.keys(colecoes) as Colecao[];
export const ehColecao=(id:unknown):id is Colecao=>typeof id==="string"&&Object.hasOwn(colecoes,id);
export function colecoesDe(p:Pick<Prova,"colecao">):readonly Colecao[]{
  const id=p.colecao?.toLowerCase();
  return [ehColecao(id)?id:"geral"];
}
/** O documento da banca com o caderno, quando a origem é conhecida. */
export const documentoDaProva=(p:Pick<Prova,"fonte">)=>/^https?:\/\//.test(p.fonte)?p.fonte:null;
const destino=(pagina:string,categoria?:Categoria,colecao?:Colecao)=>{
  const c=new URLSearchParams();
  if(pagina==="treinar")c.set("prova",categoria==="concurso"?"externa":"objetiva");
  if(categoria)c.set("categoria",categoria);
  if(colecao)c.set("colecao",colecao);
  return "#/"+pagina+(c.size?"?"+c:"");
};
export const urlColecao=(categoria?:Categoria,colecao?:Colecao)=>destino("treinar",categoria,colecao);
export const catalogoDaColecao=(categoria?:Categoria,colecao?:Colecao)=>destino("provas",categoria,colecao);
