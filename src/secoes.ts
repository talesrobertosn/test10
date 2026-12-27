import {MARCA} from "./marca";
// Mapa do site. "pronto" indica o que já funciona; o resto aparece como "em construção", sem prometer data.

export interface Secao {
  id: string;
  nome: string;
  grupo: "Estudar" | "Plantão" | "Acompanhar" | "Projeto" | "Laboratório";
  resumo: string;
  pronto: boolean;
  /** O que falta para abrir, em uma frase. */
  falta?: string;
}

const laboratorio:Secao[]=import.meta.env?.DEV ? ["exantemas","vacinas","investiga","calculadoras"].map(id=>({id,nome:id[0].toUpperCase()+id.slice(1),grupo:"Laboratório",resumo:"Ambiente de testes.",pronto:true})) : [];

export const secoes: Secao[] = [
  ...laboratorio,
  { id: "minha-pagina", nome: "Minha página", grupo: "Acompanhar", resumo: "Retome seus treinos e acompanhe a meta do dia.", pronto: true },
  { id: "conquistas", nome: "Conquistas", grupo: "Acompanhar", resumo: "Sua sequência e os emblemas conquistados.", pronto: true },
  { id: "ligas", nome: "Ligas por serviço", grupo: "Acompanhar", resumo: "Classificação privada geral e semanal.", pronto: true },
  { id: "banquinhos", nome: "Banquinhos", grupo: "Acompanhar", resumo: "Poses do Banco e álbum de descobertas.", pronto: true },
  { id: "ranking", nome: "Ranking", grupo: "Acompanhar", resumo: "Quem mais respondeu questões na turma, no geral e na semana.", pronto: true },
  { id: "treinar", nome: "Treinar", grupo: "Estudar", resumo: "Treine para o TEA ou o TSA. Escolha também ME1, ME2, ME3 ou concursos.", pronto: true },
  { id: "simulado-nacional", nome: "Simulado Nacional", grupo: "Estudar", resumo: "Prova com tempo marcado e comparação com a turma do acervo.", pronto: true },
  { id: "resumos", nome: "Resumos", grupo: "Estudar", resumo: "Biblioteca de anestesiologia por área.", pronto: true },
  { id: "cronograma", nome: "Cronograma", grupo: "Acompanhar", resumo: "Metas diárias, folgas e revisões da semana.", pronto: true },
  { id: "desempenho", nome: "Desempenho", grupo: "Acompanhar", resumo: "Seus acertos por área e sua evolução.", pronto: true },
  { id: "revisao", nome: "Revisão", grupo: "Estudar", resumo: "Questões para rever hoje de acordo com a sua confiança.", pronto: true },
  { id: "flashcards", nome: "Flashcards", grupo: "Estudar", resumo: "Cartões de pergunta e resposta que voltam no dia certo.", pronto: true },
  { id: "shorts", nome: "Shorts", grupo: "Estudar", resumo: "Uma questão por tela, para poucos minutos.", pronto: true },
  { id: "favoritas", nome: "Favoritas", grupo: "Estudar", resumo: "As questões que você marcou para guardar.", pronto: true },
  { id: "erros", nome: "Caderno de erros", grupo: "Acompanhar", resumo: "Volte aos pontos em que teve dificuldade.", pronto: true },
  { id: "temas", nome: "Temas que mais caem", grupo: "Acompanhar", resumo: "Explore os assuntos das questões classificadas.", pronto: true },
  { id: "emergencia", nome: "Emergência por peso", grupo: "Plantão", resumo: "Folha de emergência com doses por peso.", pronto: false, falta: "As doses brasileiras precisam ser escritas a partir da fonte e revisadas pela equipe médica." },
  { id: "sobre", nome: "Sobre o banco", grupo: "Projeto", resumo: `Como o ${MARCA.nome} ajuda na preparação para a prova de título.`, pronto: true },
  { id: "creditos", nome: "Direitos autorais e fontes", grupo: "Projeto", resumo: "Projetos abertos que servem de base.", pronto: true }
];

export const secaoPorId = (id: string): Secao | undefined => secoes.find((s) => s.id === id);
