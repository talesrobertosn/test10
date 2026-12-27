import {describe,expect,it} from "vitest";
import type {Item} from "./sessao/motor";
import type {Prova,Questao,Tentativa} from "./tipos";
import {afirmativas,comAfirmativasDe,corrigirBloco,marcarItem} from "./blocos";
import {idCanonico,semMistura} from "./identidade";
import {confirmar,estadoItem,marcarLinha,pontosDe,pontuar} from "./sessao/motor";
import {montarResultado} from "./sessao/calculosDaSessao";
import {ordemParaRevisao} from "./sessao/ordemAlternativas";
import {devolutivaDoBloco} from "./sessao/devolutiva";
import {origemChave} from "./chaves";
import {registros} from "./historico";

const prova={id:"me2-2099-tri-03-regular",nome:"Prova sintética",ano:2099,tipo:"objetiva",total:2,corrigidas:2,fonte:""} as Prova;
/** Cinco linhas: três válidas, uma anulada e uma sem chave. */
const bloco={id:prova.id+":007",prova,numero:7,formato:"vf",estado:"definitiva",enunciado:"Sobre as formas:",alternativas:["A","B","C","D","E"].map(l=>"Afirmativa "+l),
  gabarito:"VFV*-",area:"Área",tema:"Tema",subtema:""} as Questao;
const unica={...bloco,id:prova.id+":008",numero:8,formato:"unica",gabarito:"B"} as Questao;
const item=(valor:string,mais:Partial<Item>={}):Item=>({valor,enviada:true,tempo:20000,...mais});

describe("bloco de verdadeiro ou falso",()=>{
  it("cinco linhas, três válidas, duas certas: 2/3 e uma questão só",()=>{
    const r=montarResultado([bloco],{[bloco.id]:item("VFFVV")},false);
    expect(r.pontos).toEqual({certas:2,total:3});
    expect([r.pct,r.respondidas.length,r.linhas.length,r.erradas.length]).toEqual([67,1,1,1]);
    expect(corrigirBloco(bloco,"VFFVV").itens.map(i=>i.situacao)).toEqual(["certa","certa","errada","anulada","sem-chave"]);
    expect(devolutivaDoBloco(corrigirBloco(bloco,"VFFVV"),"").frase).toBe("2 de 3 itens certos.");
    expect(estadoItem(bloco,item("VFFVV"),false,false)).toBe("Parcial");
  });
  it("certo só com todas as linhas corrigíveis certas; linha omitida não é acerto",()=>{
    expect(pontuar(bloco,"VFV--")).toBe(true);
    expect(pontuar(bloco,"VF---")).toBe(false);
    expect(pontosDe(bloco,"VF---")).toEqual({certas:2,total:3});
    expect(pontuar(bloco,"-----")).toBeNull();
  });
  it("sem gabarito ou anulada inteira: nem acerto nem erro",()=>{
    for(const q of [{...bloco,gabarito:undefined,estado:"pendente"},{...bloco,gabarito:"-----"},{...bloco,anulada:true,estado:"anulada"}] as Questao[]){
      expect(pontuar(q,"VFVFV")).toBeNull();
      expect(montarResultado([q],{[q.id]:item("VFVFV")},false).pct).toBeNull();
    }
    expect(origemChave({...unica,anulada:true})).toBe("Questão anulada");
    expect(pontuar({...unica,estado:"anulada"},"B")).toBeNull();
  });
  it("chave retificada muda a correção da mesma resposta guardada",()=>{
    expect(pontuar({...bloco,gabarito:"VFF*-",estado:"retificada"},"VFF--")).toBe(true);
    expect(origemChave({...bloco,estado:"retificada"})).toContain("retificado");
  });
  it("uma tentativa só, com resposta, tempo e confiança por linha",()=>{
    let i:Item={tempo:4000};
    i=marcarLinha(bloco,i,0,"V",marcarItem(i.valor,5,0,"V"));
    i=marcarLinha(bloco,{...i,tempo:9000},2,"F",marcarItem(i.valor,5,2,"F"));
    expect(i.valor).toBe("V-F--");
    expect(i.tempos).toEqual({0:4000,2:5000});
    const t=confirmar(bloco,{...i,certezas:{2:"chute"}},"treino",1000);
    expect(t.itens).toEqual([{m:"V",c:true,s:4,k:"seguro"},{m:null,c:null},{m:"F",c:false,s:5,k:"chute"},{m:null,c:null},{m:null,c:null}]);
    expect([t.segundos,t.confianca,t.certa]).toEqual([9,"chute",false]);
    expect(Object.keys(registros({historico:[t],favoritas:[],notas:{}}))).toEqual([bloco.id]);
    expect(confirmar(bloco,i,"simulado",1000).confianca).toBeUndefined();
  });
  it("limpar a última linha devolve o bloco a em branco",()=>{
    const um=marcarLinha(bloco,{tempo:1000},1,"F",marcarItem("",5,1,"F"));
    expect(marcarLinha(bloco,um,1,null,marcarItem(um.valor,5,1,null)).valor).toBe("");
  });
  it("mistura com questão comum soma itens, não questões",()=>{
    const r=montarResultado([bloco,unica],{[bloco.id]:item("VFF--"),[unica.id]:item("B")},false);
    expect(r.pontos).toEqual({certas:3,total:4});
    expect([r.pct,r.certas.length,r.validas.length]).toEqual([75,1,2]);
    expect(r.porConfianca.seguro).toEqual({certas:3,total:4});
  });
  it("nunca embaralha as linhas nem o Certo e Errado",()=>{
    expect(ordemParaRevisao(bloco,"x")).toBeNull();
    expect(ordemParaRevisao(afirmativas(bloco)[0],"x")).toBeNull();
  });
});
describe("afirmativas treinadas sozinhas",()=>{
  it("cada linha tem id próprio, contexto e a sua chave, sem as outras",()=>{
    const [a,,,d,e]=afirmativas(bloco);
    expect(a).toMatchObject({id:bloco.id+":vf:a",pai:bloco.id,gabarito:"V",enunciado:bloco.enunciado,afirmativa:"Afirmativa A"});
    expect(JSON.stringify(a)).not.toContain("Afirmativa B");
    expect([pontuar(a,"V"),pontuar(a,"F"),pontuar(d,"V"),pontuar(e,"V")]).toEqual([true,false,null,null]);
  });
  it("pai e filho não entram juntos, e o histórico acha a afirmativa",()=>{
    expect(semMistura([bloco.id,bloco.id+":vf:a",unica.id])).toEqual([bloco.id,unica.id]);
    expect(semMistura([bloco.id+":vf:a",bloco.id,bloco.id+":vf:b"])).toEqual([bloco.id+":vf:a",bloco.id+":vf:b"]);
    expect(comAfirmativasDe([bloco,unica],[bloco.id+":vf:c"]).map(q=>q.id)).toEqual([bloco.id,bloco.id+":vf:c",unica.id]);
    expect(idCanonico(prova.id+":7:vf:b")).toBe(bloco.id+":vf:b");
  });
  it("tentativa de afirmativa não vira tentativa do bloco",()=>{
    const t:Tentativa=confirmar(afirmativas(bloco)[1],item("F"),"treino",5);
    expect([t.id,t.certa,t.itens]).toEqual([bloco.id+":vf:b",true,undefined]);
  });
});
