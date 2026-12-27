import { investigacao } from "../componentes/portal/rotas";
import { diasEntre, hojeBR } from "../util/dia";

type Novidade = {
  data: string;
  titulo: string;
  frase: string;
  destino: string;
  categoria: "Ferramenta" | "Provas" | "Resumo";
};

// Acrescente uma linha no início.
const catalogo: Novidade[] = [
  {data:"2026-12-23", titulo:"Provas por objetivo", frase:"ME1, ME2, ME3, TEA, TSA e concursos.", destino:"/provas", categoria:"Provas"},
  {data:"2026-12-22", titulo:"Simulado Nacional", frase:"Acompanhe a prova do mês e o ranking.", destino:"/simulado-nacional", categoria:"Provas"},
  {data:"2026-12-22", titulo:"Resumos", frase:"Experimente a nova leitura por assunto.", destino:"/resumos", categoria:"Resumo"},
  {data:"2026-12-22", titulo:"Atlas 3D", frase:"Explore a anatomia do adulto em três dimensões.", destino:"/atlas", categoria:"Ferramenta"},
];

export const novidades = catalogo.filter(n => investigacao || n.destino !== "/investiga");

export function novo(data: string, hoje = hojeBR()) {
  const dias = diasEntre(data, hoje);
  return dias >= 0 && dias < 21;
}
