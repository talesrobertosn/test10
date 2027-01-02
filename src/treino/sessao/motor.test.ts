import {expect,test} from "vitest";
import {CONFIANCA_PADRAO,SEM_TEXTO,certaDoItem,confirmar,cronometrar,duracaoSessao,estadoItem,type Estado} from "./motor";
import {confiancaDa} from "../desempenho/calculos";
import {padrao} from "./preferencias";
import type {Questao} from "../tipos";

const prova=(tipo:"objetiva"|"discursiva")=>({id:"tep-2019",nome:"TEP 2019",ano:2019,tipo,total:2,corrigidas:2,fonte:""});
const q:Questao={id:"tep-2019:1",numero:1,area:"Pediatria",tema:"Neonatologia",subtema:"Icterícia",gabarito:"B",letras:"ABCDE",prova:prova("objetiva")};
const caso:Questao={...q,id:"tep-2019-d:1",gabarito:undefined,comentada:true,prova:prova("discursiva")};

test("no treino nenhuma resposta sai sem confiança: sem trocar a marca, vale certeza",()=>{
  expect(CONFIANCA_PADRAO).toBe("seguro");
  expect(confirmar(q,{valor:"B"},"treino",1).confianca).toBe("seguro");
  expect(confirmar(q,{valor:"B",confianca:"chute"},"treino",1).confianca).toBe("chute");
});
test("no simulado a confiança não é perguntada nem gravada, e fica fora da conta",()=>{
  expect(confirmar(q,{valor:"B"},"simulado",1)).not.toHaveProperty("confianca");
  expect(confiancaDa({modo:"simulado"})).toBeNull();
  expect(confiancaDa({modo:"treino"})).toBe("seguro");
});
test("a discursiva vale o que a pessoa disse ao comparar",()=>{
  expect(confirmar(caso,{valor:"texto",avaliacao:"certa"},"treino",1)).toMatchObject({certa:true,confianca:"seguro"});
  expect(confirmar(caso,{valor:"texto",avaliacao:"parcial"},"treino",1)).toMatchObject({certa:true,confianca:"duvida"});
  expect(confirmar(caso,{avaliacao:"errada"},"treino",1)).toMatchObject({certa:false,confianca:"seguro",resposta:SEM_TEXTO});
  expect(certaDoItem(caso,{valor:"texto"})).toBeNull();
  expect(estadoItem(caso,{enviada:true},false,false)).not.toBe("Em branco");
  expect(estadoItem(caso,{enviada:true,avaliacao:"errada"},false,false)).toBe("Erro");
});
test("o tempo com a aba escondida não conta na questão, mas conta no relógio",()=>{
  const e:Estado={pos:0,itens:{},limite:0,fim:false,decorrido:0,inicio:1000,pausada:false,assinatura:"x"};
  const novo=cronometrar(e,q,11000,[[2000,6000]]);
  expect(novo.itens[q.id].tempo).toBe(6000);
  expect(novo.decorrido).toBe(10000);
});
test("revisão em ordem nova vem ligada",()=>{expect(padrao.embaralhar).toBe(true)});

const simulado:Estado={pos:0,itens:{},limite:60000,fim:false,decorrido:0,inicio:1000,pausada:false,assinatura:"x"};
test.each([55,60,65,90,120])("aba oculta aos 50 s e fechamento aos %i s",segundos=>{
  const fim=1000+segundos*1000;
  const novo=cronometrar(simulado,q,fim,[[51000,fim]]);
  expect(novo.decorrido).toBe(Math.min(60,segundos)*1000);
  expect(novo.itens[q.id].tempo).toBe(50000);
});
test("ignora ausências posteriores ao prazo e não duplica a reabertura em segundo plano",()=>{
  const novo=cronometrar(simulado,q,91000,[[1000,11000],[10000,16000],[21000,26000],[66000,91000]]);
  expect(novo.itens[q.id].tempo).toBe(40000);
  expect(novo.decorrido).toBe(60000);
});
test("a pausa desloca o prazo sem perder o tempo visível anterior",()=>{
  const antes=cronometrar(simulado,q,21000,[[6000,11000]]);
  const pausa={...antes,pausada:true};
  expect(cronometrar(pausa,q,101000,[[21000,101000]])).toBe(pausa);
  const final=cronometrar({...antes,inicio:101000},q,180000,[[131000,180000]]);
  expect(final.decorrido).toBe(60000);
  expect(final.itens[q.id].tempo).toBe(45000);
});
test("uma pausa no último milissegundo conserva o saldo até a retomada",()=>{
  const parcial=cronometrar(simulado,q,60999);
  expect(duracaoSessao({...parcial,pausada:true},98000)).toBe(59999);
  const voltou={...parcial,inicio:98000};
  expect(duracaoSessao(voltou,98001)).toBe(60000);
  expect(duracaoSessao(voltou,98002)).toBeGreaterThan(60000);
});
