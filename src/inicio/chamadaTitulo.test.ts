import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,test} from "vitest";
import {ChamadaTitulo} from "./ChamadaTitulo";
import {paginasPublicas} from "../sitePublico";
import {MARCA} from "../marca";

test("a vitrine identifica o banco, o título e uma ação principal",()=>{
  const html=renderToStaticMarkup(createElement(ChamadaTitulo));
  expect(html).toContain("Banco de questões de anestesiologia");
  expect(html).toContain("Prova de título");
  expect(html).toContain("TEA e\u00a0TSA");
  expect(html.match(/class="botao principal"/g)).toHaveLength(1);
  expect(html).toContain('href="#/treinar">Treinar questões');
  expect(html).toContain('href="#/conta/criar"');
  expect(html).toContain('href="#/conta"');
});
test("a busca apresenta a prova de título sem excluir outras provas",()=>{
  const [inicio]=paginasPublicas([]);
  expect(inicio.titulo).toContain("TEA e TSA");
  expect(inicio.descricao).toBe(MARCA.slogan+". "+MARCA.promessa+" Inclui ME1, ME2, ME3 e concursos.");
});
