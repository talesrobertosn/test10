import {expect,it} from "vitest";
import {categoria,categoriaDaQuestao,especialidades,listaCategorias,comColecao,ehCategoria} from "./categorias";
import {colecoesDe,listaColecoes,ehColecao} from "./colecoes";

const prova={id:"exemplo",nome:"Exemplo",tipo:"objetiva" as const};
it("distingue as etapas, títulos e concursos",()=>{
  expect(listaCategorias).toEqual(["me1","me2","me3","tea","tsa","concurso"]);
  for(const modalidade of listaCategorias){
    expect(categoria({...prova,modalidade})).toBe(modalidade);
    expect(comColecao(modalidade)).toBe(modalidade.startsWith("me"));
  }
  expect(ehCategoria("invalida")).toBe(false);
  expect(categoria({...prova,tipo:"externa"})).toBe("concurso");
  for(const tipo of ["simulado","discursiva"] as const)expect(categoria({...prova,tipo,modalidade:"tea"})).toBeUndefined();
});
it("classifica uma prova conjunta por questão",()=>{
  const conjunta={...prova,modalidade:"me" as const,ano:2026,total:3,corrigidas:0,fonte:""};
  expect(categoria(conjunta)).toBeUndefined();
  for(const nivel of ["ME1","ME2","ME3"] as const)expect(categoriaDaQuestao({prova:conjunta,nivel})).toBe(nivel.toLowerCase());
});
it("preserva o nome da coleção e identifica as coleções válidas",()=>{
  expect(especialidades(prova)).toEqual(["Outras"]);
  for(const colecao of listaColecoes){
    expect(ehColecao(colecao)).toBe(true);
    expect(colecoesDe({colecao})).toContain(colecao);
    expect(especialidades({...prova,colecao})).toEqual([colecao]);
  }
  expect(ehColecao("invalida")).toBe(false);
});
