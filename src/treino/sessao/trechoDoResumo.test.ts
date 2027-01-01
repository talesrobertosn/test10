import {idDaQuestao} from "../identidade";
import {test,expect} from "vitest";
import {readFileSync} from "node:fs";
import {separar} from "../../biblioteca/leitor/texto";
import {indiceDeResumos} from "../temas/areas";
import {parteQueExplica,partesDoResumo,semMarcas,trechoMaisRelevante} from "./trechoDoResumo";

const texto=`# Exemplo

Texto de apresentação.

## Definição

Dúvidas **frequentes** sobre o exemplo.

## Plano C

O arquivo contém uma tabela de cores para impressão.

| Cor | Nome |
|---|---|
| Azul | Exemplo |

## Conclusão

Conferir o resultado.`;

test("O resumo é dividido pelos títulos e a apresentação fica à parte",()=>{
  const partes=partesDoResumo(separar(texto));
  expect(partes.map(p=>p.titulo)).toEqual(["","Definição","Plano C","Conclusão"]);
  expect(partes[2].blocos).toHaveLength(2);
});

test("A parte escolhida é a que tem as palavras da questão, e a amostra não é tabela nem leva marcação",()=>{
  const partes=partesDoResumo(separar(texto));
  const t=trechoMaisRelevante(partes,"Como usar a tabela de cores do arquivo para impressão?")!;
  expect(t.parte.titulo).toBe("Plano C");
  expect(t.texto).toBe("O arquivo contém uma tabela de cores para impressão.");
  expect(t.pontos).toBeGreaterThan(0);
  expect(trechoMaisRelevante(partes,"frequentes")!.texto).not.toContain("*");
});

test("Sem palavra em comum fica a primeira parte com título; resumo sem títulos também funciona",()=>{
  const partes=partesDoResumo(separar(texto));
  expect(trechoMaisRelevante(partes,"xilofone")).toMatchObject({pontos:0,parte:{titulo:"Definição"}});
  const solto=partesDoResumo(separar("Um parágrafo só, sem títulos."));
  expect(trechoMaisRelevante(solto,"parágrafo")!.texto).toBe("Um parágrafo só, sem títulos.");
  expect(trechoMaisRelevante([],"qualquer")).toBeNull();
  expect(semMarcas("## **Título** ==forte==")).toBe("Título forte");
});

test("Todo resumo publicado tem trecho para mostrar, e as 20 primeiras do exemplo que têm resumo o encontram",()=>{
  const resumos:{id:string;titulo:string;texto:string}[]=JSON.parse(readFileSync("public/biblioteca.json","utf8"));
  for(const r of resumos) expect(trechoMaisRelevante(partesDoResumo(separar(r.texto)),r.titulo),r.id).not.toBeNull();
  const exemplos=Array.from({length:10},(_,i)=>({id:String(i),titulo:"Exemplo "+i,texto}));
  const temas=Object.fromEntries(exemplos.map((r,i)=>[idDaQuestao("tea-exemplo",2*i+1),{subtema:r.titulo}]));
  for(const r of exemplos) expect(trechoMaisRelevante(partesDoResumo(separar(r.texto)),r.titulo)).not.toBeNull();
  const achar=indiceDeResumos(exemplos);
  const comResumo=Array.from({length:20},(_,i)=>temas[idDaQuestao("tea-exemplo",i+1)]?.subtema).filter(s=>s&&achar(s));
  expect(comResumo.length).toBeGreaterThanOrEqual(10);
});

test("Todas as ligações da Biblioteca chegam à seção e os blocos de treino continuam visíveis",()=>{
  type Livro={id:string;texto:string;questoes:string[];ligacoes:{secao:string;questoes:string[]}[]};
  const livros:Livro[]=JSON.parse(readFileSync("public/biblioteca.json","utf8"));
  for(const livro of livros){
    const blocos=separar(livro.texto);
    const partes=partesDoResumo(blocos);
    const treinos=blocos.filter(b=>b.extra?.tipo==="questoes");
    expect(treinos.length,livro.id).toBe(livro.texto.match(/^!questoes /gm)?.length??0);
    for(const id of livro.questoes){
      expect(parteQueExplica(partes,livro.ligacoes,id),livro.id+" "+id).not.toBeNull();
    }
  }
});
