import { expect, it } from "vitest";
import { alternativas, casoDoDia, codigoDoCaso, diferencaEntre, pontuacao, sortearCaso } from "./casos";
import { filtrarAchados, primeirasPerguntas } from "./Pistas";
import { banco } from "./laboratorio";

const {casos,opcoes,grupos} = banco;
it("sorteia por contexto, prioriza inéditos e mantém o caso diário", () => {
  expect(sortearCaso(casos,0,"caixa",[codigoDoCaso(casos[2])])).toBe(3);
  expect(casoDoDia(4,new Date(2026,1,5,1))).toBe(casoDoDia(4,new Date(2026,1,5,23)));
});
it("oferece alternativas distintas, explica a diferença e desconta dicas", () => {
  const c=casos[0];
  expect(new Set(alternativas(c,opcoes))).toEqual(new Set(opcoes));
  expect(diferencaEntre(opcoes[0],opcoes[1])?.diferenca).toContain("Dentes");
  expect(pontuacao(c,c.esperado,2)).toBeGreaterThan(pontuacao(c,c.esperado,3));
  expect(pontuacao(c,"outra",2)).toBe(0);
});
it("pesquisa palavras e sugere pistas pendentes", () => {
  expect(filtrarAchados(grupos,"BORDA dent")[0].id).toBe("dentes");
  expect(primeirasPerguntas(opcoes,{metal:"Tem"},["mesa","caixa"])).toContain("dentes");
});
