/** O número da questão vai sempre com três casas: me2-2024-tri-03-regular:007. */
export const idDaQuestao=(prova:string,numero:number|string)=>prova+":"+String(Number(numero)).padStart(3,"0");
const PARTES=/^([a-z0-9][a-z0-9-]*):(\d{1,4})(?::vf:([a-z]))?$/;
export type PartesDoId={prova:string;numero:number;linha?:string};
export function partesDoId(id:string):PartesDoId|null{
  const p=PARTES.exec(id);
  return p?{prova:p[1],numero:Number(p[2]),...(p[3]?{linha:p[3]}:{})}:null;
}
export const provaDoId=(id:string)=>{const i=id.indexOf(":");return i<0?id:id.slice(0,i)};
/** A afirmativa de um bloco V/F treinada sozinha: me2-2024-tri-03-regular:007:vf:b. */
export const idDaAfirmativa=(pai:string,indice:number)=>pai+":vf:"+"abcdefghijklmnopqrstuvwxyz"[indice];
export const paiDaAfirmativa=(id:string)=>{const i=id.indexOf(":vf:");return i<0?null:id.slice(0,i)};
/** Endereço digitado sem os zeros (…:7) leva à mesma questão. */
export function idCanonico(id:string){
  const p=partesDoId(id);
  return p?idDaQuestao(p.prova,p.numero)+(p.linha?":vf:"+p.linha:""):id;
}
/**
 * O pai e as suas afirmativas são o mesmo conteúdo: numa seleção ficam o bloco ou as linhas, nunca os dois. Vale o que
 * apareceu primeiro.
 */
export function semMistura(ids:string[]){
  const blocos=new Set<string>(),linhas=new Set<string>();
  return ids.filter(id=>{
    const pai=paiDaAfirmativa(id);
    if(pai){if(blocos.has(pai))return false;linhas.add(pai);return true}
    if(linhas.has(id))return false;
    blocos.add(id);return true;
  });
}
