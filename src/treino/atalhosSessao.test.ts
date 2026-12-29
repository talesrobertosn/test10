import {readFileSync} from "node:fs"
import {expect,test} from "vitest"

test("no teclado, o total do bloco não encobre o total da sessão e a seta avança como o botão",()=>{
  const fonte=readFileSync("src/treino/Sessao.tsx","utf8")
  const teclado=fonte.slice(fonte.indexOf("function teclado("),fonte.indexOf('else if (k==="arrowleft"'))
  expect(teclado).not.toMatch(/[\s,]total\s*=/)
  expect(teclado).toContain('else if (k==="arrowright" || k==="n") avancar();')
})
