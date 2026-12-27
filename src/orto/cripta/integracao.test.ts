import {describe,it,expect,vi} from 'vitest'
import {estacaoBiblioteca} from './biblioteca/estacoes'
import {climaDoCiclo,INTERVALO_CEU} from './efeitos/cicloExterior'
import {avancarSerie,humorDe,SERIE_VAZIA} from './componentes/ClimaEstudo'
import {adaptar} from './dados/acervo'
import {registrarEstudo} from './local'
import {responderCartao} from '../../flashcards/progresso'
import {PaginaCripta} from './index'
import {CartaoCripta} from './CartaoCripta'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'

vi.mock('../../flashcards/progresso',()=>({
  chaveFlashcards:()=> 'exemplo',lerProgresso:()=>({cartoes:{'exemplo-2':{suspenso:true}}}),
  responderCartao:vi.fn(),useProgresso:()=>({cartoes:{}})
}))
describe('Integração local',()=>{
  it('carrega a página e o cartão sem imagens',()=>{
    expect(typeof PaginaCripta).toBe('function')
    expect(renderToStaticMarkup(createElement(CartaoCripta))).toContain('#/cripta')
  })
  it('preserva ids e versos, exclui suspensos e admite um cartão isolado',()=>{
    const b={area:'Exemplo',subtema:'Exemplo',cartoes:[1,2,3].map(n=>({id:'exemplo-'+n,assunto:'Exemplo',em:1,frente:'Exemplo '+n,verso:'Verso '+n}))}
    const lista=adaptar([b])
    expect(lista.map(c=>c.id)).toEqual(['exemplo-1','exemplo-3'])
    for(const c of lista)expect(c.opcoes[c.certa]).toBe(c.resposta)
    expect(adaptar([{...b,cartoes:b.cartoes.slice(0,2)}])[0].tipo).toBe('auto')
  })
  it('aplica a avaliação na agenda do destino',()=>{
    const r={id:'exemplo-1',chave:'exemplo',modo:'cripta',objetiva:true,assistida:false}
    registrarEstudo(r);registrarEstudo({...r,assistida:true});registrarEstudo({...r,objetiva:false})
    expect(vi.mocked(responderCartao).mock.calls.map(c=>c[1])).toEqual(['bom','dificil','denovo'])
  })
  it('respeita meses, ciclo do céu e prioridade da tempestade',()=>{
    expect(Array.from({length:12},(_,i)=>estacaoBiblioteca(new Date(2026,i,1)))).toEqual(['verao','verao','outono','outono','outono','inverno','inverno-neve','inverno','primavera','primavera','primavera','verao'])
    expect(INTERVALO_CEU).toBe(120000)
    expect([0,1,2,3,4].map(climaDoCiclo)).toEqual(['dia','entardecer','noite','entardecer','dia'])
    let serie=SERIE_VAZIA
    for(let i=0;i<5;i++)serie=avancarSerie(serie,'errei')
    expect(humorDe(serie).tipo).toBe('tempestade')
    expect(humorDe(avancarSerie(serie,'sabia')).tipo).toBe('arcoiris')
  })
})
