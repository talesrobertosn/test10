import {lerConsulta} from '../../rota'
import {MARCA} from '../../marca'
import {usarLivros as usarIndiceBiblioteca} from '../../biblioteca/dados'
import {resumosDosSubtemas} from './EstudeOTema'
export function PaginaVideoaulas({rota}:{rota:string[]}){
  const [,atualizar]=useState(lerConsulta)
  const consulta=lerConsulta()
  const [exemplo,mostrar]=useState<Aula>()
  useEffect(()=>{
    const ler=()=>atualizar(lerConsulta())
    window.addEventListener('anestesio:videos-consulta',ler)
    window.addEventListener('hashchange',ler)
    return ()=>{window.removeEventListener('anestesio:videos-consulta',ler);window.removeEventListener('hashchange',ler)}
  },[])
  useEffect(()=>{
    if(import.meta.env.DEV && rota[1]==='exemplo')void import('./laboratorio').then(m=>mostrar(m.exemplo))
  },[rota[1]])
  return <div className="ox-videos">{import.meta.env.DEV && rota[1]==='exemplo'?
    <Suspense fallback="Abrindo exemplo">{exemplo&&<AulaVideo aula={exemplo} inicioPedido={null}/>}</Suspense>:
    <Videoaulas segmentos={rota} consulta={consulta}/>}</div>
}
import {Check as Icone} from 'lucide-react'
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { recurso } from '../shorts/integracao'

import { href, navegar } from '../shorts/integracao'
import { Banco } from '../shorts/integracao'

import {
  AREAS, AULAS, areaDe, buscar, liberado, capituloEm, destacar, duracaoTotal, minutos, normalizar, relogio, videosNoAr,
  type Area, type Aula, type ItemPrateleira, type Resultado,
} from './catalogo'
import { AvisoIA, SeloIA } from './AvisoIA'
import { fracaoVista, usarAvisos, usarProgressoVideoaulas, type ProgressoAula } from './progresso'
import { questoesDoVideo, usarTreinarQuestoes } from './EstudeOTema'
import { FRASES_TOPO, usarSorteio, usarSugestoes } from './sorteio'

import './Videoaulas.css'

const AulaVideo = lazy(() => import('./AulaVideo'))

// Um toque explícito no play vale só para a próxima navegação nesta aba.
// Acesso por link, busca ou página recarregada continua sem solicitar o YouTube.
let reproducao: { slug: string; ate: number } | undefined
function consumirPlay(slug: string) {
  const pedido = reproducao
  reproducao = undefined
  return pedido?.slug === slug && Date.now() < pedido.ate
}

// O retorno pertence a esta navegação. Entrar por um link externo não recupera buscas de outra visita.
type Origem = { url: string; cartao?: string; busca?: string; resultado?: number; novo: boolean; y: number }

/** Videoteca interativa. O capítulo em foco define a imagem de prévia e o início da reprodução. */
export function Videoaulas({ segmentos, consulta }: { segmentos: string[]; consulta: URLSearchParams }) {
  const [origem, lembrar] = useState<Origem>()
  const slug = segmentos[1]
  if (slug) {
    const aula = Object.hasOwn(AULAS,slug)?AULAS[slug]:undefined
    if (!aula) return <AulaNaoEncontrada />
    const t = Number(consulta.get('t'))
    return <Suspense fallback={<span>Abrindo o vídeo</span>}><AulaVideo key={slug} aula={aula} voltar={origem?.url} consumirPlay={consumirPlay} inicioPedido={Number.isFinite(t) && consulta.has('t') ? t : null} /></Suspense>
  }
  return <Videoteca consulta={consulta} origem={origem} lembrar={lembrar} />
}

function AulaNaoEncontrada() {
  return (
    <section className="va va-vazio-pagina">
      <h1>Este vídeo não está aqui.</h1>
      <p>O endereço pode ter mudado. Os vídeos publicados estão na página de vídeos.</p>
      <a className="va-botao va-botao--verde" href={href('/videos')}>Ver os vídeos</a>
    </section>
  )
}

const imagem = (caminho: string) => recurso(caminho)

const capaDoCartao = (aula: Aula, cap: { miniatura?: string }, continuando: boolean) =>
  aula.capa && !continuando ? imagem(`videoaulas/${aula.slug}/${aula.capa}`) : cap.miniatura ? imagem(`videoaulas/${aula.slug}/${cap.miniatura}`) : undefined
/** Ordem de saída dos que ainda vêm (1 = o próximo a sair), pela posição na fila. */
const ORDEM_EM_BREVE = new Map(AREAS.flatMap((a) => a.aulas).filter((x) => !liberado(x)).sort((a, b) => a.fila - b.fila).map((x, i) => [x.fila, i + 1]))

const publicado = (x: ItemPrateleira) => !!x.slug && liberado(x) && !!AULAS[x.slug].youtubeId
const AREAS_NO_AR: Area[] = AREAS.map((a) => ({ ...a, aulas: a.aulas.filter(publicado) })).filter((a) => a.aulas.length > 0)
const areaNoAr = (id: string) => AREAS_NO_AR.find((a) => a.id === id)
/** Os vídeos no YouTube, do último postado para o primeiro (catalogo.ts, pela data em que entraram no ar). */
const NO_AR = videosNoAr()

const VIDEOS_DE_ENTRADA = 12

function Videoteca({ consulta, origem, lembrar }: { consulta: URLSearchParams; origem?: Origem; lembrar: (o: Origem) => void }) {
  const filtro = consulta.get('area') ?? ''
  const ordem = consulta.get('ordem') ?? 'novos'
  const estado = consulta.get('estado') ?? ''
  const termo = consulta.get('q') ?? ''
  const [retorno] = useState(origem)
  const [preferirNovo, definirNovo] = useState(retorno?.novo ?? false)
  const [mapa] = usarProgressoVideoaulas()
  const [avisos, definirAvisos] = usarAvisos()
  const area = filtro ? areaNoAr(filtro) : undefined
  const catalogo = useRef<HTMLElement>(null)

  const explorar = () => catalogo.current?.scrollIntoView({ behavior: movimentoReduzido() ? 'auto' : 'smooth', block: 'start' })
  function atualizar(campos: Record<string, string>) {
    const q = new URLSearchParams(consulta)
    for (const [chave, valor] of Object.entries(campos)) {
      if (valor) q.set(chave, valor)
      else q.delete(chave)
    }
    navegar(q.size ? '/videos?' + q : '/videos', true)
  }
  const escolherArea = (id: string) => {
    atualizar({ area: id !== filtro ? id : '' })
    explorar()
  }
  function registrar(e: MouseEvent<HTMLDivElement>) {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return
    const alvo = (e.target as Element).closest<HTMLElement>('a[href^="#/videos/"], .va-resultado')
    if (!alvo) return
    const resultado = alvo.classList.contains('va-resultado')
    lembrar({
      url: location.hash.slice(1), novo: preferirNovo, y: window.scrollY,
      cartao: alvo.dataset.cartao,
      busca: resultado ? document.querySelector<HTMLInputElement>('.va-busca input')?.value : undefined,
      resultado: resultado ? Number(alvo.dataset.resultado) : undefined,
    })
  }
  useEffect(() => {
    if (!retorno && !location.hash.includes('?')) return
    const quadro = requestAnimationFrame(() => {
      if (!retorno) { catalogo.current?.scrollIntoView(); return }
      const alvo = retorno.cartao
        ? document.querySelector<HTMLElement>(`[data-cartao="${CSS.escape(retorno.cartao)}"]`)
        : retorno.resultado !== undefined ? document.querySelector<HTMLElement>(`[data-resultado="${retorno.resultado}"]`) : null
      if (alvo) {
        // Os resultados ficam ocultos enquanto a busca não tem foco.
        if (retorno.resultado !== undefined) document.querySelector<HTMLInputElement>('.va-busca input')?.focus({ preventScroll: true })
        alvo.focus({ preventScroll: true })
        alvo.scrollIntoView({ block: 'center', inline: 'nearest' })
      } else if (retorno.cartao) catalogo.current?.scrollIntoView()
      else window.scrollTo(0, retorno.y)
    })
    return () => cancelAnimationFrame(quadro)
  }, [retorno])
  const alternarAviso = (chave: string) => definirAvisos((l) => l.includes(chave) ? l.filter((k) => k !== chave) : [...l, chave])

  const noAr = NO_AR
  const ultimo = noAr[0]
  // Continuar assistindo (como na Netflix): os vídeos começados e não terminados, o mais recente primeiro.
  const continuar = useMemo(() => noAr.filter((v) => { const p = mapa[v.slug]; return p && p.t > 5 && fracaoVista(v, p) < 0.97 })
    .sort((a, b) => (mapa[b.slug]?.em ?? 0) - (mapa[a.slug]?.em ?? 0)), [noAr, mapa])
  const cartao = (a: Area, x: ItemPrateleira, largo = false) => (
    <CartaoVideo key={x.slug ?? x.fila} area={a} item={x} progresso={x.slug ? mapa[x.slug] : undefined}
      avisando={avisos.includes(`fila-${x.fila}`)} aoAvisar={() => alternarAviso(`fila-${x.fila}`)} largo={largo} />
  )

  const areas = useMemo(() => {
    const palavras = normalizar(termo.trim()).split(/\s+/)
    return AREAS_NO_AR.map(a => ({ ...a, aulas: a.aulas.filter(item => {
      const v = AULAS[item.slug!]
      const p = mapa[v.slug]
      const situacao = fracaoVista(v, p) >= .97 ? 'vistos' : p && p.t > 5 ? 'iniciados' : 'novos'
      if (estado && estado !== situacao) return false
      const texto = normalizar([v.titulo, 'vídeo', v.numero, a.nome, ...v.provas].join(' '))
      return palavras.every(t => texto.includes(t))
    }) }))
  }, [termo, estado, mapa])
  const lista = useMemo(() => {
    const itens = areas.filter(a => !area || area.id === a.id).flatMap(a => a.aulas.map(item => ({ a, item, video: AULAS[item.slug!] })))
    if (ordem === 'curtos') itens.sort((x,y) => duracaoTotal(x.video) - duracaoTotal(y.video))
    else if (ordem !== 'areas') itens.sort((x,y) => NO_AR.indexOf(x.video) - NO_AR.indexOf(y.video))
    return itens
  }, [areas, area, ordem])
  // Sem filtro, os 12 mais recentes e um botão para o resto (no celular eram 32 capas grandes empilhadas). Quem volta de um
  // vídeo encontra a lista inteira, para cair no mesmo cartão.
  const [tudo, definirTudo] = useState(Boolean(retorno?.cartao))
  const curta = !tudo && !area && !estado && !termo.trim() && lista.length > VIDEOS_DE_ENTRADA + 2
  const quantidade = areas.reduce((n,a) => n + a.aulas.length, 0)
  const limpar = () => atualizar({ area:'', estado:'', q:'' })
  const retomar = continuar[0]
  const alternar = retomar && retomar !== ultimo
  // A fileira traz só os outros começados: o primeiro já é o destaque.
  const outros = alternar && !preferirNovo ? continuar.slice(1) : continuar.filter((v) => v !== ultimo)
  const frase = usarSorteio('frase', FRASES_TOPO)
  return (
    <div className="va va-videoteca" onClickCapture={registrar}>
      <header className="va-mast">
        <h1>Vídeos</h1>
        <p>{noAr.length} vídeos · {minutos(noAr.reduce((s, v) => s + duracaoTotal(v), 0))}</p>
        <Busca inicial={retorno?.busca} />
      </header>
      {!noAr.length && <section className="va-painel va-sem-catalogo" role="status"><Banco/><h2>Ainda não há vídeos publicados.</h2><p>Consulte as questões de {MARCA.nome} em <a href="#/treinar">Treinar</a>.</p>{import.meta.env.DEV&&<a href="#/videos/exemplo">Abrir exemplo sem vídeo</a>}</section>}
      {alternar && (
        <div className="va-modo">
          <button type="button" aria-pressed={!preferirNovo} onClick={() => definirNovo(false)}>Continuar assistindo</button>
          <button type="button" aria-pressed={preferirNovo} onClick={() => definirNovo(true)}>Mais recente</button>
        </div>
      )}
      {alternar && !preferirNovo
        ? <Estreia aula={retomar} key={retomar.slug} progresso={mapa[retomar.slug]} />
        : ultimo && <Estreia aula={ultimo} key={ultimo.slug} progresso={mapa[ultimo.slug]} />}

      {outros.length > 0 && (
        <Fileira titulo={alternar && !preferirNovo ? 'Também em andamento' : 'Continuar assistindo'} apoio="Do ponto em que você parou, neste aparelho.">
          {outros.map((v) => cartao(areaDe(v.area)!, { fila: v.fila ?? 0, titulo: v.titulo, slug: v.slug, numero: v.numero }, true))}
        </Fileira>
      )}

      <section ref={catalogo} className="va-secao va-catalogo" aria-labelledby="va-catalogo">
        <div className="va-organizar">
          <h2 id="va-catalogo">Explorar vídeos</h2>
          <input type="search" aria-label="Filtrar vídeos por título, prova ou número" placeholder="Título, prova ou número" value={termo}
            onChange={e => atualizar({ q: e.target.value })} />
          <select aria-label="Filtrar por progresso" value={estado} onChange={e=>atualizar({ estado:e.target.value })}>
            <option value="">Progresso</option>
            <option value="novos">Não iniciados</option>
            <option value="iniciados">Em andamento</option>
            <option value="vistos">Concluídos</option>
          </select>
          <select aria-label="Organizar vídeos" value={ordem} onChange={e=>atualizar({ ordem:e.target.value === 'novos' ? '' : e.target.value })}>
            <option value="novos">Mais recentes</option>
            <option value="curtos">Mais curtos</option>
            <option value="areas">Por área</option>
          </select>
        </div>
        <div className="va-filtros" role="group" aria-label="Filtrar por área">
          <button type="button" className="va-filtro" aria-pressed={!area} onClick={() => escolherArea('')}>Tudo <small>{quantidade}</small></button>
          {areas.map(a => <button key={a.id} type="button" className="va-filtro" disabled={!a.aulas.length && area?.id !== a.id} aria-pressed={area?.id === a.id} onClick={() => escolherArea(a.id)}>{a.nome} <small>{a.aulas.length}</small></button>)}
        </div>
        <div className="va-contagem">
          <span role="status">{!noAr.length?'':!lista.length ? 'Nenhum vídeo com esses filtros.' : <>
            {lista.length} {lista.length === 1 ? 'vídeo' : 'vídeos'}{area && ' de ' + area.nome} · {minutos(lista.reduce((s,x) => s + duracaoTotal(x.video),0))}
          </>}</span>
          {(area || estado || termo) && <button type="button" onClick={limpar}>Limpar filtros</button>}
        </div>
        {area || ordem !== 'areas' ? (
          <>
            <div className="va-grade">{(curta ? lista.slice(0, VIDEOS_DE_ENTRADA) : lista).map(({a,item}) => cartao(a,item))}</div>
            {curta && <button type="button" className="va-botao va-mostrar" onClick={() => definirTudo(true)}>Mostrar os outros {lista.length - VIDEOS_DE_ENTRADA} vídeos</button>}
          </>
        ) : (
          <>
            {areas.filter(a => a.aulas.length).map((a) => (
              <Fileira key={a.id} titulo={a.nome} apoio={`${a.aulas.length} ${a.aulas.length === 1 ? 'vídeo' : 'vídeos'}`} aoVerTudo={() => escolherArea(a.id)}>
                {a.aulas.map((x) => cartao(a, x))}
              </Fileira>
            ))}
          </>
        )}
        {!curta && lista.length > 4 && <button type="button" className="va-refiltrar" onClick={explorar}>Voltar aos filtros ↑</button>}
      </section>
      {AREAS.some(a=>a.aulas.some(item=>!liberado(item)))&&<Fileira titulo="Em preparação" apoio="Selecione os vídeos para receber avisos neste aparelho.">
        {AREAS.flatMap(a=>a.aulas.filter(item=>!liberado(item)).map(item=>cartao(a,item)))}
      </Fileira>}
      {noAr.length>0&&<ComoFunciona aulas={noAr} frase={frase} />}
    </div>
  )
}

function movimentoReduzido() {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

/**
 * Uma fileira como na Netflix: o título, "Ver tudo" e os cartões deslizando para o lado; no computador, as setas
 * aparecem nas pontas quando há mais para ver.
 */
function Fileira({ titulo, apoio, aoVerTudo, children }: { titulo: string; apoio?: string; aoVerTudo?: () => void; children: ReactNode }) {
  const trilho = useRef<HTMLDivElement>(null)
  const [pontas, definirPontas] = useState({ inicio: true, fim: false })
  const medir = () => {
    const t = trilho.current
    if (t) definirPontas({ inicio: t.scrollLeft < 8, fim: t.scrollLeft + t.clientWidth >= t.scrollWidth - 8 })
  }
  useEffect(() => {
    medir()
    const t = trilho.current
    const ro = typeof ResizeObserver !== 'undefined' && t ? new ResizeObserver(medir) : null
    if (ro && t) { ro.observe(t); if (t.firstElementChild) ro.observe(t.firstElementChild) }
    window.addEventListener('resize', medir)
    return () => { ro?.disconnect(); window.removeEventListener('resize', medir) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const rolar = (lado: number) => {
    const t = trilho.current
    if (t) t.scrollBy({ left: lado * t.clientWidth * 0.85, behavior: movimentoReduzido() ? 'auto' : 'smooth' })
  }
  return (
    <section className="va-fileira" aria-label={titulo}>
      <div className="va-fileira__cabeca">
        <h3>{titulo}</h3>
        {apoio && <small>{apoio}</small>}
        {aoVerTudo && <button type="button" className="va-fileira__tudo" onClick={aoVerTudo}>Ver tudo</button>}
      </div>
      <div className="va-fileira__janela">
        {!pontas.inicio && <button type="button" className="va-fileira__seta va-fileira__seta--esq" aria-label="Ver os anteriores" onClick={() => rolar(-1)}>
          <span aria-hidden="true">‹</span></button>}
        <div ref={trilho} className="va-fileira__trilho" onScroll={medir}>{children}</div>
        {!pontas.fim && <button type="button" className="va-fileira__seta va-fileira__seta--dir" aria-label="Ver os próximos" onClick={() => rolar(1)}>
          <span aria-hidden="true">›</span></button>}
      </div>
    </section>
  )
}


/**
 * O cartão de um vídeo, como no YouTube: a capa 16:9 com a duração no canto e, embaixo, o título e uma linha de
 * informação. O que está no ar abre o vídeo (com a barra do quanto já foi visto); o que vem por aí mostra a capa do
 * cenário da área, o selo "Em breve" com a ordem de saída e o sininho do "Avise-me".
 */
function CartaoVideo({ area, item, progresso, avisando, aoAvisar, largo = false }: {
  area: Area; item: ItemPrateleira; progresso?: ProgressoAula; avisando: boolean; aoAvisar: () => void; largo?: boolean
}) {
  if (item.slug && liberado(item)) {
    const aula = AULAS[item.slug]
    const fracao = fracaoVista(aula, progresso)
    const concluido = fracao >= .97
    const t = concluido ? 0 : progresso?.t ?? 0
    const cap = t > 5 ? capituloEm(aula, t) : aula.capitulos.find((c) => c.miniatura && c.n > 1) ?? aula.capitulos[0]
    const pct = Math.round(fracao * 100)
    const destino = `/videos/${aula.slug}${concluido ? '?t=0' : t > 5 ? `?t=${Math.floor(t)}` : ''}`
    return (
      <a className={`va-cartao${largo ? ' va-cartao--largo' : ''}`} data-cartao={`${largo ? 'retomar' : 'acervo'}-${aula.slug}`} href={href(destino)}>
        <span className="va-cartao__capa">
          {capaDoCartao(aula, cap, false) && <img src={capaDoCartao(aula, cap, false)} alt="" width={320} height={180} loading="lazy" decoding="async" />}
          <span className="va-cartao__play" aria-hidden="true"><span aria-hidden="true">▶</span></span>
          {pct > 0 && <span className="va-cartao__prog"><i style={{ width: `${pct}%` }} /></span>}
        </span>
        <span className="va-cartao__info">
          <span className="va-dados-video">Vídeo {aula.numero}<span>{concluido ? `Concluído · ${relogio(duracaoTotal(aula))}` : t > 5 ? `${relogio(t)} de ${relogio(duracaoTotal(aula))}` : relogio(duracaoTotal(aula))}</span></span>
          <b>{aula.titulo}</b>
          <small>{largo && t > 5 ? `Capítulo ${cap.n}: ${cap.titulo}` : `${area.nome} · ${aula.capitulos.length} capítulos · ${aula.provas.join(' e ')}`}</small>
        </span>
      </a>
    )
  }
  const ordem = ORDEM_EM_BREVE.get(item.fila) ?? 0
  return (
    <div className="va-cartao va-cartao--breve">
      <span className="va-cartao__capa">
        <Banco/>
        <span className="va-cartao__tema" aria-hidden="true">{item.titulo}</span>
        <span className="va-cartao__selo">{ordem === 1 ? 'Primeiro na fila' : 'Em preparação'}</span>
        {ordem > 0 && <span className="va-cartao__ordem" aria-label={`${ordem}º na fila`}>#{ordem}</span>}
      </span>
      <span className="va-cartao__info">
        <b>{item.titulo}</b>
        <small>{area.nome} · {ordem ? `${ordem}º na fila de gravação` : 'em preparação'}</small>
        <button type="button" className="va-cartao__avise" aria-pressed={avisando} onClick={aoAvisar}
          aria-label={`${avisando ? 'Cancelar o aviso de' : 'Avise-me quando sair'} ${item.titulo}`} title={avisando ? 'Vamos avisar quando sair' : 'Avise-me quando sair'}>
          <span aria-hidden="true">+</span>
        </button>
      </span>
    </div>
  )
}

/**
 * O vídeo no ar em destaque, como uma estreia: a capa grande, o que a pessoa já viu, os três caminhos (assistir,
 * questões, resumo) e a fita dos capítulos, cada um com a miniatura, o tempo e o "visto".
 */
function Estreia({ aula, progresso }: { aula: Aula; progresso?: ProgressoAula }) {
  const area = areaDe(aula.area)
  const fracao = fracaoVista(aula, progresso)
  const pct = Math.round(fracao * 100)
  const concluido = fracao >= .97
  const t = concluido ? 0 : progresso?.t ?? 0
  const caps = aula.capitulos.filter(c => !c.emProducao)
  const [escolha, marcar] = useState<number | undefined>()
  const cap = caps.find(c => c.n === escolha) ?? capituloEm(aula,t)
  const inicio = escolha === undefined && t > 5 ? t : cap.inicio
  const total = duracaoTotal(aula)
  const questoes = useMemo(() => questoesDoVideo(aula), [aula])
  const { treinar, portaoConta } = usarTreinarQuestoes()
  const biblioteca = usarIndiceBiblioteca()
  const resumo = useMemo(() => resumosDosSubtemas(biblioteca, aula.subtemas ?? [])[0], [biblioteca, aula.subtemas])
  const destino = href(`/videos/${aula.slug}?t=${inicio.toFixed(2)}`)
  const vistos = progresso?.vistos ?? []
  const fita = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const lista = fita.current
    const item = lista?.querySelector<HTMLElement>('[aria-pressed="true"]')
    if (lista && item) lista.scrollTo({ left:item.offsetLeft - (lista.clientWidth-item.clientWidth)/2, behavior: movimentoReduzido() ? 'instant' : 'smooth' })
  }, [cap.n])
  const indice = caps.indexOf(cap)
  const retomar = t > 5 && escolha === undefined
  const quadro = capaDoCartao(aula,cap,escolha !== undefined)
  function prepararPlay(e: MouseEvent<HTMLAnchorElement>) {
    if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey) {
      reproducao = { slug: aula.slug, ate: Date.now() + 10000 }
    }
  }
  return (
    <article className="va-cinema">
      <div className="va-cena">
        <a className="va-poster" href={destino} onClick={prepararPlay} aria-label={`Tocar ${aula.titulo} em ${relogio(inicio)}`}>
          {quadro && <img decoding="async" loading="lazy" src={quadro} width={640} height={360} alt="" />}
          <span className="va-poster__play" aria-hidden="true">
            <span aria-hidden="true">▶</span>
          </span>
          {pct>0 && <span className="va-poster__progresso" style={{width:pct+'%'}} />}
        </a>
        <div className="va-ficha">
          <span className="va-chamada">{concluido ? 'Concluído' : t > 5 ? 'Continue de onde parou' : 'Mais recente'} · Vídeo {aula.numero}</span>
          <h2>{aula.titulo}</h2>
          <p>{area?.nome} · {aula.provas.join(' e ')} · {minutos(total)}</p>
          <div className="va-ponto" aria-live="polite">
            <span>Capítulo {cap.n} de {caps.length} · {relogio(cap.duracao)}</span>
            <strong>{cap.titulo}</strong>
            {t > 5 && <button type="button" onClick={()=>marcar(undefined)}>{pct}% visto · Retomar em {relogio(t)}</button>}
          </div>
          <a className="va-play" href={destino} onClick={prepararPlay}>
            <span aria-hidden="true">▶</span>
            {retomar ? 'Continuar' : inicio > 0 ? 'Assistir capítulo' : concluido ? 'Assistir de novo' : 'Assistir agora'} <span>{relogio(inicio > 0 ? inicio : total)}</span>
          </a>
          <div className="va-acoes">
            {questoes.length > 0 && <button type="button" onClick={() => void treinar(questoes)}>{questoes.length === 1 ? 'Fazer 1 questão' : `Fazer ${questoes.length} questões`}</button>}
            {resumo && <a href={href(`/resumos/${resumo.id}`)}>Ler resumo <span aria-hidden="true">↗</span></a>}
          </div>
          <SeloDoVideo />
        </div>
      </div>
      <div className="va-trilha">
        <strong>{caps.length} capítulos</strong>
        <span>{inicio > 0 ? relogio(total-inicio)+' restantes' : relogio(total)+' no total'}</span>
        <button type="button" disabled={indice<=0} aria-label="Capítulo anterior" onClick={() => marcar(caps[indice-1].n)}>‹</button>
        <button type="button" disabled={indice>=caps.length-1} aria-label="Próximo capítulo" onClick={() => marcar(caps[indice+1].n)}>›</button>
      </div>
      <div className="va-tempos">
        {caps.map(c=><button key={c.n} type="button" style={{flexGrow:c.duracao}} aria-label={`Ir a ${relogio(c.inicio)} · ${c.titulo}`} title={c.titulo} aria-pressed={c===cap} onClick={()=>marcar(c.n)}>
          {c===cap && <i style={{left:100*(inicio-cap.inicio)/cap.duracao+'%'}}/>}
        </button>)}
      </div>
      <div ref={fita} className="va-fotogramas" role="group" aria-label="Escolher capítulo">
        {caps.map(c=>(
          <button type="button" key={c.n} aria-pressed={c===cap} onClick={()=>marcar(c.n)}>
            <span><i>{c.n}</i>{vistos.includes(c.n) && <><Icone size={14}/><span className="so-leitor">visto</span></>}<small>{relogio(c.duracao)}</small></span>
            <b>{c.titulo}</b>
            {c.questoes.length>0 && <em>{c.questoes.length} {c.questoes.length===1?'questão':'questões'}</em>}
          </button>
        ))}
      </div>
      {portaoConta}
    </article>
  )
}

/** Conjunto "**negrito**" → <b>. */
function comNegrito(texto: string) {
  return texto.split(/\*\*(.+?)\*\*/g).map((parte, i) => (i % 2 ? <b key={i}>{parte}</b> : parte))
}

const PASSOS: { estado: string; titulo: string; texto: ReactNode }[] = [
  { estado: 'claquete', titulo: 'O tema inteiro, em capítulos', texto: <>Cada vídeo segue a ordem do que <b>mais cai na prova</b>, capítulo por capítulo. Pule direto para o que você precisa.</> },
  { estado: 'anotando', titulo: 'Pausa e responde', texto: <>Na hora da questão, o vídeo <b>pausa sozinho</b> e abre a questão real da prova, com o gabarito. Depois, volta de onde parou.</> },
  { estado: 'livro', titulo: 'Treine e leia em seguida', texto: <>No fim, as <b>questões do vídeo</b> numa sessão do Treinar e o <b>trecho do resumo</b> que ensina cada uma.</> },
  { estado: 'fones', titulo: 'Retome neste aparelho', texto: <>O ponto em que você parou fica salvo neste navegador.</> },
]

function ComoFunciona({ aulas, frase }: { aulas: Aula[]; frase: typeof FRASES_TOPO[number] }) {
  if (!aulas.length) return null
  const segundos = aulas.reduce((n, a) => n + duracaoTotal(a), 0)
  const capitulos = aulas.reduce((n, a) => n + a.capitulos.length, 0)
  const horas = Math.max(1, Math.round(segundos / 3600))
  return (
    <section className="va-secao va-como" aria-labelledby="va-como">
      <div className="va-secao__topo">
        <div>
          <span className="va-rotulo">Como funciona</span>
          <h2 id="va-como">{frase.titulo}</h2>
          <p className="va-como__apoio">{comNegrito(frase.apoio)}</p>
        </div>
        <ul className="va-como__numeros" aria-label="O que já está no ar">
          <li><b>{aulas.length}</b> {aulas.length === 1 ? 'vídeo' : 'vídeos'}</li>
          <li><b>{capitulos}</b> capítulos</li>
          <li><b>{horas} h</b> de vídeo</li>
        </ul>
      </div>
      <ol className="va-como__passos">
        {PASSOS.map((p, i) => (
          <li key={p.titulo} className="va-como__passo">
            <span className="va-como__cena" aria-hidden="true"><Banco estado={p.estado} natal={false} /></span>
            <span className="va-como__n" aria-hidden="true">{i + 1}</span>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
          </li>
        ))}
      </ol>
      <AvisoIA plural classe="va-aviso-ia--como" />
    </section>
  )
}

function SeloDoVideo() {
  return <SeloIA classe="va-selo-ia--topo" detalhe="roteiro e narração" />
}

function Busca({ inicial = '' }: { inicial?: string }) {
  const [q, definirQ] = useState(inicial)
  const campo = useRef<HTMLInputElement>(null)
  const resultados = useMemo(() => buscar(q, 12, true), [q])
  const sugestoes = usarSugestoes(NO_AR)
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null
      if (e.key === '/' && !e.ctrlKey && !e.metaKey && !(el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable))) { e.preventDefault(); campo.current?.focus() }
    }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [])
  const abrir = (r: Resultado) => {
    if (r.slug) navegar(`/videos/${r.slug}${r.tipo !== 'aula' && r.t !== undefined ? `?t=${(r.t + 0.05).toFixed(2)}` : ''}`)
  }
  return (
    <div className="va-busca" onKeyDown={e => {
      if (e.key === 'Escape') { e.preventDefault(); (e.target as HTMLElement).blur(); return }
      if (!['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return
      const itens = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('.va-resultado'))
      if (!itens.length) return
      if (e.key === 'Enter') {
        if (e.target === campo.current) { e.preventDefault(); itens[0].click() }
        return
      }
      e.preventDefault()
      const i = itens.indexOf(e.target as HTMLButtonElement)
      const proximo = e.key === 'ArrowDown' ? i+1 : i === -1 ? itens.length-1 : i-1
      ;(itens[proximo] ?? campo.current)?.focus()
    }}>
      <label className="va-busca__campo">
        <span className="so-leitor">Buscar nos vídeos</span>
        <span aria-hidden="true">⌕</span>
        <input ref={campo} type="search" value={q} onChange={(e) => definirQ(e.target.value)} autoComplete="off" enterKeyHint="search"
          placeholder="Buscar tema ou frase" />
        <kbd aria-hidden="true">/</kbd>
      </label>
      {!q && sugestoes.length>0 && (
        <div className="va-busca__sugestoes"><span>Experimente:</span>
          {sugestoes.map((s) => <button key={s} type="button" onClick={() => { definirQ(s); campo.current?.focus() }}>{s}</button>)}
        </div>
      )}
      <div className="va-busca__resultados" aria-live="polite">
        {q.trim().length >= 2 && !resultados.length && <p className="va-busca__vazio">Nada com “{q.trim()}” ainda. Tente outra palavra.</p>}
        {resultados.map((r, i) => {
          const [antes, trecho, depois] = r.tipo === 'fala' ? destacar(r.titulo, r.marca) : [r.titulo, '', '']
          const aula = r.slug && AULAS[r.slug]
          const mini = r.miniatura ?? (aula && aula.capa ? `videoaulas/${aula.slug}/${aula.capa}` : undefined)
          const capa = mini ? imagem(mini) : undefined
          return (
            <button key={i} data-resultado={i} type="button" className="va-resultado" disabled={!r.slug} onClick={() => abrir(r)}>
              {capa?<img decoding="async" loading="lazy" src={capa} alt="" width={96} height={54}/>:<Banco/>}
              <span>
                <b>{r.tipo === 'fala' ? '“' : ''}{antes}{trecho && <mark>{trecho}</mark>}{depois}{r.tipo === 'fala' ? '”' : ''}</b>
                <small>{r.apoio}</small>
              </span>
              {r.slug && <span className="va-resultado__ir" aria-hidden="true">{r.t ? relogio(r.t) : 'Abrir'}</span>}
            </button>
          )
        })}
      </div>
    </div>
  )
}
