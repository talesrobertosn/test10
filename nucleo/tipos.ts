// Toda calculadora, escore ou regra aparece para a tela neste formato, venha de onde vier o motor.

export type Valor = number | string | boolean;
export type Valores = Record<string, Valor | undefined>;

export interface Opcao {
  id: string;
  rotulo: string;
  pontos?: number;
}

export interface Entrada {
  id: string;
  rotulo: string;
  tipo: "numero" | "escolha" | "simnao";
  unidade?: string;
  min?: number;
  max?: number;
  passo?: number;
  inteiro?: boolean;
  opcional?: boolean;
  ajuda?: string;
  opcoes?: Opcao[];
  /** Quando existe, o campo só aparece (e só é cobrado) se a resposta for verdadeira. */
  visivel?: (valores: Valores) => boolean;
}

export interface Linha {
  rotulo: string;
  valor: string;
  unidade?: string;
}

/** Item de uma seção longa do resultado. */
export interface Item {
  nome: string;
  /** Ausente quando não há resultado; o motivo vai em alertas. */
  valor?: string;
  volume?: string;
  fonte: string;
  notas: string[];
  alertas: string[];
  /** Outras fontes e detalhes, em texto recolhido. */
  outras: string[];
}

export interface Secao {
  titulo: string;
  texto?: string;
  fonte?: string;
  lista?: string[];
  itens?: Item[];
}

export interface Resultado {
  ok: boolean;
  /** Erros por campo, quando ok é falso. A chave "geral" vale para o conjunto. */
  erros: Record<string, string>;
  linhas: Linha[];
  passos?: string[];
  faixa?: { nomes: string[]; indice: number };
  grafico?: { min: number; max: number; x: number; y: number; curvas: string[]; ler: (x: number) => number[] };
  fluxo?: { volume: number; minutos: number };
  interpretacao?: string;
  criterios?: string[];
  /** Alertas de segurança, mostrados em destaque. */
  alertas?: string[];
  /** Conteúdo longo, mostrado abaixo do formulário. */
  secoes?: Secao[];
  avisos: string[];
}

export interface Origem {
  projeto: string;
  pasta: string;
  licenca: string;
  idOriginal: string;
}

export interface Ferramenta {
  id: string;
  nome: string;
  grupo: string;
  publico: string;
  descricao: string;
  entradas: Entrada[];
  metodo?: string;
  cuidado: string;
  fonteExterna?: { texto: string; url: string };
  origem: Origem;
  exemplo?: boolean;
  interface?: "mesa" | "grafico" | "instrumento" | "escore";
  sortear?: ()=>Valores;
  treino?: { enunciado: string; valores: Valores }[];
  restrita?: boolean;
  revisao: "pendente" | "aprovada";
  calcular(valores: Valores): Resultado;
}

export const AVISO_PADRAO =
  "Uso exclusivo para estudo. Confira o resultado na fonte.";

export const erro = (erros: Record<string, string>): Resultado => ({
  ok: false,
  erros,
  linhas: [],
  avisos: []
});

/** Número no padrão brasileiro, com vírgula decimal. */
export const numero = (valor: number, casas = 2): string =>
  valor.toLocaleString("pt-BR", { minimumFractionDigits: 0, maximumFractionDigits: casas });
