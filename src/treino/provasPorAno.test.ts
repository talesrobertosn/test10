import {createElement} from "react";
import {Turma} from "../componentes/Turma";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,test,vi} from "vitest";
import {idDaQuestao} from "./identidade";
import type {Questao} from "./tipos";
import {agruparPorAno,buscarProvas,catalogar,Provas} from "../paginas/Provas";

vi.mock("../componentes/CenaViva",()=>({CenaViva:()=>null}));
vi.mock("../rota",()=>({lerConsulta:()=>new URLSearchParams()}));

function marcador(ano:number,n:number):Questao{
  const id="exemplo-"+ano+"-"+n;
  return {id:idDaQuestao(id,1),numero:1,area:"",tema:"",subtema:"",gabarito:null,
    prova:{id,nome:"Exemplo "+n,ano,tipo:"objetiva",total:1,corrigidas:0,fonte:""}};
}
const questoes=[marcador(2025,1),...Array.from({length:13},(_,i)=>marcador(2026,i+1))];
const dados={historico:[],notas:{},favoritas:[]};

test("a sessão anual inclui os cadernos da próxima página e respeita a busca",()=>{
  const provas=catalogar(questoes,dados);
  const grupos=agruparPorAno(provas,12);
  expect(grupos).toHaveLength(1);
  expect(grupos[0].cartoes).toHaveLength(12);
  expect(grupos[0].cadernos.flatMap(c=>c.ids)).toEqual(questoes.slice(1).map(q=>q.id));
  expect(agruparPorAno(provas,24).map(g=>g.ano)).toEqual([2026,2025]);
  expect(agruparPorAno(buscarProvas(provas,"2026 exemplo 13"),12)[0].cadernos).toEqual([provas[12]]);
});

test("o cartão conta uma resposta por questão e mantém o acesso à prova individual",({onTestFinished})=>{
  vi.stubGlobal("localStorage",{getItem:()=>null});
  vi.stubGlobal("matchMedia",()=>({matches:false}));
  onTestFinished(()=>{vi.unstubAllGlobals()});
  const tentativa={id:questoes[1].id,resposta:"",certa:null,data:1,segundos:1,modo:"treino" as const};
  const pagina=createElement(Provas,{questoes,iniciar:()=>{},
    dados:{...dados,historico:[tentativa,{...tentativa,data:2}]}});
  const html=renderToStaticMarkup(createElement(Turma,{children:pagina}));
  expect(html).toContain("Iniciados</dt><dd><strong>1</strong>");
  expect(html).toContain("Respondidas</dt><dd><strong>1</strong>");
  expect(html).toMatch(/<h2 id="ano-2026">2026<\/h2>\s*<button[^>]*>Juntar as 13 numa sessão<\/button>/);
  expect(html).toContain("Sem gabarito publicado");
  expect(html).toContain("Respondidas · 1 de 1");
  expect(html).toContain("Respondidas · 0 de 1");
  expect(html).toContain("#/treinar/exemplo-2026-1");
});
