import type { Cenario } from '../motor/bestiario'

export type Cena = Cenario | 'biblioteca'

/** Arquitetura do tabuleiro de cada bioma (o desenho dela fica em tabuleiros.ts). */
export type Tabuleiro = 'mesa' | 'chao' | 'plataforma'
export const TABULEIRO: Record<Cenario, Tabuleiro> = {
  campo: 'chao', jardim: 'chao', coliseu: 'chao', treino: 'chao', templo: 'chao', caverna: 'chao',
  masmorra: 'mesa', salao: 'mesa', forja: 'mesa', catacumba: 'mesa', arquivo: 'mesa', laboratorio: 'mesa',
  torre: 'plataforma', passarela: 'plataforma', covil: 'plataforma',
}
export type Clima = 'dia' | 'entardecer' | 'noite' | 'chuva'
export const climaDoAndar = (andar: number): Clima => (['dia', 'entardecer', 'noite', 'chuva'] as const)[Math.floor((andar - 1) / 3) % 4]
