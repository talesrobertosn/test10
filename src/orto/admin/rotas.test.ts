import {expect,it} from "vitest";
import {traduzirAdmin,modulosOrto,filtrosAdmin} from "./rotas";

it("aplica os nomes dos filtros do painel atual",()=>{
  expect(filtrosAdmin(new URLSearchParams("grupo=falha_pagamento&vista=avaliacoes&periodo=0&filtro=planos")))
    .toEqual({grupo:"falhas",fila:"notas",periodo:"0",planos:true});
});

it.each([
  ["#/admin/assinaturas?grupo=pendente&x=1&x=2","#/admin/assinantes?grupo=pendente&x=1&x=2"],
  ["#/admin?aba=assinaturas&grupo=falha_pagamento","#/admin/assinantes?grupo=falha_pagamento"],
  ["#/admin?aba=usuarios&filtro=novos_parados","#/admin/usuarios?filtro=parados_novos"],
  ["#/admin?aba=ajustes&sub=aviso","#/admin/aviso?sub=aviso"],
  ["#/admin?aba=avaliacoes","#/admin/notas?vista=avaliacoes"],
  ["#/admin?aba=conteudo&vista=faceis","#/admin/notas?vista=faceis"],
  ["#/admin?aba=avisos","#/admin/pagamentos"],
  ["#/admin?aba=retencao&periodo=0","#/admin/crescimento?periodo=0"],
  ["#/admin?aba=questoes&id=exemplo-001&filtro=a%2Bb","#/admin/questoes/exemplo-001?filtro=a%2Bb"],
  ["#/admin?aba=envios","#/admin/historico"],
  ["#/admin?aba=todas","#/admin/modelos"],
  ["#/admin?aba=cartas","#/admin/emails"],
  ["#/emails?aba=avisos","#/emails?aba=avisos"],
  ...modulosOrto.map(({id})=>["#/admin?aba="+id,"#/admin/"+id])
])("traduz %s sem alterar a segunda leitura",(antes,depois)=>{
  expect(traduzirAdmin(antes)).toBe(depois);
  expect(traduzirAdmin(depois)).toBe(depois);
});
