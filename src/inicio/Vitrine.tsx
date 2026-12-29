import {questoesComConta} from "../treino/situacaoConta";
import {totalQuestoes} from "../totalQuestoes";
import {permiteAmostraDeProva} from "./amostras";
import {MARCA} from "../marca";
import {GUIAS_PUBLICOS} from "../componentes/portal/rotas";
import type {ReactNode} from "react";
import {ArrowRight} from "lucide-react";
import {AteAProva,Cabeca} from "./Comuns";
import {Estante} from "./Estante";
import {Quadros} from "./Quadros";
import {Colecoes} from "./Colecoes";
import {FaixaNovidades} from "./FaixaNovidades";

const passos=[
  {titulo:"Escolha a prova",texto:"ME1, ME2, ME3, TEA, TSA e concursos."},
  {titulo:"Revisão no dia certo",texto:"Errou, a questão volta logo. Acertou com certeza, só bem mais tarde."},
  {titulo:"Cronograma até a prova",texto:"A lista de cada dia, com as suas folgas e o tempo que você tem."},
  {titulo:"Seu desempenho por tema",texto:"Onde você acerta, onde erra e o que treinar a seguir."},
];

/** As seções da vitrine do visitante, abaixo das ferramentas. */
export default function Vitrine({amostra,acompanhamento}:{amostra:ReactNode;acompanhamento:ReactNode}){
  return <>
    {questoesComConta()?null:totalQuestoes>0?(permiteAmostraDeProva&&amostra):<div className="ini-nivel ini-sem-acervo"><p>Abra o acervo neste navegador para começar a responder.</p><a className="botao" href="#/acervo">Abrir acervo</a></div>}
    <section className="ini-nivel ini-metodo" aria-labelledby="ini-metodo-titulo">
      <Cabeca id="ini-metodo-titulo" titulo="Como funciona o treino"/>
      <ol className="ini-jornada">
        {passos.map((p,i)=><li key={p.titulo}>
          <span className="ini-jornada__marco" aria-hidden="true"><b>{i+1}</b></span>
          <h3>{p.titulo}</h3>
          <p>{p.texto}</p>
        </li>)}
      </ol>
    </section>

    {acompanhamento}
    <Estante/>
    <Quadros compacto/>
    <Colecoes/>
    <AteAProva/>
    <FaixaNovidades compacto/>

    <section className="ini-nivel ini-fecho" aria-labelledby="ini-convite-titulo">
      
      <div className="ini-aberta__papel">
        <h2 id="ini-convite-titulo">Comece pela primeira questão</h2>
        <div className="ini-aberta__acoes"><a className="botao principal" href="#/treinar">Treinar questões <ArrowRight size={18} aria-hidden="true"/></a>
          <a className="link-casa" href="#/planos">Conhecer os planos</a></div>
      </div>
      <div className="ini-sobre" aria-labelledby="ini-sobre-titulo">
      <h2 id="ini-sobre-titulo">{MARCA.nome}: questões de anestesiologia</h2>
      <p>{MARCA.titulos} {MARCA.independencia} Provas sem gabarito publicado não entram na nota.</p>
      <nav aria-label="Conheça o acervo e organize o estudo">
        <h3>Páginas por assunto</h3>
        <ul>
          <li><a href="#/treinar/provas">Treinar por prova</a></li>
          <li><a href="#/temas">Temas que mais caem</a></li>
          <li><a href="#/resumos">Resumos do acervo</a></li>
          <li><a href="#/cronograma">Cronograma</a></li>
          <li><a href="#/sobre">Sobre o banco</a></li>
          <li><a href="#/creditos">Créditos</a></li>
        </ul>
        <h3>Guias das provas</h3>
        <ul>{GUIAS_PUBLICOS.map(([destino,rotulo])=><li key={destino}><a href={import.meta.env.BASE_URL+destino}>{rotulo}</a></li>)}</ul>
      </nav>
      </div>
    </section>
  </>;
}
