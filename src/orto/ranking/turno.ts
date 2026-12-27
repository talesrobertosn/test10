import {consultar} from "./conta"

type Turno={modo:"masmorra"|"torre";nivel?:string;idPartida?:string;sementeBase:number;rodada:number;andar:number}
export function parametros(p:Turno,id:string){
  if(p.nivel==="facil")return null
  return {p_modo:p.modo==="torre"?"torre":"cripta",p_partida:p.idPartida||String(p.sementeBase),
    p_nivel:p.nivel==="dificil"?"dificil":"normal",p_rodada:p.rodada,p_cartao:id,p_andar:p.andar}
}
export async function registrarTurno(p:Turno,id:string){
  const dados=parametros(p,id)
  if(!dados)return
  try{await consultar("ped_turno",dados)}catch{ /* O recorde local independe da classificação. */ }
}
