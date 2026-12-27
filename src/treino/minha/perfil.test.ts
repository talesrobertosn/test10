import {expect,test} from "vitest";
import {ETAPAS,PROVAS,normalizarPerfil} from "./perfil";

test("ignora opções antigas e preserva os demais campos",()=>{
  expect(normalizarPerfil({nome:" Exemplo ",etapa:"Antiga",prova:"TEA"})).toEqual({nome:"Exemplo",etapa:"",prova:"TEA"});
  expect(normalizarPerfil({etapa:"ME3",prova:"Antiga"})).toEqual({nome:"",etapa:"ME3",prova:""});
  for(const etapa of ETAPAS)for(const prova of PROVAS){
    expect(normalizarPerfil({etapa,prova})).toEqual({nome:"",etapa,prova});
  }
});
