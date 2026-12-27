import {test,expect} from "vitest";
import {contar,selecionar,valido} from "./indicadores";
import type {Prova} from "../treino/tipos";

const base={id:"a",nome:"TEA de exemplo",ano:2024,total:8,corrigidas:6,fonte:""};
const provas:Prova[]=[
  {...base,tipo:"objetiva"},
  {...base,id:"b",tipo:"discursiva",corrigidas:0},
  {...base,id:"c",tipo:"externa",nome:"Seleção de exemplo",corrigidas:8}
];
test("separa discursivas das objetivas sem correção automática",()=>{
  expect(contar(provas)).toEqual({total:24,automaticas:14,manuais:8,pendentes:2});
  expect(selecionar(provas,"","",true)).toEqual([provas[0]]);
});
test("busca por ano, palavras em qualquer ordem e tipo",()=>{
  expect(selecionar(provas,"2024   exemplo selecao","",false)).toEqual([provas[2]]);
  expect(selecionar(provas,"TEA de exemplo","discursiva",false)).toEqual([provas[1]]);
  expect(selecionar(provas,"2023","",false)).toEqual([]);
});
test("aceita uma base vazia e rejeita indicadores inconsistentes",()=>{
  const d={cadastros:0,recentes:0,copias:0,atualizado:"2026-12-22T00:00:00Z"};
  expect(valido(d)).toBe(true);
  for(const extra of [{copias:1},{recentes:-1},{atualizado:""},{cadastros:0.5}])expect(valido({...d,...extra})).toBe(false);
});
