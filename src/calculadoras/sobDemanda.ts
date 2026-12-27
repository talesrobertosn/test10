import {useEffect,useState} from "react";
import {ferramentas} from "../../nucleo/catalogo";
import type {Ferramenta} from "../../nucleo/tipos";
import {DOSES_LIBERADAS} from "./liberacao";

export type Resumo = typeof ferramentas[number] & {exemplo?:boolean};

export async function catalogo():Promise<Resumo[]> {
  if(import.meta.env.DEV){
    const {laboratorio}=await import("../../nucleo/laboratorio");
    return [...ferramentas,...laboratorio.map(({id,nome,descricao,grupo,publico,exemplo})=>
      ({id,nome,descricao,grupo,publico,exemplo}))];
  }
  return ferramentas;
}

export async function carregar(id:string):Promise<Ferramenta|null>{
  if(import.meta.env.DEV && id.startsWith("lab-")){
    return (await import("../../nucleo/laboratorio")).laboratorio.find(f=>f.id===id)??null;
  }
  if(!ferramentas.some(f=>f.id===id)) return null;
  const f=(await import("../../nucleo/registro")).ferramentaPorId(id);
  return f && (!f.restrita || DOSES_LIBERADAS) ? f : null;
}

export function usarCarga<T>(buscar:(id:string)=>Promise<T>,id=""){
  const [estado,definir]=useState<{id:string;valor?:T;erro?:boolean}>();
  useEffect(()=>{
    let ativo=true;
    buscar(id).then(valor=>{if(ativo) definir({id,valor})},()=>{if(ativo) definir({id,erro:true})});
    return ()=>{ativo=false};
  },[buscar,id]);
  return estado?.id===id?estado:undefined;
}

export const usarFerramenta=(id:string)=>usarCarga(carregar,id);

export function lerLista(chave:string):string[]{
  try{
    const itens:unknown=JSON.parse(localStorage.getItem("anestesio:calc:"+chave)??"[]");
    return Array.isArray(itens)?itens.filter(i=>typeof i==="string"):[];
  }catch{return []}
}

export function salvarLista(chave:string,lista:string[]){
  try{localStorage.setItem("anestesio:calc:"+chave,JSON.stringify(lista));return true}
  catch{return false}
}
