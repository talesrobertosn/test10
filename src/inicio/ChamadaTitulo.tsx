import {ArrowRight} from "lucide-react";
import {MARCA} from "../marca";
import {fraseGratis} from "../treino/cota";
import {guardarVoltar} from "../treino/passagem";

export function ChamadaTitulo(){
  return <div className="boas-vindas">
    <span className="data-dia">Prova de título • TEA e TSA</span>
    <h1 id="ini-titulo">Banco de questões de anestesiologia</h1>
    <p className="lide">{MARCA.promessa}</p>
    <div className="acoes">
      <a className="botao principal" href="#/treinar">Treinar questões <ArrowRight size={19} aria-hidden="true"/></a>
    </div>
    <p className="ini-gratis"><a href="#/conta/criar" onClick={()=>guardarVoltar({rota:"/treinar"})}>Criar conta grátis, sem cartão</a> · <a href="#/conta">Entrar</a>{fraseGratis!=="Sem cartão."&&<small>{fraseGratis}</small>}</p>
  </div>;
}
