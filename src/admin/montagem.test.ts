import {idDaQuestao} from "../treino/identidade";
import {expect,test} from "vitest";
import {candidatas,montar,trocar,restaurar,serializar} from "./montagem";
import type {Questao} from "../treino/tipos";

const pool:Questao[]=Array.from({length:40},(_,i)=>({
  id:idDaQuestao("tea-2019",i+1),numero:i+1,tema:i<28?"A":"B",area:"Exemplo",subtema:"Tema",
  prova:{id:"tea-2019",nome:"TEA",modalidade:"tea",ano:2019,tipo:"objetiva",total:40,corrigidas:40,fonte:""},
  enunciado:"Texto "+i,alternativas:["Sim","Não"],gabarito:"A"
}));
const q=pool[0];
const edicao=montar(pool,"2027-01",10);
test("só objetivas do TEA e do TSA completas com resposta possível e texto único",()=>{
  expect(candidatas([q,{...q,enunciado:"  TEXTO   0",id:idDaQuestao("tea-2019",41),numero:41},
    {...pool[6],estado:"provavel",id:idDaQuestao("tea-2021",7),prova:{...q.prova,ano:2021,id:"tea-2021"}},
    {...pool[8],estado:"anulada"},{...pool[9],anulada:true},{...pool[10],formato:"discursiva"},
    {...pool[7],prova:{...q.prova,preliminar:true}},
    {...pool[1],gabarito:"C"},{...pool[2],gabarito:null},{...pool[3],alternativas:["","b"]},
    {...pool[4],prova:{...q.prova,tipo:"discursiva"}},{...pool[5],id:idDaQuestao("me2-2019",6),prova:{...q.prova,id:"me2-2019",modalidade:"me2"}}])).toEqual([q]);
});
test("sorteio reproduzível com cotas por tema e sem reposição",()=>{
  expect(montar([...pool].reverse(),"2027-01",10)).toEqual(edicao);
  expect(montar(pool,"2027-01",10,2)).not.toEqual(edicao);
  expect(edicao.itens.filter(q=>q.tema==="A")).toHaveLength(7);
  expect(new Set(edicao.itens).size).toBe(10);
  expect(()=>montar(pool,"2027-13",10)).toThrow();
  expect(()=>montar(pool,"2027-01",50)).toThrow();
});
test("troca só uma questão, mantém o tema e o arquivo não leva textos nem respostas",()=>{
  const nova=trocar(pool,edicao,0)!;
  expect(nova.itens[0].tema).toBe(edicao.itens[0].tema);
  expect(edicao.itens).not.toContain(nova.itens[0]);
  expect(nova.itens.slice(1)).toEqual(edicao.itens.slice(1));
  expect(trocar(edicao.itens,edicao,0)).toBeUndefined();
  const arquivo=serializar(nova);
  expect(arquivo).not.toContain("Texto");
  expect(arquivo).not.toContain("gabarito");
  expect(restaurar(pool,arquivo)).toEqual(nova);
});
test("rejeita duplicatas e questões retiradas do acervo",()=>{
  const arquivo=JSON.parse(serializar(edicao));
  expect(()=>restaurar([],JSON.stringify(arquivo))).toThrow();
  arquivo.ids[0]=arquivo.ids[1];
  expect(()=>restaurar(pool,JSON.stringify(arquivo))).toThrow();
});

import {calendario,conferirAgenda,sugerir} from "./agenda";
const agenda=sugerir("2027-01",10);
test("exporta horários de Brasília em UTC e mantém o calendário privado",()=>{
  expect(conferirAgenda(agenda,edicao.mes).ultimo).toBe("2027-01-07T19:40");
  const ics=calendario(agenda,edicao.mes,1,10);
  expect(ics).toContain("DTSTART:20270101T110000Z");
  expect(ics).toContain("DTEND:20270107T230000Z");
  expect(ics).toContain("CLASS:PRIVATE");
  expect(ics).not.toContain("tea-2019:");
});
test("restaura as datas sem aceitar campos estranhos no calendário",()=>{
  const rascunho=serializar({...edicao,agenda:{...agenda,extra:"privado"} as typeof agenda});
  expect(rascunho).not.toContain("privado");
  expect(restaurar(pool,rascunho)).toEqual({...edicao,agenda});
});
test("rejeita outro mês, data inexistente e duração incompatível",()=>{
  for(const patch of [{abre:"2027-02-01T08:00"},{fecha:"2027-02-29T12:00"},{minutos:0},{minutos:3.2},{fecha:"2027-01-01T08:19"}]){
    expect(()=>restaurar(pool,JSON.stringify({...JSON.parse(serializar(edicao)),agenda:{...agenda,...patch}}))).toThrow();
  }
});
