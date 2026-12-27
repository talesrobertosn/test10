import {chaveLocal} from '../shorts/integracao'

import { useMemo } from 'react'
import { usarArmazenado } from '../shorts/integracao'
import { gravar, ler } from '../../treino/historico'
import { capituloEm, type Aula } from './catalogo'
import { CHAVE_VIDEOS, listaDeAvisos, type DadosVideos } from './avisos'
import { CHAVE_PROGRESSO_LOCAL as CHAVE_PROGRESSO, PROGRESSO_VAZIO, ehProgresso, juntarProgresso, mapaJunto, type MapaProgresso, type ProgressoAula } from './progressoLeve'

export { CHAVE_VIDEOS, listaDeAvisos, type DadosVideos } from './avisos'
export { CHAVE_PROGRESSO_LOCAL as CHAVE_PROGRESSO, PROGRESSO_VAZIO, juntarProgresso, mapaJunto, type MapaProgresso, type ProgressoAula } from './progressoLeve'

function lerDadosVideos(): DadosVideos {
  const d = ler<DadosVideos | null>(chaveLocal(CHAVE_VIDEOS), null)
  return d && typeof d === 'object' && !Array.isArray(d) ? d : {}
}

export function publicarProgresso(slug: string, p: ProgressoAula | undefined) {
  if (!p) return
  const dados = lerDadosVideos()
  const atual = dados[`p.${slug}`]
  if (ehProgresso(atual) && atual.vistos.length === p.vistos.length && Math.abs(atual.t - p.t) < 20 && atual.em >= p.em - 120_000) return
  const junto = juntarProgresso(ehProgresso(atual) ? atual : undefined, p)!
  gravar(chaveLocal(CHAVE_VIDEOS), { ...dados, [`p.${slug}`]: { t: junto.t, vistos: junto.vistos, em: junto.em } })
}

export function usarProgressoVideoaulas() {
  const [local, definirLocal] = usarArmazenado<MapaProgresso>(CHAVE_PROGRESSO, {})
  const [conta] = usarArmazenado<DadosVideos>(CHAVE_VIDEOS, {})
  const mapa = useMemo(() => mapaJunto(local ?? {}, conta ?? {}), [local, conta])
  return [mapa, definirLocal] as const
}

export function usarAvisos() {
  const [dados, definirDados] = usarArmazenado<DadosVideos>(CHAVE_VIDEOS, {})
  const lista = useMemo(() => listaDeAvisos(dados), [dados])
  const definir = (proximo: string[] | ((anterior: string[]) => string[])) => {
    definirDados((d) => {
      const antes = listaDeAvisos(d)
      const nova = typeof proximo === 'function' ? proximo(antes) : proximo
      return { ...(d ?? {}), avisos: { lista: [...new Set(nova)].slice(0, 200), em: Date.now() } }
    })
  }
  return [lista, definir] as const
}

export function avancar(anterior: ProgressoAula | undefined, aula: Aula, t: number, assistindo: boolean, agora = Date.now()): ProgressoAula {
  const base = anterior ?? PROGRESSO_VAZIO
  let vistos = base.vistos
  if (assistindo) {
    const c = capituloEm(aula, t)
    const passou = aula.capitulos.filter((k) => !k.emProducao && (k === c ? t >= k.inicio + k.duracao * 0.9 : false))
    const novos = passou.map((k) => k.n).filter((n) => !vistos.includes(n))
    if (novos.length) vistos = [...vistos, ...novos].sort((a, b) => a - b)
  }
  return { t: Math.round(t * 10) / 10, vistos, em: agora }
}

/** O vídeo assistido por último (para "Continuar assistindo"), se houver algum começado. */
export function ultimaAssistida(mapa: MapaProgresso = mapaJunto(ler<MapaProgresso>(chaveLocal(CHAVE_PROGRESSO), {}), lerDadosVideos())): [string, ProgressoAula] | null {
  const lista = Object.entries(mapa).filter(([, p]) => p.t > 5 || p.vistos.length).sort((a, b) => b[1].em - a[1].em)
  return lista[0] ?? null
}

/** Fração assistida do vídeo (capítulos vistos pela duração), de 0 a 1. */
export function fracaoVista(aula: Aula, p?: ProgressoAula): number {
  if (!p) return 0
  const total = aula.capitulos.reduce((s, c) => s + c.duracao, 0)
  const visto = aula.capitulos.filter((c) => p.vistos.includes(c.n)).reduce((s, c) => s + c.duracao, 0)
  return total ? Math.min(1, Math.max(visto, p.t) / total) : 0
}
