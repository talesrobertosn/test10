import {MARCA} from "../marca";

export const endereco=MARCA.email;
/** Caixa pessoal já usada no atendimento do Orto Questões. */
export const caixaPronta=!!endereco&&!endereco.endsWith(".example");
