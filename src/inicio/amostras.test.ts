import { expect, it } from "vitest";
import { CASO, MANCHAS } from "./amostras";

it("não oferece amostras sem conteúdo publicado", () => {
  expect(MANCHAS).toEqual([]);
  expect(CASO).toEqual({esperado:"", certa:"", opcoes:[], ids:[], achados:[]});
});
