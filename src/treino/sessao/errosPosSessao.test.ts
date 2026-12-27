import {expect,test,vi} from "vitest";
import {errosAnteriores} from "./errosPosSessao";
import {idDaQuestao} from "../identidade";
import type {Questao} from "../tipos";

vi.mock("../historico",()=>({ler:()=>"trimestral"}));

test("a coleção muda o peso do assunto sem excluir erros de outras provas",()=>{
  const prova={id:"me1-exemplo",nome:"Exemplo",tipo:"objetiva",modalidade:"me1",colecao:"trimestral",ano:2025,total:4,corrigidas:4,fonte:""} as const;
  const lista:Questao[]=Array.from({length:4},(_,i)=>({prova,id:idDaQuestao(prova.id,i+1),numero:i+1,
    area:"Exemplo",tema:"Área de exemplo",subtema:"Assunto de exemplo",gabarito:"A"}));
  const peso=()=>errosAnteriores(lista,{[lista[0].id]:{c:false,q:1}},new Set(),Date.UTC(2026,0,1))[0].peso;
  expect(peso()).toBe(3);
  lista[0].prova={...prova,id:"me1-exemplo-nacional",colecao:"nacional"};
  lista[0].id=idDaQuestao(lista[0].prova.id,1);
  expect(peso()).toBe(2);
});
