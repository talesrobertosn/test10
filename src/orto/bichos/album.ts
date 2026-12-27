export const cores=["azul","verde","ambar"] as const
export type Cor=typeof cores[number]
export const poses={parado:"Em repouso",aceno:"Aceno",livro:"Leitura",lupa:"Pesquisa",pensa:"Reflexão",prancheta:"Planejamento",pilha:"Organização",biombo:"Bastidores",soneca:"Descanso",festa:"Comemoração",trofeu:"Troféu"}
export type Pose=keyof typeof poses
function carta(nome:string,pista:string,cor:Cor,pose:Pose){return {nome,pista,cor,pose}}
export const cartas={
  marca:carta("Ponto de partida","Toque na medalha da sala.","azul","trofeu"),
  pausa:carta("Pausa breve","Toque três vezes no Banco verde em menos de seis segundos.","verde","soneca"),
  senha:carta("Palavra de acesso","Na sala, digite banco.","ambar","aceno"),
  sol:carta("Luz do dia","Digite louvaosol ou aguarde na sala.","azul","festa"),
  cafe:carta("Intervalo","Digite estus ou aguarde na sala.","azul","parado"),
  codigo:carta("Código antigo","Use as setas para cima, cima, baixo, baixo, esquerda, direita, esquerda, direita. Depois B e A.","azul","prancheta"),
  ouro:carta("Acabamento dourado","O Banco âmbar aparece com troféu em uma de cada dez visitas, em média.","ambar","trofeu"),
  estrela:carta("Estrela cadente","Aguarde na sala à noite.","verde","lupa"),
  nevoa:carta("Névoa","Aguarde na sala até o Banco azul aparecer com o biombo.","azul","biombo"),
  surpresa:carta("Achado inesperado","Aguarde a busca do Banco âmbar na sala.","ambar","lupa"),
  troca:carta("Troca de turno","Aguarde a troca de materiais na sala.","azul","pilha"),
  meia:carta("Meia-noite","Aguarde na sala entre 0h e 1h.","ambar","soneca"),
  convite:carta("Convite aberto","Toque na medalha da área de convites.","azul","trofeu"),
  equipe:carta("Equipe","Toque no Banco verde da área de convites.","verde","festa"),
  visita:carta("Visita à sala","Em uma de cada cinco visitas, em média, aguarde o Banco verde com a prancheta.","verde","prancheta"),
  encontro:carta("Encontro","Na área de convites, toque três vezes no Banco âmbar em menos de cinco segundos.","ambar","festa")
}
export type Id=keyof typeof cartas
export const ids=Object.keys(cartas) as Id[]
export const filtrar=(v:unknown)=>Array.isArray(v)?ids.filter(id=>v.includes(id)):[]
export function toque(anteriores:number[],agora:number,janela:number){
  const tempos=[...anteriores.filter(t=>agora-t<janela),agora]
  return tempos.length>=3?[]:tempos
}
export function segredo(teclas:string[]){
  const s=teclas.slice(-10).join("")
  if(s.endsWith("banco"))return "senha"
  if(s.endsWith("louvaosol"))return "sol"
  if(s.endsWith("estus"))return "cafe"
  if(s==="arrowuparrowuparrowdownarrowdownarrowleftarrowrightarrowleftarrowrightba")return "codigo"
}
export const chegada=(sorte=Math.random)=>({ouro:sorte()<.1,visita:sorte()<.2})

// Os roteiros comuns também entram no denominador do sorteio.
type Cena={id:string;peso:number;carta?:Id}
export function cenas(d:Date,horaBrasilia:number,raras:boolean,reduzido=false):Cena[]{
  const noite=horaBrasilia<5||horaBrasilia>=18
  const pesos=[3,3,3,2,2,2,2,noite||horaBrasilia>=12?3:0,2,reduzido?0:3,2,2,2,2,
    d.getDay()===1?4:0,d.getDay()===5&&(noite||horaBrasilia>=12)?4:0,d.getDay()===0?4:0,
    d.getHours()<4?8:0,4,3,2,2]
  const comuns=pesos.map((peso,i)=>({peso,id:String(i)})).filter(c=>c.peso)
  if(!raras)return comuns
  const especiais:Partial<Record<Id,number>>={estrela:noite&&!reduzido?1:0,troca:1,nevoa:1,surpresa:1,cafe:1,meia:d.getHours()===0?6:0,sol:2,codigo:2}
  return [...comuns,...ids.filter(id=>especiais[id]).map(id=>({id,carta:id,peso:especiais[id]!}))]
}
export function sortear(d:Date,hora:number,ultima:string,reduzido:boolean,sorte=Math.random){
  const opcoes=cenas(d,hora,sorte()<.4,reduzido).filter(c=>c.id!==ultima)
  let ponto=sorte()*opcoes.reduce((s,c)=>s+c.peso,0)
  return opcoes.find(c=>(ponto-=c.peso)<0)!
}
