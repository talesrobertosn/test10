import {expect,test} from "vitest";
import {idDaQuestao} from "../identidade";
import type {Modalidade,Prova,Questao,Tentativa} from "../tipos";
import {diagnosticar,estimarNota,pesosDaProva,pontos} from "./notaEstimada";

const agora=Date.parse("2026-07-15T15:00:00Z"),DIA=86_400_000;
const prova=(id:string,modalidade:Modalidade,tipo:Prova["tipo"]="objetiva"):Prova=>({id,nome:id,ano:2020,tipo,total:0,corrigidas:0,fonte:"",modalidade});
const tea=prova("tea-2020","tea"),tsa=prova("tsa-2020","tsa"),concurso=prova("concurso-2020","concurso","externa");
const cria=(p:Prova,de:number,n:number,tema:string,extra:Partial<Questao>={}):Questao[]=>Array.from({length:n},(_,i)=>
  ({id:idDaQuestao(p.id,de+i),numero:de+i,prova:p,area:"Área",tema,subtema:"Exemplo",gabarito:"A",estado:"definitiva" as const,...extra}));
// TEA: 60 de A, 40 de B. TSA: o contrário.
const teaA=cria(tea,1,60,"Área A"),teaB=cria(tea,61,40,"Área B"),tsaA=cria(tsa,1,40,"Área A"),tsaB=cria(tsa,41,60,"Área B");
const acervo=[...teaA,...teaB,...tsaA,...tsaB];
const mapa=(l:Questao[])=>new Map(l.map(q=>[q.id,q]));
const resposta=(q:Questao,certa:boolean|null,dias=1,extra:Partial<Tentativa>={}):Tentativa=>({id:q.id,resposta:"A",certa,data:agora-dias*DIA,segundos:30,modo:"treino",...extra});
const pronta=(l:ReturnType<typeof estimarNota>)=>{if(l.estado!=="pronta")throw Error(l.estado);return l.nota};

test("o peso das áreas é o da prova escolhida",()=>{
  expect(pesosDaProva(acervo,"tea").pesos).toEqual(new Map([["Área A",.6],["Área B",.4]]));
  expect(pesosDaProva(acervo,"tsa").pesos).toEqual(new Map([["Área A",.4],["Área B",.6]]));
});
test("fora do peso: anulada, outra matéria do concurso, sem classificação e afirmativa solta",()=>{
  const l=[...cria(concurso,1,2,"Área A"),...cria(concurso,10,3,"Área A",{fora:true}),...cria(concurso,20,3,"Área A",{estado:"anulada"}),
    ...cria(concurso,30,3,"Sem classificação"),...cria(concurso,40,3,"Área A",{pai:"x"})];
  expect(pesosDaProva(l,"concurso").total).toBe(2);
});
test("bloco de verdadeiro ou falso vale a fração de itens certos e ignora item sem chave",()=>{
  expect(pontos({certa:false,itens:[{m:"V",c:true},{m:"F",c:true},{m:"V",c:false},{m:"F",c:true},{m:"V",c:null}]})).toBe(.75);
  expect(pontos({certa:null})).toBeNull();
  expect(pontos({certa:true})).toBe(1);
});
test("não estima com poucas respostas nem com acervo curto",()=>{
  expect(estimarNota(teaA.slice(0,29).map(q=>resposta(q,true)),mapa(acervo),"tea")).toEqual({estado:"faltam-respostas",base:29,faltam:1});
  expect(estimarNota([],mapa(teaA.slice(0,49)),"tea")).toEqual({estado:"acervo-curto"});
  expect(estimarNota([],mapa(acervo),"me1")).toEqual({estado:"acervo-curto"});
});
test("a nota pesa cada área pela prova, e a mesma pessoa tem estimativas diferentes no TEA e no TSA",()=>{
  // 30 de A, todas certas. 30 de B, todas erradas. Geral 0,5: A = 33/36, B = 3/36.
  const h=[...teaA.slice(0,30).map(q=>resposta(q,true)),...teaB.slice(0,30).map(q=>resposta(q,false))];
  const t=pronta(estimarNota(h,mapa(acervo),"tea")),s=pronta(estimarNota(h,mapa(acervo),"tsa"));
  expect(t.nota).toBe(58);
  expect(s.nota).toBe(42);
  expect(t.areas[0]).toEqual({nome:"Área B",peso:40,n:30,pontos:0,acerto:0,ganho:28.7});
  expect(t.areas[1].ganho).toBe(0);
  expect(t.cobertura).toBe(100);
  expect(t.firmeza).toBe("razoavel");
  expect(t.baixa).toBeLessThan(t.nota);expect(t.alta).toBeGreaterThan(t.nota);
});
test("só a primeira resposta conta, e chave provável ou preliminar fica de fora",()=>{
  const h=teaA.slice(0,30).flatMap(q=>[resposta(q,false,9),resposta(q,true,1)]);
  expect(pronta(estimarNota(h,mapa(acervo),"tea")).areas.find(a=>a.nome==="Área A")).toMatchObject({n:30,pontos:0});
  const incerto=acervo.map(q=>q.prova===tea&&q.tema==="Área A"?{...q,estado:"preliminar" as const}:q);
  expect(estimarNota(h,mapa(incerto),"tea")).toMatchObject({estado:"faltam-respostas",base:0});
});

const conta={nunca_errou:0,erro_novo:0,recuperada:0,consolidada:0,reincidente:0};
test("o diagnóstico aponta a área que rende, os erros e a lacuna, com o treino já filtrado",()=>{
  const h=[...teaA.slice(0,32).map((q,i)=>resposta(q,i%2===0,i%5+1)),...teaB.slice(0,3).map(q=>resposta(q,true))];
  const nota=pronta(estimarNota(h,mapa(acervo),"tea"));
  const d=diagnosticar({nota,alvo:"tea",datas:h.map(t=>t.data),retencao:{conta:{...conta,erro_novo:16},erradas:16},seguro:{certas:0,total:0},pendentes:16,agora});
  expect(d.sinais.map(s=>[s.id,s.valor,s.nivel])).toEqual([["acerto","54%","prioridade"],["cobertura","60%","atencao"],["fixacao","0%","prioridade"],["ritmo","5 de 28 dias","prioridade"],["certeza","Sem leitura","sem-dados"]]);
  expect(d.passos.map(p=>p.id)).toEqual(["fragil","erros","lacuna"]);
  const q=new URLSearchParams(d.passos[0].destino.split("?")[1]);
  expect(Object.fromEntries(q)).toEqual({prova:"objetiva",categoria:"tea",n:"10",tema:"Área A"});
  expect(d.lacunas.map(a=>a.nome)).toEqual(["Área B"]);
});
test("sem erro, área frágil ou lacuna, o passo é manter, e o concurso abre provas externas",()=>{
  const l=cria(concurso,1,60,"Área A"),h=l.slice(0,40).map(q=>resposta(q,true));
  const d=diagnosticar({nota:pronta(estimarNota(h,mapa(l),"concurso")),alvo:"concurso",datas:h.map(t=>t.data),retencao:{conta,erradas:0},seguro:{certas:20,total:20},pendentes:0,agora});
  expect(d.passos.map(p=>p.id)).toEqual(["manter"]);
  expect(d.passos[0].destino).toContain("prova=externa");
});
