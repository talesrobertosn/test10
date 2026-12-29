import {useState} from 'react'
import {usarFocoModal} from '../../componentes/usarFocoModal'
import {usarFigura} from '../../treino/sessao/usarFigura'
import {IconeSh} from './Icones'

/** As imagens da questão em tela cheia, uma por vez, com zoom por botões e nova tentativa por imagem. */
export function Galeria({imagens,fechar}:{imagens:{arquivo:string;legenda?:string}[];fechar:()=>void}){
  const caixa=usarFocoModal()
  const [i,ir]=useState(0)
  const [zoom,ampliar]=useState(1)
  const [estado,marcar]=useState<'carregando'|'pronta'|'falhou'>('carregando')
  const [tentativa,tentar]=useState(0)
  const total=imagens.length,imagem=imagens[i]
  const figura=usarFigura(imagem.arquivo,tentativa)
  const falhou=estado==='falhou'||figura.falhou
  const trocar=(n:number)=>{if(n<0||n>=total)return;ir(n);ampliar(1);marcar('carregando')}
  return <div className="sh-zoom" ref={caixa} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Imagem ampliada"
    onKeyDown={e=>{if(e.key==='ArrowLeft'&&zoom===1)trocar(i-1);else if(e.key==='ArrowRight'&&zoom===1)trocar(i+1)}}>
    <button type="button" className="sh-pl-x sh-zoom-x" onClick={fechar} aria-label="Fechar a imagem"><IconeSh nome="x" /></button>
    <div className="sh-zoom-area" tabIndex={0}>
      {estado==='carregando'&&!falhou&&<span className="sh-girando" role="status" aria-label="Carregando a imagem" />}
      {falhou?<div className="sh-zoom-falha" role="alert"><p>Não foi possível carregar a imagem.</p>
        <button type="button" onClick={()=>{marcar('carregando');tentar(n=>n+1)}}>Tentar de novo</button></div>
        :figura.src&&<img key={i+':'+tentativa+':'+figura.src} src={figura.src} alt={imagem.legenda||'Imagem '+(i+1)+' da questão'} style={{width:zoom*100+'%',height:zoom*100+'%'}} width={960} height={720} decoding="async" loading="lazy"
          data-pronta={estado==='pronta'} draggable={false} onLoad={()=>marcar('pronta')} onError={()=>{figura.aoFalhar();if(figura.src!==imagem.arquivo)marcar('falhou')}} onClick={()=>ampliar(zoom===1?2:1)} />}
    </div>
    <div className="sh-zoom-barra">
      {imagem.legenda&&<p>{imagem.legenda}</p>}
      {total>1&&<><button type="button" disabled={!i} onClick={()=>trocar(i-1)} aria-label="Imagem anterior"><IconeSh nome="esq" /></button>
        <span role="status">{i+1} de {total}</span>
        <button type="button" disabled={i===total-1} onClick={()=>trocar(i+1)} aria-label="Próxima imagem"><IconeSh nome="dir" /></button></>}
      <button type="button" disabled={zoom<=1} onClick={()=>ampliar(zoom-.5)} aria-label="Diminuir">−</button>
      <button type="button" disabled={zoom>=4} onClick={()=>ampliar(zoom+.5)} aria-label="Aumentar">+</button>
    </div>
  </div>
}
