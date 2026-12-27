import {expect,it} from "vitest";
import {filtrar,alternar} from "./modelo";
import * as tipos from "./catalogo";
import * as atlas from "../atlas-casos/catalogo";
import * as us from "../ultrassom/catalogo";
import * as plano from "../planejador/catalogo";

it("mantém os quatro catálogos vazios fora do menu",()=>{
  for(const modulo of [tipos,atlas,us,plano]){
    expect(modulo.publicado).toBe(false);
    expect(modulo.catalogo).toEqual([]);
  }
});
it("combina termos sem acentos com filtro por grupo",()=>{
  const f={id:"a",titulo:"Região de exemplo",grupo:"A",campos:[{nome:"Seção de exemplo",texto:""}]};
  expect(filtrar([f],"SECAO regiao","A")).toEqual([f]);
  expect(filtrar([f],"regiao","B")).toEqual([]);
  expect(filtrar([f],"   ","")).toEqual([f]);
});
it("alterna favoritos sem duplicar",()=>{
  expect(alternar(alternar(["a"],"b"),"b")).toEqual(["a"]);
});
