import { expect, it } from "vitest";
import { calendario as c } from "./laboratorio";
import { registros, diferencas, divergem } from "./estudo";
import { rodada, corretas, acertou } from "./rodada";
import { inicioEmMeses } from "./idade";

it("destaca somente o trecho diferente entre as fontes", () => {
  const [{d}]=registros(c,"1 mês");
  expect(divergem(d)).toBe(true);
  expect(diferencas(d,"b").filter(x=>x.destaque).map(x=>x.valor)).toEqual(["os","parafusos"]);
  expect(divergem({...d,porFonte:{a:"texto",b:null}})).toBe(false);
  expect(inicioEmMeses("2 anos")).toBe(24);
});
it("gera e corrige as três modalidades sem depender da edição", () => {
  const lista=rodada(c,"a","3 meses");
  expect(lista).toHaveLength(5);
  expect(lista[0].alvo.d.idade).toBe("3 meses");
  expect(new Set(lista.map(e=>e.tipo))).toEqual(new Set(["idade","fonte","etapas"]));
  for(const e of lista) {
    expect(acertou(e,corretas(e))).toBe(true);
    expect(acertou(e,[])).toBe(false);
  }
});
