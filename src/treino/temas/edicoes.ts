import {categoriaDaQuestao,type Categoria} from "../categorias";
import {colecoesDe,type Colecao} from "../colecoes";
import {rotulada} from "../desempenho/frequencia";
import {agrupar,type Estado} from "../desempenho/metricas";

/** Frequência mede presença na prova. A nota continua exigindo gabarito no Desempenho. */
export function edicoesPorProva(itens:Estado[],categoria?:Categoria,colecao?:Colecao){
  const vistos=new Set<string>();
  const originais=itens.filter(({q})=>{
    if(q.pai||q.prova.tipo==="simulado"||q.anulada||q.estado==="anulada"||vistos.has(q.id))return false;
    if(categoria&&categoriaDaQuestao(q)!==categoria)return false;
    if(colecao&&!colecoesDe(q.prova).includes(colecao))return false;
    vistos.add(q.id);
    return true;
  });
  return agrupar(originais,q=>q.prova.id).map(({nome,itens})=>({
    id:nome,nome:itens[0].q.prova.nome,ano:itens[0].q.prova.ano,itens,contadas:itens.filter(rotulada)
  })).sort((a,b)=>b.ano-a.ano||b.nome.localeCompare(a.nome,"pt-BR",{numeric:true}));
}
