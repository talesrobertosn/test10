import { tocar } from '../efeitos/sons'
import {Peca} from './Sprite'

export type TipoHumor = 'calmo' | 'chama' | 'gloria' | 'chuva' | 'tempestade' | 'nevoa' | 'arcoiris'
export interface Humor { tipo: TipoHumor; nivel: number; titulo: string; sub: string }
export interface Serie { acertos: number; erros: number; hesitacoes: number; arcoiris: boolean; parado: boolean }

export const SERIE_VAZIA: Serie = { acertos: 0, erros: 0, hesitacoes: 0, arcoiris: false, parado: false }
/** Limiares (fáceis de ajustar). */
export const HUMOR = { chama: [3, 6, 9], gloria: 20, chuva: 3, tempestade: 5, nevoa: 3, paradoSegundos: 30 }

export function avancarSerie(s: Serie, a: 'sabia' | 'hesitei' | 'errei'): Serie {
  if (a === 'sabia') return { acertos: s.acertos + 1, erros: 0, hesitacoes: 0, arcoiris: s.erros >= HUMOR.chuva, parado: false }
  // hesitar não apaga o fogo, mas também não o aumenta
  if (a === 'hesitei') return { acertos: s.acertos, erros: 0, hesitacoes: s.hesitacoes + 1, arcoiris: false, parado: false }
  return { acertos: 0, erros: s.erros + 1, hesitacoes: 0, arcoiris: false, parado: false }
}

export function humorDe(s: Serie): Humor {
  if (s.erros >= HUMOR.tempestade) return { tipo: 'tempestade', nivel: Math.min(3, 1 + Math.floor((s.erros - HUMOR.tempestade) / 2)), titulo: `Tempestade · ${s.erros} erros seguidos`, sub: 'Respire. Leia o verso com calma: um "Sabia" já abre o céu.' }
  if (s.erros >= HUMOR.chuva) return { tipo: 'chuva', nivel: 1, titulo: `Começou a chover · ${s.erros} erros seguidos`, sub: `Com ${HUMOR.tempestade} vira tempestade. Um "Sabia" abre o céu.` }
  if (s.arcoiris) return { tipo: 'arcoiris', nivel: 1, titulo: 'O céu abriu!', sub: 'Depois da chuva, um acerto. Continue assim.' }
  if (s.acertos >= HUMOR.gloria) return { tipo: 'gloria', nivel: 3, titulo: `Glória da Biblioteca · ${s.acertos} seguidas`, sub: 'A biblioteca inteira brilha por você.' }
  const [c1, c2, c3] = HUMOR.chama
  if (s.acertos >= c3) return { tipo: 'chama', nivel: 3, titulo: `Chama arcana · ${s.acertos} seguidas`, sub: `${HUMOR.gloria} seguidas: Glória da Biblioteca.` }
  if (s.acertos >= c2) return { tipo: 'chama', nivel: 2, titulo: `Fogo azul · ${s.acertos} seguidas`, sub: `${c3} seguidas: chama arcana.` }
  if (s.acertos >= c1) return { tipo: 'chama', nivel: 1, titulo: `Em chamas · ${s.acertos} seguidas`, sub: `${c2} seguidas: fogo azul.` }
  if (s.hesitacoes >= HUMOR.nevoa) return { tipo: 'nevoa', nivel: 1, titulo: 'Névoa da dúvida', sub: `${s.hesitacoes} hesitações seguidas. Releia o comentário: a névoa some quando você souber.` }
  if (s.parado) return { tipo: 'nevoa', nivel: 1, titulo: 'Névoa da dúvida', sub: 'Parado há um tempo? Vire o flashcard: errar aqui também ensina.' }
  return { tipo: 'calmo', nivel: 0, titulo: '', sub: '' }
}

const TOM_CHAMA = ['escarlate', 'escarlate', 'fatuo', 'ancestral'] as const
export const tomDaChama = (h: Humor) => (h.tipo === 'gloria' ? 'ouro' : TOM_CHAMA[h.nivel] ?? 'escarlate')
export function ClimaEstudo({ humor, reduzido, tranquilo = false }: { humor: Humor; reduzido: boolean; tranquilo?: boolean }) {return <Peca nome={humor.tipo} className="ox-clima"/>}
export function somDoHumor(antes: Humor, depois: Humor) {
  if (antes.tipo === depois.tipo && antes.nivel === depois.nivel) return
  if (depois.tipo === 'gloria') tocar('lendario')
  else if (depois.tipo === 'chama' && (antes.tipo !== 'chama' || depois.nivel > antes.nivel)) tocar('combo')
  else if (depois.tipo === 'arcoiris') tocar('cura')
  else if (depois.tipo === 'tempestade' && antes.tipo !== 'tempestade') tocar('raio')
}
