import {MARCA} from '../../marca'
import { href } from '../shorts/integracao'

const LINK = '/sobre?ir=sb-aviso-videos'

function Brilho() {
  return (
    <span aria-hidden="true">IA</span>
  )
}

export function SeloIA({ classe = '', detalhe = '' }: { classe?: string; detalhe?: string }) {
  return (
    <a className={`va-selo-ia ${classe}`.trim()} href={href(LINK)} aria-label="Feito com inteligência artificial: saiba mais">
      <Brilho />
      <b>Feito com IA</b>
      {detalhe && <span>{detalhe}</span>}
    </a>
  )
}

export function AvisoIA({ plural = false, classe = '' }: { plural?: boolean; classe?: string }) {
  return (
    <aside className={`va-aviso-ia ${classe}`.trim()} aria-label="Aviso sobre inteligência artificial">
      <span className="va-aviso-ia__marca"><Brilho /></span>
      <p>
        <b>{plural ? 'Os vídeos são feitos com inteligência artificial.' : 'Este vídeo foi feito com inteligência artificial.'}</b>{' '}
        O roteiro e a narração {plural ? 'são gerados' : 'foram gerados'} por IA a partir dos resumos do {MARCA.nome}.
        {plural ? ' Servem' : ' Serve'} de guia para revisar e treinar: estude sempre pelo livro.{' '}
        <a href={href(LINK)}>Saiba mais</a>
      </p>
    </aside>
  )
}
