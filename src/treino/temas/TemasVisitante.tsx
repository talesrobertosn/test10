import {Topo,Placa} from "../cadernos/Comuns";
import {CalendarDays,Layers,Files,TrendingUp as Frequencia} from "lucide-react";
import {usarColecao} from "../desempenho/frequenciaFiltro";
import {useMemo} from "react";
import {ArrowRight} from "lucide-react";
import {CorteConta} from "../../componentes/ConviteConta";
import {edicoesSba} from "../desempenho/frequencia";
import type {Estado} from "../desempenho/metricas";
import {montarRanking,paraTreinar,recortar} from "./ranking";
import {SeloTendencia,corDe} from "./Temas";
import {Detalhes,usarDificuldade} from "./Comparacao";
import {ABERTOS} from "./dificuldade";
import "./temas.css";

/** Quantos assuntos o visitante vê. O resto não vai para a página. */
export {ABERTOS};

/** Temas que mais caem para quem ainda não entrou: o começo da lista e, no lugar do resto, o convite. */
export function TemasVisitante({itens,comecar}:{itens:Estado[];comecar:(lista:Estado[])=>void}){
  const {colecao,seletor}=usarColecao(useMemo(()=>itens.map(e=>e.q),[itens]));
  const {base,edicoes,assuntos:lista}=useMemo(()=>montarRanking(recortar(edicoesSba(itens,colecao),"todas")),[itens,colecao]);
  const {assuntos,controle,leituras}=usarDificuldade(lista,true);
  if(!base) return <div className="tq"><Topo id="tq-titulo" cena="temas" selo="SBA" icone={Frequencia} titulo="Temas que mais caem"><p>{seletor?"Nenhuma questão classificada com gabarito nesta seleção.":"Não há questões de múltipla escolha da SBA disponíveis."} <a href="#/treinar">Montar um treino</a></p></Topo>{seletor}</div>;
  return <div className="tq">
    <Topo id="tq-titulo" selo="Provas da SBA" icone={Frequencia} cena="temas" titulo="Temas que mais caem" placas={<>
      <Placa icone={Files} nome="Questões" valor={base.toLocaleString("pt-BR")} apoio="de múltipla escolha"/>
      <Placa icone={CalendarDays} nome="Edições" valor={edicoes.length} apoio={edicoes[0].ano+" a "+edicoes[edicoes.length-1].ano}/>
      <Placa icone={Layers} nome="Assuntos" valor={lista.length} apoio="no levantamento"/>
    </>}>
      <p>Veja o início da lista por frequência nas provas anteriores. A ordem pode mudar na próxima prova.</p>
      <button type="button" className="cd-acao" onClick={()=>document.getElementById("tq-top-titulo")?.focus()}><strong>Ver assuntos</strong><ArrowRight size={17} aria-hidden="true"/></button>
    </Topo>

    {seletor}
    <section className="tq-top" aria-labelledby="tq-top-titulo">
      <header className="tq-cabeca"><div>
        <h2 id="tq-top-titulo" tabIndex={-1}>Assuntos mais frequentes</h2>
        {controle}
      </div></header>
      <ol className="tq-top__lista">{assuntos.map((a,i)=><li key={a.chave} className="tq-top__item" style={corDe(a.area)}>
        <span className="tq-top__posicao">{i+1}</span>
        <span className="tq-top__nome"><strong>{a.nome}<SeloTendencia t={a.tendencia}/></strong>
          <span className="tq-meta"><span className="tq-ponto" aria-hidden="true"/>{a.area}</span>
          <Detalhes itens={a.itens} leitura={leituras.get(a.chave)}/></span>
        <span className="tq-acoes"><button type="button" className="tq-acao" onClick={()=>comecar(paraTreinar(a.itens,false))} aria-label={"Ver questões deste tema: "+a.nome}>
          <span>Ver questões</span><ArrowRight size={14} aria-hidden="true"/></button></span>
      </li>)}</ol>
    </section>
    <CorteConta motivo="temas"/>
  </div>;
}
