import {Brisa} from "../componentes/Brisa";
import {ArrowRight} from "lucide-react";
import {useTurma} from "../componentes/Turma";
import {Cabeca} from "./Comuns";
import atlas from "../arte/novidades/atlas.webp";
import cartoesDia from "../arte/quadros/flashcards-dia.webp";
import cartoesNoite from "../arte/quadros/flashcards-noite.webp";
import temasDia from "../arte/quadros/temas-dia.webp";
import temasNoite from "../arte/quadros/temas-noite.webp";
import armarioDia from "../arte/casa/armario-dia.webp";
import armarioNoite from "../arte/casa/armario-noite.webp";
import "./quadros.css";

function Quadro({arte,noite,destino,titulo,texto,chamada}:{arte:string;noite?:string;destino:string;titulo:string;texto:string;chamada:string}){
  const {escuro}=useTurma();
  return <article className="ini-cartao" data-vivo={false}>
    <img src={escuro&&noite?noite:arte} alt="" width="612" height="304" loading="lazy" decoding="async" draggable={false}/>
    <Brisa tipo="ceu"/>
    <h3><a href={"#"+destino}>{titulo}</a></h3>
    <p>{texto}</p>

    <a className="ini-ir" href={"#"+destino} tabIndex={-1} aria-hidden={true}>{chamada} <ArrowRight size={16} aria-hidden="true"/></a>
  </article>;
}

export function Quadros({compacto=false}:{compacto?:boolean}){
  if(compacto)return <section className="ini-nivel" aria-labelledby="qd-titulo">
    <Cabeca id="qd-titulo" titulo="Ferramentas de estudo"/>
    <ul className="ini-ferramentas">
      {[
        ["flashcards","Flashcards","Revise com cartões."],
        ["temas","Temas mais cobrados","Veja o que mais cai em cada prova."],
        ["atlas","Atlas 3D","Explore ossos, músculos, nervos e vasos."],
        ["conquistas","Conquistas","Acompanhe seus emblemas."],
      ].map(([rota,nome,frase])=><li key={rota}>
        <a href={"#/"+rota}>{nome} <ArrowRight size={16} aria-hidden="true"/></a>
        <span>{frase}</span>
        {rota==="conquistas"&&<a href="#/banquinhos">Ver os Banquinhos</a>}
      </li>)}
    </ul>
  </section>;
  return <section className="ini-nivel" aria-labelledby="qd-titulo">
    <Cabeca id="qd-titulo" titulo="Ferramentas de estudo" texto="Escolha como revisar."/>

    <div className="ini-cartoes ini-cartoes--seis">

      <Quadro arte={cartoesDia} noite={cartoesNoite} destino="/flashcards" titulo="Flashcards" chamada="Estudar os cartões" texto="Organize a revisão por cartões."/>
      <Quadro arte={temasDia} noite={temasNoite} destino="/temas" titulo="Temas mais cobrados" chamada="Ver os temas" texto="Contado prova a prova. Comece pelo que mais cai."/>
      <Quadro arte={atlas} destino="/atlas" titulo="Atlas 3D" chamada="Abrir o atlas" texto="Ossos, músculos, nervos e vasos para girar e aproximar."/>

      <Quadro arte={armarioDia} noite={armarioNoite} destino="/conquistas" titulo="Conquistas" chamada="Ver as conquistas" texto="Emblemas que acompanham a sua constância."/>
    </div>
  </section>;
}
