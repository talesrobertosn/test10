import { expect, it } from "vitest";
import { calendario as c } from "./laboratorio";
import { caderneta, periodosDeEncaixe } from "./estudo";

it("encaixa pendências anteriores, sem antecipar as futuras", () => {
  const r=caderneta(c,"3 meses","a",new Set());
  expect(r.linhas).toHaveLength(6);
  expect(r.atrasadas).toHaveLength(4);
  const feitas=new Set(r.atrasadas.map(x=>x.chave));
  const atual=caderneta(c,"3 meses","a",feitas);
  expect(atual.atrasadas).toEqual([]);
  expect(atual.faltam.map(x=>x.d.idade)).toEqual(["3 meses","3 meses"]);
});

it("oferece o período atual e os seguintes para o encaixe", () => {
  expect(periodosDeEncaixe(c,"5 meses")).toEqual(["5 meses","6 meses"]);
  expect(periodosDeEncaixe(c,"fora")).toEqual([]);
});
