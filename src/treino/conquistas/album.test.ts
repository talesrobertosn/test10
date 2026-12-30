import {describe,it,expect,beforeEach,vi} from "vitest";
import {FAMILIAS,emQuestao,lerAlbum,lerGuardado,nivelDe,ordenarPendentes,reconciliar} from "./album";
import {TEMAS_COM_EMBLEMA,calcular} from "./motor";
import {ehArea} from "../temas/areas";
import {normalizarPerfil} from "../minha/perfil";
import type {Dados,Questao,Tentativa} from "../tipos";

const agora=Date.parse("2026-12-21T15:00:00Z");
const prova={id:"p",nome:"P",ano:2026,tipo:"objetiva" as const,total:3,corrigidas:3,fonte:""};
const q=(n:number,tema:string):Questao=>({id:"p:"+n,prova,numero:n,gabarito:"A",area:"Anestesiologia",tema,subtema:""});
const t=(id:string,certa=true,data=agora-1000):Tentativa=>({id,data,modo:"treino",certa,resposta:certa?"A":"B",segundos:30});
const dados=(historico:Tentativa[]):Dados=>({historico,notas:{},favoritas:[]});

describe("Armário de emblemas",()=>{
  it("cada um dos 96 emblemas ilustrados tem regra e pertence a uma só família",()=>{
    const ids=calcular(dados([]),[],[],agora).emblemas.map(e=>e.id).sort((a,b)=>a-b);
    expect(ids).toEqual(Array.from({length:96},(_,i)=>i+1));
    expect(FAMILIAS.flatMap(f=>[...f.ids]).sort((a,b)=>a-b)).toEqual(ids);
  });
  it("cada grande tema da especialidade tem o seu emblema, com 50 questões diferentes",()=>{
    expect(TEMAS_COM_EMBLEMA).toHaveLength(10);
    expect(TEMAS_COM_EMBLEMA.every(ehArea)).toBe(true);
    const questoes=Array.from({length:60},(_,i)=>q(i+1,"Dor")),h=questoes.slice(0,50).map(x=>t(x.id));
    const v=(h:Tentativa[],n:number)=>calcular(dados(h),questoes,[],agora).emblemas.find(e=>e.id===n)!;
    expect(v(h,57)).toMatchObject({nome:"Dor",ganhou:true});
    expect(v([...h.slice(0,49),h[0]],57)).toMatchObject({valor:49,ganhou:false});
    expect(v(h,49).valor).toBe(0);
  });
  it("série de acertos, erros corrigidos e cartões contam o que foi feito",()=>{
    const id=(n:number)=>"p:"+n,questoes=Array.from({length:30},(_,i)=>q(i+1,"Farmacologia"));
    const erros=questoes.map((x,i)=>t(x.id,false,agora-90000+i)),acertos=questoes.slice(0,25).map((x,i)=>t(x.id,true,agora-50000+i));
    const v=(h:Tentativa[],n:number,extra={})=>calcular(dados(h),questoes,[],agora,false,extra).emblemas.find(e=>e.id===n)!;
    expect(v(acertos,30).valor).toBe(0);
    expect(v([...erros,...acertos],30)).toMatchObject({valor:25,ganhou:true});
    expect(v([...erros,t(id(1)),t(id(1))],30).valor).toBe(1);
    expect(v([...acertos.slice(0,9),t(id(30),false,agora-40000),t(id(1),true,agora-39000)],29)).toMatchObject({valor:9,ganhou:false});
    expect(v([...erros,...acertos],33)).toMatchObject({valor:55,ganhou:true});
    expect(v([],18,{cartoes:10}).ganhou).toBe(true);
  });
  it("volta, semana cheia, dúvida esclarecida, memória e variedade seguem o que foi respondido",()=>{
    const DIA=86400000,temas=["Farmacologia","Fisiologia","Dor","Via aérea e ventilação","Anestesia regional"],questoes=Array.from({length:120},(_,i)=>q(i+1,temas[i%5]));
    const v=(h:Tentativa[],n:number)=>calcular(dados(h),questoes,[],agora).emblemas.find(e=>e.id===n)!;
    const cinco=questoes.slice(0,5).map(x=>t(x.id));
    expect(v(cinco,37).ganhou).toBe(true);expect(v(cinco.slice(0,4),37).valor).toBe(4);
    expect(v([t("p:1",true,agora-15*DIA),t("p:2")],39).ganhou).toBe(true);
    expect(v([t("p:1",true,agora-13*DIA),t("p:2")],39).ganhou).toBe(false);
    const semana=questoes.slice(0,100).map((x,i)=>t(x.id,true,agora-(i%7)*DIA-1000));
    expect(v(semana,41)).toMatchObject({valor:100,ganhou:true});
    expect(v(questoes.slice(0,100).map((x,i)=>t(x.id,true,agora-(i%8)*DIA-1000)),41).ganhou).toBe(false);
    const duvida={...t("p:1",false,agora-5000),confianca:"duvida" as const};
    expect(v([duvida,t("p:1")],42).valor).toBe(1);expect(v([duvida,t("p:1",false)],42).valor).toBe(0);
    expect(v([t("p:1",true,agora-31*DIA),t("p:1")],45).valor).toBe(1);
    expect(v([t("p:1",true,agora-31*DIA),t("p:1",false,agora-DIA),t("p:1")],45).valor).toBe(0);
    expect(v([t("p:1",true,agora-5000),t("p:1")],46).valor).toBe(1);
  });
  it("a nota do simulado pede 20 questões e ignora anulada e discursiva",()=>{
    const questoes=Array.from({length:22},(_,i)=>({...q(i+1,"Farmacologia"),gabarito:i<20?"A":i===20?"ANULADA":""}));
    const sessao=(certas:number,n=22)=>{const ids=questoes.slice(0,n).map(x=>x.id);
      return {rodada:{chave:"a",inicio:agora,ids,modo:"simulado" as const,titulo:"S"},estado:{pos:0,fim:true,limite:0,decorrido:1,inicio:agora,pausada:false,assinatura:"simulado:"+ids.join("|"),
        itens:Object.fromEntries(ids.map((x,i)=>[x,{valor:i<certas?"A":"B"}]))}}};
    const v=(...a:Parameters<typeof sessao>)=>calcular(dados([]),questoes,[sessao(...a)],agora).emblemas.find(e=>e.id===34)!;
    expect(v(14)).toMatchObject({valor:70,ganhou:true});
    expect(v(13).ganhou).toBe(false);
    expect(v(19,19).valor).toBe(0);
  });
  it("leituras, área concluída e banco do cronograma vêm de dados reais",()=>{
    const questoes=[q(1,"Farmacologia"),q(2,"Farmacologia"),q(3,"Fisiologia")];
    const a=calcular(dados([t("p:1"),t("p:2",false)]),questoes,[],agora,false,{lidos:1,banco:{vistos:2,total:3}});
    const ganhou=(id:number)=>a.emblemas.find(e=>e.id===id)!.ganhou;
    expect(ganhou(5)).toBe(true);
    expect(ganhou(7)).toBe(false);
    expect(ganhou(8)).toBe(true);
    expect(ganhou(20)).toBe(false);
    expect(a.numeros).toMatchObject({respondidas:2,respostas:2,acerto:50,dias:1,segundos:60,temas:1,totalTemas:2});
  });
  it("repetir a mesma questão não conclui a área",()=>{
    const a=calcular(dados([t("p:1"),t("p:1",true,agora-500)]),[q(1,"Farmacologia"),q(2,"Farmacologia")],[],agora);
    expect(a.emblemas.find(e=>e.id===8)).toMatchObject({valor:50,meta:100,ganhou:false});
  });
});

describe("Conquistas guardadas e avisos",()=>{
  it("importa o passado em silêncio e avisa cada emblema novo uma vez",()=>{
    const primeiro=reconciliar(null,[1,3],agora);
    expect(primeiro).toEqual({ganhas:{1:0,3:0},pendentes:[],avisos:true});
    const depois=reconciliar(primeiro,[1,3,13,2],agora);
    expect(depois.pendentes).toEqual([13,2]);
    expect(depois.ganhas[13]).toBe(agora);
    expect(reconciliar({...depois,pendentes:[]},[1,3,13,2],agora+1).pendentes).toEqual([]);
  });
  it("não perde o que já foi ganho quando a regra deixa de valer",()=>{
    const g=reconciliar(reconciliar(null,[12],agora),[],agora+1);
    expect(Object.keys(g.ganhas)).toEqual(["12"]);
  });
  it("com os avisos desligados nada fica na fila",()=>{
    const g=reconciliar({ganhas:{},pendentes:[],avisos:false},[1],agora);
    expect(g.pendentes).toEqual([]);
    expect(g.ganhas[1]).toBe(agora);
  });
  it("mostra o mais raro primeiro e recusa registro estragado",()=>{
    expect(ordenarPendentes([1,20,2])).toEqual([20,2,1]);
    expect(nivelDe(20)).toBe("lendario");
    expect(lerGuardado({ganhas:[1]})).toBeNull();
    expect(lerGuardado({ganhas:{1:5,x:2},pendentes:[1,9,"a"]})).toEqual({ganhas:{1:5},pendentes:[1],avisos:true});
  });
});

describe("Emblemas de 73 a 96",()=>{
  const DIA=86400000;
  const caderno=(id:string,n:number,extra:Partial<Questao["prova"]>={},tema="Farmacologia")=>
    Array.from({length:n},(_,i):Questao=>({...q(i+1,tema),id:id+":"+(i+1),prova:{...prova,id,...extra}}));
  const v=(h:Tentativa[],questoes:Questao[],n:number,d:Partial<Dados>={})=>
    calcular({...dados(h),...d},questoes,[],agora).emblemas.find(e=>e.id===n)!;
  it("cada um tem arte, nome único e começa bloqueado",()=>{
    const todos=calcular(dados([]),[],[],agora).emblemas,arte=Object.keys(import.meta.glob("../../arte/emblemas/*.webp"));
    for(const e of todos)expect(arte,e.nome).toContain(`../../arte/emblemas/${String(e.id).padStart(2,"0")}.webp`);
    expect(new Set(todos.map(e=>e.nome)).size).toBe(todos.length);
    expect(todos.filter(e=>e.id>72).every(e=>!e.ganhou&&e.valor===0)).toBe(true);
  });
  it("provas inteiras, anos, degraus, bancas e formatos contam questões diferentes",()=>{
    const a=caderno("a",2),h=a.map(x=>t(x.id));
    expect(v(h,a,81).ganhou).toBe(true);
    expect(v(h.slice(1),a,81).ganhou).toBe(false);
    const anos=Array.from({length:10},(_,i)=>caderno("p"+i,1,{ano:2016+i})[0]);
    expect(v(anos.map(x=>t(x.id)),anos,84).ganhou).toBe(true);
    expect(v(anos.map(x=>t(x.id)),anos,82).ganhou).toBe(true);
    const me=["me1","me2","me3"].flatMap(m=>caderno(m,60,{modalidade:m as "me1"}));
    expect(v(me.map(x=>t(x.id)),me,85)).toMatchObject({valor:150,ganhou:true});
    const tea=caderno("tea",100,{modalidade:"tea"}).map(x=>({...x,formato:"vf" as const}));
    expect(v(tea.map(x=>t(x.id)),tea,86).ganhou).toBe(true);
    expect(v(tea.map(x=>t(x.id)),tea,89).valor).toBe(100);
    expect(v(tea.map(x=>t(x.id)),tea,87).valor).toBe(0);
  });
  it("horários, fins de semana, meses e dias firmes usam o dia de São Paulo",()=>{
    const as=(dia:string,hora:string)=>t("p:1",true,Date.parse(dia+"T"+hora+":00:00-03:00"));
    expect(v([as("2026-12-01","02")],[],73).valor).toBe(1);
    expect(v([as("2026-12-01","08"),as("2026-12-01","20"),as("2026-12-02","08")],[],76).valor).toBe(1);
    expect(v([as("2026-12-19","09"),as("2026-12-20","23"),as("2026-12-18","23")],[],77).valor).toBe(2);
    expect(v([1,2,3,4,5,6].map(m=>as("2026-0"+m+"-10","09")),[],78).ganhou).toBe(true);
    const firme=Array.from({length:7},(_,d)=>Array.from({length:20},(_,i)=>t("p:"+i,i<14,agora-d*DIA-1000-i))).flat();
    expect(v(firme,[],90).ganhou).toBe(true);
    expect(v(firme.slice(1),[],90).valor).toBe(6);
  });
  it("confiança, favoritas, notas e acertos diferentes",()=>{
    expect(v([{...t("p:1"),confianca:"seguro"},{...t("p:2"),confianca:"duvida"}],[],92).valor).toBe(1);
    expect(v([],[],94,{favoritas:["a","b","a"]}).valor).toBe(2);
    expect(v([],[],93,{notas:{a:"x",b:" "}}).valor).toBe(1);
    expect(v([t("p:1"),t("p:1"),t("p:2",false)],[],96).valor).toBe(1);
  });
  it("o ranking só recebe o que o servidor aceita, e o armário guarda tudo",()=>{
    const salvo={ganhas:{5:1,81:2},pendentes:[81],avisos:true};
    expect(lerAlbum(salvo)).toEqual(salvo);
    expect(lerGuardado(salvo)).toEqual({ganhas:{5:1},pendentes:[],avisos:true});
  });
});

describe("Nunca durante uma questão",()=>{
  const guardado=new Map<string,string>();
  beforeEach(()=>{
    guardado.clear();
    vi.stubGlobal("localStorage",{getItem:(k:string)=>guardado.get(k)??null,setItem:(k:string,v:string)=>guardado.set(k,v)});
  });
  it("bloqueia sessão aberta ou recém-criada e libera o resultado",()=>{
    expect(emQuestao("#/sessao/abc")).toBe(true);
    guardado.set("anestesio-sessao:abc",JSON.stringify({fim:false}));
    expect(emQuestao("#/sessao/abc")).toBe(true);
    guardado.set("anestesio-sessao:abc",JSON.stringify({fim:true}));
    expect(emQuestao("#/sessao/abc")).toBe(false);
    expect(emQuestao("#/treinar/tea-2024")).toBe(true);
    guardado.set("anestesio-sessao:prova-tea-2024",JSON.stringify({fim:true}));
    expect(emQuestao("#/treinar/tea-2024")).toBe(false);
  });
  it("libera as páginas sem questão",()=>{
    for(const h of ["#/minha-pagina","#/conquistas/12","#/treinar","#/treinar/provas","#/treinar/historico","#/desempenho"])expect(emQuestao(h)).toBe(false);
  });
});

describe("Ficha do aluno",()=>{
  it("aceita só texto curto e opções conhecidas",()=>{
    expect(normalizarPerfil({nome:"  Ana   Luísa ",etapa:"Anestesiologista",prova:"inventada",email:"x"})).toEqual({nome:"Ana Luísa",etapa:"Anestesiologista",prova:""});
    expect(normalizarPerfil(null)).toEqual({nome:"",etapa:"",prova:""});
    expect(normalizarPerfil({nome:"a".repeat(80)}).nome).toHaveLength(40);
  });
});
