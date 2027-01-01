import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,it} from "vitest";
import {Colunas} from "./graficos";

const renderizar=(rotulos:string[],valores:number[])=>renderToStaticMarkup(
  createElement(Colunas,{titulo:"Acessos por dia",rotulos,series:[{nome:"Contas",valores}],parcial:true})
);

it("mantém o painel sem dias e não apresenta uma contagem inventada",()=>{
  const html=renderizar([],[]);
  expect(html).toContain("Sem dados para este período");
  expect(html).not.toContain("figure");
});
it("não formata uma posição ausente nem oculta um zero válido",()=>{
  expect(renderizar(["A","B"],[1])).toContain("Dados incompletos");
  expect(renderizar(["A"],[0])).toContain("<strong>0</strong>");
  expect(renderizar(["A","B"],[0,12])).toContain("<strong>12</strong>");
});
