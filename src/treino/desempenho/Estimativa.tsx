import {useMemo,useState} from "react";
import {categorias,ehCategoria,listaCategorias,type Categoria} from "../categorias";
import {gravar,ler} from "../historico";
import type {Questao,Tentativa} from "../tipos";
import {acertoPorConfianca,contarRetencao,errosPendentes,eventosDe,porQuestao} from "./calculos";
import {MINIMO_NOTA,diagnosticar,estimarNota,type AreaNota,type Nivel,type Nota} from "./notaEstimada";
import "./estimativa.css";

const CHAVE="anestesio:estimativa:prova";
const FIRMEZA={inicial:"Estimativa inicial",razoavel:"Estimativa razoável",firme:"Estimativa firme"} as const;
const NIVEL:Record<Nivel,string>={bom:"Bom",atencao:"Atenção",prioridade:"Prioridade","sem-dados":"Sem dados"};
const br=(n:number)=>n.toLocaleString("pt-BR");

/** Nota estimada por prova e diagnóstico. Usa o histórico inteiro, como a retenção e o calendário da página. */
export function Estimativa({questoes,historico,agora,inicial="tea",persistir=true}:{persistir?:boolean;questoes:Map<string,Questao>;historico:Tentativa[];agora:number;inicial?:Categoria}){
  const [alvo,escolher]=useState<Categoria>(()=>{const salva=persistir?ler<unknown>(CHAVE,null):null;return ehCategoria(salva)?salva:inicial});
  const leitura=useMemo(()=>estimarNota(historico,questoes,alvo),[historico,questoes,alvo]);
  const diagnostico=useMemo(()=>{
    if(leitura.estado!=="pronta")return null;
    const eventos=eventosDe(historico,questoes),mapa=porQuestao(eventos);
    return diagnosticar({nota:leitura.nota,alvo,datas:eventos.map(e=>e.em),retencao:contarRetencao(mapa),
      seguro:acertoPorConfianca(eventos).seguro,pendentes:errosPendentes(mapa).length,agora});
  },[leitura,historico,questoes,alvo,agora]);
  return <div className="est">
    <label className="est-prova">Estimar para
      <select value={alvo} onChange={e=>{if(ehCategoria(e.target.value)){escolher(e.target.value);if(persistir)gravar(CHAVE,e.target.value)}}}>
        {listaCategorias.map(id=><option key={id} value={id}>{categorias[id].curto}</option>)}
      </select>
    </label>
    <div aria-live="polite">
      {leitura.estado==="acervo-curto"&&<p>O acervo aberto neste aparelho ainda tem poucas questões classificadas de {categorias[alvo].curto} para estimar uma nota.</p>}
      {leitura.estado==="faltam-respostas"&&<div className="est-falta">
        <h3>{leitura.faltam===1?"Falta 1 questão nova":"Faltam "+leitura.faltam+" questões novas"} para a primeira estimativa</h3>
        <progress max={MINIMO_NOTA} value={leitura.base} aria-label={leitura.base+" de "+MINIMO_NOTA+" questões"}/>
        <p>A estimativa usa o seu acerto de primeira vez em cada área e o quanto a área aparece em {categorias[alvo].curto}.</p>
        <a className="botao" href={"#/treinar?prova="+(alvo==="concurso"?"externa":"objetiva")+"&categoria="+alvo+"&situacao=novas&n=10"}>Fazer 10 questões novas</a>
      </div>}
      {leitura.estado==="pronta"&&<NotaDaProva nota={leitura.nota} prova={categorias[alvo].curto}/>}
    </div>
    {diagnostico&&<section aria-labelledby="est-diagnostico">
      <h3 id="est-diagnostico">{diagnostico.titulo}</h3>
      <dl className="est-sinais">{diagnostico.sinais.map(s=><div key={s.id} data-nivel={s.nivel}>
        <dt>{s.nome}</dt><dd><b>{s.valor}</b> <span>{NIVEL[s.nivel]}</span><small>{s.explicacao}</small></dd>
      </div>)}</dl>
      <Areas titulo="Áreas firmes" areas={diagnostico.firmes}/>
      <Areas titulo="Áreas frágeis" areas={diagnostico.frageis}/>
      <Areas titulo="Pouco testadas" areas={diagnostico.lacunas}/>
      <h4>O que fazer agora</h4>
      <ol className="est-passos">{diagnostico.passos.map(p=><li key={p.id}><span><strong>{p.titulo}</strong> {p.texto}</span><a className="botao" href={p.destino}>{p.botao}</a></li>)}</ol>
    </section>}
  </div>;
}

function Areas({titulo,areas}:{titulo:string;areas:AreaNota[]}){
  return areas.length?<p className="est-areas"><b>{titulo}</b> {areas.map(a=>a.nome+(a.acerto===null?" (sem respostas)":" ("+a.acerto+"% em "+a.n+")")).join(", ")}</p>:null;
}

function NotaDaProva({nota,prova}:{nota:Nota;prova:string}){
  const rendem=nota.areas.filter(a=>a.ganho>=.3).slice(0,3);
  return <>
    <h3 className="est-nota"><span>Nota estimada em {prova}</span> <b>{nota.nota}</b> <small>de 100</small></h3>
    <div className="est-escala" aria-hidden="true"><i style={{left:nota.baixa+"%",width:nota.alta-nota.baixa+"%"}}/><b style={{left:nota.nota+"%"}}/></div>
    <p>Provável entre <b>{nota.baixa}</b> e <b>{nota.alta}</b>. {FIRMEZA[nota.firmeza]}, com {br(nota.base)} respostas de primeira vez. As áreas já lidas somam {nota.cobertura}% da prova.</p>
    {rendem.length>0&&<table className="est-tabela"><caption>O que mais sobe a estimativa se a área chegar a 80% de acerto</caption>
      <thead><tr><th scope="col">Área</th><th scope="col">Peso</th><th scope="col">Seu acerto</th><th scope="col">Ganho</th></tr></thead>
      <tbody>{rendem.map(a=><tr key={a.nome}><th scope="row">{a.nome}</th><td>{br(a.peso)}%</td><td>{a.acerto===null?"Sem dados":a.acerto+"%"}</td><td>{br(a.ganho)} pontos</td></tr>)}</tbody></table>}
    <p className="est-aviso">É uma leitura do seu estudo, pelo acervo deste site. Não é a nota da prova nem a regra de correção da banca. Nos blocos de verdadeiro ou falso, conta a fração de itens certos. Questão sem gabarito definitivo fica de fora.</p>
  </>;
}
