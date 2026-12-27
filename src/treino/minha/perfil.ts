import {useState} from "react";
import {gravar,ler} from "../historico";

/** A ficha do aluno fica só neste aparelho: sem conta, sem e-mail, sem foto. */
export const chavePerfil="anestesio:perfil:v1";
export type Perfil={nome:string;etapa:string;prova:string};
export const ETAPAS=["Estudante de medicina","ME1","ME2","ME3","Anestesiologista","Outra etapa"];
export const PROVAS=["Provas da residência (ME1, ME2, ME3)","TEA","TSA","Concurso","Outra prova"];
const texto=(v:unknown,max:number)=>typeof v==="string"?v.replace(/\s+/g," ").trim().slice(0,max):"";
export function normalizarPerfil(v:unknown):Perfil{
  const p=(v&&typeof v==="object"?v:{}) as Partial<Perfil>;
  return {nome:texto(p.nome,40),etapa:ETAPAS.includes(p.etapa as string)?p.etapa as string:"",prova:PROVAS.includes(p.prova as string)?p.prova as string:""};
}
export function usarPerfil(){
  const [perfil,definir]=useState(()=>normalizarPerfil(ler(chavePerfil,null)));
  return {perfil,salvar(novo:Perfil){const limpo=normalizarPerfil(novo);definir(limpo);return gravar(chavePerfil,limpo)}};
}
