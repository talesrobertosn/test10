import {Topo,Placa} from "../cadernos/Comuns";
import {Trophy,Star,Medal,Award} from "lucide-react";
import {Brisa} from "../../componentes/Brisa";
import {Ator} from "../../componentes/Quarto";
import {proprias} from "../../componentes/Animado";
import {useTurma} from "../../componentes/Turma";
import dia from "../../arte/casa/estacao-dia.webp";
import noite from "../../arte/casa/estacao-noite.webp";
import {VITRINE_MAXIMO,type Item} from "./album";
import {Medalha} from "./Medalha";
import "./sala.css";

export function SalaDaTurma({ganhos,vitrine,editar}:{ganhos:Item[];vitrine:number[];editar:()=>void}){
  const {escuro,pausa}=useTurma();
  const mural=vitrine.length
    ? vitrine.flatMap(id=>ganhos.filter(e=>e.id===id))
    : [...ganhos].sort((a,b)=>(b.em??0)-(a.em??0)).slice(0,VITRINE_MAXIMO);
  const legenda=mural.length
    ? (vitrine.length?"Na vitrine":"Conquistas recentes")+": "+mural.map(e=>e.nome).join(", ")+"."
    : "Responda à primeira questão para ganhar um emblema.";
  return <>
    <Topo id="arm-abertura" selo="Armário de emblemas" titulo="Conquistas" icone={Trophy} cena="conquistas"
      placas={<>
        <Placa nome="Emblemas" valor={ganhos.length} apoio="conquistados" icone={Medal}/>
        <Placa nome="Na vitrine" valor={vitrine.length} apoio="escolhidos por você" icone={Star}/>
        <Placa nome="Vagas" valor={VITRINE_MAXIMO-vitrine.length} apoio="livres na vitrine" icone={Award}/>
      </>}>
      <p>Cada questão, cada dia de estudo e cada revisão destravam emblemas. Escolha três para a vitrine da sua ficha.</p>
      <button className="cd-acao" type="button" onClick={editar} aria-haspopup="dialog"><Star size={17}/><strong>Editar vitrine</strong></button>
    </Topo>
    <section className="estacao" aria-label="Sala da Turma">
    <div className="quarto-turma estacao-cena" data-noite={escuro} data-pausa={pausa}>
      <img className="estacao-pintura" src={escuro?noite:dia} alt="Sala de leitura na antiga estação de trem" width="1360" height="765" decoding="async" loading="lazy"/>
      <Brisa tipo="po"/><span className="estacao-luz" aria-hidden="true"/>
      <button type="button" className="estacao-mural" onClick={editar} aria-label="Escolher emblemas para o mural" aria-haspopup="dialog">
        {mural.length?mural.map(e=><Medalha key={e.id} id={e.id} tamanho={80}/>):<span aria-hidden="true">+</span>}
      </button>
      {(["azul","verde","ambar"] as const).map(quem=>
        <Ator key={quem} quem={quem} pausa={pausa} pose={proprias[quem]} vitrine/>)}
    </div>
    <h2>Sala da Turma</h2>
    <p>{legenda} Toque na turma para conversar.</p>
  </section></>;
}
