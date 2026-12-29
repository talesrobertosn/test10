import {useCallback,useEffect,useState} from 'react'
import {Personagem} from '../../componentes/Personagem'
import {acervo} from '../../treino/acervo'
import {afirmativas,ehBloco} from '../../treino/blocos'
import {acrescentar,lerDados,chaveDados,gravar,vigiarConta,contaDoEstudo,ler} from '../../treino/historico'
import {autorizar,chaveDe} from '../../treino/cota'
import {confirmar,discursiva} from '../../treino/sessao/motor'
import {enderecoDaFigura} from '../../treino/imagens'
import type {Questao as Original,Dados} from '../../treino/tipos'
export const href=(rota:string)=>'#'+rota
export function navegar(rota:string,trocar=false){
  if(!trocar){location.hash=href(rota);return}
  history.replaceState(history.state,'',href(rota))
  window.dispatchEvent(new Event('anestesio:videos-consulta'))
}
export const recurso=(c:string)=>import.meta.env.BASE_URL+c
export function Banco({className,estado}:{className?:string;estado?:string;natal?:boolean}){
  return <span className={className}><Personagem quem={estado==='verde'||estado==='ambar'?estado:'azul'} tamanho={80}/></span>
}
export function usarArmazenado<T>(nome:string,inicial:T){
  const chave=nome+':'+(contaDoEstudo()??'local')
  const [valor,atualizar]=useState(()=>ler(chave,inicial))
  useEffect(()=>{
    const reler=()=>atualizar(ler(chave,inicial))
    window.addEventListener('storage',reler)
    window.addEventListener(chave,reler)
    return ()=>{window.removeEventListener('storage',reler);window.removeEventListener(chave,reler)}
  },[chave])
  return [valor,useCallback((v:T|((a:T)=>T))=>{
    const novo=v instanceof Function?v(ler(chave,inicial)):v
    gravar(chave,novo); atualizar(novo); window.dispatchEvent(new Event(chave))
  },[chave])] as const
}
export const chaveLocal=(nome:string)=>nome+':'+(contaDoEstudo()??'local')
export type Letra=string
export function adaptar(q:Original){
  const letras=q.letras||(q.formato==='julgamento'?'VF':'ABCDEFGHIJKLMNOPQRSTUVWXYZ')
  const figuras=[...(q.imagem?[{arquivo:recurso('provas/'+q.imagem),tamanho:q.tamanhoImagem,legenda:''}]:[]),
    ...(q.figuras??[]).flatMap(f=>{const arquivo=enderecoDaFigura(f.arquivo);return arquivo?[{...f,arquivo}]:[]})]
  return {original:q,id:q.id,tema:q.tema,prova:q.prova.nome,ano:q.prova.ano,simulado:q.prova.tipo==='simulado',
    enunciado:[q.enunciado,q.afirmativa].filter(Boolean).join(' '),
    gabarito:q.anulada||q.estado==='anulada'||q.estado==='pendente'||q.estado==='provavel'?null:q.gabarito||null,
    alternativas:(q.alternativas??[]).map((texto,i)=>({texto,letra:letras[i]})),
    imagens:figuras.map(f=>({...f,largura:f.tamanho?.[0],altura:f.tamanho?.[1]}))}
}
export type Questao=ReturnType<typeof adaptar>
export function expandir(lista:Original[]){
  return lista.flatMap(q=>ehBloco(q)?afirmativas(q):[q]).filter(q=>!discursiva(q)&&q.alternativas?.length&&q.enunciado).map(adaptar)
}
// Uma vez por versão do acervo: o feed pede poucos itens a cada avanço e não pode refazer o mapa de todos.
const adaptadas=new WeakMap<Original[],ReturnType<typeof indexar>>()
function indexar(base:Original[]){
  const todas=expandir(base),porId=new Map<string,Questao>(),porPai=new Map<string,Questao[]>()
  for(const q of todas){
    porId.set(q.id,q)
    const pai=q.original.pai
    if(!pai)continue
    const irmas=porPai.get(pai)
    if(irmas)irmas.push(q);else porPai.set(pai,[q])
  }
  return {todas,porId,porPai}
}
export async function carregarQuestoes(ids?:string[]){
  const base=await acervo()
  let indice=adaptadas.get(base)
  if(!indice){indice=indexar(base);adaptadas.set(base,indice)}
  const {todas,porId,porPai}=indice
  return ids?ids.flatMap(id=>porId.get(id)??porPai.get(id)??[]):todas
}
export const urlImagem=(url:string)=>url
function salvar(mudar:(d:Dados)=>Dados){
  const antes=lerDados(),dados=mudar(antes)
  if(!gravar(chaveDados,dados))throw Error('Sem espaço para salvar neste navegador.')
  window.dispatchEvent(new CustomEvent('anestesio:alteracao',{detail:{antes,dados}}))
}
export function usarFavoritos(){
  const [favoritos,atualizar]=useState(()=>lerDados().favoritas)
  return {favoritos,alternar(id:string){
    salvar(d=>({...d,favoritas:d.favoritas.includes(id)?d.favoritas.filter(x=>x!==id):[...d.favoritas,id]}))
    atualizar(lerDados().favoritas)
  }}
}
export function tentativa(q:Questao,valor:string,tempo:number){
  return confirmar({...q.original,gabarito:q.gabarito,provavel:undefined},{valor,tempo},'treino',Date.now())
}
export async function responderNoTreino(q:Questao,valor:string,tempo:number,chave:string){
  const vigente=vigiarConta()
  const permitidas=await autorizar('questao',[{id:q.id,chave}])
  if(!vigente()||!permitidas)throw Error('Não foi possível validar a resposta. Tente novamente.')
  if(!permitidas.has(chave))return false
  salvar(d=>acrescentar(d,[tentativa(q,valor,tempo)]))
  return true
}
export {chaveDe}
