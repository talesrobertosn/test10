import {readFileSync,readdirSync} from "node:fs";
import {join} from "node:path";
import {expect,it} from "vitest";
import {ferramentas,ferramentasComConferencia} from "../../nucleo/registro";
import {DOSES_LIBERADAS} from "../../src/calculadoras/liberacao";

it("mantém o registro vazio e a liberação fechada",()=>{
  expect(ferramentas).toEqual([]);
  expect(ferramentasComConferencia).toEqual([]);
  expect(DOSES_LIBERADAS).toBe(false);
});

it("não mantém conteúdo pediátrico nos motores e componentes",()=>{
  const termos=/pediatr|pediátr|criança|infantil|lactente|neonat|recém.nasc|phoenix|apgar|soperj|curvas? de crescimento|peso.para.idade|pedscore|pedi-growth|pedi-bp|mg\/kg|\bSBP\b/i;
  for(const pasta of ["nucleo","src/calculadoras"]){
    for(const nome of readdirSync(pasta,{recursive:true,encoding:"utf8"})){
      expect(nome).not.toMatch(termos);
      if(/\.(tsx?|jsx?|css|json|md|mjs)$/.test(nome)){
        expect(readFileSync(join(pasta,nome),"utf8"),nome).not.toMatch(termos);
      }
    }
  }
});
