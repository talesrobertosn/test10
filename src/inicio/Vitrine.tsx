import {MARCA} from "../marca";
import type {ReactNode} from "react";
import {ArrowRight} from "lucide-react";
import {Objeto} from "../componentes/Objeto";
import {AteAProva,Cabeca,Cena} from "./Comuns";
import {Estante} from "./Estante";
import {Quadros} from "./Quadros";
import {Colecoes} from "./Colecoes";
import {FaixaNovidades} from "./FaixaNovidades";

const passos=[
  {objeto:"treinar",titulo:"Escolha a prova",texto:"ME1, ME2, ME3, TEA, TSA e concursos."},
  {objeto:"livro",titulo:"Revisão no dia certo",texto:"Errou, a questão volta logo. Acertou com certeza, só bem mais tarde."},
  {objeto:"cronograma",titulo:"Cronograma até a prova",texto:"A lista de cada dia, com as suas folgas e o tempo que você tem."},
  {objeto:"desempenho",titulo:"Seu desempenho por tema",texto:"Onde você acerta, onde erra e o que treinar a seguir."},
];

/** As seções da vitrine do visitante, abaixo das ferramentas. */
export default function Vitrine({amostra}:{amostra:ReactNode}){
  return <>
    <section className="ini-nivel ini-metodo" aria-labelledby="ini-metodo-titulo">
      <Cabeca id="ini-metodo-titulo" centro titulo={`O que o ${MARCA.nome} faz por você`} texto="Treine para a prova de título e acompanhe seus resultados."/>
      <ol className="ini-jornada">
        {passos.map((p,i)=><li key={p.titulo}>
          <span className="ini-jornada__marco" aria-hidden="true"><Objeto id={p.objeto}/><b>{i+1}</b></span>
          <h3>{p.titulo}</h3>
          <p>{p.texto}</p>
        </li>)}
      </ol>
    </section>

    {amostra}
    <Estante/>
    <Quadros/>
    <Colecoes/>
    <AteAProva/>
    <FaixaNovidades/>

    <section className="ini-nivel ini-aberta ini-aberta--virada" aria-labelledby="ini-convite-titulo">
      <Cena lugar="convite"/>
      <div className="ini-aberta__papel">
        <h2 id="ini-convite-titulo">Comece pela primeira questão</h2>
        <p>Escolha uma prova ou um tema e responda. A revisão e o cronograma se organizam a partir das suas respostas.</p>
        <div className="ini-aberta__acoes"><a className="botao principal" href="#/treinar">Treinar questões <ArrowRight size={18} aria-hidden="true"/></a>
          <a className="link-casa" href="#/planos">Conhecer os planos</a></div>
      </div>
    </section>

    <section className="ini-nivel ini-sobre" aria-labelledby="ini-sobre-titulo">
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
      </nav>
    </section>
  </>;
}
