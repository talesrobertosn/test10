
import type { IdArea } from './catalogo'
import { FILA } from './fila'

/** A fila inteira, na ordem em que os vídeos devem sair (sem número: o número de cada vídeo vem do video.py dele). */
export const AGENDA: { fila: number; titulo: string; slug?: string; area: IdArea }[] = FILA.map((f) => ({
  fila: f.fila, titulo: f.titulo, slug: f.slug, area: f.area,
}))
