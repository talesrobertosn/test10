export type Visita={conta:string;ultima:string;aberturas:number};
export function recente(v?:Visita,agora=Date.now()){
  const momento=Date.parse(v?.ultima??"");
  return momento<=agora&&momento>agora-86400000;
}
