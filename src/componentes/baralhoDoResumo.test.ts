import {expect,it} from "vitest";
import {baralhoDoResumo} from "./baralhoDoResumo";

const b=(area:string,subtema:string,n:number)=>({area,subtema,caminho:area+"/"+subtema,cobrado:0,ids:Array.from({length:n},(_,i)=>subtema+i)});
it("liga só por nome igual, sem depender de acento",()=>{
  const lista=[b("Via aérea","Intubação difícil",3),b("Via aérea","Intubação",9)];
  expect(baralhoDoResumo(lista,{titulo:"Intubacao Dificil"})?.subtema).toBe("Intubação difícil");
  expect(baralhoDoResumo(lista,{titulo:"Intubação em sequência rápida"})).toBeNull();
});
it("prefere a área do resumo e depois o baralho com mais cartões",()=>{
  const lista=[b("A","Dor",2),b("B","Dor",8),b("B","Opioides",5)];
  expect(baralhoDoResumo(lista,{titulo:"Dor",area:"A"})?.area).toBe("A");
  expect(baralhoDoResumo(lista,{titulo:"X",subtemas:["Dor","Opioides"]})?.ids).toHaveLength(8);
});
it("não oferece baralho vazio nem quebra enquanto o índice não chegou",()=>{
  expect(baralhoDoResumo([b("A","Dor",0)],{titulo:"Dor"})).toBeNull();
  expect(baralhoDoResumo(undefined,{titulo:"Dor"})).toBeNull();
  expect(baralhoDoResumo(null,{titulo:"Dor"})).toBeNull();
});
