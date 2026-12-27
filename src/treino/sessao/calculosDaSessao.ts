import {MARCA} from "../../marca";
import {estimada,origemChave} from "../chaves";
import {campo} from "../csv";
import type {Dados,Questao} from "../tipos";
import {motivos,certaDoItem,discursiva,pontosDe,type Confianca,type Item,type Pontos} from "./motor";
import {corrigirBloco,ehBloco} from "../blocos";
import {letraExibida} from "./ordemAlternativas";

/** Os cálculos do resultado da sessão (do Orto, src/paginas/Resumo.tsx). Sem React, para testar. */
export type Situacao="certa"|"errada"|"sem-nota"|"pulada";
export type Linha={numero:number;q:Questao;item:Item;situacao:Situacao;
  /** Itens corrigíveis desta questão: um na comum, um por linha válida no bloco V/F. */
  pontos:Pontos|null;confianca?:Confianca;segundos:number;marcada:string|null;gabarito:string|null};

export function duracaoCurta(segundos:number){
  const s=Math.max(0,Math.round(segundos));
  if(s<60) return s+" s";
  if(s<600) return Math.floor(s/60)+" min"+(s%60?" "+s%60+" s":"");
  if(s<3600) return Math.round(s/60)+" min";
  return Math.floor(s/3600)+" h "+String(Math.floor(s%3600/60)).padStart(2,"0")+" min";
}

export function montarResultado(questoes:Questao[],itens:Record<string,Item>,simulado:boolean,ordens:Record<string,string>={}){
  const linhas=questoes.map((q,i):Linha=>{
    const item=itens[q.id]??{};
    const respondida=!!item.valor?.trim()||!!item.avaliacao;
    const certa=respondida&&!estimada(q)?certaDoItem(q,item):null;
    const letra=(l?:string|null)=>!l||discursiva(q)?null:ehBloco(q)?[...l].join(" "):letraExibida(simulado?null:ordens[q.id],l);
    return {numero:i+1,q,item,pontos:certa===null?null:pontosDe(q,item.valor)??{certas:certa?1:0,total:1},segundos:Math.round((item.tempo??0)/1000),marcada:respondida?letra(item.valor?.trim()):null,gabarito:letra(q.gabarito),
      situacao:!respondida?"pulada":certa===null?"sem-nota":certa?"certa":"errada",
      // No simulado a confiança não é perguntada: nada de "erro com certeza" que a pessoa nunca marcou.
      confianca:!respondida?undefined:item.avaliacao?item.avaliacao==="parcial"?"duvida":"seguro":item.confianca??(simulado?undefined:"seguro")};
  });
  const respondidas=linhas.filter(l=>l.situacao!=="pulada");
  const validas=linhas.filter(l=>l.situacao==="certa"||l.situacao==="errada");
  const certas=validas.filter(l=>l.situacao==="certa"),erradas=validas.filter(l=>l.situacao==="errada");
  const incerta=(l:Linha)=>l.confianca==="duvida"||l.confianca==="chute";
  const porConfianca={seguro:{certas:0,total:0},duvida:{certas:0,total:0},chute:{certas:0,total:0}};
  const temas=new Map<string,{nome:string;certas:number;total:number;erradas:string[]}>();
  const pontos={certas:0,total:0};
  let combo=0,maior=0;
  for(const l of validas){
    const ok=l.situacao==="certa";
    combo=ok?combo+1:0;maior=Math.max(maior,combo);
    pontos.certas+=l.pontos!.certas;pontos.total+=l.pontos!.total;
    // No bloco, cada linha tem a sua confiança.
    if(ehBloco(l.q)&&l.confianca) corrigirBloco(l.q,l.item.valor).itens.forEach((x,i)=>{
      if(!x.chave||!x.marcada)return;
      const g=porConfianca[l.item.certezas?.[i]??l.confianca!];
      g.total++;if(x.situacao==="certa")g.certas++;
    });
    else if(l.confianca){porConfianca[l.confianca].total++;if(ok)porConfianca[l.confianca].certas++}
    const t=temas.get(l.q.tema)??{nome:l.q.tema,certas:0,total:0,erradas:[]};
    t.total+=l.pontos!.total;t.certas+=l.pontos!.certas;if(!ok)t.erradas.push(l.q.id);
    temas.set(l.q.tema,t);
  }
  const tempos=respondidas.map(l=>l.segundos).filter(Boolean).sort((a,b)=>a-b);
  const meio=tempos.length?(tempos[Math.floor((tempos.length-1)/2)]+tempos[Math.floor(tempos.length/2)])/2:0;
  const porTema=[...temas.values()].sort((a,b)=>b.total-a.total||a.nome.localeCompare(b.nome,"pt-BR"));
  return {linhas,respondidas,validas,certas,erradas,pontos,temBloco:questoes.some(ehBloco),incertas:validas.filter(incerta),acertosIncertos:certas.filter(incerta),
    comCerteza:erradas.filter(l=>l.confianca==="seguro").length,porConfianca,porTema,combo:maior,mediana:meio,
    segundos:respondidas.reduce((s,l)=>s+l.segundos,0),
    pct:pontos.total?Math.round(100*pontos.certas/pontos.total):null,
    forte:[...porTema].filter(t=>t.certas>=2&&t.certas/t.total>=.7&&t.nome!=="Sem classificação").sort((a,b)=>b.certas-a.certas)[0]?.nome??null,
    fraco:[...porTema].filter(t=>t.erradas.length&&t.nome!=="Sem classificação").sort((a,b)=>b.erradas.length-a.erradas.length||a.certas/a.total-b.certas/b.total)[0]??null};
}
export type ResultadoMontado=ReturnType<typeof montarResultado>;

/** Acerto de tudo o que foi respondido antes desta sessão. Só a partir de dez respostas corrigidas. */
export function mediaAnterior(dados:Dados,criada:number|undefined,acervo:Questao[]){
  if(!criada) return null;
  const validas=new Set(acervo.filter(q=>!estimada(q)).map(q=>q.id));
  const antes=dados.historico.filter(t=>t.data<criada&&t.certa!==null&&validas.has(t.id));
  return antes.length>=10?Math.round(100*antes.filter(t=>t.certa).length/antes.length):null;
}
export function manchete(pct:number|null,nome:string){
  const voce=nome?", "+nome:"";
  return pct===null?"Sessão encerrada":pct>=85?"Excelente"+voce+"!":pct>=70?"Muito bem"+voce+"!":pct>=50?"Bom treino"+voce+".":"Sessão de aprendizado"+voce+".";
}

export function csvDaSessao(r:ResultadoMontado,titulo:string,quando:string){
  return [`${MARCA.nome}: resultado da sessão`,campo(titulo),"Data: "+quando,"Respondidas: "+r.respondidas.length+" de "+r.linhas.length,
    "Acerto: "+(r.pct===null?"sem nota":r.pct+"%"),"","numero;id;tema;ano;prova;marcada;gabarito;confianca;segundos;resultado;origem_correcao;motivo_erro;formato;itens_certos;itens_corrigiveis",
    ...r.linhas.map(l=>[l.numero,l.q.id,l.q.tema,l.q.prova.ano,l.q.prova.nome,l.marcada??"",l.gabarito??"",l.confianca??"",l.segundos,l.situacao,origemChave(l.q),
      l.situacao==="errada"&&l.item.motivo?motivos[l.item.motivo]?.[0]??"":"",l.q.formato??"unica",l.pontos?.certas??"",l.pontos?.total??""].map(campo).join(";"))].join("\n");
}
