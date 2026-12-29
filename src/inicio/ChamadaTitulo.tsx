import {ArrowRight} from "lucide-react";
import {useEffect,useState} from "react";
import {fraseGratis} from "../treino/cota";
import {guardarVoltar} from "../treino/passagem";

const recados=[
  "O cirurgião disse “só mais dez minutos”. Pode abrir o simulado.",
  "Deixei a luz acesa. A conta é do hospital.",
  "Chamaram de procedimento rápido. Trouxe o carregador?",
  "Minha parte no plantão é dar suporte. Literalmente.",
  "O plantão troca às sete. Eu fico.",
  "Trouxe café? Ótimo. Aqui só tem a garrafa.",
];
const chave="anestesio:inicio:recado";
function proximoRecado(){
  try{
    const anterior=Number(localStorage.getItem(chave)??-1);
    if(Number.isInteger(anterior)&&anterior>=0)return (anterior+1)%recados.length;
  }catch{ /* Armazenamento bloqueado. */ }
  return Math.floor(Math.random()*recados.length);
}

export function ChamadaTitulo(){
  const [recado]=useState(proximoRecado);
  useEffect(()=>{
    try{localStorage.setItem(chave,String(recado))}catch{ /* A visita fica sem registro. */ }
  },[recado]);
  return <>
    <div className="ini-convite">
      {/* A frase com o assunto fica dentro do título: é por ela que a busca entende a página. */}
      <h1 id="ini-titulo">Puxe um banco. <span className="ini-linha">Banco de questões de anestesiologia para ME1, ME2, ME3, TEA e&nbsp;TSA.</span></h1>
      <div className="acoes" role="group" aria-label="Prova de título e especialização">
        <a className="botao principal" href="#/treinar">Treinar questões <ArrowRight size={19} aria-hidden="true"/></a>
      </div>
      <p className="ini-gratis"><a href="#/conta/criar" onClick={()=>guardarVoltar({rota:"/treinar"})}>Criar conta grátis, sem cartão</a> <a href="#/conta">Entrar</a>{fraseGratis!=="Sem cartão."&&<small>{fraseGratis}</small>}</p>
      <p className="ini-recado">{recados[recado]}</p>
    </div>
  </>;
}
