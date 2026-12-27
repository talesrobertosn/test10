import {totalQuestoes} from "../totalQuestoes";
import {numerosDoAcervo,usarCatalogo} from "./dados";

/** O tamanho do acervo, logo abaixo do topo. Os números saem do catálogo. */
export function Acervo(){
  const provas=usarCatalogo();
  const n=provas?numerosDoAcervo(provas):null;
  if(provas&&!provas.length&&!totalQuestoes)return null;
  return <section className="ini-nivel ini-acervo" aria-label="O que há no acervo">
    <dl className="ini-acervo__numeros" aria-busy={!n}>
      <div><dt>questões, com os blocos inteiros</dt><dd>{totalQuestoes.toLocaleString("pt-BR")}</dd></div>
      <div><dt>cadernos de prova</dt><dd>{n?n.cadernos.toLocaleString("pt-BR"):"…"}</dd></div>
      <div><dt>provas da SBA{n?.sba?", de "+n.de+" a "+n.ate:""}</dt><dd>{n?n.sba:"…"}</dd></div>
      <div><dt>afirmativas para julgar</dt><dd>{n?n.afirmativas.toLocaleString("pt-BR"):"…"}</dd></div>
    </dl>
  </section>;
}
