import {MARCA} from "../marca";
import marca from "../arte/marca-504.webp";
import marcaNoite from "../arte/marca-noite-504.webp";
import { Moon, Sun } from "lucide-react";
import { useTurma } from "./Turma";
import { Navegacao } from "./Navegacao";
import { AcessoConta } from "./AcessoConta";
import { rotaDoEndereco } from "../rota";

/** O topo do site, na estrutura do projeto original: a marca, os destinos com o Menu e, à direita, as preferências. */
export const Cabecalho = (_: { atual?: string }) => {
  const { escuro, trocar, pausa } = useTurma();
  const luz = escuro ? "Modo dia" : "Modo noite";
  return (
    <header className="cabecalho">
      <div className="cabecalho-dentro cabecalho__interno">
        <a className="marca cabecalho__marca" data-mover={!pausa&&!/^#\/(sessao|questao|shorts|resumos|simulado-nacional|treinar\/)/.test(rotaDoEndereco())} href="#/" aria-label={`${MARCA.nome}, página inicial`}><span className="marca-animada"><img src={marca} alt="" width="900" height="300" decoding="async" {...{fetchpriority:"high"}}/><img className="letras-noite" src={marcaNoite} alt="" aria-hidden="true" width={900} height={300} decoding="async" {...{fetchpriority:"high"}}/><span className="mocho-logo" aria-hidden="true"/></span></a>
        <Navegacao />
        <div className="preferencias cabecalho__acoes">
          <a className="cabecalho__planos" href="#/planos" aria-current={/^#\/planos(?:[/?]|$)/.test(rotaDoEndereco()) ? "page" : undefined}>Planos</a>
          <AcessoConta />
          <button onClick={trocar} aria-label={luz} title={luz}>{escuro ? <Sun/> : <Moon/>}</button>
        </div>
      </div>
    </header>
  );
};
