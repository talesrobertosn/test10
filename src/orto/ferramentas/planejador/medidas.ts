export type Ponto = {x:number; y:number};
export type Modo = "Régua" | "Ângulo" | "Calibração";
export type Medida = {modo:Modo; pontos:Ponto[]; mm?:number};
export type Historico = {lista:Medida[]; posicao:number};
export const vazio:Historico={lista:[],posicao:0};

export function distancia(a:Ponto,b:Ponto) {
  return Math.hypot(a.x-b.x,a.y-b.y);
}

export function angulo(a:Ponto,b:Ponto,c:Ponto) {
  const x=a.x-b.x, y=a.y-b.y, u=c.x-b.x, v=c.y-b.y;
  return Math.atan2(Math.abs(x*v-y*u),x*u+y*v)*180/Math.PI;
}

export function valida(m:Medida) {
  return !!m && ["Régua","Ângulo","Calibração"].includes(m.modo)
    && Array.isArray(m.pontos) && m.pontos.length===(m.modo==="Ângulo"?3:2)
    && m.pontos.every((p,i)=>p && Number.isFinite(p.x)&&Number.isFinite(p.y)
      && p.x>=0 && p.y>=0 && (!i || distancia(p,m.pontos[i-1])>0))
    && (m.modo!=="Calibração" || (Number.isFinite(m.mm) && Number(m.mm)>0));
}

export function historicoValido(h:unknown):h is Historico {
  if(!h || typeof h!=="object" || !("lista" in h) || !("posicao" in h))return false;
  return Array.isArray(h.lista) && h.lista.every(valida) && typeof h.posicao==="number"
    && Number.isInteger(h.posicao) && h.posicao>=0 && h.posicao<=h.lista.length;
}

export function registrar(h:Historico,m:Medida):Historico {
  return valida(m)?{lista:[...h.lista.slice(0,h.posicao),m],posicao:h.posicao+1}:h;
}

const numero=(v:number)=>v.toLocaleString("pt-BR",{maximumFractionDigits:3});
export const coordenadas=(p:Ponto)=>"("+numero(p.x)+"; "+numero(p.y)+")";

export function resultados(lista:Medida[]) {
  // Uma nova referência recalibra as réguas da mesma vista.
  const ref=lista.slice().reverse().find(m=>m.modo==="Calibração");
  const escala=ref && ref.mm ? ref.mm/distancia(ref.pontos[0],ref.pontos[1]):undefined;
  return lista.map(({modo,pontos:[a,b,c],mm})=>{
    if(modo==="Ângulo")return numero(angulo(a,b,c))+"°";
    const px=numero(distancia(a,b))+" px";
    if(mm)return numero(mm)+" mm em "+px;
    return escala?numero(distancia(a,b)*escala)+" mm ("+px+")":px;
  });
}
