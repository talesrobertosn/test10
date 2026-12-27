import {expect,test} from "vitest"
import {contexto,DURACAO,inicial,limites,lote,PAUSA,proxima,registrar,VALIDADE} from "./avisos"
import type {Item} from "../../treino/conquistas/album"

const item=(id:number,valor:number,meta=100):Item=>({id,valor,meta,nome:"Exemplo",descricao:"",ganhou:valor>=meta,nivel:"comum",familia:"sessoes",secreta:false,em:null})
test("desbloqueios agrupados por raridade e depois pela meta",()=>{
  const a=item(1,1,1),b=item(4,100),c={...item(2,2,2),nivel:"lendario" as const}
  expect(lote([a,b,c,item(7,0)],[1,2,4,7])).toEqual([c,b,a])
  expect([DURACAO,VALIDADE,PAUSA]).toEqual([6000,90000,300000])
})
test("só avanço direto em contexto compatível, sem segredo nem conquista já ganha",()=>{
  const avaliar=(e:Item)=>proxima([item(4,85)],[e],inicial(),"questoes:1",1000,1)
  expect(avaliar(item(4,90))?.texto).toBe("Faltam 10 questões diferentes.")
  expect(avaliar(item(4,89))).toBeUndefined()
  expect(avaliar(item(4,100))).toBeUndefined()
  expect(avaliar({...item(4,99),secreta:true})).toBeUndefined()
  expect(proxima([item(4,90)],[item(4,91)],inicial(),"biblioteca:1",1000,1)).toBeUndefined()
  expect(contexto("#/sessao/abc?a=1","")).toBe("sessao:abc")
})
test("pausa, dez ações e dois incentivos por contexto",()=>{
  const ctx="sessao:a",l=registrar(inicial(),ctx,23,1000,1)
  const avaliar=(t:number,n:number,estado=l)=>proxima([item(4,90)],[item(4,91)],estado,ctx,t,n)
  expect(avaliar(PAUSA,12)).toBeUndefined()
  expect(avaliar(PAUSA+1000,10)).toBeUndefined()
  expect(avaliar(PAUSA+1000,11)).toBeTruthy()
  expect(avaliar(PAUSA+1000,11,registrar(l,ctx,32,1000,1))).toBeUndefined()
  expect(limites({vistas:3})).toEqual(inicial())
})
