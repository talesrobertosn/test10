import {readFileSync} from "node:fs";
import {expect,it} from "vitest";
import {totalQuestoes,centenas,maisDeQuestoes} from "./totalQuestoes";

it("o número da propaganda acompanha o acervo publicado",()=>{
  const catalogo:{total:number}[]=JSON.parse(readFileSync("public/provas/catalogo.json","utf8"));
  const total=catalogo.reduce((s,p)=>s+p.total,0);
  const arredondado=Math.floor(total/100)*100;
  expect(totalQuestoes).toBe(total);
  expect(centenas).toBe(arredondado);
  // Sem prova publicada, vale o total do pacote da equipe (equipe-33), arredondado para baixo.
  expect(maisDeQuestoes).toBe("mais de "+(arredondado||4100).toLocaleString("pt-BR")+" questões");
});
