type Mapa = Record<string, string | null>;
export type EtapaProgramada = {
  idade: string; rotulo: string; porFonte: Mapa; paginas?: Mapa; diverge: boolean; condicional?: boolean; nota?: string;
};
export type Tarefa = {
  id: string; nome: string; objetivo: string; etapas: EtapaProgramada[];
  tipo?: string; metodo?: string; resumo?: string; resumoLigado?: string; naProva?: string[];
  restricoes?: string | Mapa; problemas?: string | Mapa; situacoesEspeciais?: string | Mapa;
};
export type Calendario = {
  atualizadoEm: string; aviso?: string; idades: string[]; tarefas: Tarefa[];
  fontes: {id: string; nome: string; url?: string; pagina?: string}[];
};
