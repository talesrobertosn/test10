import {carregarBaralho,carregarIndice,idDaQuestao} from '../../../flashcards/baralhos'
import {exportarPessoais,incluirPessoais} from '../../../flashcards/pessoais'
import {lerProgresso} from '../../../flashcards/progresso'
import {montarFila,proximo} from '../../../flashcards/fila'
import type {Baralho} from '../../../flashcards/tipos'
import type {Flashcard} from '../tipos'
import type {RotaEstudo} from '../motor/regras'

export function adaptar(baralhos:Baralho[],incidencia=new Map<string,number>()):Flashcard[]{
  const fichas=lerProgresso().cartoes
  const lista=baralhos.flatMap(b=>b.cartoes.filter(c=>!fichas[c.id]?.suspenso).map(c=>({b,c})))
  // A incidência publicada define a raridade, sem depender dos acertos do aluno.
  const versos=[...new Set(lista.map(({c})=>c.verso))]
  return lista.map(({b,c},i)=>{
    const opcoes=[c.verso]
    for(let k=0;k<versos.length && opcoes.length<4;k++){
      const v=versos[(i+k+1)%versos.length]
      if(!opcoes.includes(v))opcoes.push(v)
    }
    const auto=opcoes.length===1
    const r=fichas[c.id]?.r
    const peso=incidencia.get(c.id)??0
    return {id:c.id,frente:c.frente,resposta:c.verso,explicacao:c.fonte?[c.fonte.livro,c.fonte.capitulo,c.fonte.pagina].join(' · '):'Cartão pessoal',
      area:b.area,areaId:b.area,assunto:b.subtema,subtemas:[b.subtema],tipo:auto?'auto':'associação',
      opcoes:auto?['Lembrei','Rever']:opcoes,certa:0,questao:c.questoes?.length?idDaQuestao(c.questoes[0]):'',
      imagem:c.figura, dificuldade:r?.c===false?3:r?.c?1:2,
      raridade:peso>=0.9?'lendaria':peso>=0.7?'epica':peso>=0.4?'rara':'comum'}
  })
}
export async function carregarAcervo(){
  const pessoais=exportarPessoais()
  const itens=incluirPessoais(await carregarIndice().catch(e=>{if(!pessoais.length)throw e;return []}),pessoais)
  const maximo=Math.max(1,...itens.map(b=>b.cobrado))
  const pesos=new Map(itens.flatMap(b=>b.ids.map(id=>[id,b.cobrado/maximo] as const)))
  return adaptar(await Promise.all(itens.map(b=>b.pessoais?{area:b.area,subtema:b.subtema,cartoes:b.pessoais}:carregarBaralho(b.caminho))),pesos)
}
export function rotaDeHoje(cartas:Flashcard[]):RotaEstudo|undefined{
  const p=lerProgresso(), id=proximo(montarFila(cartas.map(c=>c.id),p),p)
  const c=cartas.find(c=>c.id===id)
  if(c)return {modo:'so',area:c.area,subtemas:[c.assunto],restam:10}
}
