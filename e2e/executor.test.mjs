import {it,expect} from "vitest";
import {gunzipSync} from "node:zlib";
import {realpath} from "node:fs/promises";
import {respostaEstatica} from "./servidor.mjs";
import {lerPacotePrivado} from "../src/treino/acervoPrivado.ts";
import {idDaQuestao} from "../src/treino/identidade.ts";
import {afirmativas,corrigirBloco} from "../src/treino/blocos.ts";
import {pacote} from "./acervo.mjs";
import {selecionar,executar} from "./executor.mjs";
import {consulta} from "./jornadas.mjs";
import {daConsulta} from "../src/treino/filtros/consulta.ts";
import {filtrar,indexar,montarSessao} from "../src/treino/filtros/motor.ts";

const {cabeca,linhas}=lerPacotePrivado(gunzipSync(pacote()).toString("utf8"));
const ler=nome=>JSON.parse(linhas.find(l=>l.n===nome).d);
const banco=ler("treino.json");

it("serve o build em /test10/ e mantém o acervo fora das respostas estáticas",async()=>{
  const raiz=await realpath(process.env.SAIDA||"dist");
  const obter=url=>respostaEstatica(raiz,url);
  const inicio=await obter("/test10/");
  expect(inicio.tipo).toContain("text/html");
  const script=inicio.dados.toString().match(/src="(\/test10\/assets\/[^"]+\.js)"/);
  expect((await obter(script[1])).tipo).toBe("text/javascript");
  expect(await obter("/index.html")).toBeNull();
  expect(await obter("/test10/provas/textos/exemplo.json")).toBeNull();
  expect(JSON.parse((await obter("/test10/provas/temas.json?v=1")).dados)).toEqual({});
  expect(await obter("/test10/provas/temas/exemplo.json")).toBeNull();
  expect(JSON.parse((await obter("/test10/provas/indicadores.json?v=1")).dados).itens).toEqual([]);
});

it("monta as sessões pelo índice leve e pelos filtros reais",()=>{
  const indice=ler("provas/indicadores.json");
  const itens=indice.itens.flatMap((lista,i)=>lista.map(q=>({...q,prova:indice.provas[i],area:"",tema:"",subtema:""})));
  const base=indexar(itens,{historico:[],notas:{},favoritas:[]});
  for(const [formato,extra,total] of [["unica","",2],["vf","",1],["afirmativas","",3],["discursiva","",1],
    ["unica","&gabarito=0",4],["unica","&modo=simulado&minutos=60",2]]){
    const filtro=daConsulta(new URLSearchParams(consulta(formato,extra)));
    expect(montarSessao(filtrar(base,filtro),filtro,1),formato+extra).toHaveLength(total);
    if(extra.includes("simulado"))expect(filtro).toMatchObject({modo:"simulado",minutos:60});
  }
});

it("abre o arquivo e reúne o índice leve e os textos pelos mesmos ids",()=>{
  const indice=ler("provas/indicadores.json");
  expect(cabeca.total).toBe(banco.itens.flat().length);
  expect(cabeca.provas).toBe(banco.provas.length);
  expect(ler("provas/catalogo.json")).toEqual(banco.provas);
  expect(ler("provas/temas.json")).toEqual(banco.temas);
  banco.provas.forEach(({id,total},i)=>{
    const textos=ler("provas/textos/"+id+".json");
    expect(textos).toEqual(banco.itens[i]);
    expect(textos).toHaveLength(total);
    textos.forEach(({numero,enunciado},j)=>{
      expect(enunciado).toBe("Enunciado de exemplo "+numero);
      expect(indice.itens[i][j]).toMatchObject({id:idDaQuestao(id,numero),temEnunciado:true});
      expect(indice.itens[i][j]).not.toHaveProperty("enunciado");
    });
  });
});
it("inclui os formatos, os estados sem nota e o acerto parcial",()=>{
  const itens=banco.itens.flat();
  expect(new Set(itens.map(q=>q.formato))).toEqual(new Set(["vf","unica","julgamento","discursiva"]));
  expect(itens.map(q=>q.estado)).toEqual(expect.arrayContaining(["anulada","pendente"]));
  const bloco=itens.find(q=>q.formato==="vf");
  expect(afirmativas({...bloco,prova:banco.provas[0]})[0].pai).toBe(bloco.id);
  expect(corrigirBloco(bloco,"VVVVV").itens.map(i=>i.situacao)).toEqual(["certa","errada","certa","anulada","sem-chave"]);
});
it("filtra sem aceitar uma execução vazia",()=>{
  expect(selecionar("semNota")).toHaveLength(1);
  expect(selecionar("LARGURA").map(([nome])=>nome)).toEqual([360,390,768,1440].map(n=>"largura-"+n));
  expect(()=>selecionar("inexistente")).toThrow(/Filtro/);
});
it("executa todas uma única vez com no máximo três simultâneas",async()=>{
  let ativas=0,pico=0;
  const rodadas=[];
  await executar(selecionar(),async nome=>{
    pico=Math.max(pico,++ativas);
    rodadas.push(nome);
    await Promise.resolve();
    ativas--;
  });
  expect(pico).toBe(3);
  expect(rodadas).toEqual(selecionar().map(([nome])=>nome));
});
