import {idDaQuestao} from "../identidade";
import { expect, test } from "vitest";
import type { Questao, Tentativa } from "../tipos";
import {
  DIA, acertoPorConfianca, calendario, compararPeriodos, constancia, contarRetencao, errosComCerteza, errosPendentes,
  estadoRetencao, eventosDe, incertas, inicioDe, intervalo, linhasAssuntos, niveisCalendario, numeros, porProva, porQuestao, serieEvolucao,
} from "./calculos";

// Quarta-feira, 15/07/2026, meio-dia em Brasília.
const agora = Date.parse("2026-07-15T15:00:00Z");
const prova = (id: string, tipo: "objetiva" | "externa" = "objetiva") => ({ id, nome: id, ano: 2019, tipo, total: 3, corrigidas: 3, fonte: "" });
const tea = {...prova("tea-2019"),modalidade:"tea" as const}, outra = prova("ufg-2020", "externa");
const ids={
  a:idDaQuestao(tea.id,1),b:idDaQuestao(tea.id,2),c:idDaQuestao(tea.id,3),d:idDaQuestao(tea.id,4),
  e:idDaQuestao(outra.id,1),f:idDaQuestao(outra.id,2),g:idDaQuestao(outra.id,3),
  h:idDaQuestao(outra.id,4),i:idDaQuestao(outra.id,5),x:idDaQuestao("ausente",1)
};
const questoes: Questao[] = [
  { id: ids.a, numero: 1, area: "Anestesiologia", tema: "Fisiologia", subtema: "Análise", prova: tea },
  { id: ids.b, numero: 2, area: "Anestesiologia", tema: "Fisiologia", subtema: "Exemplo C", prova: tea },
  { id: ids.c, numero: 3, area: "Anestesiologia", tema: "Farmacologia", subtema: "Exemplo B", prova: tea },
  { id: ids.d, numero: 4, area: "Anestesiologia", tema: "Sem classificação", subtema: "Sem subtema", prova: tea },
  { id: ids.e, numero: 1, area: "Anestesiologia", tema: "Farmacologia", subtema: "Exemplo B", prova: outra },
];
const mapa = new Map(questoes.map((q) => [q.id, q]));
const t = (id: string, certa: boolean | null, diasAtras: number, extra: Partial<Tentativa> = {}): Tentativa =>
  ({ id, certa, resposta: "A", segundos: 60, modo: "treino", data: agora - diasAtras * DIA, ...extra });
const ev = (lista: Tentativa[]) => eventosDe(lista, mapa);

test("a primeira resposta de cada questão é marcada uma vez, em ordem de data", () => {
  const e = ev([t(ids.a, true, 1), t(ids.a, false, 9), t(ids.x, true, 2), t(ids.b, null, 3)]);
  expect(e.map((x) => [x.id, x.primeira])).toEqual([[ids.a, true], [ids.b, true], [ids.a, false]]);
  expect(e[0]).toMatchObject({ tema: "Fisiologia", assunto: "Análise", prova: "tea-2019", confianca: "seguro" });
});

test("margem de Wilson: larga com poucas respostas, estreita com muitas", () => {
  expect(intervalo(0, 0)).toEqual([0, 1]);
  const [a, b] = intervalo(3, 4), [c, d] = intervalo(300, 400);
  expect(b - a).toBeGreaterThan(0.4);
  expect(d - c).toBeLessThan(0.1);
  expect(c).toBeLessThan(0.75); expect(d).toBeGreaterThan(0.75);
});

test("semana começa na segunda e mês no dia 1, em dias de Brasília", () => {
  expect(inicioDe("2026-07-15", "semana")).toBe("2026-07-13");
  expect(inicioDe("2026-07-19", "semana")).toBe("2026-07-13");
  expect(inicioDe("2026-07-15", "mes")).toBe("2026-07-01");
});

test("evolução separa novas de revisões e ignora respostas sem correção", () => {
  const e = ev([t(ids.a, false, 20), t(ids.a, true, 1), t(ids.b, true, 1), t(ids.c, null, 1)]);
  const semanas = serieEvolucao(e, "semana", 4, agora);
  expect(semanas).toHaveLength(4);
  expect(semanas[3]).toMatchObject({ chave: "2026-07-13", novas: { n: 1, certas: 1 }, revisoes: { n: 1, certas: 1 } });
  expect(semanas[0]).toMatchObject({ chave: "2026-06-22", novas: { n: 1, certas: 0 } });
  const meses = serieEvolucao(e, "mes", 14, agora);
  expect(meses[0].chave).toBe("2025-06-01");
  expect(meses[13].chave).toBe("2026-07-01");
});

test("comparação de períodos só dá diferença com dez respostas de primeira em cada lado", () => {
  const poucos = compararPeriodos(ev([t(ids.a, true, 1), t(ids.b, false, 10)]), 7, agora);
  expect(poucos.diferenca).toBeNull();
  expect(poucos.atual).toMatchObject({ n: 1, novas: 1, revisoes: 0, acerto: 1 });
  expect(poucos.anterior).toMatchObject({ n: 1, acerto: 0 });
});

test("estados de retenção", () => {
  const e = (lista: Array<[boolean | null, number]>) => estadoRetencao(lista.map(([correta, dias]) => ({ correta, em: agora - dias * DIA })));
  expect(e([[true, 3]])).toBe("nunca_errou");
  expect(e([[false, 3], [null, 2]])).toBe("erro_novo");
  expect(e([[false, 3], [true, 1]])).toBe("recuperada");
  expect(e([[false, 20], [true, 5]])).toBe("consolidada");
  expect(e([[false, 20], [true, 5], [false, 1]])).toBe("reincidente");
});

test("erros em aberto, erros com certeza e incertas olham a última resposta", () => {
  const q = porQuestao(ev([
    t(ids.a, false, 5, { confianca: "seguro" }), t(ids.b, false, 5, { modo: "simulado" }), t(ids.c, false, 9, { confianca: "seguro" }), t(ids.c, true, 1, { confianca: "duvida" }),
    t(ids.e, true, 2, { confianca: "chute" }),
  ]));
  expect(errosPendentes(q).sort()).toEqual([ids.a, ids.b]);
  expect(errosComCerteza(q)).toEqual([ids.a]);
  expect(incertas(q).sort()).toEqual([ids.c, ids.e]);
  expect(contarRetencao(q)).toMatchObject({ erradas: 3, conta: { erro_novo: 2, consolidada: 1, nunca_errou: 1 } });
  const conf = acertoPorConfianca([...q.values()].flat());
  expect(conf.seguro).toEqual({ certas: 0, total: 2 });
  expect(conf.duvida).toEqual({ certas: 1, total: 1 });
});

test("áreas: acerto de primeira, incidência só das classificadas da SBA e erros a refazer", () => {
  const todos = ev([t(ids.a, false, 40), t(ids.a, true, 2), t(ids.b, false, 3), t(ids.e, true, 3), t(ids.d, false, 3)]);
  const { temas, assuntos } = linhasAssuntos(questoes, todos, todos, agora);
  const neo = temas.find((l) => l.nome === "Fisiologia")!, cardio = temas.find((l) => l.nome === "Farmacologia")!, sem = temas.find((l) => l.nome === "Sem classificação")!;
  expect(neo).toMatchObject({ incidencia: 2, noAcervo: 2, respondidas: 2, n: 2, certas: 0, pendentes: [ids.b] });
  expect(cardio).toMatchObject({ incidencia: 1, noAcervo: 2, respondidas: 1, n: 1, certas: 1, pendentes: [] });
  expect(sem).toMatchObject({ incidencia: 0, prioridade: 0 });
  expect(neo.prioridade).toBeGreaterThan(cardio.prioridade);
  expect(assuntos.find((l) => l.nome === "Exemplo B")).toMatchObject({ tema: "Farmacologia", noAcervo: 2, incidencia: 1 });
});

test("calendário cobre os últimos dias e os níveis seguem os quartis", () => {
  const dias = calendario(ev([t(ids.a, true, 0), t(ids.b, false, 0), t(ids.c, null, 2), t(ids.a, true, 400)]), 7, agora);
  expect(dias).toHaveLength(7);
  expect(dias[6]).toMatchObject({ chave: "2026-07-15", n: 2, certas: 1, corrigidas: 2, novas: 1, revisoes: 1, segundos: 120 });
  expect(dias[4]).toMatchObject({ n: 1, corrigidas: 0 });
  const nivel = niveisCalendario(dias);
  expect(nivel(0)).toBe(0); expect(nivel(1)).toBe(1); expect(nivel(2)).toBe(2); expect(nivel(3)).toBe(4);
});

test("números: recuperação, acervo visto e tempo médio só com respostas cronometradas", () => {
  const todos = ev([t(ids.a, false, 9, { segundos: 100 }), t(ids.a, true, 1, { segundos: 40 }), t(ids.b, false, 1, { segundos: 0 }), t(ids.c, null, 1)]);
  const n = numeros(todos, todos, 5, agora);
  expect(n).toMatchObject({ total: 3, certas: 1, respostas: 4, distintas: 3, comErro: 2, recuperadas: 1, vistas: 3, acervo: 5, dias28: 2, respostas28: 4 });
  expect(n.primeiras).toEqual({ total: 2, certas: 0 });
  expect(n.repetidas).toEqual({ total: 1, certas: 1 });
  expect(n.tempo.media).toBeCloseTo(200 / 3);
  expect(n.tempo.certas).toBe(40);
  expect(n.tempo.simulado).toBeNull();
});

test("por prova: só cadernos com resposta no período", () => {
  const todos = ev([t(ids.a, true, 50), t(ids.e, false, 1)]);
  const lista = porProva(questoes, todos.filter((e) => e.em > agora - 7 * DIA), todos);
  expect(lista).toHaveLength(1);
  expect(lista[0]).toMatchObject({ id: "ufg-2020", vistas: 1, total: 1, respostas: 1, certas: 0 });
});

test("constância: folga sem estudo não pesa e hoje só conta depois de cumprido", () => {
  const cinco = (dias: number) => [ids.a, ids.b, ids.c, ids.d, ids.e].map((id) => t(id, true, dias));
  const c = constancia(ev([...cinco(1), t(ids.a, true, 2), t(ids.a, true, 0)]), 5, [0, 6], agora);
  expect(c.ultimos).toHaveLength(14);
  expect(c.ultimos[13]).toMatchObject({ chave: "2026-07-15", estado: "parcial", hoje: true });
  expect(c.ultimos[12].estado).toBe("cumprido");
  expect(c.ultimos[11].estado).toBe("parcial");
  expect(c.ultimos.filter((d) => d.estado === "folga")).toHaveLength(4);
  expect(c).toMatchObject({ cumpridos: 1, validos: 9, aderencia: 11 });
});

test("separa acertar a repetição e acertar uma inédita do assunto no período",()=>{
  const todos=ev([t(ids.c,false,6),t(ids.c,true,4),t(ids.a,true,3),t(ids.e,true,2),t(ids.e,true,1)]);
  expect(numeros(todos.slice(1,3),todos,5,agora).novasAposErro).toEqual({certas:0,total:0});
  expect(numeros(todos.slice(3),todos,5,agora).novasAposErro).toEqual({certas:1,total:1});
  expect(numeros(todos,todos,5,agora).recuperadas).toBe(1);
});

test("uma repetição entre edições, nota estimada ou resposta simultânea não mede recuperação",()=>{
  const banco=new Map(mapa);
  banco.set(ids.c,{...mapa.get(ids.c)!,equivalente:"grupo"});
  banco.set(ids.e,{...mapa.get(ids.e)!,equivalente:"grupo"});
  banco.set(ids.f,{...mapa.get(ids.e)!,id:ids.f,numero:2,provavel:"B"});
  banco.set(ids.g,{...mapa.get(ids.e)!,id:ids.g,numero:3});
  banco.set(ids.h,{...mapa.get(ids.e)!,id:ids.h,numero:4});
  banco.set(ids.i,{...mapa.get(ids.e)!,id:ids.i,numero:5});
  const todos=eventosDe([t(ids.c,false,6),t(ids.g,true,6),t(ids.e,true,5),t(ids.f,true,4),t(ids.h,false,3),t(ids.i,true,2)],banco);
  expect(todos.filter(x=>x.novaAposErro).map(x=>x.id)).toEqual([ids.h,ids.i]);
  expect(numeros(todos,todos,8,agora).novasAposErro).toEqual({certas:1,total:2});
});

test("o próximo assunto usa o período mas exclui do treino tudo que já foi visto",async()=>{
  const {proximoAssunto}=await import("./calculos");
  const criar=(ano:number,extra:Partial<Questao>={}):Questao=>{
    const prova=extra.prova??{...tea,id:"tea-"+ano,ano};
    return {...questoes[0],id:idDaQuestao(prova.id,1),gabarito:"A",prova,...extra};
  };
  const banco=[criar(2016),criar(2019),criar(2017),criar(2018),
    criar(2021,{estado:"preliminar"}),criar(2024,{gabarito:null,provavel:"A"}),criar(2023,{gabarito:null}),
    criar(2018,{prova:outra}),criar(2015,{prova:{...tea,id:"tea-2015",ano:2015,preliminar:true}}),
    criar(2022,{estado:"anulada"})];
  const indice=new Map(banco.map(q=>[q.id,q]));
  const todos=eventosDe([t(banco[1].id,true,40),t(banco[0].id,false,3),t(banco[0].id,true,2)],indice);
  const historico=porQuestao(todos);
  const linhas=linhasAssuntos(banco,todos,todos.slice(1),agora);
  const sugestao=proximoAssunto(linhas.assuntos,indice,historico);
  expect(sugestao?.linha).toMatchObject({n:1,certas:0,nome:"Análise"});
  expect(sugestao?.questoes.map(q=>q.id)).toEqual([idDaQuestao("tea-2018",1),idDaQuestao("tea-2017",1)]);
  expect(proximoAssunto(linhasAssuntos(banco,todos,[],agora).assuntos,indice,historico)).toBeNull();
  expect(proximoAssunto(linhas.assuntos,new Map(),historico)).toBeNull();
});

test("a recomendação evita temas genéricos e limita a prévia a cinco questões",async()=>{
  const {proximoAssunto}=await import("./calculos");
  const banco=Array.from({length:8},(_,i)=>({...questoes[0],id:idDaQuestao(tea.id,i+1),numero:i+1,gabarito:"B"}));
  const indice=new Map(banco.map(q=>[q.id,q]));
  const todos=eventosDe([t(banco[0].id,false,2)],indice);
  const [l]=linhasAssuntos(banco,todos,todos,agora).assuntos;
  const alternativas=[{...l,nome:"Sem subtema",prioridade:100},{...l,certas:l.n,prioridade:100},l];
  const sugestao=proximoAssunto(alternativas,indice,porQuestao(todos));
  expect(sugestao?.linha).toBe(l);
  expect(sugestao?.questoes.map(q=>q.numero)).toEqual([2,3,4,5,6]);
});

test("anulação posterior preserva o estudo sem computar notas antigas nem gerar revisão por erro",()=>{
  const indice=new Map(mapa);
  indice.set(ids.a,{...mapa.get(ids.a)!,estado:"anulada"});
  indice.set(ids.b,{...mapa.get(ids.b)!,anulada:true});
  const eventos=eventosDe([t(ids.a,false,3),t(ids.b,true,2)],indice);
  expect(eventos.map(e=>e.correta)).toEqual([null,null]);
  expect(eventos.map(e=>e.segundos)).toEqual([60,60]);
  expect(errosPendentes(porQuestao(eventos))).toEqual([]);
});

test("autoavaliação discursiva de concurso não resolve a pendência objetiva do assunto",()=>{
  const indice=new Map(mapa);
  const a=mapa.get(ids.a)!;
  indice.set(ids.b,{...a,id:ids.b,numero:2,formato:"discursiva",prova:outra});
  const eventos=eventosDe([t(ids.a,false,3),t(ids.b,true,2)],indice);
  expect(eventos[1].correta).toBe(true);
  expect(eventos[1].novaAposErro).toBeFalsy();
});
