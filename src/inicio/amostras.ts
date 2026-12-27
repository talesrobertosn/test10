type Amostra = { id:string; arquivo:string; pista:string; certa:string; opcoes:string[]; fonte:string };
type Caso = { esperado:string; certa:string; opcoes:string[]; ids:string[]; achados:string[] };

// Uma prova só pode ser usada quando o build declara explicitamente o acervo privado.
export const permiteAmostraDeProva=typeof __CONTEUDO_PRIVADO__!=="undefined"&&__CONTEUDO_PRIVADO__===true;

export const MANCHAS: Amostra[] = [];
export const CASO: Caso = { esperado:"", certa:"", opcoes:[], ids:[], achados:[] };
