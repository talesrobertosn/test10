import {expect,test} from "vitest";
import {copiaDeEmergencia} from "./AvisoGravacao";
import {importar} from "./Backup";
import type {Dados,Questao} from "./tipos";
test("a cópia de emergência restaura as alterações que só existem em memória",()=>{
  const q={id:"ex:001",alternativas:["a","b"],gabarito:"B",prova:{tipo:"objetiva"}} as Questao;
  const dados:Dados={historico:[{id:q.id,modo:"treino",data:1000,segundos:15,resposta:"B",certa:true}],
    favoritas:[q.id],notas:{[q.id]:"rever depois"}};
  expect(importar(copiaDeEmergencia(dados),new Map([[q.id,q]]))).toEqual(dados);
});
