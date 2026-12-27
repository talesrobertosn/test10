import type { Calendario } from "./modelo";
import { idadesDeEstudo, registros, type Registro } from "./estudo";

export const nomeEtapaProgramada = ({v,d}:Registro) => v.nome + " · " + d.rotulo;
export type Etapa = {
  tipo: "etapas" | "idade" | "fonte";
  alvo: Registro;
  fonte: string;
  opcoes: string[];
  itens: Registro[];
};

export function corretas(e: Etapa) {
  if (e.tipo === "idade") return [e.alvo.d.idade];
  if (e.tipo === "fonte") return [e.fonte];
  return e.itens.filter(r => r.d.idade === e.alvo.d.idade).map(r => r.chave);
}

function sortear<T>(lista:T[]) {
  const copia = lista.slice();
  for (let i=copia.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [copia[i],copia[j]] = [copia[j],copia[i]];
  }
  return copia;
}

function elegivel(r:Registro, fonte:string, todos:Registro[]) {
  return !!r.d.porFonte[fonte] && !r.d.condicional &&
    todos.filter(t => t.d.porFonte[fonte] && nomeEtapaProgramada(t) === nomeEtapaProgramada(r)).length === 1;
}

export function atribuicoes({d}:Registro, fontes:string[]) {
  if (!d.diverge || d.condicional || fontes.length < 2 || !fontes.every(f => d.porFonte[f])) return [];
  return fontes.filter(f => {
    const trecho = d.porFonte[f]!.toLowerCase().trim();
    return fontes.filter(g => d.porFonte[g]!.toLowerCase().trim() === trecho).length === 1;
  });
}

export function acertou(e:Etapa, marcadas:string[]) {
  const esperadas = corretas(e);
  return esperadas.length === marcadas.length && esperadas.every(id => marcadas.includes(id));
}

export function rodada(c:Calendario, fonte:string, inicio:string): Etapa[] {
  const fontes = c.fontes.map(f => f.id);
  const idades = idadesDeEstudo(c);
  const todos = c.idades.flatMap(i => registros(c,i));
  const banco = sortear(todos.filter(r => elegivel(r,fonte,todos)));
  const comparacoes = todos.flatMap(alvo => atribuicoes(alvo,fontes).map(f => ({alvo,fonte:f})));
  const lista:Etapa[] = [];
  const ordem = sortear([...new Set(banco.map(r => r.d.idade))]);
  if (ordem.length < 4) return [];
  if (ordem.includes(inicio)) ordem.unshift(...ordem.splice(ordem.indexOf(inicio),1));
  for (const idade of ordem) {
    const certas = banco.filter(r => r.d.idade === idade);
    const outras = banco.filter(r => r.d.idade !== idade);
    if (lista.length === 1 || lista.length === 4) {
      const opcoes = [idade,...sortear(ordem.filter(i => i !== idade)).slice(0,3)];
      opcoes.sort((a,b) => idades.indexOf(a)-idades.indexOf(b));
      lista.push({tipo:"idade",alvo:certas[0],fonte,opcoes,itens:[certas[0]]});
    } else {
      if (certas.length > 5 || certas.length+outras.length < 6) continue;
      const itens = sortear([...certas,...sortear(outras).slice(0,6-certas.length)]);
      lista.push({tipo:"etapas",alvo:certas[0],fonte,itens,opcoes:itens.map(r => r.chave)});
    }
    if (lista.length === 2 && comparacoes.length) {
      const escolha = sortear(comparacoes)[0];
      lista.push({...escolha,tipo:"fonte",itens:[escolha.alvo],opcoes:fontes});
    }
    if (lista.length === 5) break;
  }
  return lista;
}
