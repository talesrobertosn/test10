import {idDaQuestao} from "./identidade";
import {expect,test} from "vitest";
import {catalogar} from "../paginas/Provas";
import {confirmar,juntarNotas,pontuar} from "./sessao/motor";
import {dadosReais} from "./provaReal";
import {eventosDe,porProva} from "./desempenho/calculos";
import {registros} from "./historico";
import type {Questao} from "./tipos";

const q:Questao={id:idDaQuestao("tea-2024",1),numero:1,prova:{id:"tea-2024",modalidade:"tea",tipo:"objetiva",ano:2024,nome:"TEA",total:1,corrigidas:0,fonte:""},
  area:"",tema:"",subtema:"",gabarito:null,provavel:"B",comentada:true};
test("Correção provável orienta a revisão sem somar pontos no desempenho",()=>{
  expect(pontuar({...q,provavel:undefined,destaque:"B"},"B")).toBeNull();
  expect(pontuar({...q,gabarito:"A"},"B")).toBe(false);
  expect(dadosReais(q,{[q.id]:{B:80}})).toBeNull();
  const dados={historico:[confirmar(q,{valor:"A"},"treino",1)],notas:{},favoritas:[]};
  expect(catalogar([q],dados)[0]).toMatchObject({erros:[q.id],estados:["Sem gabarito publicado","Resposta provável","Comentada"]});
  dados.historico.push(confirmar(q,{valor:"B"},"treino",2));
  expect(catalogar([q],dados)[0].erros).toEqual([]);
  const ev=eventosDe(dados.historico,new Map([[q.id,q]]));
  expect(porProva([q],ev,ev)[0]).toMatchObject({provavel:true,certas:0,total:0,respostas:2});
});
test("A discursiva só fecha com todos os itens e uma avaliação parcial antecipa a revisão",()=>{
  expect(juntarNotas({0:"certa"},2)).toBeUndefined();
  const d={...q,prova:{...q.prova,tipo:"discursiva" as const},provavel:undefined};
  const avaliar=(notas:Parameters<typeof juntarNotas>[0])=>confirmar(d,{avaliacao:juntarNotas(notas,2)},"treino",100);
  const parcial=avaliar({0:"certa",1:"errada"});
  expect(parcial).toMatchObject({certa:true,confianca:"duvida"});
  expect(avaliar({0:"errada",1:"errada"}).certa).toBe(false);
  const certa=avaliar({0:"certa",1:"certa"});
  const registro=(t:typeof certa)=>registros({historico:[t],notas:{},favoritas:[]})[d.id];
  expect(registro(parcial).proximaRevisao!).toBeLessThan(registro(certa).proximaRevisao!);
});

test("A prévia descreve as fontes sem revelar o tamanho do banco e a nota exclui estimativas",async()=>{
  const {resumoChaves}=await import("./chaves");
  const {montarResultado}=await import("./sessao/calculosDaSessao");
  const oficial={...q,id:idDaQuestao(q.prova.id,2),numero:2,gabarito:"B"};
  const provisoria={...q,id:idDaQuestao(q.prova.id,3),numero:3,gabarito:"B",estado:"preliminar" as const};
  const sem={...q,id:idDaQuestao(q.prova.id,4),numero:4,provavel:undefined};
  const lista=[q,oficial,provisoria,sem];
  const ids=lista.map(x=>x.id);
  const mapa=new Map(lista.map(x=>[x.id,x]));
  expect(resumoChaves(ids,mapa,false)).toBe("Resposta provável · Gabarito da banca · Gabarito preliminar da banca · Sem gabarito");
  expect(resumoChaves(ids,mapa)).toContain("Gabarito preliminar da banca (1)");
  const r=montarResultado(lista,Object.fromEntries(ids.map(id=>[id,{valor:"B"}])),true);
  expect(r.respondidas).toHaveLength(4);
  expect(r.validas.map(l=>l.q.id)).toEqual([oficial.id]);
  expect(r.certas).toHaveLength(1);
});

test("a busca por caderno combina termos, ano e tipo sem depender de acentos ou da ordem",async()=>{
  const {buscarProvas}=await import("../paginas/Provas");
  const externa={...q,id:idDaQuestao("sp",1),prova:{...q.prova,id:"sp",modalidade:"concurso" as const,nome:"São José · Anestesiologia",tipo:"externa" as const}};
  const lista=catalogar([q,externa],{notas:{},favoritas:[],historico:[]});
  expect(buscarProvas(lista,"2024 jose SAO").map(x=>x.p.id)).toEqual(["sp"]);
  expect(buscarProvas(lista,"TEA 2024").map(x=>x.p.id)).toEqual(["tea-2024"]);
  expect(buscarProvas(lista,"2022")).toHaveLength(0);
});
