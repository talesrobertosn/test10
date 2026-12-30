import {expect,test} from "vitest";
import {citarNoTexto as citar} from "./citacoes";
const M="[[Miller, 10ª ed., cap. 21, p. 514]]";

test("a fonte entra na frase, antes do ponto",()=>{
  expect(citar("Cai pela metade. "+M+" Depois sobe.")).toBe("Cai pela metade [[(Miller, 10ª ed., cap. 21, p. 514)]]. Depois sobe.");
  expect(citar("O músculo "+M+", e a gordura.")).toBe("O músculo [[(Miller, 10ª ed., cap. 21, p. 514)]], e a gordura.");
  expect(citar("==Frase de memória.== "+M)).toBe("==Frase de memória== [[(Miller, 10ª ed., cap. 21, p. 514)]].");
});
test("ponto e vírgula e dois-pontos também esperam a fonte",()=>{
  expect(citar("- primeiro; "+M+"\n- segundo")).toBe("- primeiro [[(Miller, 10ª ed., cap. 21, p. 514)]];\n- segundo");
  expect(citar("A regra: "+M+"\n\n1. suspenda")).toBe("A regra [[(Miller, 10ª ed., cap. 21, p. 514)]]:\n\n1. suspenda");
});
test("fontes seguidas dividem o mesmo parêntese e a repetida fica curta",()=>{
  expect(citar("Um. [[Barash, 9ª ed., cap. 19, p. 1466]] "+M+" Dois. [[Miller, 10ª ed., cap. 21, p. 515, 516]]"))
    .toBe("Um [[(Barash, 9ª ed., cap. 19, p. 1466; Miller, 10ª ed., cap. 21, p. 514)]]. Dois [[(Miller, p. 515 e 516)]].");
});
test("com duas edições do mesmo livro, a forma curta diz qual é",()=>{
  expect(citar("Um. "+M+" Dois. [[Miller, 9ª ed., cap. 83, p. 2661]] Três. "+M)).toMatch(/Três \[\[\(Miller, 10ª ed\., p\. 514\)\]\]\.$/);
});
test("quebras de parágrafo, tabela e fonte fora do padrão continuam inteiras",()=>{
  expect(citar("Um. "+M+"\n\n### Título\nDois.")).toBe("Um [[(Miller, 10ª ed., cap. 21, p. 514)]].\n\n### Título\nDois.");
  expect(citar("| a | 2 "+M+" |")).toBe("| a | 2 [[(Miller, 10ª ed., cap. 21, p. 514)]] |");
  expect(citar("Vale. [[Resolução CFM 2.174/2017]]")).toBe("Vale [[(Resolução CFM 2.174/2017)]].");
  expect(citar("Sem fonte.")).toBe("Sem fonte.");
});
