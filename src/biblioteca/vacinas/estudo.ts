import type { Calendario, EtapaProgramada, Tarefa } from "./modelo";
import { inicioEmMeses } from "./idade";

export const sigla = (id: string) => id.toUpperCase();
export type Escolha = { v: Tarefa; d: EtapaProgramada };
export type Registro = Escolha & { chave: string };

export function idadesDeEstudo(c: Calendario) {
  return c.idades.filter(i => inicioEmMeses(i) !== undefined);
}

export function registros(c: Calendario, idade: string, fonte?: string): Registro[] {
  return c.tarefas.flatMap(v => v.etapas.flatMap((d, i) =>
    d.idade === idade && (!fonte || d.porFonte[fonte]) ? [{v,d,chave:v.id + ":" + i}] : []));
}

// Compara só as linhas do calendário. Uma menção pode ser condicional.
export function caderneta(c: Calendario, idade: string, fonte: string, feitas: ReadonlySet<string>) {
  const idades = idadesDeEstudo(c);
  const linhas = idades.slice(0, idades.indexOf(idade) + 1).flatMap(i => registros(c, i, fonte));
  const faltam = linhas.filter(r => !feitas.has(r.chave));
  const atrasadas = faltam.filter(r => r.d.idade !== idade);
  return { linhas, faltam, atrasadas };
}

export function divergem(d: EtapaProgramada) {
  return d.diverge && new Set(Object.values(d.porFonte).filter(Boolean)).size > 1;
}

// Alinha palavras em ordem, inclusive quando há uma inserção no meio da frase.
export function diferencas(d: EtapaProgramada, fonte: string) {
  const texto = d.porFonte[fonte] || "";
  const partes = texto.split(/(\s+)/);
  const palavras = partes.filter((_,i) => i%2 === 0);
  const comuns = new Set(palavras.keys());
  if (divergem(d)) {
    for (const f of Object.keys(d.porFonte)) {
      if (!d.porFonte[f] || f === fonte) continue;
      const outras = d.porFonte[f]!.split(/\s+/);
      const n = palavras.length, m = outras.length;
      const tabela = Array.from({length:n+1}, () => new Uint16Array(m+1));
      const igual = (i:number,j:number) => palavras[i].toLowerCase() === outras[j].toLowerCase();
      for (let i=n-1;i>=0;i--) for (let j=m-1;j>=0;j--) {
        tabela[i][j] = igual(i,j) ? 1+tabela[i+1][j+1] : Math.max(tabela[i+1][j],tabela[i][j+1]);
      }
      let j = 0;
      for (let i=0;i<n;i++) {
        while (j<m && !igual(i,j) && tabela[i][j+1]>tabela[i+1][j]) j++;
        if (j<m && igual(i,j)) j++;
        else comuns.delete(i);
      }
    }
  }
  return partes.map((valor,i) => ({valor, destaque:i%2 === 0 && !comuns.has(i/2)}));
}

export function periodosDeEncaixe(c: Calendario, atual: string) {
  const periodos = idadesDeEstudo(c);
  const inicio = periodos.indexOf(atual);
  return inicio < 0 ? [] : periodos.slice(inicio);
}
