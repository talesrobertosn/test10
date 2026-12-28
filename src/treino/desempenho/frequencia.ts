import {corrigirBloco,ehBloco} from "../blocos";
import {agrupar,priorizar,type Estado} from "./metricas";

import {categoriaDaQuestao} from "../categorias";
import {colecoesDe,type Colecao} from "../colecoes";
import type {Questao} from "../tipos";

export const chaveColecao="anestesio:frequencia:colecao";
export function daSba(q:Questao,colecao?:Colecao){
  const grupo=categoriaDaQuestao(q);
  return q.prova.tipo==="objetiva"&&!!grupo&&grupo!=="concurso"&&!q.pai&&((q.formato??"unica")==="unica"||ehBloco(q))
    &&(!colecao||colecoesDe(q.prova).includes(colecao));
}
export const rotulada=({q}:Pick<Estado,"q">)=>!!q.tema && q.tema!=="Sem classificação" && !!q.subtema && q.subtema!=="Sem subtema";
export const contavel=(q:Questao)=>rotulada({q})&&(ehBloco(q)?corrigirBloco(q).corrigiveis>0:!!q.gabarito)&&!q.anulada&&q.estado!=="anulada";
export function edicoesSba(itens:Estado[],colecao?:Colecao) {
  return agrupar(itens.filter(({q})=>daSba(q,colecao)),q=>q.prova.id).map(({nome,itens})=>({
    id:nome,nome:itens[0].q.prova.nome,ano:itens[0].q.prova.ano,itens,contadas:itens.filter(e=>contavel(e.q))
  })).sort((a,b)=>b.ano-a.ano||b.nome.localeCompare(a.nome,"pt-BR",{numeric:true}));
}
type Edicoes=ReturnType<typeof edicoesSba>;
export function selecionarEdicoes(edicoes:Edicoes,filtro:string) {
  if(filtro==="sba"||filtro==="todas") return edicoes;
  if(filtro==="5"||filtro==="10")return edicoes.filter(x=>x.contadas.length).slice(0,Number(filtro));
  return edicoes.filter(e=>e.id===filtro);
}

export function frequencia(edicoes:Edicoes,area:string,porArea:boolean) {
  const total=edicoes.flatMap(e=>e.contadas);
  const base=total.filter(e=>!area||e.q.tema===area);
  const grupos=agrupar(base,q=>porArea?q.tema:q.tema+"\n"+q.subtema).map(({nome:chave,itens})=>{
    const {tema,subtema}=itens[0].q;
    const anos=agrupar(itens,q=>String(q.prova.ano)).sort((a,b)=>Number(b.nome)-Number(a.nome));
    const respondidas=itens.filter(e=>e.ultimaCorrigida);
    const erros=respondidas.filter(e=>e.ultimaCorrigida?.certa===false);
    const novas=itens.filter(e=>!e.ultima);
    return {chave,nome:porArea?tema:subtema,tema,itens,anos,respondidas,erros,novas};
  });
  return {base,total,grupos};
}
export function paraTreino(g:ReturnType<typeof frequencia>["grupos"][number],modo:string) {
  return priorizar(modo==="erros"?g.erros:modo==="novas"?g.novas:g.itens).slice(0,10);
}
