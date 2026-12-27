import {usarColecao} from "../desempenho/frequenciaFiltro";
import {Retrato} from "../../componentes/Retrato";
import {useMemo} from "react";
import {ArrowRight} from "lucide-react";
import azulDia from "../../arte/turma/temas-azul-dia.webp";
import azulNoite from "../../arte/turma/temas-azul-noite.webp";
import {CorteConta} from "../../componentes/ConviteConta";
import {useTurma} from "../../componentes/Turma";
import {edicoesSba} from "../desempenho/frequencia";
import type {Estado} from "../desempenho/metricas";
import {montarRanking,paraTreinar,recortar} from "./ranking";
import {SeloTendencia,corDe,edicoesTexto} from "./Temas";
import {Detalhes,usarDificuldade} from "./Comparacao";
import {ABERTOS} from "./dificuldade";
import "./temas.css";

/** Quantos assuntos o visitante vê. O resto não vai para a página. */
export {ABERTOS};

/** Temas que mais caem para quem ainda não entrou: o começo da lista e, no lugar do resto, o convite. */
export function TemasVisitante({itens,comecar}:{itens:Estado[];comecar:(lista:Estado[])=>void}){
  const {colecao,seletor}=usarColecao(useMemo(()=>itens.map(e=>e.q),[itens]));
  const {escuro}=useTurma();
  const {base,edicoes,assuntos:lista}=useMemo(()=>montarRanking(recortar(edicoesSba(itens,colecao),"todas")),[itens,colecao]);
  const {assuntos,controle,leituras}=usarDificuldade(lista,true);
  if(!base) return <div className="tq">{seletor}<p>{seletor?"Nenhuma questão classificada com gabarito nesta seleção.":"Não há questões de múltipla escolha da SBA disponíveis."} <a href="#/treinar">Montar um treino</a></p></div>;
  return <div className="tq">
    <section className="tq-heroi" aria-labelledby="tq-titulo">
      <div className="tq-heroi__texto">
        <p className="tq-selo">Temas que mais caem · SBA</p>
        <h1 id="tq-titulo">Assuntos mais frequentes nas provas da SBA</h1>
        <p className="tq-heroi__lead">Contamos uma por uma as questões de múltipla escolha de <b>{edicoesTexto(edicoes.length)}</b> da SBA, de {edicoes[0].ano} a {edicoes[edicoes.length-1].ano}.</p>
        <p>Aqui está o começo da lista. É uma ordem de estudo pelo que já caiu; não garante a próxima prova.</p>
      </div>
      <div className="tq-heroi__lado"><Retrato cena="curiosidade" className="tq-heroi__azul" src={escuro?azulNoite:azulDia} alt="" width={260} height={195} decoding="async" draggable={false} {...{fetchpriority:"high"}}/></div>
    </section>
    {seletor}
    <section className="tq-top" aria-labelledby="tq-top-titulo">
      <header className="tq-cabeca"><div>
        <h2 id="tq-top-titulo">Assuntos mais frequentes</h2>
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
