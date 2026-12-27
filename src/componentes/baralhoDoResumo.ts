import {useIndice} from "../flashcards/baralhos";
import type {ItemIndice} from "../flashcards/tipos";

const normal=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();

/**
 * O baralho do assunto de um resumo (do Orto, src/biblioteca/ligacoes.ts). Liga só por nome igual de assunto, nunca por
 * palavra parecida. Entre vários, fica o que tem mais cartões. Sem baralho publicado devolve null e o botão não aparece.
 */
export function baralhoDoResumo(baralhos:ItemIndice[]|null|undefined,livro:{titulo:string;area?:string;subtemas?:string[]}):ItemIndice|null{
  const nomes=new Set([livro.titulo,...(livro.subtemas??[])].map(normal));
  const achados=(baralhos??[]).filter(b=>b.ids.length&&nomes.has(normal(b.subtema)));
  const daArea=livro.area?achados.filter(b=>normal(b.area)===normal(livro.area!)):[];
  return (daArea.length?daArea:achados).sort((a,b)=>b.ids.length-a.ids.length||a.caminho.localeCompare(b.caminho))[0]??null;
}
export function usarBaralhoDoResumo(livro:{titulo:string;area?:string;subtemas?:string[]}){
  return baralhoDoResumo(useIndice().valor,livro);
}
