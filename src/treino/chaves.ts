import type {Questao} from "./tipos";

/** Vem do estado de cada questão, nunca do ano da prova. */
export function origemChave(q:Questao){
  if(q.formato==="discursiva"||!q.formato&&q.prova.tipo==="discursiva") return "Autoavaliação";
  if(q.anulada||q.estado==="anulada") return "Questão anulada";
  if(!q.gabarito) return q.provavel?"Resposta provável":"Sem gabarito";
  if(q.prova.tipo==="simulado") return "Gabarito autoral";
  if(q.estado==="provavel") return "Resposta provável";
  if(q.estado==="preliminar"||!q.estado&&q.prova.preliminar) return "Gabarito preliminar da banca";
  if(q.estado==="definitiva") return "Gabarito definitivo da banca";
  if(q.estado==="retificada") return "Gabarito retificado pela banca";
  return "Gabarito da banca";
}

export function estimada(q:Questao){
  const origem=origemChave(q);
  return origem==="Resposta provável"||origem==="Gabarito preliminar da banca";
}

export function resumoChaves(ids:string[],mapa:Map<string,Questao>,contar=true){
  const grupos=new Map<string,number>();
  for(const id of ids){
    const q=mapa.get(id);
    if(!q) continue;
    const nome=origemChave(q);
    grupos.set(nome,(grupos.get(nome)??0)+1);
  }
  return [...grupos].map(([nome,n])=>contar?nome+" ("+n+")":nome).join(" · ");
}
