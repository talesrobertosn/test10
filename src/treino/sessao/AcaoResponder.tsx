import {CONFIANCA_PADRAO,type Confianca} from "./motor";

const SEGMENTOS:[Confianca,string,string,string][]=[["seguro","Tenho ","certeza","S"],["duvida","Tenho ","dúvida","D"],["chute","Foi um ","chute","C"]];

/**
 * A confiança e o botão de responder numa peça só, sempre à vista (do Orto, .acao-responder em CartaoQuestao.tsx).
 * Uma das três está sempre marcada: clicar troca, nunca desmarca. No celular, com uma alternativa escolhida, a peça
 * fica presa acima da navegação e ninguém precisa rolar para responder.
 */
export function AcaoResponder({confianca=CONFIANCA_PADRAO,marcada,rotulo,teclas,bloco,mudar,responder}:{
  confianca?:Confianca;marcada:boolean;rotulo:string;teclas:number;
  /** No bloco V/F as teclas escolhem a linha, e a confiança vale para todas até ser trocada em uma delas. */
  bloco?:boolean;mudar:(c:Confianca)=>void;responder:()=>void;
}){
  return <div className={"ped-acao"+(marcada?" ped-acao--pronta":"")}>
    <div className="ped-segmentos" role="group" aria-label="Confiança na resposta">
      {SEGMENTOS.map(([id,antes,palavra,tecla])=><button key={id} type="button" aria-pressed={confianca===id} aria-keyshortcuts={tecla}
        title={antes+palavra+" ("+tecla+")"} aria-label={antes+palavra} onClick={()=>mudar(id)}>
        <span className="ped-segmentos__antes">{antes}</span><span>{palavra}</span></button>)}
    </div>
    <button type="button" className="ped-principal ped-responder" disabled={!marcada} onClick={responder}>{rotulo}</button>
    <p className="ped-acao__dica">{bloco?"Vale para o bloco inteiro. Cada linha marcada também tem a sua.":"Acerto com dúvida ou chute volta antes para revisão."}</p>
    {teclas>0&&bloco&&<p className="ped-teclas">Teclas <kbd>1</kbd> a <kbd>{teclas}</kbd> escolhem a linha, <kbd>V</kbd> e <kbd>F</kbd> marcam, <kbd>S</kbd> <kbd>D</kbd> <kbd>C</kbd> mudam a confiança da linha e <kbd>Enter</kbd> confirma.</p>}
    {teclas>0&&!bloco&&<p className="ped-teclas">Teclas <kbd>1</kbd> a <kbd>{teclas}</kbd> selecionam, <kbd>S</kbd> <kbd>D</kbd> <kbd>C</kbd> mudam a confiança e <kbd>Enter</kbd> confirma.</p>}
  </div>;
}
