import type {Recordes} from "../cripta/progresso"
import type {Dados} from "../../treino/tipos"

export type Modo="cripta"|"torre"
export type Linha={posicao:number;apelido:string;valor:number;voce:boolean;emblemas:number[]}
export function recorde(modo:Modo,r:Partial<Recordes>){
  const n=modo==="torre"?r.torreMaximo:r.andarMaximo
  return n&&Number.isSafeInteger(n)&&n>0?n:0
}
export function diferentes(historico:Dados["historico"],semana:boolean,agora=Date.now()){
  return new Set(historico.filter(t=>typeof t.certa==="boolean"&&t.data>0&&t.data<=agora&&
    (!semana||agora-t.data<=7*86400000)).map(t=>t.id)).size
}
export function classificar(dados:unknown):Linha[]{
  if(!Array.isArray(dados))throw Error("lista")
  return dados.map((l,i)=>{
    if(!l||!Number.isSafeInteger(l.posicao)||l.posicao<1||(i<50&&l.posicao!==i+1)||
      !Number.isSafeInteger(l.valor)||l.valor<1||typeof l.voce!=="boolean"||
      typeof l.apelido!=="string"||!l.apelido.trim()||l.apelido.length>24||/@/.test(l.apelido))throw Error("linha")
    return {posicao:l.posicao,apelido:l.apelido,valor:l.valor,voce:l.voce,
      emblemas:Array.isArray(l.emblemas)?l.emblemas.filter((n:unknown)=>typeof n==="number"&&Number.isInteger(n)&&n>0&&n<=48).slice(0,3):[]}
  })
}
