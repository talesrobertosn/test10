import { expect, it } from "vitest";
import { classificar, investigar, raridade } from "./investiga";
import { banco } from "../src/investiga/laboratorio";

const {opcoes, casos} = banco;
it("ordena cada caso e explica o peso das pistas", () => {
  for (const c of casos) {
    const [h] = investigar(opcoes, c.marcados).hipoteses;
    expect(h.opcao.id).toBe(c.esperado);
    expect(h.pontos).toBeCloseTo([...h.somou,...h.contra].reduce((n,m)=>n+m.pontos,0));
  }
  expect(raridade(opcoes).get("dentes")).toBeGreaterThan(raridade(opcoes).get("metal")!);
});

it("espera três respostas distintas e evita repetir perguntas", () => {
  expect(investigar(opcoes, ["mesa","mesa","metal"]).faltam).toBe(1);
  const r = investigar(opcoes, ["mesa","metal","brilho"], [], ["aro"]);
  expect(r.perguntas).toContain("dentes");
  expect(r.perguntas).not.toContain("aro");
  expect(r.alertas[0].opcao.id).toBe("chave");
});

it("explica ausências, contexto incompatível e requisitos", () => {
  const r = classificar([{...opcoes[0],exigeUmDe:["dentes"]},...opcoes.slice(1).map(o=>({...o,achados:[]}))],["caixa","metal","brilho"],["dentes"]);
  expect(r.alertas).toEqual([]);
  expect(r.hipoteses.find(h=>h.opcao.id==="chave")?.contra.map(m=>m.forca)).toEqual(["foraDoContexto","negada","semObrigatoria"]);
});
