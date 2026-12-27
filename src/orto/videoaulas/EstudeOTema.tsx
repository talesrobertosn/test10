import {useMemo,useState} from 'react'
import {usarLivros as usarIndiceBiblioteca,urlResumo} from '../../biblioteca/dados'
import {indiceDeResumos} from '../../treino/temas/areas'
import {abrirRodada} from '../../treino/historico'
import {usarAcesso} from '../../treino/niveis'
import {PortaoConta} from '../../componentes/ConviteConta'
import {Banco,carregarQuestoes,href} from '../shorts/integracao'
import type {Aula,Capitulo} from './catalogo'
import {BANCOS_PAINEL,usarSorteio} from './sorteio'
export function resumosDosSubtemas(livros:ReturnType<typeof usarIndiceBiblioteca>,temas:string[]){
  if(!livros)return []
  const achar=indiceDeResumos(livros)
  return livros.filter(l=>temas.some(t=>l.subtemas?.includes(t)||achar(t)?.id===l.id))
}
export function usarTreinarQuestoes(){
  const [aberto,abrir]=useState(false),[erro,avisar]=useState(false)
  const acesso=usarAcesso('responder')
  async function treinar(ids:string[]){
    if(acesso!=='livre'){abrir(true);return}
    try{
      const lista=(await carregarQuestoes(ids)).map(q=>q.id)
      avisar(!lista.length||!abrirRodada([...new Set(lista)],'treino','Questões do vídeo'))
    }catch{avisar(true)}
  }
  return {treinar,portaoConta:<>{aberto&&<PortaoConta fechar={()=>abrir(false)}/>}{erro&&<p role="alert">Não foi possível abrir o treino. Tente novamente.</p>}</>}
}
export const questoesDoVideo = (aula: Aula) => [...new Set(aula.capitulos.flatMap((c) => c.questoes))]

export function EstudeOTema({ aula, cap, questao }: { aula: Aula; cap: Capitulo; questao?: string }) {
  const todas = useMemo(() => questoesDoVideo(aula), [aula])
  const { treinar, portaoConta } = usarTreinarQuestoes()
  const biblioteca = usarIndiceBiblioteca()
  const resumos = useMemo(() => resumosDosSubtemas(biblioteca, aula.subtemas ?? []).slice(0, 3), [biblioteca, aula.subtemas])
  const banco = usarSorteio('banco-painel', BANCOS_PAINEL)

  const resumoDoTrecho=biblioteca?.find(l=>l.ligacoes?.some(x=>x.questoes.some(id=>questao?id===questao:cap.questoes.includes(id))))
  const trecho=resumoDoTrecho?.ligacoes?.find(x=>x.questoes.some(id=>questao?id===questao:cap.questoes.includes(id)))
  return (
    <section id="va-estude" className="va-painel va-estude" aria-labelledby="va-estude-titulo">
      <div className="va-estude__cab">
        <div>
          <span className="va-rotulo">Revisão</span>
          <h2 id="va-estude-titulo">Estude o tema</h2>

        </div>
        <Banco estado={banco} natal={false} className="va-estude__banco" />
      </div>

      {todas.length > 0 && (
        <div className="va-estude__bloco">
          <h3>As questões da prova</h3>
          <p className="va-estude__linha">Treine na ordem dos capítulos, com o comentário de cada questão.</p>
          <div className="va-estude__acoes">
            <button type="button" className="va-botao va-botao--verde" onClick={() => void treinar(todas)}>
              <span aria-hidden="true">▤</span>
              Fazer as {todas.length} questões
            </button>
            {cap.questoes.length > 0 && cap.questoes.length < todas.length && (
              <button type="button" className="va-botao va-botao--contorno" onClick={() => void treinar(cap.questoes)}>
                Só as do capítulo {cap.n} ({cap.questoes.length})
              </button>
            )}
          </div>
        </div>
      )}

      {(resumoDoTrecho || resumos.length > 0) && (
        <div className="va-estude__bloco">
          <h3>O resumo do tema</h3>
          {resumoDoTrecho && trecho && (
            <a className="va-trecho" href={urlResumo(resumoDoTrecho.id,trecho.secao)}>
              <span className="va-trecho__marca" aria-hidden="true">{cap.n}</span>
              <span className="va-trecho__texto">
                <small>O capítulo {cap.n} no resumo</small>
                <b>{trecho.secao}</b>
                <span>{resumoDoTrecho.titulo} · abre no parágrafo que explica a questão</span>
              </span>
              <span className="va-trecho__ir" aria-hidden="true">Ler</span>
            </a>
          )}
          <ul className="va-resumos">
            {resumos.map((r) => (
              <li key={r.id}>
                <a className="va-resumo" href={href(`/resumos/${r.id}`)}>
                  
                  <span className="va-resumo__texto">
                    
                    <b>{r.titulo}</b>
                    
                  </span>
                  <span className="va-botao va-botao--contorno va-resumo__ir">Ler o resumo</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      {portaoConta}
    </section>
  )
}
