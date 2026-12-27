import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,test,vi} from "vitest";
import {metaDaConta,refletirConta,refletirMeta} from "../treino/situacaoConta";
import {Turma} from "../componentes/Turma";
import {maisDeQuestoes} from "../totalQuestoes";

vi.stubGlobal("localStorage",{getItem:()=>null,setItem(){},removeItem(){},key:()=>null,length:0});
vi.stubGlobal("matchMedia",()=>({matches:false,addEventListener(){},removeEventListener(){}}));
let nome="";
vi.mock("../treino/nome",async original=>({...await original<object>(),usarNome:()=>nome}));
const {default:Planos}=await import("../paginas/Planos");
const {escolherNome}=await import("../treino/nome");
const texto=()=>renderToStaticMarkup(createElement(Turma,null,createElement(Planos))).replace(/<[^>]+>/g," ").replace(/\s+/g," ").replace(/ ([,?])/g,"$1");

test("com a conta aberta, o nome aparece em três momentos; sem ela, em nenhum",()=>{
  nome="Ana";
  const com=texto();
  expect(com.match(/Ana\b/g)).toHaveLength(3);
  for(const frase of ["Ana, treine para a prova de título","Ana, responda esta","Ana, escolha como continuar"]) expect(com).toContain(frase);
  nome="";
  const sem=texto();
  expect(sem).not.toMatch(/Ana\b|undefined|null/);
  for(const frase of ["Treine para a prova de título","Responda esta","Escolha como continuar"]) expect(sem).toContain(frase);
});
test("ao sair ou trocar de conta, o nome anterior some",()=>{
  refletirMeta({nome:"Ana"});refletirConta(true);
  expect(escolherNome(metaDaConta(),"")).toBe("Ana");
  refletirMeta({});
  expect(escolherNome(metaDaConta(),"")).toBe("");
  refletirMeta({nome:"Bia"});refletirConta(false);
  expect(escolherNome(metaDaConta(),"")).toBe("");
});
test("fechada, a página avisa, não vende e mostra só o total geral",()=>{
  const t=texto();
  expect(t).toContain("As assinaturas ainda não abriram");
  expect(t).not.toMatch(/Assinar o |últimas vagas|só hoje|depoimento/i);
  const contagens=t.match(/[\d.]+( mil)? (questões|provas|resumos|edições|comentários|especialidades)/g)??[];
  expect(contagens.filter(c=>!maisDeQuestoes.includes(c))).toEqual([]);
  expect(t.toLowerCase()).toContain(maisDeQuestoes.toLowerCase());
});
test("os planos aparecem logo após a abertura e voltam no fim, e a arte não se repete em mosaico",()=>{
  const html=renderToStaticMarkup(createElement(Turma,null,createElement(Planos)));
  expect(html.match(/<ul class="vd-planos /g)).toHaveLength(2);
  const ordem=["vd-titulo","vd-periodos","vd-planos--topo","vd-tempo","vd-demo","vd-recursos","vd-faq","vd-planos--final"].map(id=>html.indexOf(id));
  expect(ordem[0]).toBeGreaterThan(-1);
  for(let i=1;i<ordem.length;i++)expect(ordem[i]).toBeGreaterThan(ordem[i-1]);
  expect(html).toContain("Título de Especialista em Anestesiologia");
  expect(html).toContain("Título Superior em Anestesiologia");
  expect(html).toContain("não tem vínculo com a Sociedade Brasileira de Anestesiologia");
  expect(html.indexOf("vd-planos--final")).toBeGreaterThan(html.indexOf("vd-faq"));
  // Cada imagem tem um src. O srcset repete o endereço para a versão de celular.
  expect(html.match(/ src="[^"]*arte\/colecoes\//g)).toHaveLength(1);
  expect(html).not.toMatch(/arte\/objetivos\//);
  const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);
  expect(new Set(ids).size).toBe(ids.length);
});
