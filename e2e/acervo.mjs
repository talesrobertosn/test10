import {gzipSync} from "node:zlib";
import {idDaQuestao} from "../src/treino/identidade.ts";

// Mesmas chaves de teste de blocos.test.ts, apenas com marcadores.
export const exemplo="me1-exemplo";
const opcoes=["A","B","C","D"].map(l=>"Alternativa de exemplo "+l);
const dados=[
  {formato:"unica",alternativas:opcoes,gabarito:"B"},
  {formato:"unica",alternativas:opcoes,gabarito:"B"},
  {formato:"vf",alternativas:[1,2,3,4,5].map(n=>"Afirmativa de exemplo "+n),gabarito:"VFV*-"},
  {formato:"julgamento",alternativas:["V","F"],letras:"VF",gabarito:"V"},
  {formato:"unica",alternativas:opcoes,anulada:true,estado:"anulada"},
  {formato:"unica",alternativas:opcoes,estado:"pendente"},
  {formato:"discursiva",estado:"pendente"}
];
export function pacote(){
  const provas=[],itens=[],textos={},temas={};
  for(const tipo of ["objetiva","discursiva"]){
    const id=tipo==="objetiva"?exemplo:"tea-exemplo";
    const lista=dados.filter(q=>(q.formato==="discursiva")===(tipo==="discursiva")).map((q,i)=>{
      const numero=i+1;
      return {id:idDaQuestao(id,numero),numero,enunciado:"Enunciado de exemplo "+numero,estado:"definitiva",...q};
    });
    provas.push({id,nome:"Prova de exemplo "+tipo,ano:2024,tipo,modalidade:tipo==="objetiva"?"me1":"tea",
      total:lista.length,corrigidas:lista.filter(q=>q.gabarito).length,fonte:"Exemplo",texto:"exemplo"});
    itens.push(lista);
    textos["provas/textos/"+id+".json"]=lista;
  }
  const leves=itens.map(lista=>lista.map(({enunciado,alternativas,...q})=>({...q,temEnunciado:true})));
  const arquivos={"treino.json":{provas,temas,itens},"provas/indicadores.json":{provas,temas,itens:leves},
    "provas/catalogo.json":provas,"provas/temas.json":temas,...textos};
  const linhas=Object.entries(arquivos).map(([n,d])=>JSON.stringify({n,t:"json",d:JSON.stringify(d)}));
  const cabeca={formato:"anestesio-acervo",v:1,versao:"exemplo",total:dados.length,provas:provas.length,arquivos:linhas.length};
  return gzipSync([JSON.stringify(cabeca),...linhas].join("\n"));
}
