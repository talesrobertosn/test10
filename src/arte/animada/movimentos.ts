import type {Quem} from "../../componentes/Personagem";
import type {Acao} from "../../componentes/Animado";

/** Tudo o que o Banco sabe fazer com o corpo: subir o assento, girar, inclinar e rolar. Rolar gira os rodízios. */
export type Quadro={altura:number;giro:number;inclina:number;rola:number;freio:boolean};
const ritmo:Record<Quem,number>={azul:1,verde:1.12,ambar:.86};
const {sin,cos,PI,floor,min}=Math;

export function pulso(t:number,inicio:number,fim:number){
  return t<=inicio||t>=fim?0:sin(PI*(t-inicio)/(fim-inicio))**2;
}
/** Vai de 0 a 1 e chega sem tranco. */
export const chegar=(t:number)=>t<=0?0:t>=1?1:t*t*(3-2*t);
const parado:Quadro={altura:0,giro:0,inclina:0,rola:0,freio:false};

/** O quadro no instante t, em segundos. Todo gesto parte do repouso e volta a ele; o giro fecha em múltiplos de 72. */
export function movimento(acao:Acao,quem:Quem,t:number):Quadro{
  const s=t*ritmo[quem];
  const p=(ciclo:number,a:number,b:number)=>pulso(s%ciclo,a,b);
  switch(acao){
    case "aceno":return {...parado,inclina:5*p(4,.1,.8)-4*p(4,.7,1.4)+2*p(4,1.3,1.9)};
    case "comemora":case "vitoria":{
      // Um giro que perde força, com o assento um pouco mais alto. Depois descansa.
      const u=s%6;
      return {...parado,giro:360*(1-(1-min(1,u/2.4))**3),altura:9*pulso(u,0,2.6)};
    }
    case "pensa":return {...parado,giro:9*sin(s*2*PI/6),altura:1.5*(1-cos(s*2*PI/6))};
    case "escuta":return {...parado,inclina:-4*p(6,.2,1.9),altura:-2*p(6,.2,1.9)};
    case "concorda":return {...parado,altura:-5*p(6,.1,.6)-4*p(6,.6,1.1)};
    case "surpresa":return {...parado,altura:12*p(6,.05,1.1),rola:-3*p(6,.05,1.3)};
    case "ambulancia":case "fareja":{
      // Rola até a marca, trava o rodízio, espera e volta.
      const u=s%9,longe=acao==="fareja"?6:9;
      return {...parado,rola:longe*(chegar(u/1.4)-chegar((u-5)/1.4)),freio:u>1.4&&u<4.8};
    }
    case "pagina":return {...parado,giro:4*sin(s*2*PI/8)};
    case "lupa":case "aponta":return {...parado,inclina:3*p(5,.4,2.4),rola:2*p(5,.4,2.4)};
    default:return {...parado,altura:.8*(1-cos(s*2*PI/5))};
  }
}
/** Onde fica cada uma das cinco pontas da base para este giro, no desenho de 200 por 200. */
export const pontas=(giro:number)=>[0,72,144,216,288].map(a=>{
  const r=(a+giro)*PI/180;
  return {x:100+58*cos(r),y:163+13*sin(r),fundo:sin(r)<-.1};
});
export const voltas=(giro:number)=>floor(giro/72)*72;
