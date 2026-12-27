declare const __TEMAS_PED__: ReturnType<typeof import("./inicio/contagem").temasMaisCobrados>;
declare const __LIVROS_PED__: import("./inicio/dados").ResumoBiblioteca[];
declare const __FERRAMENTAS_PED__: Pick<import("../nucleo/registro").Ferramenta,"id"|"nome"|"grupo"|"descricao"|"publico">[];
declare const __INVESTIGA_PED__: boolean;
declare const __CONTEUDO_PRIVADO__: boolean;
declare const __TOTAL_QUESTOES__: number;
/** Há percentuais oficiais de acerto por alternativa em provas/acertos.json. */
declare const __TEM_ACERTOS__: boolean;
declare const __SITE_PED__: string;
