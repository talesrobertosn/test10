import {categoriaDaQuestao,type Categoria} from "../categorias";
import {estimada} from "../chaves";
import {equivalencias} from "../equivalencias";
import type {Questao,Tentativa} from "../tipos";
import {chaveDoDia,somarDias} from "../../util/dia";
import {META_TEMA,SEM_TEMA,type EstadoRetencao} from "./calculos";

/*
 * Nota estimada e diagnóstico, do Orto Questões (src/dados/desempenho.ts e src/dados/diagnostico.ts). O que muda aqui:
 * - A estimativa é de uma prova por vez (ME1, ME2, ME3, TEA, TSA ou concurso), porque o peso das áreas muda entre elas.
 * - O peso sai das questões classificadas do acervo daquela prova. Outra matéria do concurso (português, SUS) não entra.
 * - No bloco de verdadeiro ou falso vale a fração de itens certos, e não tudo ou nada.
 * - Questão anulada, sem chave ou com chave provável ou preliminar não conta.
 * Nada disto é a regra de nota da banca: é uma leitura do estudo, e a tela precisa dizer isso.
 */

/** Respostas de primeira vez que a estimativa pede para aparecer. */
export const MINIMO_NOTA=30;
/** Questões classificadas da prova escolhida para o peso das áreas ter sentido. */
export const MINIMO_ACERVO=50;
/** Respostas na área para ela contar como coberta. */
const COBRE=5;
/** Respostas na área para chamá-la de firme ou frágil. Abaixo disso é lacuna. */
const MINIMO_AREA=8;
/** Quanto o acerto geral puxa uma área com poucas respostas (respostas fictícias somadas). */
const ENCOLHER=6;

export type AreaNota={nome:string;peso:number;n:number;pontos:number;acerto:number|null;ganho:number};
export type Nota={nota:number;baixa:number;alta:number;base:number;cobertura:number;firmeza:"inicial"|"razoavel"|"firme";areas:AreaNota[]};
export type Leitura={estado:"pronta";nota:Nota}|{estado:"faltam-respostas";faltam:number;base:number}|{estado:"acervo-curto"};

const classificada=(q:Questao)=>!q.fora&&!!q.tema&&q.tema!==SEM_TEMA&&q.tema!=="Outros temas";
const anulada=(q:Questao)=>!!q.anulada||q.estado==="anulada";

/** De 0 a 1. Nulo quando a resposta não tem como ser corrigida. */
export function pontos(t:Pick<Tentativa,"certa"|"itens">):number|null{
  const itens=t.itens?.filter(i=>i.c!==null)??[];
  if(itens.length)return itens.filter(i=>i.c).length/itens.length;
  return t.certa===null?null:t.certa?1:0;
}

/** Fatia de cada área nas questões classificadas da prova. Afirmativa treinada sozinha não conta de novo. */
export function pesosDaProva(questoes:Iterable<Questao>,alvo:Categoria){
  const conta=new Map<string,number>();
  let total=0;
  for(const q of questoes){
    if(q.pai||q.prova.tipo==="simulado"||anulada(q)||!classificada(q)||categoriaDaQuestao(q)!==alvo)continue;
    conta.set(q.tema,(conta.get(q.tema)??0)+1);
    total++;
  }
  return {total,pesos:new Map([...conta].map(([area,n])=>[area,n/total]))};
}

/** A primeira resposta de cada questão. A mesma questão em dois cadernos conta uma vez só. */
function primeiras(tentativas:readonly Tentativa[],questoes:Map<string,Questao>){
  const grupos=equivalencias(questoes.values()),vistas=new Set<string>();
  const lista:{area:string;pontos:number}[]=[];
  for(const t of [...tentativas].sort((a,b)=>a.data-b.data)){
    const q=questoes.get(t.id);
    if(!q)continue;
    const id=grupos.get(q.id)??q.id;
    if(vistas.has(id))continue;
    vistas.add(id);
    const p=pontos(t);
    if(p===null||anulada(q)||estimada(q)||!classificada(q))continue;
    lista.push({area:q.tema,pontos:p});
  }
  return lista;
}

/**
 * O acerto de primeira vez em cada área, puxado para o acerto geral quando há poucas respostas e pesado pela fatia da
 * área na prova escolhida. A faixa é de 90%. As respostas dadas em outras provas ajudam a medir a mesma área.
 */
export function estimarNota(tentativas:readonly Tentativa[],questoes:Map<string,Questao>,alvo:Categoria):Leitura{
  const {total,pesos}=pesosDaProva(questoes.values(),alvo);
  if(total<MINIMO_ACERVO)return {estado:"acervo-curto"};
  const respostas=primeiras(tentativas,questoes).filter(r=>pesos.has(r.area));
  if(respostas.length<MINIMO_NOTA)return {estado:"faltam-respostas",base:respostas.length,faltam:MINIMO_NOTA-respostas.length};
  const geral=respostas.reduce((s,r)=>s+r.pontos,0)/respostas.length;
  const porArea=new Map<string,{n:number;pontos:number}>();
  for(const r of respostas){
    const x=porArea.get(r.area)??{n:0,pontos:0};
    x.n++;x.pontos+=r.pontos;
    porArea.set(r.area,x);
  }
  let soma=0,variancia=0,coberto=0;
  const areas=[...pesos].map(([nome,peso]):AreaNota=>{
    const d=porArea.get(nome)??{n:0,pontos:0};
    const p=(d.pontos+ENCOLHER*geral)/(d.n+ENCOLHER);
    soma+=peso*p;
    variancia+=peso*peso*p*(1-p)/(d.n+ENCOLHER);
    if(d.n>=COBRE)coberto+=peso;
    return {nome,peso:Math.round(peso*1000)/10,n:d.n,pontos:d.pontos,acerto:d.n?Math.round(100*d.pontos/d.n):null,
      ganho:Math.max(0,Math.round(peso*(META_TEMA-p)*1000)/10)};
  }).sort((a,b)=>b.ganho-a.ganho||b.peso-a.peso||a.nome.localeCompare(b.nome,"pt-BR"));
  const margem=1.645*Math.sqrt(variancia)*100,cobertura=Math.round(coberto*100);
  return {estado:"pronta",nota:{nota:Math.round(soma*100),baixa:Math.max(0,Math.round(soma*100-margem)),alta:Math.min(100,Math.round(soma*100+margem)),
    base:respostas.length,cobertura,areas,firmeza:cobertura>=70&&respostas.length>=150?"firme":cobertura>=40?"razoavel":"inicial"}};
}

export type Nivel="bom"|"atencao"|"prioridade"|"sem-dados";
export type Sinal={id:"acerto"|"cobertura"|"fixacao"|"ritmo"|"certeza";nome:string;valor:string;nivel:Nivel;explicacao:string};
export type PassoDiagnostico={id:"fragil"|"erros"|"lacuna"|"manter";titulo:string;texto:string;destino:string;botao:string};
export type Diagnostico={titulo:string;sinais:Sinal[];firmes:AreaNota[];frageis:AreaNota[];lacunas:AreaNota[];passos:PassoDiagnostico[]};

const nivel=(v:number,bom:number,medio:number):Nivel=>v>=bom?"bom":v>=medio?"atencao":"prioridade";
const contar=(n:number,um:string,varios:string)=>n.toLocaleString("pt-BR")+" "+(n===1?um:varios);
const treinar=(campos:Record<string,string>)=>"#/treinar?"+new URLSearchParams(campos);

/** Só lê o que a página já calcula. Sinal sem respostas bastantes diz o que falta e não ganha número. */
export function diagnosticar({nota,alvo,datas,retencao,seguro,pendentes,agora}:{
  nota:Nota;alvo:Categoria;
  /** Data de cada resposta do histórico, para medir a constância. */
  datas:readonly number[];
  retencao:{conta:Record<EstadoRetencao,number>;erradas:number};
  seguro:{certas:number;total:number};
  pendentes:number;agora:number;
}):Diagnostico{
  const total=nota.areas.reduce((s,a)=>s+a.pontos,0),acerto=Math.round(100*total/nota.base);
  const hoje=chaveDoDia(agora),inicio=somarDias(hoje,-27);
  const dias=new Set(datas.map(d=>chaveDoDia(d)).filter(d=>d>=inicio&&d<=hoje)).size;
  const {conta,erradas}=retencao,fixadas=conta.recuperada+conta.consolidada;
  const fixacao=erradas?Math.round(100*fixadas/erradas):0,certeza=seguro.total?Math.round(100*seguro.certas/seguro.total):0;
  const sinais:Sinal[]=[
    {id:"acerto",nome:"Acerto de primeira",valor:acerto+"%",nivel:nivel(acerto,75,60),explicacao:"Em "+contar(nota.base,"questão respondida","questões respondidas")+" pela primeira vez."},
    {id:"cobertura",nome:"Cobertura da prova",valor:nota.cobertura+"%",nivel:nivel(nota.cobertura,80,50),explicacao:"A fatia da prova em que você já respondeu cinco questões ou mais."},
    erradas<5?{id:"fixacao",nome:"Erros resolvidos",valor:"Sem leitura",nivel:"sem-dados",explicacao:"Precisa de cinco questões erradas para medir."}
      :{id:"fixacao",nome:"Erros resolvidos",valor:fixacao+"%",nivel:nivel(fixacao,65,40),explicacao:contar(fixadas,"erro virou","erros viraram")+" acerto, de "+erradas.toLocaleString("pt-BR")+"."},
    {id:"ritmo",nome:"Ritmo",valor:dias+" de 28 dias",nivel:nivel(dias,18,10),explicacao:"Dias com estudo nas últimas quatro semanas."},
    seguro.total<20?{id:"certeza",nome:"Certeza",valor:"Sem leitura",nivel:"sem-dados",explicacao:"Precisa de 20 respostas marcadas com certeza para medir."}
      :{id:"certeza",nome:"Certeza",valor:certeza+"%",nivel:nivel(certeza,80,65),explicacao:"Do que você marcou com certeza, quanto estava certo."}
  ];
  const lidas=nota.areas.filter(a=>a.n>=MINIMO_AREA&&a.acerto!==null);
  const firmes=lidas.filter(a=>a.acerto!>=70).sort((a,b)=>b.acerto!-a.acerto!).slice(0,3);
  // As áreas já vêm em ordem do quanto rendem.
  const frageis=lidas.filter(a=>a.acerto!<META_TEMA*100&&!firmes.includes(a)).slice(0,3);
  const lacunas=nota.areas.filter(a=>a.n<MINIMO_AREA).sort((a,b)=>b.peso-a.peso).slice(0,3);
  const base={prova:alvo==="concurso"?"externa":"objetiva",categoria:alvo,n:"10"};
  const passos:PassoDiagnostico[]=[];
  if(frageis[0])passos.push({id:"fragil",titulo:"Subir "+frageis[0].nome,botao:"Treinar 10",destino:treinar({...base,tema:frageis[0].nome}),
    texto:"Você acerta "+frageis[0].acerto+"%, e é a área lida que mais rende nesta prova agora."});
  if(pendentes)passos.push({id:"erros",titulo:"Rever "+contar(pendentes,"erro pendente","erros pendentes"),botao:"Abrir os erros",destino:"#/erros",texto:"São as questões cuja última resposta foi errada."});
  if(lacunas[0])passos.push({id:"lacuna",titulo:"Abrir "+lacunas[0].nome,botao:"Começar 10",destino:treinar({...base,tema:lacunas[0].nome}),
    texto:(lacunas[0].n?"Só "+contar(lacunas[0].n,"resposta","respostas")+" até agora":"Ainda sem respostas")+". A área é "+lacunas[0].peso.toLocaleString("pt-BR")+"% desta prova no acervo."});
  if(!passos.length)passos.push({id:"manter",titulo:"Manter o ritmo",botao:"Treinar 10",destino:treinar(base),texto:"Nenhuma área frágil, erro pendente ou lacuna."});
  const TITULOS:Record<Sinal["id"],string>={acerto:"A base ainda está em construção",cobertura:"Falta abrir parte da prova",
    fixacao:conta.reincidente>conta.erro_novo?"Os erros estão voltando":"Falta rever o que você errou",ritmo:"Falta constância nas últimas semanas",certeza:"Há erros marcados com certeza"};
  const pior=sinais.find(s=>s.nivel==="prioridade");
  return {titulo:pior?TITULOS[pior.id]:sinais.some(s=>s.nivel==="atencao")?"Boa base, com pontos para ajustar":"Em dia com o que já foi medido",sinais,firmes,frageis,lacunas,passos};
}
