import {expect,test} from "vitest"
import {codigoValido,mensagem,meta,nomeValido} from "./regras"
test("convites e limites do nome",()=>{
  expect(codigoValido("ABCDEF012345")).toBe(true)
  expect(codigoValido("ABCDEF012345&")).toBe(false)
  expect(nomeValido("  ab ")).toBe(false)
  expect(nomeValido("Sala")).toBe(true)
  expect(nomeValido("a".repeat(61))).toBe(false)
  expect(nomeValido("abc@")).toBe(false)
})
test("erros privados não são repassados",()=>{
  expect(mensagem(Error("interno"))).not.toContain("interno")
  expect(mensagem(Error("liga_cheia"))).toContain("300")
  expect(mensagem(Error("limite_membros"))).toContain("20")
})
test("empate exige um ponto e a liderança não cria rival",()=>{
  const l={posicao:1,apelido:"Exemplo",total:3,voce:true,dono:false,ficha:null}
  expect(meta([l])).toContain("lidera")
  expect(meta([{...l,voce:false},{...l,posicao:2}])).toContain("1 questão.")
  expect(meta([])).toBe("")
})
