import { ler } from '../../treino/historico'

export const CHAVE_VIDEOS = 'anestesio:videos'
export type DadosVideos = Record<string, unknown>
interface Avisos { lista: string[]; em: number }

const CHAVE_AVISOS_ANTIGA = 'anestesio:videoaulas:avisos'

export function listaDeAvisos(dados: DadosVideos | null | undefined): string[] {
  const a = dados?.avisos as Avisos | undefined
  if (a && Array.isArray(a.lista)) return a.lista.filter((x): x is string => typeof x === 'string')
  const antiga = ler<string[]>(CHAVE_AVISOS_ANTIGA, [])
  return Array.isArray(antiga) ? antiga : []
}
