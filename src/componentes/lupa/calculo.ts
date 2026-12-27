/** Conta da lupa das figuras, sem React. Veio do Orto (src/componentes/FiguraAmpliavel.tsx). */
export type Vista={s:number;x:number;y:number};
export type Ponto={x:number;y:number};
export const INICIAL:Vista={s:1,x:0,y:0};
export const MAXIMO=5;
const limitar=(v:number,min:number,max:number)=>Math.min(max,Math.max(min,v));

/** Não deixa a figura sair do quadro. No tamanho inicial ela volta ao centro. */
export function conter(v:Vista,largura:number,altura:number):Vista{
  const s=limitar(v.s,1,MAXIMO);
  if(s<=1.001)return INICIAL;
  const fx=largura*(s-1)/2,fy=altura*(s-1)/2;
  return {s,x:limitar(v.x,-fx,fx),y:limitar(v.y,-fy,fy)};
}

/** Nova escala com o ponto sob o dedo ou o cursor parado. `alvo` é medido a partir do centro do quadro. */
export function aproximar(v:Vista,escala:number,alvo:Ponto={x:0,y:0}):Vista{
  const s=limitar(escala,1,MAXIMO),razao=s/v.s;
  return {s,x:alvo.x-(alvo.x-v.x)*razao,y:alvo.y-(alvo.y-v.y)*razao};
}

/** Centro e distância dos dedos na tela. Com um dedo só, a distância é zero. */
export function medir(pontos:Ponto[]){
  const n=pontos.length||1;
  return {
    x:pontos.reduce((t,p)=>t+p.x,0)/n,y:pontos.reduce((t,p)=>t+p.y,0)/n,
    distancia:pontos.length>1?Math.hypot(pontos[0].x-pontos[1].x,pontos[0].y-pontos[1].y):0,
  };
}
