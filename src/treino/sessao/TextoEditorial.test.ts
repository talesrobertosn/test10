import { afterEach, describe, expect, it, vi } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { idsDeQuestao, TextoEditorial } from './TextoEditorial'

const html = (texto: string) => renderToStaticMarkup(createElement(TextoEditorial, { texto }))

describe('TextoEditorial', () => {
  it('mostra a fonte do livro como etiqueta própria', () => {
    const saida = html('Texto de exemplo [[Tratado de exemplo, cap. 5, p. 43]]. ==Leve isto.==')
    expect(saida).toContain('<cite class="te-fonte">')
    expect(saida.split('<cite class="te-fonte">')[1].split('</cite>')[0].replace(/<[^>]+>/g, '')).toBe('Fonte: Tratado de exemplo, cap. 5, p. 43')
    expect(saida).toMatch(/te-fonte__inicio"><svg.*?<\/svg>Tratado<\/span>/) // o ícone vai preso à primeira palavra
    expect(saida).not.toContain('[[')
    expect(saida).toContain('<mark class="te-destaque">Leve isto.</mark>')
  })
  it('aceita a etiqueta de fonte dentro de tabela e de lista', () => {
    const saida = html('| Momento | Conduta |\n|---|---|\n| Pedido | Reavaliar [[cap. 5, p. 45]] |\n\n- item [[p. 44]]')
    expect(saida.match(/te-fonte"/g)?.length).toBe(2)
  })
  it('mostra o trecho do livro num quadro próprio', () => {
    const saida = html('> **No livro:** "Trecho de exemplo." [[cap. 5, p. 45]]')
    expect(saida).toContain('te-nota--livro')
    expect(saida).not.toContain('No livro:')
    expect(saida).toContain('te-fonte')
  })
  it('mostra a figura do livro com a legenda de fonte', () => {
    const saida = html('Veja a Parte I.\n\n![Fonte: Livro de exemplo, cap. 83, Fig. 1, p. 10. Parte I em quatro linhas.](figuras/etica/exemplo-83-1.jpeg)')
    expect(saida).toContain('<figure class="te-figura">')
    expect(saida).toContain('figuras/etica/exemplo-83-1.jpeg')
    expect(saida).toContain('<figcaption>Fonte: Livro de exemplo')
  })
  it('não aceita imagem de fora de public/figuras', () => {
    expect(html('![x](https://exemplo.com/a.jpeg)')).not.toContain('<img')
  })
  describe('imagem enviada pelo administrador', () => {
    const host = 'https://abcdefghijklmnopqrst.supabase.co'
    const bucket = host + '/storage/v1/object/public/anestesio-questoes/'
    afterEach(() => vi.unstubAllGlobals())
    it('aceita o bucket de imagens do próprio projeto', () => {
      vi.stubGlobal('__CONTA_PED__', { url: host, chave: 'x' })
      const saida = html('### Alta\n\n![Fonte: Tratado, Fig. 1.](' + bucket + 'tea-2021/17/1-fig.webp)')
      expect(saida).toContain('<img src="' + bucket + 'tea-2021/17/1-fig.webp"')
      expect(saida).toContain('<figcaption>Fonte: Tratado, Fig. 1.</figcaption>')
    })
    it('recusa outro projeto, outro bucket, subida de pasta e outro tipo de arquivo', () => {
      vi.stubGlobal('__CONTA_PED__', { url: host, chave: 'x' })
      for (const ruim of [bucket.replace('abc', 'xyz') + 'a.webp', bucket.replace('anestesio-questoes', 'outro') + 'a.webp', bucket + '../outro/a.webp', bucket + 'a.svg',
        bucket + 'a.webp?x=1', 'https://mau.example/' + bucket + 'a.webp', 'javascript:alert(1)//a.webp', 'figuras/../provas/a.webp'])
        expect(html('![Fonte: x](' + ruim + ')'), ruim).not.toContain('<img')
    })
    it('sem Supabase configurado, só vale public/figuras', () => {
      expect(html('![Fonte: x](' + bucket + 'a.webp)')).not.toContain('<img')
    })
  })
})

it("normaliza referências e liga questões mesmo sem menção por nome",()=>{
  const texto="> **Como caiu na prova:** me2-2024-tri-03-regular:7, me2-2024-tri-03-regular:007 e tsa-2022:12:vf:b"
  expect(idsDeQuestao(texto)).toEqual(["me2-2024-tri-03-regular:007","tsa-2022:012:vf:b"])
  const saida=renderToStaticMarkup(createElement(TextoEditorial,{texto,aoQuestao:{abrir:()=>{},existe:()=>true,citar:()=>[]}}))
  expect(saida).toContain("Fazer estas 2 questões")
  expect(saida).toContain("afirmativa B")
})
