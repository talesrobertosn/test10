// Sem imports: o vite.config carrega este arquivo para montar o blog e as páginas de busca.

/** Barra de cima (computador). Os secundários somem quando a barra aperta e continuam no Menu. */
export interface Destino { destino: string; rotulo: string; curto?: string; secundario?: boolean; selo?: string }
export const LINKS: Destino[] = [
  { destino: "/treinar", rotulo: "Treinar" },
  { destino: "/temas", rotulo: "Temas que mais caem", curto: "Temas" },
  { destino: "/resumos", rotulo: "Resumos" },
  // o Ranking à vista, como no Orto.
  { destino: "/ranking", rotulo: "Ranking" },
  { destino: "/cronograma", rotulo: "Cronograma", secundario: true },
  { destino: "/desempenho", rotulo: "Desempenho" },
];
/** Páginas públicas (scripts/busca) que o rodapé liga em todas as telas: é por elas que o Google e quem chega de fora entram. */
export const GUIAS_PUBLICOS: [string, string][] = [
  ["prova-tea/","Prova do TEA"],["prova-tsa/","Prova do TSA"],["tea-ou-tsa/","TEA ou TSA"],["provas-me1-me2-me3/","ME1, ME2 e ME3"],
  ["54-pontos-anestesiologia/","Os 54 pontos"],["concurso-anestesiologista/","Concursos"],
];

/** Rodapé: três colunas curtas, como no Orto. */
export const RODAPE: { titulo: string; links: [string, string][] }[] = [
  { titulo: "Estudar", links: [["/treinar", "Treinar"], ["/simulado-nacional", "Simulado Nacional"], ["/temas", "Temas que mais caem"], ["/revisao", "Revisão"], ["/erros", "Caderno de erros"], ["/favoritas", "Favoritas"], ["/desempenho", "Seu desempenho"], ["/conquistas", "Conquistas"], ["/ranking", "Ranking"], ["/treinar/provas", "Questões por prova"]] },
  { titulo: "Ferramentas", links: [["/atlas", "Atlas 3D"], ["/cronograma", "Cronograma"], ["/resumos", "Resumos"], ["/minha-pagina", "Minha página"], ] },
  { titulo: "Projeto", links: [["/sobre", "O projeto"], ["/planos", "Planos"], ["/creditos", "Direitos autorais e fontes"], ["/minha-pagina", "Minha conta"], ["/termos", "Termos de uso"], ["/condicoes-assinatura", "Condições da Assinatura"], ["/privacidade", "Privacidade"], ["/contato", "Contato"], ["/menu", "Todas as páginas"]] },
];
