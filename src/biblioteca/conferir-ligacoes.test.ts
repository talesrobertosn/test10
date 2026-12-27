import {citacoes} from "./leitor/citacoes";
import {idDaQuestao} from "../treino/identidade";
import {expect,test} from "vitest";
// @ts-expect-error módulo do Node
import {conferir} from "../../scripts/conferir-ligacoes.mjs";

test("ligações do acervo sintético",()=>{
  const {erros,avisos}=conferir(dados);
  for(const aviso of avisos) console.warn(aviso);
  expect(erros).toEqual([]);
});

const prova={id:"tea-2018",tipo:"objetiva",questoes:[{numero:3}]};
const simulado={id:"ped-simulado-a",tipo:"simulado",questoes:[{numero:1,baseadaEm:["tea-2018:003"]}]};
const livro={id:"a",titulo:"Livro",subtemas:["Um tema"],texto:"# Livro\n## **Seção** {radar=clinico}"};
const dados={catalogo:[simulado,prova],biblioteca:[livro],comentarios:[],baralhos:[],figuras:[]};

test("valida listas, ligações, citações e blocos de questões inclusive no aprofundamento",()=>{
  const aprofundamento={questoes:["tea-2018:004"],ligacoes:[{secao:"Parte",questoes:["tea-2018:005"]}],
    texto:"## Parte\ntea-2018:006\n!questoes central=tea-2018:003,tea-2018:007 treino=ped-simulado-a:001\n!fim"};
  const {erros}=conferir({...dados,biblioteca:[{...livro,aprofundamento}]});
  expect(erros).toHaveLength(4);
  for(const n of [4,5,6,7]) expect(erros.join()).toContain(idDaQuestao("tea-2018",n));
});

test("a origem precisa existir na prova oficial, mesmo com simulado no catálogo",()=>{
  const questoes=[{numero:1,baseadaEm:["tea-2018:002","ped-simulado-a:001"]}];
  expect(conferir({...dados,catalogo:[prova,{...simulado,questoes}]}).erros).toHaveLength(2);
});

test("distingue números iguais em cadernos distintos dos ids repetidos entre pacotes",()=>{
  const catalogo=[...dados.catalogo,{...simulado,id:"ped-simulado-b"}];
  expect(conferir({...dados,catalogo}).erros).toEqual([]);
  expect(conferir({...dados,catalogo:[...catalogo,simulado]}).erros.join()).toContain("ped-simulado-a:001");
  const pacotes=[["a",[{id:"sim-x-01"}]],["b",[{id:"sim-x-01"}]]];
  expect(conferir({...dados,pacotes}).erros.join()).toContain("sim-x-01 em a e b");
});

test("resolve o cartão por id, título e subtema e distingue destino ausente de cartão sem link",()=>{
  const cartoes=["a#seção","Livro#secao","um-tema#secao","b#secao","a#outra",undefined]
    .map((resumo,id)=>({id,resumo}));
  const {erros}=conferir({...dados,baralhos:[["teste",{cartoes}]]});
  expect(erros).toHaveLength(2);
  expect(erros.join()).toContain("b#secao");
  expect(erros.join()).toContain("a#outra");
});

test("figura órfã só avisa e imagens de cartões, resumos e comentários contam como usadas",()=>{
  const figuras=["a","b","c","d"].map(nome=>"figuras/teste/"+nome+".jpeg");
  const biblioteca=[{...livro,texto:"!figura 1 imagem=teste/a.jpeg\nFonte: exemplo\n!fim"}];
  const baralhos=[["teste",{cartoes:[{figura:{arquivo:figuras[1]}}]}]];
  const lote={1:{incorretas:{B:"![Fonte: teste]("+figuras[2]+")"}}};
  const entrada={...dados,biblioteca,baralhos,comentarios:[["teste",lote]],figuras};
  expect(conferir(entrada)).toEqual({erros:[],avisos:["Figura sem uso: "+figuras[3]]});
  expect(conferir({...entrada,figuras:figuras.slice(0,2)}).erros.join()).toContain(figuras[2]);
});

test.each(["!video exemplo","!fim","!tabela Dados","!figura x\n!fim","!questoes outro=tea-2018:003\n!fim",
  "## Nome {radar=outro}","#### Título","[[sem fim","==aberto","**aberto","<b>texto</b>","[link](url)"])
  ("recusa marcação que o leitor não interpreta: %s",texto=>{
    expect(conferir({...dados,biblioteca:[{...livro,texto}]}).erros.length).toBeGreaterThan(0);
  });

test("a citação explícita conserva a prova mesmo quando ano e número coincidem",()=>{
  const ids=["tsa-2018","me2-2018-tri-01","concurso-exemplo-2018"].map(p=>idDaQuestao(p,3));
  const banco=new Set([...ids,idDaQuestao("tea-2018",3)]);
  expect(citacoes("tsa-2018:003, me2-2018-tri-01:3 e concurso-exemplo-2018:003",banco).flatMap(c=>c.ids)).toEqual(ids);
});
