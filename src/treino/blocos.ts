import {idDaAfirmativa,idDaQuestao,partesDoId} from "./identidade.ts";
import type {Questao} from "./tipos";

/**
 * Bloco de verdadeiro ou falso. É UMA questão: a resposta e a chave são textos com uma letra por linha, na ordem impressa.
 * Na resposta, "-" é linha em branco. Na chave, "*" é linha anulada e "-" é linha sem gabarito.
 */
export type MarcaVF="V"|"F";
export const EM_BRANCO="-",ANULADA="*",SEM_CHAVE="-";
export type SituacaoItem="certa"|"errada"|"branco"|"anulada"|"sem-chave";
export type ItemCorrigido={letra:string;texto:string;marcada:MarcaVF|null;chave:MarcaVF|null;situacao:SituacaoItem};

const LETRAS="abcdefghijklmnopqrstuvwxyz";
export const ehBloco=(q:Pick<Questao,"formato">)=>q.formato==="vf";
export const linhasDoBloco=(q:Pick<Questao,"alternativas"|"gabarito"|"itens"|"letras">)=>
  q.itens?.length??q.alternativas?.length??q.gabarito?.length??q.letras?.length??0;
export const respostaVazia=(n:number)=>EM_BRANCO.repeat(n);

export function marcarItem(resposta:string|undefined,total:number,indice:number,marca:MarcaVF|null){
  const atual=(resposta??"").padEnd(total,EM_BRANCO).slice(0,total);
  return indice<0||indice>=total?atual:atual.slice(0,indice)+(marca??EM_BRANCO)+atual.slice(indice+1);
}
export const marcaDe=(resposta:string|undefined,i:number):MarcaVF|null=>{const c=resposta?.[i];return c==="V"||c==="F"?c:null};
export const respondidos=(resposta?:string)=>[...resposta??""].filter(c=>c==="V"||c==="F").length;

export function corrigirBloco(q:Pick<Questao,"alternativas"|"gabarito"|"itens"|"letras"|"anulada">,resposta?:string){
  const total=linhasDoBloco(q);
  const itens=Array.from({length:total},(_,i):ItemCorrigido=>{
    const bruta=q.itens?.[i]?q.itens[i].gabarito??(q.itens[i].estado==="anulada"?ANULADA:SEM_CHAVE):q.gabarito?.[i]??SEM_CHAVE;
    const anulada=!!q.anulada||bruta===ANULADA||q.itens?.[i]?.estado==="anulada";
    const chave=!anulada&&(bruta==="V"||bruta==="F")?bruta:null, marcada=marcaDe(resposta,i);
    return {letra:LETRAS[i],texto:q.alternativas?.[i]??"",marcada,chave,
      situacao:anulada?"anulada":!chave?"sem-chave":!marcada?"branco":marcada===chave?"certa":"errada"};
  });
  const conta=(s:SituacaoItem)=>itens.filter(i=>i.situacao===s).length;
  const corrigiveis=itens.filter(i=>i.chave).length;
  return {itens,total,corrigiveis,certas:conta("certa"),erradas:conta("errada"),brancos:conta("branco"),anuladas:conta("anulada"),semChave:conta("sem-chave"),
    /** O bloco só é acerto com todas as linhas corrigíveis certas. Sem linha corrigível não há acerto nem erro. */
    certa:corrigiveis?conta("certa")===corrigiveis:null as boolean|null};
}
export type BlocoCorrigido=ReturnType<typeof corrigirBloco>;

const guardadas=new WeakMap<Questao,Questao[]>();
/** As afirmativas de um bloco como questões de julgamento isolado, com o enunciado do pai como contexto. */
export function afirmativas(q:Questao):Questao[]{
  if(!ehBloco(q))return [];
  let lista=guardadas.get(q);
  if(!lista){
    lista=corrigirBloco(q).itens.map((item,i)=>({
      id:idDaAfirmativa(q.id,i),prova:q.prova,numero:q.numero,pai:q.id,linha:item.letra,formato:"julgamento",
      enunciado:q.enunciado,temEnunciado:q.temEnunciado,afirmativa:item.texto||undefined,
      alternativas:q.alternativas?["Verdadeiro","Falso"]:undefined,letras:"VF",
      gabarito:item.chave,estado:item.situacao==="anulada"?"anulada":q.itens?.[i]?.estado??q.estado,
      ...(item.situacao==="anulada"?{anulada:true}:{}),
      imagem:q.imagem,tamanhoImagem:q.tamanhoImagem,figuras:q.figuras,nivel:q.nivel,fora:q.fora,secao:q.secao,pagina:q.pagina,
      caracteres:q.caracteres,comentada:q.comentada,area:q.area,tema:q.tema,subtema:q.subtema
    } satisfies Questao));
    guardadas.set(q,lista);
  }
  return lista;
}
export const todasAfirmativas=(questoes:Questao[])=>questoes.flatMap(afirmativas);

/** Questões do acervo mais as afirmativas citadas nestes ids (histórico, favoritas, sessão aberta). */
export function comAfirmativasDe(questoes:Questao[],ids:Iterable<string>):Questao[]{
  const pedidas=new Set<string>(),pais=new Set<string>();
  for(const id of ids){const p=partesDoId(id);if(p?.linha){pedidas.add(id);pais.add(idDaQuestao(p.prova,p.numero))}}
  if(!pedidas.size)return questoes;
  return questoes.flatMap(q=>pais.has(q.id)?[q,...afirmativas(q).filter(f=>pedidas.has(f.id))]:[q]);
}
