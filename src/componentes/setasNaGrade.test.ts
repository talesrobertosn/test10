import {expect,test} from "vitest"
import {vizinhoNaGrade} from "../util/setasNaGrade"

test("setas seguem as colunas visíveis, pulam o que está desligado e param na borda",()=>{
  const livres=[false,false,true,true,false,true,true,true,true,true]
  expect(vizinhoNaGrade("ArrowRight",3,7,livres)).toBe(5)
  expect(vizinhoNaGrade("ArrowDown",2,7,livres)).toBe(9)
  expect(vizinhoNaGrade("ArrowDown",2,4,livres)).toBe(6)
  expect(vizinhoNaGrade("ArrowUp",2,4,livres)).toBe(-1)
  expect(vizinhoNaGrade("ArrowLeft",2,7,livres)).toBe(-1)
  expect(vizinhoNaGrade("Tab",2,7,livres)).toBe(-1)
})
