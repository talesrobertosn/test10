import { expect, it } from "vitest";
import { textoDaFonte } from "./Dossie";
import { banco } from "./laboratorio";

it("mostra referência e normaliza seção e capítulo", () => {
  expect(textoDaFonte({...banco.opcoes[0].fonteContexto,secao:"2 Objetos",capitulo:"IV"}))
    .toBe("Inventário fictício de exemplo · seção 2 (Objetos), cap. IV · p. 1");
});
