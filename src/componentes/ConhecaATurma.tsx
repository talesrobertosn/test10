import { useState } from "react";
import { movimentosDe, Personagem, type Quem } from "./Personagem";

const turma: { quem: Quem; nome: string; papel: string }[] = [
  { quem: "verde", nome: "Banco verde", papel: "Acompanha as revisões." },
  { quem: "azul", nome: "Banco azul", papel: "Acompanha o estudo por questões." },
  { quem: "ambar", nome: "Banco âmbar", papel: "Acompanha o planejamento." }
];

const Cartao = ({ quem, nome, papel }: { quem: Quem; nome: string; papel: string }) => {
  const movimentos = movimentosDe(quem);
  const [escolhido, setEscolhido] = useState(movimentos[0].id);
  return (
    <article>
      <Personagem quem={quem} movimento={escolhido} tamanho={200} descrever />
      <h3>{nome}</h3>
      <p>{papel}</p>
      <div className="movimentos">
        {movimentos.map((m) => (
          <button key={m.id} type="button" aria-pressed={m.id === escolhido} onClick={() => setEscolhido(m.id)}>{m.nome}</button>
        ))}
      </div>
    </article>
  );
};

export const ConhecaATurma = () => (
  <div className="conheca">
    {turma.map((t) => <Cartao key={t.quem} {...t} />)}
  </div>
);
