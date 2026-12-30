import {interesse} from "../dados/interesse";
import type {Sinal} from "../dados/fontes";
import type {Visita} from "../dados/visitas";
import {dataHora} from "../dados/tempo";

export function Interesse({visita,sinal}:{visita?:Visita;sinal?:Sinal}){
  const info=interesse(visita,sinal);
  if(!info)return null;
  return <mark className={info.classe} title={visita?"Última visita aos planos em "+dataHora(visita.ultima):undefined}>{info.texto}</mark>;
}
