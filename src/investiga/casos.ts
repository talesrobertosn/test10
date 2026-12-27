import type { Caso, Opcao } from "../../nucleo/investiga";

const chave = "anestesio:investiga:album";
/** Os casos resolvidos ficam neste navegador. O código não muda: é ele que está guardado em quem já usou. */
export const codigoDoCaso = (c: Caso) =>
  c.esperado + "#" + c.marcados.reduce((s, i) => (s * 31 + i.length) >>> 0, 0);
export function lerAlbum(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(chave) ?? "[]");
    return Array.isArray(ids) ? ids.filter((i) => typeof i === "string") : [];
  } catch {
    return [];
  }
}
export function guardarNoAlbum(c: Caso) {
  const lista = [...new Set([...lerAlbum(), codigoDoCaso(c)])];
  try {
    localStorage.setItem(chave, JSON.stringify(lista));
  } catch {}
}

/** O mesmo caso para todo mundo no mesmo dia, pelo relógio de quem estuda. */
export function casoDoDia(total: number, agora = new Date()) {
  const dia = Math.floor((agora.getTime() - agora.getTimezoneOffset() * 60000) / 86400000);
  return (dia * 67) % total;
}

/** Sorteia primeiro entre os que ainda não foram resolvidos e nunca repete o que está aberto. */
export function sortearCaso(casos: Caso[], atual: number, contexto = "", album = lerAlbum(), acaso = Math.random) {
  const outros = casos.map((_, i) => i).filter((i) => i !== atual && (!contexto || casos[i].marcados.includes(contexto)));
  const novos = outros.filter((i) => !album.includes(codigoDoCaso(casos[i])));
  const lista = novos.length ? novos : outros;
  return lista[Math.floor(acaso() * lista.length)] ?? Math.max(atual, 0);
}

/** A resposta e as opções com que ela mais se confunde, em ordem alfabética para não entregar qual é. */
export function alternativas(caso: Caso, opcoes: Opcao[]) {
  const certa = opcoes.find((d) => d.id === caso.esperado);
  if (!certa) return [];
  const ids = [
    certa.id,
    ...certa.naoConfundir.map((n) => n.opcao),
    ...opcoes.filter((d) => d.naoConfundir.some((n) => n.opcao === certa.id)).map((d) => d.id),
    ...opcoes.filter((d) => d.grupo === certa.grupo).map((d) => d.id),
    ...opcoes.map((d) => d.id),
  ];
  return [...new Set(ids)]
    .flatMap((id) => opcoes.find((d) => d.id === id) ?? [])
    .slice(0, 5)
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
}

/** O que separa duas opções, escrito na ficha de uma ou da outra. */
export function diferencaEntre(a: Opcao, b?: Opcao) {
  const direta = b && a.naoConfundir.find((x) => x.opcao === b.id);
  if (direta) return { de: a, ...direta };
  const inversa = b?.naoConfundir.find((x) => x.opcao === a.id);
  return inversa && b ? { de: b, ...inversa } : undefined;
}

export function pontuacao(caso: Caso, resposta: string, reveladas: number) {
  return resposta === caso.esperado ? 1 + caso.marcados.length - reveladas : 0;
}
