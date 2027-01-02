import {expect,test} from "vitest";
import {entregaMaisRecente} from "./entrega";
import type {Estado} from "./motor";

const base:Estado={assinatura:"simulado:A|B",itens:{A:{valor:"A"}},pos:0,limite:0,decorrido:0,inicio:1,pausada:false,fim:false};
test("a segunda aba reconhece a entrega sem substituir uma sessão já concluída",()=>{
  const fim={...base,fim:true};
  expect(entregaMaisRecente(base,fim)).toBe(true);
  expect(entregaMaisRecente(fim,base)).toBe(false);
  expect(entregaMaisRecente(base,{...fim,assinatura:"simulado:B|C"})).toBe(false);
});
test("só uma confirmação nova substitui o rascunho da outra aba",()=>{
  const enviada={...base,itens:{A:{valor:"B",enviada:true}}};
  expect(entregaMaisRecente(base,enviada)).toBe(true);
  expect(entregaMaisRecente(enviada,enviada)).toBe(false);
  expect(entregaMaisRecente(base,{...base,pos:1})).toBe(false);
  expect(entregaMaisRecente(base,null)).toBe(false);
});
test("o vencimento na aba antiga não substitui uma pausa em outro item",()=>{
  const pausa={...base,pos:1,pausada:true,decorrido:20000,inicio:20001,revisaoPausa:1};
  expect(entregaMaisRecente(base,pausa)).toBe(true);
  expect(entregaMaisRecente(pausa,base)).toBe(false);
  expect(entregaMaisRecente(pausa,{...pausa})).toBe(false);
  expect(entregaMaisRecente(base,{...pausa,criada:2})).toBe(false);
  expect(entregaMaisRecente({...base,fim:true},pausa)).toBe(false);
});
test("a aba suspensa reconhece a retomada mesmo se perdeu o evento da pausa",()=>{
  const pausa={...base,pausada:true,revisaoPausa:1};
  const retomada={...base,pos:1,revisaoPausa:2};
  expect(entregaMaisRecente(pausa,retomada)).toBe(true);
  expect(entregaMaisRecente(base,retomada)).toBe(true);
  expect(entregaMaisRecente(retomada,pausa)).toBe(false);
});
test("a pausa anterior ao marcador exige avanço do relógio na mesma sessão",()=>{
  const pausa={...base,pausada:true,inicio:2,decorrido:1};
  expect(entregaMaisRecente(base,pausa)).toBe(true);
  expect(entregaMaisRecente(pausa,{...base,inicio:3})).toBe(false);
  expect(entregaMaisRecente(pausa,{...pausa,inicio:3,pausada:false})).toBe(true);
});
