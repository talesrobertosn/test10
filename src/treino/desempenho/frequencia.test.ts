import {idDaQuestao} from "../identidade";
import {test,expect} from "vitest";
import {edicoesSba,frequencia,paraTreino,selecionarEdicoes} from "./frequencia";
import type {Estado} from "./metricas";

function item(ano:number,numero=1,subtema="Assunto de exemplo",certa?:boolean):Estado {
  const id=idDaQuestao("me1-"+ano,numero);
  const ultima=certa===undefined?undefined:{id,resposta:"A",certa,data:1,segundos:13,modo:"treino" as const};
  return {q:{id,numero,area:"Área de exemplo",tema:"Área de exemplo",subtema,gabarito:"A",
    prova:{id:"me1-"+ano,ano,nome:"ME1 de exemplo "+ano,tipo:"objetiva",modalidade:"me1",total:10,corrigidas:10,fonte:""}},
    ultima,ultimaCorrigida:ultima,devida:false,dominada:false,erros:certa===false?1:0};
}
test("A cobertura inclui questões sem tema ou sem chave, a frequência exige os dois",()=>{
  const externa=item(2025);externa.q.prova.tipo="externa";
  const discursiva=item(2023);discursiva.q.prova.tipo="discursiva";
  const outra=item(2010);outra.q.prova.modalidade="autoral";
  const semChave=item(2024);semChave.q.gabarito=null;
  const anos=edicoesSba([externa,outra,discursiva,semChave,item(2019),item(2021,1,"Sem subtema")]);
  expect(anos.map(a=>a.ano)).toEqual([2024,2021,2019]);
  expect(frequencia(anos,"",false).total).toHaveLength(1);
  expect(frequencia(selecionarEdicoes(anos,"me1-2024"),"",false).grupos).toHaveLength(0);
});
test("Recência usa as últimas edições classificadas e respeita lacunas",()=>{
  const anos=edicoesSba([item(2023,1,"Sem subtema"),...[2011,2017,2013,2014,2015,2019].map(a=>item(a))]);
  expect(selecionarEdicoes(anos,"5").map(a=>a.ano)).toEqual([2019,2017,2015,2014,2013]);
});
test("Temas homônimos são separados por área e o treino usa a última correção",()=>{
  const outro=item(2018);outro.q.tema="Outra área";
  const anos=edicoesSba([outro,item(2019),item(2019,2,"Assunto de exemplo",false),item(2017,1,"Assunto de exemplo",true)]);
  const {grupos,total,base}=frequencia(anos,"Área de exemplo",false);
  expect(total.length).toBe(4);
  expect(base.length).toBe(3);
  expect(grupos[0].anos).toHaveLength(2);
  expect(frequencia(anos,"",false).grupos).toHaveLength(2);
  expect(paraTreino(grupos[0],"erros").map(e=>e.q.id)).toEqual(["me1-2019:002"]);
  expect(paraTreino(grupos[0],"novas").map(e=>e.q.id)).toEqual(["me1-2019:001"]);
});

test("conta o bloco corrigível uma vez, sem filhas, anulados ou blocos sem chave",()=>{
  const [bloco,filha,semChave,anulado]=[1,2,3,4].map(n=>item(2024,n));
  for(const e of [bloco,semChave,anulado])Object.assign(e.q,{formato:"vf",gabarito:"VF*-"});
  filha.q.pai=bloco.q.id;
  semChave.q.gabarito="*-";
  anulado.q.anulada=true;
  expect(frequencia(edicoesSba([bloco,filha,semChave,anulado]),"",false).total).toEqual([bloco]);
});

test("filtra a coleção e o nível de provas conjuntas sem contar outros formatos",()=>{
  const lista=Array.from({length:5},(_,i)=>item(2024,i+1));
  for(const {q} of lista){q.prova.modalidade="me";q.nivel="ME2";q.prova.colecao="nacional"}
  lista[1].q.formato="vf";
  lista[2].q.formato="julgamento";
  lista[3].q.nivel=undefined;
  lista[4].q.prova.colecao="trimestral";
  expect(edicoesSba(lista,"nacional")[0].contadas).toEqual([lista[0]]);
  expect(edicoesSba(lista,"substitutiva")).toEqual([]);
});

test("aceita todas as modalidades da SBA e identifica edições do mesmo ano pelo nome",()=>{
  const provas=(["me1","me2","me3","tea","tsa","concurso"] as const).map(modalidade=>{
    const e=item(2025);
    const id=modalidade+"-exemplo";
    e.q.prova={...e.q.prova,id,modalidade,nome:"Exemplo "+modalidade};
    e.q.id=idDaQuestao(id,e.q.numero);
    return e;
  });
  provas[0].q.anulada=true;
  const edicoes=edicoesSba(provas);
  expect(edicoes.map(e=>e.nome).sort()).toEqual(provas.slice(0,5).map(e=>e.q.prova.nome));
  expect(frequencia(edicoes,"",false).total).toHaveLength(4);
});
