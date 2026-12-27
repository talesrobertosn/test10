import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {totalQuestoes,centenas,maisDeQuestoes} from "./totalQuestoes";

it("o número da propaganda acompanha o acervo publicado",()=>{
  const catalogo:{total:number}[]=JSON.parse(readFileSync("public/provas/catalogo.json","utf8"));
  const total=catalogo.reduce((s,p)=>s+p.total,0);
  const arredondado=Math.floor(total/100)*100;
  expect(totalQuestoes).toBe(total);
  expect(centenas).toBe(arredondado);
  expect(maisDeQuestoes).toBe(arredondado?"mais de "+arredondado.toLocaleString("pt-BR")+" questões":"questões");
});
