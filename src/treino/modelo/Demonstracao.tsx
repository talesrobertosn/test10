import {lazy,useMemo,useState} from "react";
import {Eye} from "lucide-react";
import {BotoesConta,PortaoConta} from "../../componentes/ConviteConta";
import {dadosDeExemplo,fichasDeExemplo,questoesDeExemplo,planoDeExemplo,inicioDeExemplo} from "./exemplo";
import "../../paginas/Treinar.css";

const Cronograma=lazy(()=>import("../Cronograma").then(m=>({default:m.Cronograma})));
const Desempenho=lazy(()=>import("../desempenho/Pagina").then(m=>({default:m.PaginaDesempenho})));

export default function Demonstracao({pagina,conta}:{pagina:"cronograma"|"desempenho";conta:boolean}){
  const [agora]=useState(Date.now);
  const [convite,mostrar]=useState(false);
  const questoes=useMemo(()=>questoesDeExemplo(fichasDeExemplo()),[]);
  const dados=useMemo(()=>dadosDeExemplo(questoes,agora),[questoes,agora]);
  const exemplo=useMemo(()=>({plano:planoDeExemplo(agora),inicio:inicioDeExemplo(agora)}),[agora]);
  const agenda=pagina==="cronograma";
  const iniciar=()=>{if(agenda)location.hash="#/planos";else mostrar(true)};
  const acoes=agenda?<div className="convite-acoes"><a className="botao principal" href="#/planos">Ver planos</a>
    {!conta&&<a className="botao" href="#/conta">Entrar</a>}</div>:<BotoesConta/>;
  return <div className="exemplo">
    <aside className="exemplo-faixa" aria-label="Demonstração">
      <p><strong className="exemplo-selo"><Eye size={16} aria-hidden="true"/>Dados fictícios</strong>{" "}
        {agenda?"Ajuste o calendário à vontade. Nada será salvo.":"Troque o período para comparar os resultados."}</p>
      {acoes}
    </aside>
    {agenda?<Cronograma {...{dados,questoes,iniciar,exemplo}}/>:<Desempenho {...{dados,questoes,iniciar}} exemplo/>}
    <aside className="exemplo-fim">
      <h2>{agenda?"Quer montar o seu cronograma?":"Como está o seu desempenho?"}</h2>
      <p>{agenda?"Com a assinatura, o plano acompanha suas respostas, suas folgas e a data da prova.":"Entre para acompanhar seus acertos e descobrir o que revisar."}</p>
      {acoes}
    </aside>
    {convite&&<PortaoConta motivo="painel" fechar={()=>mostrar(false)}/>}
  </div>;
}
