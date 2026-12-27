import {MARCA} from "../marca";
import { useRef } from "react";
import { IndicePagina, VoltarAoTopo } from "../componentes/IndicePagina";
import { ConhecaATurma } from "../componentes/ConhecaATurma";
import { secoes } from "../secoes";

export function Sobre() {
  const pagina = useRef<HTMLDivElement>(null);
    return (
    <div ref={pagina} className="pagina estreita pagina-com-indice sobre-ficha">
      <h1>Sobre o {MARCA.nome}</h1>
      <p className="lide">{MARCA.slogan}. {MARCA.promessa}</p>
      <p>{MARCA.titulos} Consulte o edital da sua prova para conferir as regras de inscrição.</p>
      <p>{MARCA.independencia}</p>
      <IndicePagina alvo={pagina} />
      <section className="bloco">
        <h2>Conheça o Banco</h2>
        <ConhecaATurma />
      </section>
      <section className="bloco">
        <h2>Como usar o banco</h2>
        <ul>
          <li><a href="#/treinar">Treino por prova</a> para ME1, ME2, ME3, TEA, TSA e concursos.</li>
          <li>Parte das provas não tem gabarito publicado e não entra na nota.</li>
          <li><a href="#/atlas">Atlas 3D</a> com anatomia de adulto.</li>
          <li>Modo dia e modo noite, no celular e no computador.</li>
        </ul>
      </section>
      {secoes.some(s=>!s.pronto)&&<section className="bloco">
        <h2>Em desenvolvimento</h2>
        <ul>
          {secoes.filter((s) => !s.pronto).map((s) => (
            <li key={s.id}><strong>{s.nome}:</strong> {s.falta}</li>
          ))}
        </ul>
      </section>}
      <section className="bloco">
        <h2>Aviso de uso clínico</h2>
        <p>
          O site é material de estudo. As calculadoras, doses, curvas e resumos podem conter erros e não passaram, um a um, por revisão médica. Não use nenhum deles para decidir a conduta de um paciente. Analise caso a caso e confira na fonte, na bula e no protocolo do serviço. A decisão clínica é sempre do médico que atende.
        </p>
      </section>
      <VoltarAoTopo />
    </div>
  );
}
