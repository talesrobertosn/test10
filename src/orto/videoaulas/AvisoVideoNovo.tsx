import { useEffect, useMemo, useState } from 'react'
import ligacoes from './ligacoes.json'
import { usarArmazenado } from '../shorts/integracao'
import { Banco } from '../shorts/integracao'
import { href } from '../shorts/integracao'
import { CHAVE_VIDEOS, listaDeAvisos, type DadosVideos } from './avisos'
import './AvisoVideoNovo.css'

interface VideoLigado { slug: string; numero: string; titulo: string; noAr: boolean; fila: number | null }
const VIDEOS = ligacoes.videos as VideoLigado[]
const CHAVE_AVISADOS = 'anestesio:videos-avisados'

function lerAvisados(): string[] {
  try { const v = JSON.parse(localStorage.getItem(CHAVE_AVISADOS) ?? '[]'); return Array.isArray(v) ? v : [] } catch { return [] }
}
function marcarAvisado(slug: string) {
  try { localStorage.setItem(CHAVE_AVISADOS, JSON.stringify([...new Set([...lerAvisados(), slug])].slice(-100))) } catch { /* vale só nesta visita */ }
}

/** O primeiro vídeo pedido que já está no ar e ainda não foi avisado. */
export function videoParaAvisar(pedidos: string[], avisados: string[], videos: VideoLigado[] = VIDEOS): VideoLigado | null {
  return videos.find((v) => v.noAr && v.fila !== null && pedidos.includes(`fila-${v.fila}`) && !avisados.includes(v.slug)) ?? null
}

export default function AvisoVideoNovo({ caminho }: { caminho: string }) {
  const [dados] = usarArmazenado<DadosVideos>(CHAVE_VIDEOS, {})
  const pedidos = useMemo(() => listaDeAvisos(dados), [dados])
  const [fechado, definirFechado] = useState(false)
  const video = useMemo(() => videoParaAvisar(pedidos, lerAvisados()), [pedidos])
  // Já está na página do vídeo: conta como avisado.
  useEffect(() => { if (video && caminho.startsWith(`/videos/${video.slug}`)) marcarAvisado(video.slug) }, [video, caminho])
  if (!video || fechado || caminho.startsWith('/videos/') || caminho.startsWith('/sessao') || caminho.startsWith('/admin') || caminho === '/presente') return null
  const encerrar = () => { marcarAvisado(video.slug); definirFechado(true) }
  return (
    <div className="ox-videos" style={{display:"contents"}}><aside className="avn" role="status" aria-label="Vídeo novo que você pediu">
      <Banco estado="claquete" className="avn__banco" />
      <div className="avn__texto">
        <small>Saiu o vídeo que você pediu</small>
        <b>Vídeo {video.numero} · {video.titulo}</b>
      </div>
      <div className="avn__acoes">
        <a className="avn__assistir" href={href(`/videos/${video.slug}`)} onClick={() => marcarAvisado(video.slug)}>Assistir</a>
        <button type="button" className="avn__fechar" onClick={encerrar} aria-label="Fechar o aviso">
          <span aria-hidden="true">×</span>
        </button>
      </div>
    </aside></div>
  )
}
