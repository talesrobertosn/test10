import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Comparar } from "./Leitura";
import { expect, it } from "vitest";
import { banco } from "./laboratorio";
import { quadro, resultado, limites, noDia, proximoDia, encontrar, endereco, opcoes } from "./modelo";
import { capa, fotoDe } from "./Fotos";

it("reconstrói marcações válidas e mantém o filtro na ficha", () => {
  const q=new URLSearchParams("achados=tela,papel,reto,tres,fora");
  expect(quadro(banco,q)).toEqual(["papel","reto","tres"]);
  expect(endereco(q,"triangulo")).toContain("triangulo?achados=");
});
it("ordena por compatibilidade e busca sem acentos", () => {
  for(const c of banco.casos) {
    const d=resultado(banco.opcoes,c.marcados).hipoteses[0].opcao;
    expect(d.id).toBe(c.esperado);
  }
  const d=encontrar(banco.opcoes,"TRIANGULO")!;
  expect(opcoes(d,banco.opcoes)).toHaveLength(3);
  expect(capa(d)?.credito).toBeTruthy();
  expect(fotoDe(capa(d)!)).toMatch(/^data:image/);
});
it("sincroniza a comparação e avança por marcos longos", () => {
  const d=banco.opcoes[0];
  expect(limites(banco.opcoes)).toEqual({min:0,max:5});
  expect(noDia(d,2).regioes).toContain("Contorno");
  expect(noDia(d,2).marcos).toHaveLength(1);
  expect(proximoDia([d],{min:0,max:80},3)).toBe(80);
});

it("apresenta fotos com crédito, comparação e impressão", () => {
  const html=renderToStaticMarkup(createElement(Comparar,{
    b:banco,ids:["quadrado","triangulo"],trocar:()=>{},
    links:{ficha:id=>"#/"+id,comparar:ids=>ids.join(",")},
  }));
  expect(html).toContain("Imprimir comparação");
  expect(html).toContain("Ilustração gerada para o exemplo");
  expect(html).toContain("Três lados");
});
