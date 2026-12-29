import {expect,test,vi} from 'vitest'
import type {Questao} from '../../treino/tipos'
const prova:Questao['prova']={id:'exemplo',nome:'Exemplo',tipo:'objetiva',ano:2026,total:2,corrigidas:0,fonte:''}
const base:Questao={id:'exemplo-001',prova,numero:1,enunciado:'Enunciado de exemplo 1',area:'',tema:'',subtema:'',alternativas:['Primeira','Segunda']}
let atual:Questao[]=[base,{...base,id:'exemplo-002',numero:2,formato:'vf',gabarito:'VF'}]
vi.mock('../../treino/acervo',()=>({acervo:async()=>atual}))
const {carregarQuestoes}=await import('./integracao')

test('acha por id e por item de origem, sem refazer enquanto o acervo for o mesmo',async()=>{
  const todas=await carregarQuestoes()
  expect(await carregarQuestoes()).toBe(todas)
  const bloco=await carregarQuestoes(['exemplo-002','exemplo-001','nao-existe'])
  expect(bloco).toEqual([todas[1],todas[2],todas[0]])
  atual=[base]
  expect(await carregarQuestoes(['exemplo-002'])).toEqual([])
})
