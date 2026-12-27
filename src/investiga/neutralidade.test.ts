import { expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";

it("mantém os módulos e suas amostras sem termos de especialidade", () => {
  const arquivos = ["nucleo/investiga.ts","src/inicio/amostras.ts"];
  for (const pasta of ["src/exantemas","src/investiga","src/biblioteca/vacinas"]) {
    for (const f of readdirSync(pasta))
      if (!f.includes(".test.") && /\.(tsx?|css|json)$/.test(f)) arquivos.push(pasta+"/"+f);
  }
  for (const arquivo of arquivos) {
    const texto = readFileSync(arquivo,"utf8").replaceAll("exantemas","").replaceAll("vacinas","");
    expect(texto,arquivo).not.toMatch(/pediatr|neonat|infectolog|crian[çc]|lactente|adolescente|família|bebê|doen[çc]|febre|sarampo|rub[eé]ola|varicela|exantema|vacina|\bdoses?\b|diagn[oó]st|cl[ií]nic|exame|lesão|contágio|mucosa|\b(pni|sbp|sbim|tep)\b/i);
  }
});
