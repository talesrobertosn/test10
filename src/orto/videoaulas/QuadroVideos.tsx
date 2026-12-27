import { videosRecentes, type VideoLigado } from './VideoDoTema'
import { href } from '../shorts/integracao'
import { recurso } from '../shorts/integracao'
import {Check as Icone} from 'lucide-react'
import { usarArmazenado } from '../shorts/integracao'
import { CHAVE_PROGRESSO_LOCAL, CHAVE_VIDEOS, mapaJunto, type DadosVideos, type MapaProgresso } from './progressoLeve'
import './VideoDoTema.css'

const capa = (v: VideoLigado) => recurso(`videoaulas/${v.slug}/${v.capa}`)
function tempo(s: number) {
  const min = Math.round(s / 60)
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')} min`
}
const relogio = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, seg = String(Math.floor(s % 60)).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${seg}` : `${m}:${seg}`
}
const Play = () => <span aria-hidden="true">▶</span>

export function QuadroVideos() {
  const [local] = usarArmazenado<MapaProgresso>(CHAVE_PROGRESSO_LOCAL, {})
  const [conta] = usarArmazenado<DadosVideos>(CHAVE_VIDEOS, {})
  const mapa = mapaJunto(local, conta)
  const videos = videosRecentes()
  const meio = videos.filter((v) => { const p = mapa[v.slug]; return p && p.t > 5 && p.t < v.duracao * 0.97 && p.vistos.length < (v.capitulos ?? Infinity) })
    .sort((a, b) => mapa[b.slug].em - mapa[a.slug].em)[0]
  const atual = meio ?? videos[0]
  if (!atual) return null
  const t = meio ? mapa[meio.slug].t : 0
  const destino = `/videos/${atual.slug}${t ? `?t=${Math.floor(t)}` : ''}`
  const outros = videos.filter((v) => v !== atual).slice(0, 3)
  return (
    <div className="ox-videos" style={{display:"contents"}}><section className="vdq" aria-labelledby="vdq-secao">
      <header className="jn-cabeca">
        <h2 id="vdq-secao">Vídeos</h2>
        <a href={href('/videos')}>Ver todos ›</a>
      </header>
      <div className="vdq__corpo">
        <article className="vdq__destaque">
          <a className="vdq__capa" href={href(destino)} aria-hidden="true" tabIndex={-1}>
            <img src={capa(atual)} alt="" width={640} height={360} loading="lazy" decoding="async" />
            {t > 0 && <span className="vdq__visto"><i style={{ width: `${Math.max(2, Math.round((t / atual.duracao) * 100))}%` }} /></span>}
          </a>
          <div className="vdq__texto">
            <p className="vdq__selo">{t ? 'Continue de onde parou' : 'Vídeo novo'}</p>
            <h3>{atual.titulo}</h3>
            <p>{t ? `Você parou em ${relogio(t)}, de ${relogio(atual.duracao)}.` : `${atual.capitulos} capítulos, ${tempo(atual.duracao)}, com as questões da prova.`}</p>
            <a className="botao botao--principal vdq__botao" href={href(destino)}><Play /> {t ? 'Continuar' : 'Assistir'}</a>
            <a className="vdq__ia" href={href('/sobre?ir=sb-aviso-videos')}>Feito com IA</a>
          </div>
        </article>
        <ul className="vdq__outros" aria-label="Outros vídeos recentes">
          {outros.map((v) => (
            <li key={v.slug}><a href={href(`/videos/${v.slug}`)}>
              <img src={capa(v)} alt="" width={128} height={72} loading="lazy" decoding="async" />
              <span><strong>{v.titulo}</strong><small>{tempo(v.duracao)}</small></span>
            </a></li>
          ))}
        </ul>
      </div>
    </section></div>
  )
}
