import {expect,test} from "vitest"
import {chegada,cenas,filtrar,ids,segredo,sortear,toque} from "./album"
test("álbum não duplica nem importa itens desconhecidos",()=>{
  expect(ids).toHaveLength(16)
  expect(filtrar(["ouro","ouro","x"])).toEqual(["ouro"])
  expect(filtrar({})).toEqual([])
})
test("limites dos sorteios e pesos à meia-noite",()=>{
  expect(chegada(()=>.099)).toEqual({ouro:true,visita:true})
  expect(chegada(()=>.1)).toEqual({ouro:false,visita:true})
  expect(chegada(()=>.2).visita).toBe(false)
  const d=new Date(2026,1,1,0)
  expect(cenas(d,0,true).find(c=>c.id==="meia")?.peso).toBe(6)
  expect(cenas(d,12,true).some(c=>c.id==="estrela")).toBe(false)
  expect(sortear(d,0,"0",false,()=>0).id).not.toBe("0")
  const sorte=[.4,.999]
  expect(sortear(d,0,"",false,()=>sorte.shift()!).carta).toBeUndefined()
})
test("janelas de toques e teclado",()=>{
  expect(toque([0,1],5000,5000)).toEqual([1,5000])
  expect(toque([0,1],5000,6000)).toEqual([])
  expect(segredo([..."louvaosol"])).toBe("sol")
  expect(segredo(["arrowup","arrowup","arrowdown","arrowdown","arrowleft","arrowright","arrowleft","arrowright","b","a"])).toBe("codigo")
})
