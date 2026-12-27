type Amostra = { id:string; arquivo:string; pista:string; certa:string; opcoes:string[]; fonte:string };
type Caso = { esperado:string; certa:string; opcoes:string[]; ids:string[]; achados:string[] };

export const MANCHAS: Amostra[] = [];
export const CASO: Caso = { esperado:"", certa:"", opcoes:[], ids:[], achados:[] };
