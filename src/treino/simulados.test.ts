import {idDaQuestao} from "./identidade";
import {expect,test} from "vitest";
import {openSync,closeSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync,existsSync} from "node:fs";
import {join,resolve} from "node:path";
import {spawnSync} from "node:child_process";
// @ts-ignore: o publicador é compartilhado com o Node
import {indexarOficiais,publicarCaderno} from "../../scripts/simulados/publicacao.mjs";
import {separarQuestoes} from "../biblioteca/dados";
import {numerosDoAcervo} from "../inicio/dados";
import {candidatas} from "../admin/montagem";
import {escolherQuestaoDoDia} from "../estado/questaoDoDia";
import {edicoesSba} from "./desempenho/frequencia";
import {filtrar,indexar,padrao} from "./filtros/motor";
import {analisar} from "./desempenho/metricas";
import {registros} from "./historico";
import type {Dados,Questao} from "./tipos";

const id="ped-simulado-exemplo";
const original={numero:3,enunciado:"Um dois três quatro cinco seis sete oito",alternativas:["Outra sequência de palavras apenas para conferir"]};
const tea={id:"tea-2018",tipo:"objetiva",ano:2018,total:1,nome:"TEA 2018",corrigidas:1,fonte:""} as const;
const oficiais=indexarOficiais([{...tea,questoes:[original]}]);
const comentario={conceito:"Texto\n### Por que esta questão foi criada\nExemplo",correta:"Texto",incorretas:{B:"B",C:"C",D:"D"},
  referencias:[{livro:"Exemplo",capitulo:"1",pagina:"2",pendencias:["interno"]}],geradoEm:"2026-12-22",conferido:false,pendencias:["interno"]};
const item={numero:1,enunciado:"Qual é a primeira letra?",alternativas:["A","B","C","D"],gabarito:"A",baseadaEm:[idDaQuestao(tea.id,3)],comentario,pendencias:["interno"]};
const caderno={id,nome:"Simulados de exemplo · Exemplo",tema:"Área",subtema:"Exemplo",questoes:[item]};
const lote=publicarCaderno(id,caderno,oficiais);

test("Só publica campos públicos e mantém a origem e a classificação",()=>{
  expect(lote.erros).toEqual([]);
  expect(lote.prova).toEqual({id,nome:caderno.nome,ano:2026,total:1,corrigidas:1,fonte:"",tipo:"simulado"});
  expect(lote.temas[idDaQuestao(id,1)]).toEqual({area:"Anestesiologia",tema:"Área",subtema:"Exemplo"});
  expect(Object.keys(lote.questoes[0])).toEqual(["numero","enunciado","alternativas","gabarito","baseadaEm"]);
  expect(lote.comentarios[1].referencias).toEqual([{livro:"Exemplo",capitulo:"1",pagina:"2"}]);
  expect(JSON.stringify(lote)).not.toContain("pendencias");
});

test("Recusa cada item ruim isoladamente, inclusive cópia entre campos, mas permite seis palavras",()=>{
  const ruins=[{alternativas:["A"," a ","B","D"]},
    {comentario:{...comentario,conceito:"### Por que esta questão foi criada\n  \n### Outro\nTexto"}},
    {comentario:{...comentario,referencias:[{livro:"Exemplo",capitulo:"1"}]}},{alternativas:["A","B","C"]},{gabarito:"E"},{baseadaEm:[]},{baseadaEm:[idDaQuestao(tea.id,3),idDaQuestao(tea.id,9)]},
    {comentario:{...comentario,conceito:"Texto"}},{comentario:{...comentario,referencias:[{livro:""}]}},
    {enunciado:"Dois, TRES quatro cinco seis sete oito!"},{alternativas:["A","B",original.enunciado,"D"]},
    {enunciado:original.alternativas[0]}];
  const questoes=[...ruins.map((r,i)=>({...item,...r,numero:i+2})),{...item,enunciado:"Um dois três quatro cinco seis"}];
  const resultado=publicarCaderno(id,{...caderno,questoes},oficiais);
  expect(resultado.erros).toHaveLength(ruins.length);
  expect(resultado.questoes.map((q:Questao)=>q.numero)).toEqual([1]);
});

test("Os dois publicadores preservam o índice comum e a conferência não grava",()=>{
  const cwd=mkdtempSync(join(process.cwd(),"src/treino","anestesio-teste-"));
  const pasta=join(cwd,"public/provas");
  const salvar=(nome:string,obj:unknown)=>writeFileSync(join(pasta,nome+".json"),JSON.stringify(obj));
  const rodar=(motor:string,...args:string[])=>executar(cwd,[resolve("scripts/"+motor+"/publicar.mjs"),...args]);
  try {
    mkdirSync(join(pasta,"comentarios"),{recursive:true});
    mkdirSync(join(cwd,"origem"));
    salvar("catalogo",[tea]); salvar("temas",{}); salvar(tea.id,[original]);
    salvar("comentarios/tea-2018",{3:{}}); salvar("comentarios/indice",{"tea-2018":1});
    salvar("../../origem/"+id,caderno);
    const validar=()=>executar(cwd,[resolve("scripts/simulados/conferir.mjs"),"origem"]);
    expect(validar().status).toBe(0);
    salvar("../../origem/invalido",{});
    expect(validar().status).toBe(1);
    rmSync(join(cwd,"origem/invalido.json"));
    expect(rodar("simulados","--conferir").status).toBe(1);
    expect(existsSync(join(pasta,id+".json"))).toBe(false);
    expect(rodar("simulados","origem").status).toBe(0);
    expect(rodar("simulados").stdout).toContain("Nada mudou");
    expect(rodar("comentarios","origem","--conferir").status).toBe(0);
    expect(rodar("simulados","--conferir").status).toBe(0);
    expect(JSON.parse(readFileSync(join(pasta,"comentarios/indice.json"),"utf8"))).toEqual({"tea-2018":1,[id]:1});
  } finally {rmSync(cwd,{recursive:true,force:true})}
},30_000);

test("Treino e histórico incluem autorais, contagens oficiais não",()=>{
  const q:Questao={...lote.questoes[0],...lote.temas[idDaQuestao(id,1)],id:idDaQuestao(id,1),prova:{...lote.prova,ano:2018}};
  const dados:Dados={favoritas:[q.id],notas:{},historico:[{id:q.id,resposta:"B",certa:false,data:1,segundos:2,modo:"treino"}]};
  const base=indexar([q],dados);
  for(const estado of ["favoritas","erradas"] as const)
    expect(filtrar(base,{...padrao,tipo:"simulado",estado,temas:["Área/Exemplo"],comentario:true})).toHaveLength(1);
  const {itens:analise}=analisar([q],dados.historico,registros(dados),Date.now());
  expect(analise[0]).toMatchObject({erros:1,devida:true});
  expect(edicoesSba(analise)).toEqual([]);
  expect(candidatas([q])).toEqual([]);
  expect(escolherQuestaoDoDia([q])).toBeUndefined();
  expect(numerosDoAcervo([tea,q.prova])).toEqual(numerosDoAcervo([tea]));
  expect(separarQuestoes([idDaQuestao(tea.id,3),q.id])).toEqual({provas:[idDaQuestao(tea.id,3)],simulados:[q.id]});
});

// Arquivo local evita depender de pipes do Windows para capturar a saída.
function executar(cwd:string,args:string[]){
  const caminho=join(cwd,"saida.log"),fd=openSync(caminho,"w");
  try {
    const r=spawnSync(process.execPath,args,{cwd,stdio:["ignore",fd,fd],env:{...process.env,PED_SIMULADOS:"origem"}});
    if(r.error) throw r.error;
    return {status:r.status,stdout:readFileSync(caminho,"utf8")};
  } finally {closeSync(fd)}
}
