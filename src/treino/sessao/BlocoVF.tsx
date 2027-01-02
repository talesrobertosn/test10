import {Check,Eraser,Minus,X} from "lucide-react";
import {corrigirBloco,marcaDe,respondidos,type MarcaVF,type SituacaoItem} from "../blocos";
import type {Questao} from "../tipos";
import {CONFIANCA_PADRAO,confiancas,type Confianca,type Item} from "./motor";

const FEEDBACK:Record<SituacaoItem,string>={certa:"Certa",errada:"Errada",branco:"Em branco",anulada:"Anulada","sem-chave":"Sem gabarito"};
const NOME={V:"Verdadeira",F:"Falsa"} as const;
const PROXIMA:Record<Confianca,Confianca>={seguro:"duvida",duvida:"chute",chute:"seguro"};
const CURTA:Record<Confianca,string>={seguro:"Certeza",duvida:"Dúvida",chute:"Chute"};

// Ao remover o botão ativo, mantenha o teclado no grupo que acabou de ser limpo.
function voltarParaOpcao(botao:HTMLButtonElement,grupo:string){
  if(document.activeElement===botao)botao.closest(grupo)?.querySelector<HTMLButtonElement>(".ped-vf:enabled")?.focus();
}

/** O bloco como está no caderno: todas as linhas à vista, na ordem impressa, com V e F em cada uma. */
export function BlocoVF({q,item,corrigir,simulado,linha,focar,marcar,certeza,limpar}:{
  q:Questao;item:Item;corrigir:boolean;simulado:boolean;linha:number;focar:(i:number)=>void;
  marcar:(i:number,m:MarcaVF|null)=>boolean;certeza:(i:number,c:Confianca)=>void;limpar:()=>boolean;
}){
  const bloco=corrigirBloco(q,item.valor),feitas=respondidos(item.valor);
  return <div className="ped-bloco">
    <div className="ped-bloco__topo">
      <p className="ped-bloco__guia" id={"guia-"+q.id}>{corrigir?<><strong>{bloco.itens.filter(l=>l.situacao==="certa").length} de {bloco.total}</strong> afirmações certas</>:<><strong>Verdadeiro ou falso?</strong> Julgue uma por uma. <b role="status">{feitas} de {bloco.total} marcadas</b></>}</p>
      <ol className="ped-bloco__folha" aria-hidden="true">{bloco.itens.map((l,i)=><li key={l.letra} data-situacao={corrigir?l.situacao:undefined} data-marcada={!!marcaDe(item.valor,i)} data-atual={!corrigir&&linha===i}>
        <small>{l.letra}</small><b>{marcaDe(item.valor,i)??""}</b></li>)}</ol>
    </div>
    <ol className="ped-bloco__linhas" aria-describedby={"guia-"+q.id}>
      {bloco.itens.map((l,i)=>{
        const marcada=marcaDe(item.valor,i),conf=item.certezas?.[i]??item.confianca??CONFIANCA_PADRAO;
        return <li key={l.letra} className="ped-linha-vf" data-situacao={corrigir?l.situacao:undefined} data-marcada={!!marcada}
          data-atual={!corrigir&&linha===i} onFocus={()=>focar(i)}>
          <p id={"linha-"+q.id+l.letra}><b>{l.letra}</b><span>{l.texto||"Linha "+l.letra.toUpperCase()+" do caderno"}</span></p>
          <div className="ped-linha-vf__acoes" role="group" aria-labelledby={"linha-"+q.id+l.letra}>
            {(["V","F"] as const).map(m=><button key={m} type="button" className="ped-vf" disabled={corrigir} aria-pressed={marcada===m} aria-label={NOME[m]} title={NOME[m]+" ("+m+")"}
              data-chave={corrigir&&l.chave===m} onClick={()=>marcar(i,m)}><b>{m}</b><span aria-hidden="true">{NOME[m]}</span></button>)}
            {!corrigir&&marcada&&<span className="ped-vf-ajustes">
              {!simulado&&<button type="button" className="ped-vf-certeza" data-confianca={conf} title="Trocar a confiança desta linha"
                aria-label={"Linha "+l.letra+": "+confiancas[conf]+". Trocar"} onClick={()=>certeza(i,PROXIMA[conf])}>{CURTA[conf]}</button>}
              <button type="button" className="ped-vf-limpar" aria-label={"Limpar a linha "+l.letra} title="Limpar esta linha" onClick={e=>{if(marcar(i,null))voltarParaOpcao(e.currentTarget,".ped-linha-vf")}}><X aria-hidden="true"/></button>
            </span>}
            {corrigir&&<em className="ped-vf-retorno">{l.situacao==="certa"?<Check aria-hidden="true"/>:l.situacao==="errada"?<X aria-hidden="true"/>:<Minus aria-hidden="true"/>}
              {FEEDBACK[l.situacao]}{l.chave&&l.situacao!=="certa"?". A banca diz "+NOME[l.chave].toLowerCase():""}
              {item.certezas?.[i]&&item.certezas[i]!=="seguro"?" · "+CURTA[item.certezas[i]].toLowerCase():""}</em>}
          </div>
        </li>;
      })}
    </ol>
    {!corrigir&&feitas>0&&<button type="button" className="ped-discreto" onClick={e=>{if(limpar())voltarParaOpcao(e.currentTarget,".ped-bloco")}}><Eraser aria-hidden="true"/>Limpar o bloco</button>}
  </div>;
}
