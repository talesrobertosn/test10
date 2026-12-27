import {idDaQuestao} from "./identidade";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {afterEach,expect,test,vi} from "vitest";
const catalogo=["me1","me2","me3","tea","tsa","concurso"].map((modalidade,i)=>({id:modalidade+"-2019",modalidade,nome:modalidade.toUpperCase(),ano:2019,tipo:i===5?"externa":"objetiva",colecao:"trimestral",total:12345,corrigidas:12345,fonte:""}));
import {resumosDeExemplo as resumos} from "../biblioteca/resumosDeExemplo";
import {Provas} from "../paginas/Provas";
import {ProvasPorObjetivo} from "../inicio/ProvasPorObjetivo";
import {Colecoes} from "../inicio/Colecoes";
import {FaltaPorTema} from "./cronograma/Graficos";
import {Filtros} from "./Filtros";
import {TemasVisitante} from "./temas/TemasVisitante";
import {PaginaDesempenho} from "./desempenho/Pagina";
import {Catalogo} from "../biblioteca/Estante";
import {montar} from "../biblioteca/dados";
import type {Questao} from "./tipos";

vi.mock("../inicio/livros",()=>({livros:[{id:"neo",area:"Farmacologia",titulo:"Tema de exemplo",minutos:5}]}));
vi.mock("../inicio/dados",()=>({usarCatalogo:()=>catalogo}));
vi.mock("../componentes/Turma",()=>({useTurma:()=>({guia:"azul"})}));
vi.mock("../componentes/Passeio",()=>({Passeio:()=>null}));
vi.mock("../rota",async()=>({...await vi.importActual<object>("../rota"),lerConsulta:()=>new URLSearchParams("edicao=tea-2019&n=todas&ordem=prova")}));

// O catálogo muda a cada publicação. Inclui números sem separador e com separador de milhar.
test("textos públicos, metadados e telas não anunciam o tamanho do acervo",()=>{
  const fontes=import.meta.glob<string>(["../**/*.{tsx,ts}","!../**/*.test.ts","../../index.html",
    "../../scripts/sitePublico.ts","../../scripts/blog/*.ts"],{query:"?raw",import:"default",eager:true});
  const soma=(tipo?:string)=>catalogo.reduce((s,p)=>!tipo||p.tipo===tipo?s+p.total:s,0);
  for(const n of [soma(),soma("objetiva")]){
    const numero=String(n).replace(/(?=\d{3}$)/,"[.\\s,]?");
    const anuncio=new RegExp("\\b"+numero+"\\b","u");
    expect(Object.keys(fontes).length).toBeGreaterThan(10);
    expect(Object.keys(fontes).filter(k=>anuncio.test(fontes[k]))).toEqual([]);
  }
});

// Dois cadernos distinguem o tamanho de uma prova do total do acervo.
const total=137;
const prova={id:"tea-2019",modalidade:"tea" as const,nome:"TEA 2019",ano:2019,tipo:"objetiva" as const,total,corrigidas:total,fonte:""};
const questoes:Questao[]=[61,76].flatMap((n,i)=>{
  const p={...prova,id:"tea-"+(2019-i),nome:"TEA "+(2019-i),ano:2019-i,total:n,corrigidas:n};
  return Array.from({length:n},(_,j)=>({prova:p,id:idDaQuestao(p.id,j+1),numero:j+1,
    gabarito:"A",alternativas:["a","b"],area:"Anestesiologia",tema:"Farmacologia",subtema:"Tema de exemplo"}));
});
afterEach(()=>{vi.unstubAllGlobals()});
test.each(["visitante","aluno"])("%s não vê o total em cadernos, filtros, desempenho ou resumos, inclusive nos rótulos acessíveis",perfil=>{
  // Sem servidor configurado, o modo local dá acesso às funções de aluno.
  if(perfil==="visitante") vi.stubGlobal("__CONTA_PED__",{url:"https://teste.invalid"});
  const dados={historico:[],favoritas:[],notas:{}};
  const historico=[{id:questoes[0].id,resposta:"A",certa:true,data:Date.now(),segundos:45,modo:"treino" as const}];
  const livros=montar([{id:"neo",titulo:"Farmacologia",area:"Farmacologia",texto:""}]).map(({aprofundamento,...livro})=>({
    ...livro,arquivo:"exemplo.json",abertura:{partes:0,blocos:0,previa:{fechadas:0,fracao:0,continuar:""}}
  }));
  for(const tela of [
    createElement(Provas,{questoes,dados,iniciar:()=>{}}),
    createElement(Filtros,{dados,questoes,iniciar:()=>{}}),
    createElement(PaginaDesempenho,{dados:{...dados,historico},questoes,iniciar:()=>{}}),
    createElement(Catalogo,{livros,filtrados:livros,ativos:true,area:"",busca:"",leituraDe:()=>undefined,favoritos:[],
      questoes:()=>perfil==="aluno"?total:0,erros:[],aoArea:()=>{},aoLimpar:()=>{},aoLista:()=>{},aoAbrir:()=>{}})
  ]){
    const html=renderToStaticMarkup(tela);
    const texto=html.replace(/<[^>]+>/g," ")+" "+(html.match(/(?:title|aria-label|alt)="[^"]*"/g)??[]).join(" ");
    if(tela.type===PaginaDesempenho) expect(texto).toContain("1 questão vista");
    expect(texto).toMatch(/TEA 2019|Farmacologia/);
    expect(texto).not.toMatch(new RegExp(`\\b${total}\\b`));
  }
});

test("a prévia do visitante não inclui o sexto assunto nem a comparação pessoal",()=>{
  const itens=questoes.slice(0,6).map((q,i)=>({
    q:{...q,subtema:"Assunto "+i},devida:false,dominada:false,erros:0
  }));
  const html=renderToStaticMarkup(createElement(TemasVisitante,{itens,comecar:()=>{}}));
  expect(html).toContain("Assunto 4");
  expect(html).not.toContain("Assunto 5");
  expect(html).not.toContain("Comece por aqui");
});

test("os cartões da página inicial mostram a prova e o período, sem quantidade de questões",()=>{
  for(const tela of [ProvasPorObjetivo,Colecoes]){
    const texto=renderToStaticMarkup(createElement(tela)).replace(/<[^>]+>/g," ");
    expect(texto).toMatch(/20\d\d/);
    expect(texto).not.toMatch(/\d\s+quest/i);
  }
});

test("o que falta no cronograma aparece como parte de cada tema",()=>{
  const novas=questoes.map(q=>q.id),p={dias:[{novas}],porId:new Map(novas.map(id=>[id,"Farmacologia"])),minutosQuestao:2};
  const html=renderToStaticMarkup(createElement(FaltaPorTema,{p:p as never}));
  expect(html).toContain("100%");
  expect(html).not.toContain(String(total));
});

test("os resumos não contam as questões do tema",()=>{
  const achados=resumos.flatMap(r=>[...JSON.stringify(r).matchAll(/\b\d+\*{0,2} quest(?:ões|ão)(?!\p{L})/gu)].map(m=>r.id+": "+m[0]));
  expect(achados).toEqual([]);
});
