/** Total de questões do acervo desta instalação, contado na montagem do aplicativo. */
import {acervoPrivado} from "./treino/acervoPrivado";
const publicadas=typeof __TOTAL_QUESTOES__==="number"?__TOTAL_QUESTOES__:0;
/** Sem prova publicada, vale o acervo que a pessoa abriu neste navegador. */
export const totalQuestoes=publicadas||(typeof localStorage==="undefined"?0:acervoPrivado()?.total??0);
/** Arredondado para baixo na centena. */
export const centenas=Math.floor(totalQuestoes/100)*100;
export const maisDeQuestoes=centenas?"mais de "+centenas.toLocaleString("pt-BR")+" questões":"questões";
