import { forwardRef, memo } from 'react'
import { RECOMPENSAS, type TipoPoder, type TipoReliquia } from '../motor/poderes'
import { usarDica, type ConteudoDica } from './Dica'
import { Sprite } from './Sprite'
import { Peca, nomeAtor, preparar } from './Sprite'
export function precarregarAtor(quem:string,variante?:string){preparar(nomeAtor(quem,variante))}
export const Ator=forwardRef<HTMLDivElement,{quem:string; variante?:string; escala:number; classe?:string; chefe?:boolean; contido?:boolean; children?:React.ReactNode}>(({quem,variante,classe,children,escala},ref)=><div ref={ref} className={"fc-ator "+(classe??"")} style={{width:48*escala,height:48*escala}}><Peca nome={nomeAtor(quem,variante)}/>{children}</div>)
export function numeroCompacto(n: number) {
  const v = Math.round(n)
  if (Math.abs(v) < 10000) return String(v)
  const mil = v / 1000
  return `${(Math.abs(mil) < 100 ? Math.floor(mil * 10) / 10 : Math.floor(mil)).toLocaleString('pt-BR')} mil`
}

/** Barra de vida com moldura, faixa de dano residual e número legível. */
export function BarraVida({ atual, maximo, tipo, rotulo }: { atual: number; maximo: number; tipo: 'inimigo' | 'heroi' | 'chefe'; rotulo: string }) {
  const pct = Math.max(0, Math.min(100, (100 * atual) / maximo))
  const baixa = tipo === 'heroi' && pct <= 25
  return (
    <div className={`fc-vida fc-vida--${tipo}${baixa ? ' fc-vida--baixa' : ''}`} role="meter" aria-label={rotulo} aria-valuemin={0} aria-valuemax={maximo} aria-valuenow={atual}>
      <span className="fc-vida__trilho">
        <s style={{ width: pct + '%' }} />
        <i style={{ width: pct + '%' }} />
        <em aria-hidden="true" />
      </span>
      <b>{numeroCompacto(atual)}<small>/{numeroCompacto(maximo)}</small></b>
    </div>
  )
}

const NOME_RARIDADE = { comum: 'Comum', incomum: 'Incomum', rara: 'Rara', epica: 'Épica', lendaria: 'Lendária' } as const

/**
 * Encaixe de poder: vazio elegante, ícone grande e cargas, com a dica do jogo
 * (nome, efeito, cargas e se dá para usar agora). No computador, o clique usa e
 * o mouse mostra a dica; no toque, o primeiro toque mostra a dica com "Usar".
 * O botão nunca fica `disabled`: um botão desabilitado engole o toque e a dica
 * não abriria; quando não dá para usar, ele avisa por quê.
 */
export function Encaixe({ tipo, carga, extra, usavel, aoUsar, motivo }: { tipo?: TipoPoder; carga?: number; extra?: number; usavel?: boolean; aoUsar?: () => void; motivo?: string }) {
  const d = tipo ? RECOMPENSAS[tipo] : null
  const cargas = carga ?? 0
  const conteudo: ConteudoDica | null = d ? {
    titulo: d.nome, selo: `Poder ${d.ativo ? 'de usar' : 'automático'} · ${NOME_RARIDADE[d.raridade]}`, texto: d.texto, detalhe: d.detalhe, icone: d.icone, cor: d.cor,
    estado: [cargas > 0 ? `${cargas} carga${cargas > 1 ? 's' : ''}` : '', extra !== undefined ? `faltam ${extra} acerto${extra === 1 ? '' : 's'}` : '',
      d.ativo ? (usavel ? 'pronto para usar' : motivo ?? 'use antes de responder') : 'dispara sozinho na hora certa'].filter(Boolean).join(' · '),
    acao: usavel && aoUsar ? { rotulo: 'Usar agora', aoUsar } : undefined,
  } : null
  const dica = usarDica(conteudo)
  if (!tipo || !d) return <span className="fc-encaixe fc-encaixe--vazio" aria-label="Encaixe vazio"><span aria-hidden="true" /></span>
  return (
    <>
      <button type="button" {...dica.ouvintes} className={`fc-encaixe${usavel ? ' fc-encaixe--usavel' : ' fc-encaixe--espera'}`} style={{ ['--cor' as string]: d.cor }}
        aria-disabled={!usavel || undefined}
        onClick={() => { if (dica.toqueAbre()) return; if (usavel) { dica.fechar(); aoUsar?.() } }}
        aria-label={`${d.nome}${cargas > 1 ? `, ${cargas} cargas` : ''}${usavel ? ', toque para usar' : ''}`}>
        <Sprite nome={d.icone} className="fc-sprite--icone" />
        {cargas > 1 && <b>{cargas}</b>}
        {extra !== undefined && <b>{extra}</b>}
      </button>
      {dica.balao}
    </>
  )
}

/** Relíquia equipada, com a mesma dica dos poderes (passar o mouse ou tocar). */
export function Reliquia({ tipo, copias }: { tipo: TipoReliquia; copias: number }) {
  const d = RECOMPENSAS[tipo]
  const dica = usarDica({ titulo: d.nome, selo: `Relíquia · ${NOME_RARIDADE[d.raridade]}`, texto: d.texto, detalhe: d.detalhe, icone: d.icone, cor: d.cor, estado: copias > 1 ? `${copias} cópias · vale a partida toda` : 'vale a partida toda' })
  return (
    <>
      <button type="button" {...dica.ouvintes} className="fc-reliquia" style={{ ['--cor' as string]: d.cor }} onClick={() => { if (!dica.toqueAbre()) dica.alternar() }} aria-label={`Relíquia ${d.nome}${copias > 1 ? ` ×${copias}` : ''}: ${d.texto}`}>
        <Sprite nome={d.icone} className="fc-sprite--icone" />{copias > 1 && <b>{copias}</b>}
      </button>
      {dica.balao}
    </>
  )
}

/** No celular não cabe uma pedra por relíquia: um selo com a contagem abre a lista inteira. */
export function ReliquiasCompactas({ lista }: { lista: TipoReliquia[] }) {
  const unicas = [...new Set(lista)]
  const dica = usarDica(unicas.length ? {
    titulo: unicas.length === 1 ? '1 relíquia' : `${unicas.length} relíquias`, selo: 'Valem a partida toda', texto: 'Bônus que você ganhou nas recompensas.', cor: '#e9b955',
    extra: (
      <ul className="fc-dica-jogo__lista">
        {unicas.map((r) => {
          const d = RECOMPENSAS[r], n = lista.filter((x) => x === r).length
          return <li key={r} style={{ ['--cor' as string]: d.cor }}><span className="fc-dica-jogo__mini" aria-hidden="true"><Sprite nome={d.icone} /></span><span><strong>{d.nome}{n > 1 ? ` ×${n}` : ''}</strong><small>{d.texto}</small></span></li>
        })}
      </ul>
    ),
  } : null)
  if (!unicas.length) return null
  return (
    <>
      <button type="button" {...dica.ouvintes} className="fc-reliquias-selo" onClick={() => { if (!dica.toqueAbre()) dica.alternar() }} aria-label={`${unicas.length} relíquias: ver a lista`}>
        <Sprite nome={RECOMPENSAS[unicas[unicas.length - 1]].icone} className="fc-sprite--icone" /><b>{lista.length}</b>
      </button>
      {dica.balao}
    </>
  )
}
