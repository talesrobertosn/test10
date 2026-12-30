import {Check,Minus,X} from "lucide-react";
import {corrigirBloco,marcaDe} from "../blocos";
import type {Questao} from "../tipos";
import {TextoEditorial} from "./TextoEditorial";
import {citarNoTexto} from "./citacoes";

const NOME={V:"Verdadeira",F:"Falsa"} as const;

/** Bloco V/F corrigido: a explicação de cada linha, na ordem impressa. Na afirmativa treinada sozinha, só a dela. */
export function ComentarioBloco({q,linhas,escolhida}:{q:Questao;linhas:Record<string,string>;escolhida?:string}){
  const itens=q.linha
    ? [{letra:q.linha,texto:q.afirmativa??"",chave:(q.gabarito==="V"||q.gabarito==="F"?q.gabarito:null) as "V"|"F"|null,marcada:marcaDe(escolhida,0),anulada:!!q.anulada}]
    : corrigirBloco(q,escolhida).itens.map(i=>({...i,anulada:i.situacao==="anulada"}));
  return <div className="ped-cm-alternativas">
    {itens.map(i=>{
      const errou=!!i.chave&&!!i.marcada&&i.marcada!==i.chave;
      return <article key={i.letra} className={"ped-cm-alt"+(errou?" ped-cm-alt--marcada":i.chave==="V"?" ped-cm-alt--certa":"")}>
        <header>
          <b>{i.letra}</b>
          <strong>{i.texto||"Linha "+i.letra.toUpperCase()}</strong>
          <span className="ped-cm-selos">
            <i data-tipo={i.chave==="V"?"certa":undefined}>{i.chave==="V"?<Check aria-hidden="true"/>:i.chave==="F"?<X aria-hidden="true"/>:<Minus aria-hidden="true"/>} {i.chave?NOME[i.chave]:i.anulada?"Anulada":"Sem gabarito"}</i>
            {errou&&<i data-tipo="erro"><X aria-hidden="true"/> Você marcou {i.marcada}</i>}
          </span>
        </header>
        {linhas[i.letra]?.trim()
          ? <TextoEditorial texto={citarNoTexto(linhas[i.letra].replace(/^\*\*(?:Verdadeira|Falsa)\.\*\*\s*/,""))} realce/>
          : <p className="ped-cm-espera">Sem análise desta linha.</p>}
      </article>;
    })}
  </div>;
}
