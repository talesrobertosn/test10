import {useEffect,useState} from "react";
import {ArrowRight,Check} from "lucide-react";
import capa from "../arte/capas/farmacologia.webp";
import lombadas from "../arte/turma/lombadas.webp";
import {biblioteca,type ResumoBiblioteca} from "../inicio/dados";
import {usarProximidade} from "../inicio/usarProximidade";
import {trecho} from "./temas";

const como=[
  ["Por área","Escolha uma área para consultar os materiais disponíveis."],
  ["Por assunto","Use a busca para localizar um tema."],
  ["Questões relacionadas","Quando houver questões vinculadas, abra o treino durante a leitura."]
];
const usar=[
  ["Leia antes das questões.","No cronograma, os resumos dos temas do dia aparecem antes do treino."],
  ["Errou, volte ao tema.","Do comentário você chega ao resumo, quando ele existe, e retoma o treino."],
  ["Leia do seu jeito.","Marque trechos, faça anotações e continue de onde parou."]
];

/** O cartão demonstra o formato de leitura. */
export function SecaoBiblioteca(){
  const {alvo,perto}=usarProximidade();
  const [resumos,definir]=useState<ResumoBiblioteca[]>([]);
  useEffect(()=>{if(!perto)return;let vivo=true;biblioteca().then(l=>{if(vivo)definir(l)},()=>{});return ()=>{vivo=false}},[perto]);
  return <section ref={alvo} className="vd-secao vd-bib" aria-labelledby="vd-titulo-bib">
    <header className="vd-cabeca" data-revelar><p className="vd-sobre">Biblioteca de resumos</p>
      <h2 id="vd-titulo-bib">Como funciona a biblioteca</h2>
      <p>Consulte os resumos disponíveis e guarde suas anotações.</p></header>
    <div className="vd-bib__grade">
      <ol className="vd-bib__passos">{como.map(([titulo,texto],i)=><li key={titulo} data-revelar><span className="px-numero" aria-hidden="true">{i+1}</span><div><h3>{titulo}</h3><p>{texto}</p></div></li>)}</ol>
      <a className="vd-bib__cartao" href={"#/resumos"+(trecho.id&&"/"+trecho.id)} data-revelar>
        <span className="vd-bib__fonte"><img src={capa} alt="" width={52} height={52} loading="lazy" decoding="async"/>{trecho.fonte}</span>
        <span className="vd-bib__texto">{trecho.texto}</span>
        <span className="vd-bib__questao"><span className="vd-bib__selo">Na prova</span><span className="vd-bib__conceito">{trecho.naProva[0].toUpperCase()+trecho.naProva.slice(1)}</span></span>
        <span className="vd-bib__legenda">Exemplo de formato. <b>Abrir os resumos <ArrowRight size={13} aria-hidden="true"/></b></span>
      </a>
    </div>
    <div className="vd-bib__estudo" data-revelar>
      <div><h3>Como usar para estudar</h3>
        <ul className="vd-lista">{usar.map(([titulo,texto])=><li key={titulo}><Check size={16} aria-hidden="true"/><span><strong>{titulo}</strong> {texto}</span></li>)}</ul>
        <p className="vd-nota">Material de estudo, ainda em revisão editorial. Não use para orientar atendimento.</p></div>
      <div className="vd-bib__estante">
        <img className="vd-bib__lombadas" src={lombadas} alt="" width={1248} height={512} loading="lazy" decoding="async"/>
        {resumos.length>0&&<p className="vd-bib__estante-titulo">Já na estante</p>}
        {resumos.length>0&&<ul>{resumos.slice(0,6).map(r=><li key={r.id}><a href={"#/resumos/"+encodeURIComponent(r.id)}><i aria-hidden="true"/><span>{r.titulo}</span><small>~{r.minutos} min</small></a></li>)}</ul>}
        <a className="vd-link vd-bib__todos" href="#/resumos">Ver a estante inteira <ArrowRight size={14} aria-hidden="true"/></a>
      </div>
    </div>
  </section>;
}
