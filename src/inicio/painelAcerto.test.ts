import {expect,test} from "vitest"
import {resumoDoAluno} from "./dados"
import {lerDados} from "../treino/historico"
import type {Questao} from "../treino/tipos"

const agora=Date.parse("2026-03-10T15:00:00Z")
const prova:Questao["prova"]={id:"exemplo",nome:"Exemplo",tipo:"objetiva",ano:2026,total:1,corrigidas:0,fonte:""}
const q:Questao={id:"exemplo-001",prova,numero:1,enunciado:"Enunciado de exemplo 1",area:"",tema:"Tema de exemplo",subtema:"",alternativas:["Primeira","Segunda"],gabarito:"A"}
const resumo=(certas:boolean[])=>resumoDoAluno([q],{...lerDados(),historico:certas.map(certa=>({id:q.id,resposta:certa?"A":"B",certa,data:agora,tempo:1,modo:"treino"})) as ReturnType<typeof lerDados>["historico"]},agora)

test("acerto baixo e com poucas respostas continua calculado, com a base",()=>{
  const r=resumo([true,false,false])
  expect(r.acertoSemana).toBe(33)
  expect(r.corrigidasSemana).toBe(3)
  expect(resumo([]).acertoSemana).toBeNull()
})
