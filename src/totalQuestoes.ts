/** Total de questões do acervo desta instalação, contado na montagem do aplicativo. */
import {acervoPrivado} from "./treino/acervoPrivado";
const publicadas=typeof __TOTAL_QUESTOES__==="number"?__TOTAL_QUESTOES__:0;
/** Sem prova publicada, vale o acervo que a pessoa abriu neste navegador. */
export const totalQuestoes=publicadas||(typeof localStorage==="undefined"?0:acervoPrivado()?.total??0);
/** Arredondado para baixo na centena. */
export const centenas=Math.floor(totalQuestoes/100)*100;
/** Quem ainda não entrou não baixa o acervo. Para os textos de venda, vale o total do pacote da equipe, arredondado para baixo. */
const DO_ACERVO=4100;
export const maisDeQuestoes="mais de "+(centenas||DO_ACERVO).toLocaleString("pt-BR")+" questões";
