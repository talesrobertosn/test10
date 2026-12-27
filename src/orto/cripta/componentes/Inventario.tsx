import {useEffect,useState} from 'react'
import {ler,gravar} from '../local'
import {CHAVE_RECORDES,CHAVE_BESTIARIO,BESTIARIO_VAZIO,RECORDES_VAZIOS} from '../progresso'
import {useProgresso} from '../../../flashcards/progresso'
import {useCarga} from '../../../flashcards/baralhos'
import {carregarAcervo} from '../dados/acervo'
import {chaveDoDia,somarDias} from '../../../util/dia'
import {Peca} from './Sprite'

function familia(grupo:string,metrica:string,itens:[string,number,string,string,string,string][],secreta=false){
  return itens.map(([id,meta,nome,,nivel,descricao])=>({id,meta,nome,nivel,descricao,metrica,grupo,secreta}))
}
const emblemas=[
  ...familia('fcProfundezas', 'fcAndar', [
    ['fc-andar-6', 6, 'Primeira descida', 'A6', 'bronze', 'Chegue ao andar 6 numa partida do jogo dos Flashcards.'],
    ['fc-andar-12', 12, 'Diante do dragão', 'A12', 'prata', 'Chegue ao andar 12 numa partida do jogo dos Flashcards, o covil do dragão.'],
    ['fc-andar-21', 21, 'Fundo do abismo', 'A21', 'ouro', 'Chegue ao andar 21 numa partida do jogo dos Flashcards.'],
    ['fc-andar-30', 30, 'Abismo do residente', 'A30', 'esmeralda', 'Chegue ao andar 30 numa partida do jogo dos Flashcards.'],
    ['fc-andar-45', 45, 'Sem fundo', 'A45', 'lendario', 'Chegue ao andar 45 numa partida do jogo dos Flashcards.'],
  ]),
  ...familia('fcMestreRevisao', 'fcMestreRevisao', [
    ['fc-revisao-3', 3, 'Aprendiz das cartas', '3d', 'bronze', `Revise pelo menos 15 flashcards por dia, 3 dias seguidos.`],
    ['fc-revisao-7', 7, 'Leitor assíduo', '7d', 'prata', `Revise pelo menos 15 flashcards por dia, 7 dias seguidos.`],
    ['fc-revisao-14', 14, 'Mestre da revisão', '14d', 'ouro', `Revise pelo menos 15 flashcards por dia, 14 dias seguidos.`],
    ['fc-revisao-30', 30, 'Grão-mestre da revisão', '30d', 'esmeralda', `Revise pelo menos 15 flashcards por dia, 30 dias seguidos.`],
    ['fc-revisao-60', 60, 'Memória de dragão', '60d', 'lendario', `Revise pelo menos 15 flashcards por dia, 60 dias seguidos.`],
  ]),
  ...familia('fcEspecialista', 'fcEspecialista', [
    ['fc-especialista-25', 25, 'Especialista de área', '25', 'ouro', 'Domine 25 flashcards de uma mesma área, acertando em todas as voltas da revisão.'],
    ['fc-especialista-100', 100, 'Referência da área', '100', 'esmeralda', 'Domine 100 flashcards de uma mesma área.'],
    ['fc-especialista-250', 250, 'Catedrático', '250', 'lendario', 'Domine 250 flashcards de uma mesma área.'],
  ]),
  ...familia('fcBestiario', 'fcBestiario', [
    ['fc-bestiario-8', 8, 'Caçador', '8', 'prata', 'Vença 8 adversários diferentes no jogo dos Flashcards.'],
    ['fc-bestiario-20', 20, 'Domador de feras', '20', 'ouro', 'Vença 20 adversários diferentes no jogo dos Flashcards.'],
    ['fc-bestiario-43', 43, 'Bestiário completo', 'ALL', 'lendario', 'Vença todos os 43 adversários do jogo dos Flashcards.'],
  ]),
  ...familia('fcSemErrar', 'fcSemErrar', [
    ['fc-sem-errar-10', 10, 'Sem errar', '10', 'prata', 'Acerte 10 flashcards seguidos numa partida do jogo dos Flashcards.'],
    ['fc-sem-errar-25', 25, 'Lâmina afiada', '25', 'ouro', 'Acerte 25 flashcards seguidos numa partida.'],
    ['fc-sem-errar-50', 50, 'Impecável', '50', 'lendario', 'Acerte 50 flashcards seguidos numa partida.'],
  ]),
  ...familia('fcLendarios', 'fcLendarios', [
    ['fc-lendarios-50', 50, 'Caçador de lendários', '50', 'ouro', 'Acerte 50 flashcards lendários diferentes.'],
    ['fc-lendarios-200', 200, 'Colecionador de lendários', '200', 'esmeralda', 'Acerte 200 flashcards lendários diferentes.'],
    ['fc-lendarios-500', 500, 'Relicário lendário', '500', 'lendario', 'Acerte 500 flashcards lendários diferentes.'],
  ]),
  ...familia('fcDragoes', 'fcDragaoOssos', [
    ['fc-dragao-ossos', 1, 'Sala liberada', 'D', 'ouro', 'Vença o Dragão da Sala Central no jogo dos Flashcards.'],
  ], true),
  ...familia('fcDragoes', 'fcDragoes', [
    ['fc-dragoes', 2, 'Matador de dragões', 'DD', 'esmeralda', 'Vença os dois dragões das profundezas: o Dragão da Sala Central e o Dragão do Plantão.'],
  ], true),
]
export function Inventario(){
  const [aba,trocar]=useState('Cripta')
  const [filtro,filtrar]=useState('Todas')
  const [edicao,editar]=useState<string[]|null>(null)
  const rec=ler(CHAVE_RECORDES,RECORDES_VAZIOS)
  const vencidos=new Set(ler(CHAVE_BESTIARIO,BESTIARIO_VAZIO).vencidos)
  const {cartoes}=useProgresso()
  const {valor}=useCarga('inventario',carregarAcervo)
  const [vitrine,definir]=useState(()=>ler<string[]>('vitrine',[]))
  const [obtidos,atualizar]=useState(()=>ler<string[]>('conquistas',[]))
  const areas=new Map<string,number>()
  let lendarios=0
  for(const c of valor??[]){
    const r=cartoes[c.id]?.r
    if(r?.c && r.proximaRevisao===null)areas.set(c.area,(areas.get(c.area)??0)+1)
    if(c.raridade==='lendaria' && r?.acertos)lendarios++
  }
  const dias=new Map<string,number>()
  for(const {r} of Object.values(cartoes)){
    if(!r?.revisadoEm)continue
    const dia=chaveDoDia(r.revisadoEm)
    dias.set(dia,(dias.get(dia)??0)+1)
  }
  let maior=0,serie=0,anterior=''
  for(const dia of [...dias.keys()].sort()){
    if((dias.get(dia)??0)<15)continue
    serie=anterior && somarDias(anterior,1)===dia?serie+1:1
    anterior=dia;maior=Math.max(maior,serie)
  }
  const valores:Record<string,number>={fcAndar:rec.andarMaximo,fcMestreRevisao:maior,fcEspecialista:Math.max(0,...areas.values()),
    fcBestiario:vencidos.size,fcSemErrar:rec.melhorSequencia,fcLendarios:lendarios,fcDragaoOssos:Number(vencidos.has('dragao-de-ossos')),
    fcDragoes:['dragao-de-ossos','dragao-rubro'].filter(id=>vencidos.has(id)).length}
  const novos=emblemas.filter(e=>valores[e.metrica]>=e.meta&&!obtidos.includes(e.id))
  useEffect(()=>{
    if(!novos.length)return
    const lista=obtidos.concat(novos.map(e=>e.id))
    gravar('conquistas',lista);atualizar(lista)
  },[novos,obtidos])
  return <section className="ox-inventario"><a href="#/cripta">Voltar ao jogo</a><a href="#/flashcards/agenda">Calendário</a>
    <h1>Recordes locais</h1>
    {['Cripta','Torre'].map(nome=><button key={nome} aria-pressed={aba===nome} onClick={()=>trocar(nome)}>{nome}</button>)}
    <p>{aba==='Cripta'?`Andar mais fundo: ${rec.andarMaximo} · ${Object.values(cartoes).filter(f=>f.r).length} cartões respondidos`:`Andar mais alto: ${rec.torreMaximo??0}/100`} · Melhor sequência: {rec.melhorSequencia}</p>
    <p>{rec.partidas} partidas · {rec.chefesDerrotados} chefes vencidos · {rec.torreConcluida??0} subidas completas</p>
    <h2>Vitrine · {(edicao??vitrine).length}/3</h2>{(edicao??vitrine).map(id=><strong key={id}>{emblemas.find(e=>e.id===id)?.nome} </strong>)}
    {edicao?<><button onClick={()=>{definir(edicao);gravar('vitrine',edicao);editar(null)}}>Salvar vitrine</button><button onClick={()=>editar(null)}>Cancelar</button></>:<button disabled={!obtidos.length} onClick={()=>{editar(vitrine);filtrar('Conquistadas')}}>Editar vitrine</button>}
    <h2>Inventário</h2>
    {['Próximas','Conquistadas','Todas'].map(nome=><button key={nome} aria-pressed={nome===filtro} onClick={()=>filtrar(nome)}>{nome}</button>)}
    {emblemas.filter(e=>filtro==='Todas'||obtidos.includes(e.id)===(filtro==='Conquistadas')).sort((a,b)=>filtro==='Próximas'?valores[b.metrica]/b.meta-valores[a.metrica]/a.meta:0).map(e=>{
      const ganhou=obtidos.includes(e.id),ativo=(edicao??vitrine).includes(e.id)
      return <details key={e.id}><summary>{ganhou?<Peca nome="medalha"/>:null} {e.secreta&&!ganhou?'Conquista secreta':e.nome} · {ganhou?e.nivel:valores[e.metrica]+'/'+e.meta}</summary>
        {(!e.secreta||ganhou)&&e.descricao}
        {ganhou&&edicao&&<button disabled={!ativo&&edicao.length>=3} onClick={()=>{
          const lista=ativo?edicao.filter(id=>id!==e.id):[...edicao,e.id]
          editar(lista)
        }}>{ativo?'Retirar da vitrine':'Exibir na vitrine'}</button>}
      </details>
    })}
  </section>
}
