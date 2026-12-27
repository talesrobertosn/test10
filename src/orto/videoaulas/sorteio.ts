import {useState} from 'react'
export const FRASES_TOPO=[
  {titulo:'Vídeos por tema',apoio:'Escolha um capítulo para começar.'},
  {titulo:'Revisão por capítulos',apoio:'Busque um tema ou uma frase.'},
  {titulo:'Vídeos e questões',apoio:'Veja as questões de cada capítulo.'}
]
export const BANCOS_PAINEL=['azul','verde','ambar']
const CHAVE = 'anestesio:videos-sorteio'

function lerUltimo(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Record<string, number> } catch { return {} }
}

/** Sorteia um índice de 0 a n-1 diferente do da visita anterior (para `nome`) e guarda o novo. */
export function sortear(nome: string, n: number, aleatorio = Math.random): number {
  if (n <= 1) return 0
  const ultimo = lerUltimo()
  const antes = ultimo[nome]
  let i = Math.floor(aleatorio() * (n - 1))
  if (typeof antes === 'number' && antes >= 0 && antes < n) { if (i >= antes) i++ } else i = Math.floor(aleatorio() * n)
  try { localStorage.setItem(CHAVE, JSON.stringify({ ...ultimo, [nome]: i })) } catch { /* vale só nesta visita */ }
  return i
}

/** O sorteio da visita: fixo enquanto a página está aberta. */
export function usarSorteio<T>(nome: string, lista: readonly T[]): T {
  const [i] = useState(() => sortear(nome, lista.length))
  return lista[i]
}
export const SUGESTOES_BUSCA:Record<string,string[]>={}
const CHAVE_SUGESTOES = 'anestesio:videos-sugestoes'

/** Os termos de um vídeo: a lista acima ou, para um vídeo novo, o título até a primeira vírgula. */
export function termosDoVideo(video: { slug: string; titulo: string }): string[] {
  return SUGESTOES_BUSCA[video.slug] ?? [video.titulo.split(',')[0].trim()]
}

/**
 * Escolhe `n` sugestões: rodízio entre os vídeos (o primeiro da lista, o último postado, abre a fila), um termo
 * sorteado de cada vez, sem repetir termo e, enquanto der, sem os da visita anterior.
 */
export function escolherSugestoes(videos: { slug: string; titulo: string }[], anteriores: string[] = [], n = 4, aleatorio = Math.random): string[] {
  const restantes = videos.map((v) => {
    const termos = termosDoVideo(v)
    const novos = termos.filter((t) => !anteriores.includes(t))
    const lista = [...(novos.length ? novos : termos)]
    for (let i = lista.length - 1; i > 0; i--) { const j = Math.floor(aleatorio() * (i + 1)); [lista[i], lista[j]] = [lista[j], lista[i]] }
    return lista
  })
  const escolhidas: string[] = []
  for (let volta = 0; escolhidas.length < n && restantes.some((r) => r.length); volta++) {
    for (const r of restantes) {
      const termo = r.shift()
      if (termo && !escolhidas.includes(termo)) escolhidas.push(termo)
      if (escolhidas.length >= n) break
    }
  }
  return escolhidas
}

/** As sugestões da visita: fixas enquanto a página está aberta, outras na próxima. */
export function usarSugestoes(videos: { slug: string; titulo: string }[]): string[] {
  const [lista] = useState(() => {
    let anteriores: string[] = []
    try { const v = JSON.parse(localStorage.getItem(CHAVE_SUGESTOES) ?? '[]'); if (Array.isArray(v)) anteriores = v } catch { /* primeira visita */ }
    const escolhidas = escolherSugestoes(videos, anteriores)
    try { localStorage.setItem(CHAVE_SUGESTOES, JSON.stringify(escolhidas)) } catch { /* vale só nesta visita */ }
    return escolhidas
  })
  return lista
}
