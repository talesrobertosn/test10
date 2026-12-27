import {Brisa} from "../componentes/Brisa";
import {useState,type ReactNode} from "react";
import {ArrowRight,Check,X} from "lucide-react";
import {investigacao} from "../componentes/portal/rotas";
import {useTurma} from "../componentes/Turma";
import {Cabeca} from "./Comuns";
import {CASO,MANCHAS} from "./amostras";
import exantemas from "../arte/novidades/exantemas.webp";
import exantemasNoite from "../arte/novidades/exantemas-noite.webp";
import investiga from "../arte/novidades/investiga.webp";
import investigaNoite from "../arte/novidades/investiga-noite.webp";
import atlas from "../arte/novidades/atlas.webp";
import cartoesDia from "../arte/quadros/flashcards-dia.webp";
import cartoesNoite from "../arte/quadros/flashcards-noite.webp";
import temasDia from "../arte/quadros/temas-dia.webp";
import temasNoite from "../arte/quadros/temas-noite.webp";
import armarioDia from "../arte/casa/armario-dia.webp";
import armarioNoite from "../arte/casa/armario-noite.webp";
import "./quadros.css";

/** Uma ferramenta: a pintura inteira em cima e o texto no papel, embaixo. Com `children`, um pedaço dela funciona ali mesmo. */
function Quadro({arte,noite,destino,titulo,texto,chamada,children}:{arte:string;noite?:string;destino:string;titulo:string;texto:string;chamada:string;children?:ReactNode}){
  const {escuro}=useTurma();
  return <article className="ini-cartao" data-vivo={!!children}>
    <img src={escuro&&noite?noite:arte} alt="" width="612" height="304" loading="lazy" decoding="async" draggable={false}/>
    <Brisa tipo="ceu"/>
    <h3><a href={"#"+destino}>{titulo}</a></h3>
    <p>{texto}</p>
    {children}
    <a className="ini-ir" href={"#"+destino} tabIndex={children?undefined:-1} aria-hidden={children?undefined:true}>{chamada} <ArrowRight size={16} aria-hidden="true"/></a>
  </article>;
}

function Opcoes({opcoes,certa,resposta,responder}:{opcoes:string[];certa:string;resposta:string;responder:(o:string)=>void}){
  return <div className="qd-opcoes">{opcoes.map(o=><button key={o} type="button" disabled={!!resposta} data-certa={!!resposta&&o===certa} data-errada={resposta===o&&o!==certa} onClick={()=>responder(o)}>
    {o}{!!resposta&&o===certa&&<Check size={16} aria-label="Resposta certa"/>}{resposta===o&&o!==certa&&<X size={16} aria-label="Sua resposta"/>}</button>)}</div>;
}

function Manchas(){
  const [n,ir]=useState(0),[resposta,responder]=useState("");
  const m=MANCHAS[n];
  if(!m)return <p>Sem imagens de exemplo.</p>;
  return <div className="qd-vivo qd-mancha">
    <img key={m.arquivo} src={import.meta.env.BASE_URL+"figuras/"+m.arquivo} alt="Imagem do exercício de identificação" width="320" height="300" loading="lazy" decoding="async"/>
    <div>
      <strong>{m.pista}</strong>
      <Opcoes opcoes={m.opcoes} certa={m.certa} resposta={resposta} responder={responder}/>
      <p role="status">{resposta?<><a href={"#/exantemas/"+m.id}>Ver a ficha</a> <button type="button" onClick={()=>{ir((n+1)%MANCHAS.length);responder("")}}>Outra foto</button></>:m.fonte}</p>
    </div>
  </div>;
}

function Investigacao(){
  const [n,revelar]=useState(2),[resposta,responder]=useState("");
  if(!CASO.opcoes.length)return <p>Sem caso de exemplo.</p>;
  const vistos=resposta?CASO.achados.length:n;
  return <div className="qd-vivo qd-caso">
    <ol aria-live="polite" aria-label="Achados do caso">{CASO.achados.slice(0,vistos).map(a=><li key={a}>{a}</li>)}</ol>
    <strong>Qual é a sua hipótese?</strong>
    <Opcoes opcoes={CASO.opcoes} certa={CASO.certa} resposta={resposta} responder={responder}/>
    <p role="status">{resposta?<>{resposta===CASO.certa?"Resposta correta.":"Revise a resposta."} <a href="#/investiga">Resolver outro caso</a></>:
      n<CASO.achados.length?<button type="button" onClick={()=>revelar(n+1)}>Pedir mais um achado</button>:"Todos os achados estão na mesa."}</p>
  </div>;
}

export function Quadros(){
  return <section className="ini-nivel" aria-labelledby="qd-titulo">
    <Cabeca id="qd-titulo" titulo="Ferramentas de estudo" texto="Escolha como revisar."/>
    {investigacao&&<div className="ini-cartoes ini-cartoes--vivos">
      {investigacao&&<Quadro arte={exantemas} noite={exantemasNoite} destino="/exantemas" titulo="Exemplo visual" chamada="Abrir laboratório" texto="Teste a seleção de imagens."><Manchas/></Quadro>}
      {investigacao&&<Quadro arte={investiga} noite={investigaNoite} destino="/investiga" titulo="Exercício de investigação" chamada="Abrir laboratório"
        texto="Teste a apresentação progressiva de informações."><Investigacao/></Quadro>}
    </div>}
    <div className="ini-cartoes ini-cartoes--seis">

      <Quadro arte={cartoesDia} noite={cartoesNoite} destino="/flashcards" titulo="Flashcards" chamada="Estudar os cartões" texto="Organize a revisão por cartões."/>
      <Quadro arte={temasDia} noite={temasNoite} destino="/temas" titulo="Temas mais cobrados" chamada="Ver os temas" texto="Contado prova a prova. Comece pelo que mais cai."/>
      <Quadro arte={atlas} destino="/atlas" titulo="Atlas 3D" chamada="Abrir o atlas" texto="Ossos, músculos, nervos e vasos para girar e aproximar."/>

      <Quadro arte={armarioDia} noite={armarioNoite} destino="/conquistas" titulo="Conquistas" chamada="Ver as conquistas" texto="Emblemas que acompanham a sua constância."/>
    </div>
  </section>;
}
