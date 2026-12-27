import type {Item} from "../../treino/conquistas/album"

export const DURACAO=6000,PAUSA=300000,VALIDADE=90000
const pesos={comum:1,raro:2,lendario:3}
export function lote(itens:Item[],ids:number[]){
  return itens.filter(e=>e.ganhou&&ids.includes(e.id)).sort((a,b)=>pesos[b.nivel]-pesos[a.nivel]||b.meta-a.meta)
}
export type Limites={em:number;acoes:number;vistas:Record<string,number[]>}
export const inicial=():Limites=>({em:0,acoes:0,vistas:{}})
export function limites(v:unknown):Limites{
  const d=v as Limites|null
  if(!d||!Number.isFinite(d.em)||!Number.isInteger(d.acoes)||!d.vistas)return inicial()
  return {em:d.em,acoes:d.acoes,vistas:Object.fromEntries(Object.entries(d.vistas).filter(([,a])=>Array.isArray(a)&&a.every(Number.isInteger)).slice(-50))}
}
export function contexto(rota:string,dia:string){
  const [pagina,id]=rota.replace(/^#\/?/,"").split("?")[0].split("/")
  if(pagina==="resumos")return "biblioteca:"+dia
  if(pagina==="flashcards")return "cartoes:"+dia
  if(pagina==="sessao"&&id)return "sessao:"+id
  if(["questao","treinar","revisao"].includes(pagina))return "questoes:"+dia
  return ""
}
// Só contagens diretas. Percentuais, recordes e critérios secretos não geram previsão.
const metas:[number[],string,string,string][]=[
  [[40,30],"questoes","erro corrigido","erros corrigidos"],
  [[46],"questoes","revisão","revisões"],
  [[4,25,26,48],"questoes","questão diferente","questões diferentes"],
  [[23],"questoes","favorita","favoritas"],
  [[32],"questoes","anotação","anotações"],
  [[19],"questoes","área","áreas"],
  [[7,31],"biblioteca","leitura concluída","leituras concluídas"],
  [[18,47],"cartoes","cartão diferente","cartões diferentes"]
]
export function proxima(antes:Item[],atuais:Item[],l:Limites,ctx:string,agora:number,acoes:number){
  const vistas=l.vistas[ctx]??[]
  if(!ctx||vistas.length>=2||l.em&&(agora-l.em<PAUSA||acoes-l.acoes<10))return
  const opcoes=[]
  for(const [grupo,local,singular,plural] of metas){
    if(!ctx.startsWith(local+":")&&!(local==="questoes"&&ctx.startsWith("sessao:")))continue
    const e=grupo.map(id=>atuais.find(x=>x.id===id)).find(x=>x&&!x.ganhou)
    if(!e||e.secreta||e.emBreve||vistas.includes(e.id))continue
    const anterior=antes.find(x=>x.id===e.id),falta=e.meta-e.valor
    if(!anterior||!Number.isFinite(falta)||e.valor<=anterior.valor||e.valor/e.meta<.8||falta<=0||falta>Math.min(100,Math.max(3,Math.floor(e.meta*.1))))continue
    opcoes.push({item:e,texto:(falta===1?"Falta 1 "+singular:"Faltam "+falta+" "+plural)+".",parte:falta/e.meta})
  }
  return opcoes.sort((a,b)=>a.parte-b.parte)[0]
}
export function registrar(l:Limites,ctx:string,id:number,em:number,acoes:number){
  return {em,acoes,vistas:Object.fromEntries([...Object.entries(l.vistas).filter(([k])=>k!==ctx),[ctx,[...(l.vistas[ctx]??[]),id]]].slice(-50))}
}
