import {Topo} from "../cadernos/Comuns";
import {CalendarDays as Agenda} from "lucide-react";
import "./abertura.css";
import {CorteConta} from "../../componentes/ConviteConta";
import {PreviaCronograma} from "../../vendas/PreviaCronograma";
import {planoMontado} from "../ritmo";
import "../cronograma.css";
import "../../paginas/planos.css";

/**
 * O cronograma para quem tem conta grátis: a montagem de exemplo da página de planos, que não guarda nada, e o convite.
 * Não usa a página modelo do visitante (modelo/gaveta.ts) de propósito: com a conta aberta, o plano inventado poderia ir
 * para a cópia da conta. O plano que a pessoa já montou continua guardado e volta quando ela assinar.
 */
export default function SoAssinante(){
  return <div className="cd-coluna cg cg-aberto">
    <Topo id="cg-titulo" cena="cronograma" icone={Agenda} selo="Veja como funciona" titulo="Cronograma até a prova">
      <p>{planoMontado()?"O cronograma que você montou continua guardado e volta como estava quando você assinar.":"Escolha quantas questões cabem no seu dia e veja como o tempo se divide até a prova."}</p>
      <a className="cd-acao" href="#/planos"><strong>Ver planos</strong></a>
    </Topo>
    <div className="vd vd-solta"><PreviaCronograma semBotao/></div>
    <CorteConta motivo="cronograma"/>
  </div>;
}
