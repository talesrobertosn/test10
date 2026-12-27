import type {Resumo} from "./modelo";
import {idDaQuestao} from "../treino/identidade";

/** Dados sintéticos usados apenas pelos testes. */
export const resumosDeExemplo:Resumo[]=["Farmacologia","Fisiologia","Dor"].map((area,i)=>{
  const id=idDaQuestao("tea-2019",12+i);
  const texto="# Exemplo\n\n## Primeira parte\n\nQuestão "+id+".\n\n"+
    Array.from({length:20},(_,n)=>"### Seção "+n+"\n\n"+"Texto de exemplo. ".repeat(20)).join("\n\n");
  return {area,id:"exemplo-"+i,titulo:"Exemplo "+i,texto,questoes:[id],ligacoes:[{secao:"Primeira parte",questoes:[id]}]};
});
