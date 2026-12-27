export const DIA=86400000
export type GrupoShort = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

export interface ItemShort {
  id: string

  tema: string
  grupo: GrupoShort
  imagem: boolean

  tamanho: number
}

export interface AjustesShorts {
  me1: boolean
  me2: boolean
  me3: boolean
  outras: boolean

  simulados: boolean

  tea: boolean
  tsa: boolean
  concurso: boolean
  soImagem: boolean
  soIneditas: boolean
  revanche: boolean
  passarSozinha: boolean

  som: boolean
}

export const AJUSTES_PADRAO: AjustesShorts = {
  me1: true, me2: true, me3: true, outras: true, simulados: true, tea: true, tsa: true, concurso: true,
  soImagem: false, soIneditas: false, revanche: true, passarSozinha: true, som: true,
}

/** A última resposta de uma questão nos Shorts. */
export interface RespostaShort {
  id: string
  em: number
  certo: boolean|null

  revisao: boolean

  voltaEm: number | null
}

export type Historico = Record<string, RespostaShort>

/** Meta de questões com imagem no feed, enquanto houver imagem para mostrar. */
export const META_IMAGEM = 0.6
/** Questão já vista não volta pelo sorteio comum antes disso (a revisão é à parte). */
export const DESCANSO_VISTA = 60 * DIA
/** Uma revisão no máximo a cada tantos Shorts. */
export const INTERVALO_REVISAO = 4

/** Lê public/acervo/shorts.json. */
export function lerIndice(json: { temas: string[]; q: [string, number, number, number, number][] }): ItemShort[] {
  return json.q.map(([id, t, grupo, imagem, tamanho]) => ({ id, tema: json.temas[t], grupo: grupo as GrupoShort, imagem: imagem === 1, tamanho }))
}

export function aptas(itens: ItemShort[], a: AjustesShorts): ItemShort[] {
  const grupos = [a.me1, a.me2, a.me3, a.outras, a.simulados ?? true, !!a.tea, !!a.tsa, !!a.concurso]
  const nenhum = !grupos.some(Boolean)
  return itens.filter((q) => {
    if (a.soImagem && !q.imagem) return false
    if (q.grupo === 4) return q.imagem && (nenhum || grupos[4])
    if (nenhum || grupos[q.grupo]) return true
    return false
  })
}

/** Peso da imagem para a meta de ~60%, conforme a proporção que sobrou para a pessoa. */
export function pesoImagem(comImagem: number, semImagem: number): number {
  if (!comImagem || !semImagem) return 1
  const p = (META_IMAGEM / (1 - META_IMAGEM)) * (semImagem / comImagem)
  return Math.min(25, Math.max(1, p))
}

/** Quando a questão volta como revisão (ou null). `sorte` devolve um número de 0 a 1. */
export function agendarVolta(certo: boolean|null, eraRevisao: boolean, agora: number, sorte: () => number): number | null {
  if(certo===null)return null
  if (eraRevisao) return certo ? null : agora + 3 * DIA
  const chance = certo ? 0.3 : 0.7
  if (sorte() >= chance) return null
  // Errou puxa para 3 dias; acertou, para 7. Sempre 3 a 7 dias.
  const r = sorte()
  const dias = certo ? 3 + Math.round(4 * Math.sqrt(r)) : 3 + Math.round(4 * r * r)
  return agora + dias * DIA
}

export function revisoesVencidas(h: Historico, agora: number, fora: Set<string>): RespostaShort[] {
  return Object.values(h).filter((r) => r.voltaEm !== null && r.voltaEm <= agora && !fora.has(r.id)).sort((x, y) => (x.voltaEm ?? 0) - (y.voltaEm ?? 0))
}

export interface ContextoSorteio {
  itens: ItemShort[]
  historico: Historico
  ajustes: AjustesShorts

  noFeed: Set<string>
  anterior?: ItemShort | null

  posicao: number

  desdeRevisao: number
  agora: number
  sorte: () => number
}

export interface Sorteada {
  item: ItemShort

  revisao: RespostaShort | null
}

function pesoDe(q: ItemShort, ctx: ContextoSorteio, pImg: number): number {
  let p = q.imagem ? pImg : 1
  const r = ctx.historico[q.id]
  if (r) p *= 0.35
  if (q.tamanho > 1200) p *= 0.25
  else if (q.tamanho > 700) p *= 0.5
  if (ctx.anterior && q.tema === ctx.anterior.tema) p *= 0.15
  return p
}

function sortearComPeso<T>(lista: T[], peso: (x: T) => number, sorte: () => number): T | null {
  let total = 0
  const pesos = lista.map((x) => { const p = Math.max(0, peso(x)); total += p; return p })
  if (!total) return lista.length ? lista[Math.floor(sorte() * lista.length)] : null
  let alvo = sorte() * total
  for (let i = 0; i < lista.length; i++) { alvo -= pesos[i]; if (alvo < 0) return lista[i] }
  return lista[lista.length - 1]
}

/** A próxima questão do feed. */
export function sortear(ctx: ContextoSorteio): Sorteada | null {
  const { historico: h, agora, noFeed, ajustes } = ctx
  const pool = aptas(ctx.itens, ajustes)
  const porId = new Map(pool.map((q) => [q.id, q]))

  // Revisão escondida: uma a cada quatro, nunca a primeira do feed.
  if (ajustes.revanche && ctx.posicao > 0 && ctx.desdeRevisao >= INTERVALO_REVISAO - 1) {
    const vencidas = revisoesVencidas(h, agora, noFeed).filter((r) => porId.has(r.id))
    if (vencidas.length) {
      const r = vencidas[Math.floor(ctx.sorte() * Math.min(3, vencidas.length))]
      return { item: porId.get(r.id)!, revisao: r }
    }
  }

  const livre = (q: ItemShort) => {
    if (noFeed.has(q.id)) return false
    const r = h[q.id]
    if (!r) return true
    if (ajustes.soIneditas) return false
    if (r.voltaEm !== null) return false // espera a vez de voltar como revisão
    return agora - r.em >= DESCANSO_VISTA
  }
  let candidatas = pool.filter(livre)
  if (!candidatas.length && !ajustes.soIneditas) {
    // Acabaram as inéditas: volta a mais antiga respondida, para o feed nunca ficar vazio.
    candidatas = pool.filter((q) => !noFeed.has(q.id)).sort((x, y) => (h[x.id]?.em ?? 0) - (h[y.id]?.em ?? 0)).slice(0, 200)
  }
  if (ctx.posicao === 0) {
    const comImagem = candidatas.filter((q) => q.imagem)
    if (comImagem.length) candidatas = comImagem
  }
  const ineditas = candidatas.filter((q) => !h[q.id])
  const base = ineditas.length ? ineditas : candidatas
  const pImg = pesoImagem(base.filter((q) => q.imagem).length, base.filter((q) => !q.imagem).length)
  const item = sortearComPeso(candidatas, (q) => pesoDe(q, ctx, pImg), ctx.sorte)
  return item ? { item, revisao: null } : null
}

/** Texto da faixa de revisão: "Você errou essa há 3 dias". */
export function textoRevisao(r: RespostaShort, agora: number): string {
  const dias = Math.max(1, Math.round((agora - r.em) / DIA))
  return `Você ${r.certo ? 'acertou' : 'errou'} essa há ${dias} ${dias === 1 ? 'dia' : 'dias'}`
}

/** Registra uma resposta no histórico (devolve o histórico novo). */
export function registrar(h: Historico, id: string, certo: boolean|null, eraRevisao: boolean, agora: number, sorte: () => number): Historico {
  return { ...h, [id]: { id, em: agora, certo, revisao: eraRevisao, voltaEm: agendarVolta(certo, eraRevisao, agora, sorte) } }
}
