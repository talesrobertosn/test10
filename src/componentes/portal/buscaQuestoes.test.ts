import { describe, expect, it } from "vitest";
import { acharAssuntos, questaoPeloEndereco } from "./buscaQuestoes";

describe("busca de questão no menu", () => {
  const existe = (id: string) => ["tea-2019:012", "simulado-exemplo:003"].includes(id);
  it("acha a questão pelo endereço, escrito de vários jeitos", () => {
    for (const t of ["tea-2019:012", "TEA 2019 12", "tea 2019 questão 12", "TEA 2019, nº 12", "tea 2019 012"]) expect(questaoPeloEndereco(t, existe), t).toBe("tea-2019:012");
    expect(questaoPeloEndereco("Simulado Exemplo 3", existe)).toBe("simulado-exemplo:003");
  });
  it("não inventa questão que não existe", () => {
    for (const t of ["tea 2019", "tea 2019 99", "dor", "12", ""]) expect(questaoPeloEndereco(t, existe), t).toBeNull();
  });
  it("acha o assunto pelo começo das palavras", () => {
    const lista = [["Anestesia regional", "anestesia regional"], ["Anestesia", "anestesia"], ["Dor", "dor"]].map(([subtema, w]) => ({ subtema, w: w.split(" ") }));
    expect(acharAssuntos(lista, ["ane"]).map((a) => a.subtema)).toEqual(["Anestesia", "Anestesia regional"]);
    expect(acharAssuntos(lista, ["reg", "ane"]).map((a) => a.subtema)).toEqual(["Anestesia regional"]);
  });
});
