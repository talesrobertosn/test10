import { expect, it } from "vitest";
import { janelaDoEndereco } from "./janela";

it("a ficha some quando o endereço muda, como no Voltar do navegador", () => {
  const ficha = { conteudo: "Chave", endereco: "#/investiga?caso=3" };
  expect(janelaDoEndereco(ficha, "#/investiga?caso=3")).toBe("Chave");
  expect(janelaDoEndereco(ficha, "#/investiga")).toBeNull();
  expect(janelaDoEndereco(null, "#/investiga")).toBeNull();
});
