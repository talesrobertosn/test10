import {carregarQuestoes,chaveLocal,type Questao} from './integracao'
import {categoriaDaQuestao} from '../../treino/categorias'
import {gravar as guardar,ler as buscar} from '../../treino/historico'
import {acessoCompleto} from '../../treino/cota'
function ler<T>(k:string,v:T){return buscar(chaveLocal(k),v)}
function gravar(k:string,v:unknown){return guardar(chaveLocal(k),v)}
import { guardarVolta } from './volta'
import { AJUSTES_PADRAO, type AjustesShorts, type GrupoShort, type Historico, type ItemShort } from './sorteio'

export const CHAVE_HISTORICO = 'anestesio:shorts:historico'
export const CHAVE_AJUSTES = 'anestesio:shorts:ajustes'
export const CHAVE_CORACOES = 'anestesio:shorts:coracoes'
export { CHAVE_VOLTA } from './volta'

/** Abre os Shorts guardando a página de volta. */
export function abrirShorts(id?: string | null) {
  guardarVolta()
  location.hash = '#/shorts' + (id ? '/' + id : '')
}

export const LIMITE_GRATIS_SHORTS = 5
function item(q:Questao):ItemShort{
  const grupo:GrupoShort=q.simulado?4:({me1:0,me2:1,me3:2,tea:5,tsa:6,concurso:7} as const)[categoriaDaQuestao(q.original)!]??3
  return {id:q.id,tema:q.tema,grupo,imagem:!!q.imagens.length,tamanho:q.enunciado.length+q.alternativas.reduce((n,a)=>n+a.texto.length,0)}
}
export async function carregarIndiceShorts(){return (await carregarQuestoes()).map(item)}
export interface CapaShort {
  id: string
  tema: string
  grupo: GrupoShort
  arquivo: string
  largura: number
  altura: number
  prova: string
  ano: number
  trecho: string
}
export async function carregarCapas():Promise<CapaShort[]>{
  return (await carregarQuestoes()).filter(q=>q.imagens.length).map(q=>({...item(q),arquivo:q.imagens[0].arquivo,largura:q.imagens[0].largura??1,altura:q.imagens[0].altura??1,prova:q.prova,ano:q.ano,trecho:q.enunciado.slice(0,90)}))
}
export function capasDoDia(lista: CapaShort[], n: number, semente = String(Math.random())): CapaShort[] {
  let h = 2166136261
  for (const c of semente) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0
  const hist = ler<Historico>(CHAVE_HISTORICO, {})
  const pontua = (c: CapaShort) => {
    let x = h
    for (const ch of c.id) x = Math.imul(x ^ ch.charCodeAt(0), 16777619) >>> 0

    return (c.grupo <= 1 || c.grupo === 4 ? 0 : 0.5) + (hist[c.id] ? 1 : 0) + (x % 1000) / 2000
  }

  const ordem = [...lista].sort((a, b) => pontua(a) - pontua(b))
  const escolhidas: CapaShort[] = []
  const temas = new Set<string>()
  for (const c of ordem) {
    if (temas.has(c.tema) && temas.size < 8) continue
    escolhidas.push(c); temas.add(c.tema)
    if (escolhidas.length >= n) break
  }

  if (n >= 6) {
    const faltam = 2 - escolhidas.filter((c) => c.grupo === 4).length
    const extras = ordem.filter((c) => c.grupo === 4 && !escolhidas.includes(c)).slice(0, Math.max(0, faltam))
    extras.forEach((c, i) => { escolhidas.splice(Math.min(escolhidas.length, 2 + i * 3), 0, c) })
    escolhidas.length = Math.min(escolhidas.length, n)
  }
  return escolhidas
}

export function lerAjustes(): AjustesShorts { return { ...AJUSTES_PADRAO, ...ler<Partial<AjustesShorts>>(CHAVE_AJUSTES, {}) } }
export function gravarAjustes(a: AjustesShorts) { gravar(CHAVE_AJUSTES, a) }

export function lerHistorico(): Historico { return ler<Historico>(CHAVE_HISTORICO, {}) }
export function gravarHistorico(h: Historico) {

  const limite = Date.now() - 180 * 86_400_000
  const lista = Object.values(h).filter((r) => r.em >= limite || (r.voltaEm ?? 0) > Date.now()).sort((a, b) => b.em - a.em).slice(0, 4000)
  gravar(CHAVE_HISTORICO, Object.fromEntries(lista.map((r) => [r.id, r])))
}
export interface SaldoShorts { permitido: boolean; ilimitado: boolean; feitas: number; limite: number; liberaEm: string }
const quota='anestesio:shorts:saldo'
export async function lerSaldo():Promise<SaldoShorts>{
  const fim=new Date();fim.setHours(24,0,0,0)
  const liberaEm=fim.toISOString(),antes=ler<SaldoShorts|null>(quota,null)
  const feitas=antes?.liberaEm===liberaEm?antes.feitas:0,ilimitado=acessoCompleto()===true
  return {ilimitado,liberaEm,feitas,limite:LIMITE_GRATIS_SHORTS,permitido:ilimitado||feitas<LIMITE_GRATIS_SHORTS}
}
export async function enviarResposta(){
  const saldo=await lerSaldo()
  saldo.feitas++
  gravar(quota,saldo)
  return saldo
}
export function lerCoracoes(){return ler<string[]>(CHAVE_CORACOES,[])}
export async function alternarCoracao(id:string,ligar:boolean){
  const ids=new Set(lerCoracoes())
  if(ligar)ids.add(id);else ids.delete(id)
  gravar(CHAVE_CORACOES,[...ids])
  return Number(ligar)
}
const totais=new Map<string,number>()
export async function carregarTotaisCoracoes(ids:string[]){
  const meus=new Set(lerCoracoes())
  ids.forEach(id=>totais.set(id,Number(meus.has(id))))
}
export function totalCoracoes(id: string): number { return totais.get(id) ?? 0 }
export function definirTotalCoracoes(id: string, n: number) { totais.set(id, n) }
export function anotarVista(id:string,pulou:boolean){
  const chave='anestesio:shorts:vistas'
  const anteriores=ler<{id:string;pulou:boolean;em:number}[]>(chave,[])
  gravar(chave,[{id,pulou,em:Date.now()},...anteriores].slice(0,400))
}
