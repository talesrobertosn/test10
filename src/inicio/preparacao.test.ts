import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,test} from "vitest";
import {Preparacao} from "./Preparacao";
import {paginasPublicas} from "../sitePublico";
import {caminhosDosGuias} from "../../scripts/busca/guiasDeProva";

test("a página apresenta a residência e os dois títulos sem prometer aulas",()=>{
  const [inicio]=paginasPublicas([]);
  expect(inicio.titulo).toMatch(/residência, TEA e TSA/);
  expect(inicio.descricao.length).toBeLessThanOrEqual(160);
  const html=renderToStaticMarkup(createElement(Preparacao));
  expect(html).toContain("é um banco de questões");
  for(const id of ["tea","tsa"]){
    expect(html).toContain("curso para o "+id.toUpperCase());
    expect(html).toContain("#/treinar?categoria="+id);
  }
  const guias=Array.from(html.matchAll(/href="([^"#]+)"/g),m=>m[1].slice(import.meta.env.BASE_URL.length));
  expect(guias).toHaveLength(4);
  for(const url of guias)expect(caminhosDosGuias).toContain(url);
});
