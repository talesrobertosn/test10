import {readFileSync} from "node:fs"
import {expect,test} from "vitest"

test("o texto do acervo só é pedido com busca efetiva, e a nova tentativa continua",()=>{
  const fonte=readFileSync("src/treino/Filtros.tsx","utf8")
  expect(fonte).not.toContain("onFocus={pedirTextos}")
  expect(fonte).toContain("if(buscando) pedirTextos?.()")
  expect(fonte).toContain("onClick={pedirTextos}>Tentar de novo")
})
