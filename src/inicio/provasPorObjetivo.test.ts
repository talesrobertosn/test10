import {expect,it} from "vitest";
import {daConsulta} from "../treino/filtros/consulta";
import {padrao} from "../treino/filtros/motor";
import {linkTreinar} from "../treino/filtros/consulta";

it("o cartão do TEA abre o TEA pelo endereço, sem depender do último filtro da aba",()=>{
  const pedido=daConsulta(new URLSearchParams(linkTreinar({tipo:"objetiva",categoria:"tea"}).split("?")[1]));
  expect(pedido).toEqual({...padrao,tipo:"objetiva",categoria:"tea",chave:true});
  expect(daConsulta(new URLSearchParams(""))).toBeNull();
});
