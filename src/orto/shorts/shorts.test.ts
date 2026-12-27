import {test,expect,assert} from 'vitest'
import * as s from './sorteio'
import {expandir,tentativa} from './integracao'
import {idDaQuestao} from '../../treino/identidade'
import type {Questao} from '../../treino/tipos'
const prova:Questao['prova']={id:'exemplo',nome:'Exemplo',tipo:'objetiva',ano:2026,total:1,corrigidas:0,fonte:''}
const base:Questao={id:idDaQuestao(prova.id,1),prova,numero:1,enunciado:'Exemplo',area:'',tema:'',subtema:'',alternativas:['Primeira','Segunda']}
test('sem chave, provável e anulada não pontuam nem agendam',()=>{
  for(const q of [base,{...base,provavel:'A'},{...base,gabarito:'A',anulada:true}]){
    expect(tentativa(expandir([q])[0],'A',500).certa).toBeNull()
  }
  expect(s.agendarVolta(null,false,0,()=>0)).toBeNull()
})
test('bloco vira duas afirmativas independentes',()=>{
  const itens=expandir([{...base,formato:'vf',gabarito:'V-'}])
  expect(itens).toHaveLength(2)
  expect(itens[0].id).not.toEqual(itens[1].id)
  expect(itens[0].enunciado).toContain('Primeira')
  expect(tentativa(itens[0],'V',1000).certa).toBe(true)
  expect(tentativa(itens[0],'F',1000).certa).toBe(false)
  expect(tentativa(itens[1],'F',1000).certa).toBeNull()
})
test('pesos, filtros, repetição e revisão',()=>{
  let semente=42
  const sorte=()=>{semente=(semente*1103515245+12345)%2147483648;return semente/2147483648}
  const itens:s.ItemShort[]=Array.from({length:600},(_,i)=>({id:idDaQuestao('exemplo',i+1),tema:String(i%17),grupo:i%8 as s.GrupoShort,imagem:i%3===0,tamanho:200}))
  const aptas=s.aptas(itens,s.AJUSTES_PADRAO)
  assert.ok(aptas.some(q=>q.grupo===4))
  assert.ok(s.aptas(itens,{...s.AJUSTES_PADRAO,simulados:false}).every(q=>q.grupo!==4))
  assert.ok(s.aptas(itens,{...s.AJUSTES_PADRAO,soImagem:true}).every(q=>q.imagem))
  assert.equal(s.pesoImagem(0, 10), 1)
  assert.ok(Math.abs(s.pesoImagem(50, 50) - 1.5) < 1e-9)
  let comImagem = 0, primeiraOk = true, temaRepetido = 0
  const N = 600
  for (let rodada = 0; rodada < 6; rodada++) {
    const noFeed = new Set<string>(); let anterior = null
    for (let i = 0; i < N / 6; i++) {
      const r = s.sortear({ itens, historico: {}, ajustes: s.AJUSTES_PADRAO, noFeed, anterior, posicao: i, desdeRevisao: 0, agora: 0, sorte })
      assert.ok(r, 'sempre há uma próxima')
      if (i === 0 && !r.item.imagem) primeiraOk = false
      if (anterior && anterior.tema === r.item.tema) temaRepetido++
      if (r.item.imagem) comImagem++
      noFeed.add(r.item.id); anterior = r.item
    }
  }
  assert.ok(primeiraOk, 'a primeira do feed tem imagem')
  const fracao = comImagem / N
  assert.ok(fracao > 0.45 && fracao < 0.72, `imagem em torno de 60% (deu ${(fracao * 100).toFixed(0)}%)`)
  assert.ok(temaRepetido / N < 0.2, 'raramente dois do mesmo tema seguidos')

  // Revisão escondida.
  const agora = 1_000 * s.DIA
  let voltas = 0, dentro = true
  for (let i = 0; i < 2000; i++) {
    const v = s.agendarVolta(false, false, agora, sorte)
    if (v !== null) { voltas++; const d = (v - agora) / s.DIA; if (d < 3 || d > 7) dentro = false }
  }
  assert.ok(voltas > 1250 && voltas < 1550, 'errou: cerca de 70% voltam')
  assert.ok(dentro, 'sempre de 3 a 7 dias')
  let voltasAcerto = 0
  for (let i = 0; i < 2000; i++) if (s.agendarVolta(true, false, agora, sorte) !== null) voltasAcerto++
  assert.ok(voltasAcerto > 450 && voltasAcerto < 750, 'acertou: cerca de 30% voltam')
  assert.equal(s.agendarVolta(true, true, agora, sorte), null, 'acertou na revisão: fixou')
  assert.equal(s.agendarVolta(false, true, agora, sorte), agora + 3 * s.DIA, 'errou na revisão: 3 dias')

  const alvo = aptas[10]
  const h = { [alvo.id]: { id: alvo.id, em: agora - 4 * s.DIA, certo: false, revisao: false, voltaEm: agora - 1 } }
  const ctx = (posicao:number, desde:number) => ({ itens, historico: h, ajustes: s.AJUSTES_PADRAO, noFeed: new Set<string>(), posicao, desdeRevisao: desde, agora, sorte })
  assert.equal(s.sortear(ctx(0, 9))!.revisao, null, 'revisão nunca é a primeira')
  assert.equal(s.sortear(ctx(2, 1))!.revisao, null, 'no máximo uma a cada quatro')
  const rev = s.sortear(ctx(5, 3))!
  assert.equal(rev.item.id, alvo.id, 'revisão vencida volta')
  assert.equal(s.textoRevisao(rev.revisao!, agora), 'Você errou essa há 4 dias')
  assert.equal(s.sortear({ ...ctx(5, 3), ajustes: { ...s.AJUSTES_PADRAO, revanche: false } }).revisao, null, 'revanche desligada')
  // Questão esperando a revisão não volta pelo sorteio comum.
  const h2 = { [alvo.id]: { ...h[alvo.id], voltaEm: agora + s.DIA } }
  for (let i = 0; i < 200; i++) assert.notEqual(s.sortear({ ...ctx(1, 0), historico: h2 })!.item.id, alvo.id)
})
