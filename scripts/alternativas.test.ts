import {idDaQuestao} from "../src/treino/identidade";
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

type Questao = { numero: number; alternativas: string[]; gabarito: string };

// Verificar depois da limpeza dos rodapés e das correções manuais do gerador.
// Não ignorar caixa, pontuação ou unidades, que podem mudar uma resposta.
function repetidas(id: string, q: Questao) {
  const grupos = new Map<string, string[]>();
  q.alternativas.forEach((texto, i) => {
    const chave = texto.normalize("NFC").trim().replace(/\s+/gu, " ");
    const letras = grupos.get(chave) ?? [];
    letras.push(String.fromCharCode(65 + i));
    grupos.set(chave, letras);
  });
  return [...grupos.values()].filter(letras => letras.length > 1).map(letras =>
    [idDaQuestao(id, q.numero), letras.join(""), letras.includes(q.gabarito) ? "gabarito" : "distratores"].join(":")
  );
}

it("distingue colisão do gabarito de distratores iguais, preservando caixa e sinais", () => {
  const alternativas = [" ação\n 1 ", "ac\u0327a\u0303o 1", "mL", "ML", "+1", "-1", "mL"];
  expect(repetidas("teste", { numero: 7, alternativas, gabarito: "B" })).toEqual([
    "teste:007:AB:gabarito", "teste:007:CG:distratores"
  ]);
});

it("impede novas alternativas idênticas nos arquivos finais das bancas externas", () => {
  const ler = (id: string) => JSON.parse(readFileSync("public/provas/" + id + ".json", "utf8"));
  const novas: string[] = [];
  let total = 0;
  const catalogo: {id: string; tipo: string}[] = ler("catalogo");
  const externas = catalogo.filter(p => p.tipo === "externa");
  const exemplo: Questao[] = [{numero: 1, alternativas: ["Um", "Dois", "Três"], gabarito: "A"}];
  const cadernos = externas.length ? externas.map(p => ({id: p.id, questoes: ler(p.id) as Questao[]}))
    : [{id: "concurso-exemplo", questoes: exemplo}];
  for (const {id, questoes} of cadernos) {
    total += questoes.length;
    for (const q of questoes) {
      for (const caso of repetidas(id, q)) {
        novas.push(caso);
      }
    }
  }
  expect(total).toBeGreaterThan(0);
  expect(novas).toEqual([]);
});
