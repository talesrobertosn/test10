import type { Ferramenta } from "./tipos.js";

export const EM_CONFERENCIA: string[] = [];
const todas: Ferramenta[] = [];

export const ferramentas = todas.filter((f) => f.revisao === "aprovada" && !EM_CONFERENCIA.includes(f.id));

export const ferramentaPorId = (id: string): Ferramenta | undefined => ferramentas.find((f) => f.id === id);

// Só para os testes: inclui as que estão fora do site.
export const ferramentasComConferencia = todas;

export type { Ferramenta, Entrada, Resultado, Valores } from "./tipos.js";
