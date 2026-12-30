import {useRef} from "react";
import {MARCA} from "../marca";
import {ConhecaATurma} from "../componentes/ConhecaATurma";
import {IndicePagina,VoltarAoTopo} from "../componentes/IndicePagina";
import {secoes} from "../secoes";
import {GRATIS,LIMITES} from "../treino/cota";
import {Destaque} from "./Clausulas";
import {LIVROS} from "./Creditos";
import "./condicoes.css";

/**
 * A página do projeto, no espírito do Sobre do Orto. Só entra o que é verdade hoje: nada de currículo, números, equipe médica
 * ou revisão por anestesista.
 */
export function Sobre(){
  const pagina=useRef<HTMLDivElement>(null),falta=secoes.filter(s=>!s.pronto);
  return <div ref={pagina} className="pagina estreita pagina-com-indice sobre-ficha projeto">
    <h1>Sobre o {MARCA.nome}</h1>
    <p className="lide">{MARCA.slogan}. Um projeto independente, feito por Tales Roberto.</p>
    <p>{MARCA.promessa} {MARCA.titulos} Consulte o edital da sua prova para conferir as regras de inscrição.</p>
    <Destaque id="sb-aviso" titulo="Só para estudo">
      <p><strong>Nunca use este site com pacientes reais</strong>, nem as doses, os cálculos, os algoritmos ou as condutas. Ele não é dispositivo médico nem apoio à decisão clínica.</p>
      <p>Comentários, resumos, flashcards e questões autorais são <strong>feitos com inteligência artificial</strong>, a partir da bibliografia. Podem ter erros, e não há garantia de revisão por um anestesiologista. O site não substitui livro, diretriz, bula, professor, preceptor nem avaliação médica. Confirme tudo no livro.</p>
    </Destaque>
    <IndicePagina alvo={pagina}/>

    <section className="bloco"><h2>Quem faz</h2>
      <p>O {MARCA.nome} é criado e mantido por <strong>Tales Roberto</strong>, médico e criador também do Orto Questões, um banco de questões de ortopedia.</p>
      <p><strong>Tales não é anestesista.</strong> Por isso o site não pede que você confie na autoridade de quem o fez. Ele cita o livro, o capítulo e a página para você conferir na fonte, e avisa onde pode haver erro. Hoje não anunciamos equipe médica nem revisão por anestesista, porque só dizemos o que podemos mostrar.</p></section>

    <section className="bloco"><h2>Por que existe</h2>
      <p>O projeto traz para a anestesiologia o formato do Orto Questões: resolver questões de provas anteriores e ler, logo depois, uma explicação que ensina o conceito por trás da pergunta, e não só a letra certa.</p>
      <p>Ele foi pensado para quem se prepara para as provas da especialização, para o TEA, para o TSA e para concursos, e quer treinar por prova ou por tema, acompanhar o desempenho e voltar ao que errou.</p></section>

    <section className="bloco"><h2>Como os comentários são feitos</h2>
      <ol>
        <li><strong>Partem do livro.</strong> A base de cada texto são as obras de referência.</li>
        <li><strong>São feitos com inteligência artificial.</strong> Ela organiza e escreve a explicação. A fonte continua sendo o livro.</li>
        <li><strong>Explicam o porquê.</strong> O comentário apresenta o conceito e diz por que as alternativas estão certas ou erradas, em linguagem para quem está começando a residência.</li>
        <li><strong>Citam livro, capítulo e página.</strong> É para facilitar o seu estudo: você abre o livro no ponto certo e confere. Quando dois livros divergem, a ideia é mostrar os dois.</li>
        <li><strong>Respeitam o gabarito.</strong> A letra exibida é a da banca. Quando o livro diz outra coisa, o comentário avisa e explica a diferença.</li>
      </ol>
      <h3>Até onde vai a citação</h3>
      <p>Parte dos comentários ainda está sendo reescrita e pode estar sem a citação completa. A citação também pode ter erro, e a edição, a numeração impressa e a página do arquivo digital podem diferir. Ela aponta onde estudar e não substitui a leitura. Em caso de diferença, vale o livro.</p>
      <p>Nem toda questão tem comentário, e parte das provas não tem gabarito publicado. Essas não entram na nota.</p></section>

    <section className="bloco"><h2>Os livros</h2>
      <p>As principais obras de referência são:</p>
      <ul>{LIVROS.map(([titulo,edicao])=><li key={titulo}>{titulo}{edicao&&", "+edicao}</li>)}</ul>
      <p>Elas pertencem aos seus autores e editoras, que não participam do projeto. Citar não significa parceria nem aval. O site não substitui a leitura do livro. Veja <a href="#/creditos">Direitos autorais e fontes</a>.</p></section>

    <section className="bloco"><h2>Inteligência artificial, sem letra miúda</h2>
      <ul>
        <li><strong>O que é feito com ela:</strong> comentários, resumos, flashcards, questões autorais e a organização dos assuntos.</li>
        <li><strong>O que é das bancas:</strong> os enunciados e os gabaritos oficiais das provas já aplicadas.</li>
        <li><strong>O que pode dar errado:</strong> ela escreve com tom seguro mesmo quando erra. Pode trocar um número, simplificar demais ou acrescentar algo que não está na fonte.</li>
        <li><strong>O que isso exige de você:</strong> confirmar no livro tudo o que estudar, principalmente doses, valores e condutas. Não conte com a revisão de cada texto por um anestesiologista.</li>
      </ul></section>

    <section className="bloco"><h2>Achou um erro?</h2>
      <p>Na questão, toque em “Relatar erro”, perto do comentário: o relato já leva o número dela. Conte o que está errado e, se puder, o livro e a página. Para resumos e outras páginas, use o <a href="#/contato">Contato</a>.</p>
      <p>Os relatos são conferidos e orientam as correções. Se o erro envolver dose ou conduta, diga isso na mensagem. Não mande dados de pacientes.</p></section>

    <section className="bloco"><h2>Independência</h2>
      <p>{MARCA.independencia} Também não tem vínculo, parceria, patrocínio nem endosso de bancas, programas de residência, fabricantes ou editoras. Nomes de provas, sociedades e livros aparecem só para identificar o assunto e a fonte.</p>
      <p>Os {MARCA.simulados}, quando disponíveis, são questões autorais, feitas com inteligência artificial a partir da bibliografia e do formato de provas anteriores. Não são oficiais.</p>
      <p>O site ajuda a organizar e treinar o estudo, mas <strong>não garante aprovação nem nota</strong>.</p></section>

    <section className="bloco"><h2>O que tem no site</h2>
      <ul>
        <li><a href="#/treinar">Treino por prova ou tema</a> para ME1, ME2, ME3, TEA, TSA e concursos.</li>
        <li><a href="#/resumos">Resumos</a>, <a href="#/flashcards">flashcards</a> e <a href="#/temas">temas que mais caem</a>.</li>
        <li><a href="#/simulado-nacional">Simulado Nacional</a> e <a href="#/ranking">ranking</a>, para toda conta.</li>
        <li><a href="#/desempenho">Desempenho</a>, <a href="#/revisao">revisão do dia</a>, <a href="#/erros">caderno de erros</a> e <a href="#/cronograma">cronograma</a>.</li>
        <li><a href="#/atlas">Atlas 3D</a> com anatomia de adulto.</li>
      </ul>
      <p>A conta grátis não pede cartão.{LIMITES&&" Ela responde até "+GRATIS.questao+" questões a cada 24 horas e lê o começo de cada resumo."} Parte dos recursos é só do assinante. A página de <a href="#/planos">Planos</a> mostra a diferença.</p></section>

    <section className="bloco"><h2>Conheça o Banco</h2><ConhecaATurma/></section>

    {falta.length>0&&<section className="bloco"><h2>Ainda não abriu</h2>
      <ul>{falta.map(s=><li key={s.id}><strong>{s.nome}:</strong> em preparo</li>)}</ul></section>}

    <section className="bloco"><h2>Aviso de uso clínico</h2>
      <p>O site é material de estudo. As calculadoras, doses, curvas, algoritmos e resumos podem conter erros e não passaram, um a um, por revisão médica. Nunca use nenhum deles para decidir a conduta de um paciente. A decisão clínica é sempre do médico que atende, com base na avaliação do caso, na fonte, na bula e no protocolo do serviço.</p>
      <p>As regras completas estão nos <a href="#/termos">Termos de uso</a>, na <a href="#/privacidade">Privacidade</a> e nas <a href="#/condicoes-assinatura">Condições da Assinatura</a>.</p></section>

    <p className="condicoes-acoes"><a className="botao principal" href="#/treinar">Começar a treinar</a> <a className="botao" href="#/contato">Falar com a gente</a></p>
    <VoltarAoTopo/>
  </div>;
}
