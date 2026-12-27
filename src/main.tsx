import {RecuperarPagina} from "./componentes/RecuperarPagina";
// Sem o pacote no ambiente offline, permanece a serifada de reserva.
import.meta.glob("/node_modules/@fontsource-variable/source-serif-4/index.css", { eager: true, exhaustive: true });
import.meta.glob("/node_modules/@fontsource-variable/source-serif-4/full.css", { eager: true, exhaustive: true });
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./estilo.css";
import "./componentes/cenarios.css";
import "./casa.css";
import "./impressao.css";
import { Turma } from "./componentes/Turma";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

import {prepararRetorno} from "./treino/Conta";
import {iniciarPrecarga} from "./util/precarga";
import {navegarSemRecarregar} from "./rota";

prepararRetorno();
iniciarPrecarga();
navegarSemRecarregar();
createRoot(document.getElementById("raiz") as HTMLElement).render(
  <StrictMode>
    <RecuperarPagina><Turma><App /></Turma></RecuperarPagina>
  </StrictMode>
);
