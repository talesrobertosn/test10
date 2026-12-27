import { describe, expect, it } from 'vitest'
import { extrair } from './extrair.mjs'
import { codigoSaida, comparar, pendente } from './comparar.mjs'

const ler = (s, origem = 'P', arquivo = 'src/App.tsx') => extrair(origem, arquivo, s)
const botao = 'function Barra(){return <button onClick={abrir} aria-label="Abrir">Menu</button>}'

describe('extração', () => {
  it('mantém IDs com linhas novas e distingue repetições', () => {
    const fonte = '<><button/><button/></>'
    const a = ler(fonte)
    const b = ler('\n' + fonte)
    expect(a.map(e => e.id)).toEqual(b.map(e => e.id))
    expect(new Set(a.map(e => e.id)).size).toBe(2)
    expect(b[0].linha).toBe(2)
  })
  it('separa papéis e protege texto livre', () => {
    const eventos = ler('<><button onPointerDown={mover} aria-label="Seção de exemplo"/><a href="#/menu"/><input onKeyDown={tecla}/></>')
    expect(eventos.map(e => e.tipo).sort()).toEqual(['atalho','botão','campo','gesto','link','rota','texto acessível'].sort())
    expect(JSON.stringify(eventos)).not.toContain('Seção de exemplo')
  })
  it('identifica segmentos, abas e navegadores', () => {
    const fonte = 'if(primeiro==="menu") abrir(); switch(rota[0]){case "inicio": break}; navegar("/menu")'
    expect(ler(fonte).filter(l => l.tipo === 'rota')).toHaveLength(3)
    const aba = ler('const partes=[{id:"teste",pergunta:""}]', 'O', 'src/admin/rotas.ts')
    expect(aba[0].detalhe).toContain('#/admin?aba=teste')
  })
  it('reconhece chamadas diretas e auxiliares e ignora comentários', () => {
    const fonte = '// fetch("/ignorar")\nchamarRpc<T>("teste",{}); c.rpc("teste"); fetch("/api"); localStorage.getItem("chave")'
    expect(ler(fonte).map(l => l.tipo)).toEqual(['servidor','servidor','servidor','armazenamento'])
  })
  it('preserva a linha de scripts embutidos', () => {
    expect(ler('<button></button>\n<script>\nfetch("/api")</script>', 'O', 'index.html').map(e => e.linha)).toEqual([1,3])
  })
})
describe('conferência', () => {
  it('distingue coincidência, adaptação e movimento', () => {
    const a = ler(botao)
    expect(comparar(a, ler(botao, 'D')).every(l => l.estado === 'igual')).toBe(true)
    expect(comparar(a, ler(botao, 'D', 'src/Barra.tsx')).every(l => l.estado === 'movido')).toBe(true)
    const antes = ler('localStorage.getItem("ped:teste")')
    const depois = ler('localStorage.getItem("anestesio:teste")', 'D')
    expect(comparar(antes, depois)[0].estado).toBe('adaptado')
    expect(comparar(antes, ler('localStorage.getItem("orto:teste")','D'))[0].estado).toBe(pendente)
  })
  it('deixa mudanças e destinos ambíguos pendentes', () => {
    const a = ler(botao)
    const b = ler(botao.replace('abrir','fechar'), 'D')
    expect(comparar(a,b)[0].estado).toBe(pendente)
    const outros = ['A','B'].flatMap(f => ler(botao, 'D', f + '.tsx'))
    expect(codigoSaida(comparar(a,outros))).toBe(1)
    expect(codigoSaida(comparar(a,[]))).toBe(1)
    expect(codigoSaida([{}])).toBe(1)
  })
  it('exige vínculo atual para reconhecer um mecanismo', () => {
    const [a] = ler(botao)
    const [b] = ler(botao.replace('Menu','Voltar'),'D')
    const revisoes = { [a.id]: {estado:'mecanismo sem conteúdo', destino:b.id} }
    expect(codigoSaida(comparar([a],[b],revisoes))).toBe(0)
    expect(codigoSaida(comparar([a],[],revisoes))).toBe(1)
  })
})
