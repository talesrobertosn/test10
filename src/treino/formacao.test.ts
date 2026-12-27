import {expect,test} from "vitest";
import {dadosFormacao,estados,formacao} from "./formacao";

test("os campos opcionais podem ficar vazios inclusive ao limpar o perfil",()=>{
  const vazio={etapa:"",prova:"",uf:"",servico:""};
  expect(formacao(null)).toEqual(vazio);
  expect(dadosFormacao(new FormData())).toEqual(vazio);
  expect(formacao({etapa:"admin",uf:"XX",prova:[],servico:7})).toEqual(vazio);
  expect(new Set(estados).size).toBe(27);
});

test("o cadastro só leva os campos de estudo ao perfil e preserva acentos",()=>{
  const dados=new FormData();
  dados.set("etapa","ME2");
  dados.set("prova","TEA");
  dados.set("uf","SP");
  dados.set("servico","  Hospital   Escola  ");
  dados.set("password","ignorar");
  dados.set("role","ignorar");
  expect(dadosFormacao(dados)).toEqual({etapa:"ME2",prova:"TEA",uf:"SP",servico:"Hospital Escola"});
  expect(formacao({servico:"x".repeat(101)}).servico.length).toBe(100);
});
