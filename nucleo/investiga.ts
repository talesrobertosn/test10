export type Fonte = {
  obra: string;
  edicao?: string;
  volume?: string;
  pagina?: string | number;
  url?: string;
  secao?: string;
  capitulo?: string;
  parte?: string;
};
type Nota = { texto: string; fonte: Fonte };
export const pesos = { marca: 5, comum: 3, possivel: 1, contra: -4 };
export type Achado = { id: string; peso: keyof typeof pesos; porque: string; fonte: Fonte };
export type Opcao = {
  id: string;
  nome: string;
  grupo: string;
  prioridade: "alta" | "media" | "normal";
  naoPerder: boolean;
  contextos: Record<string, number>;
  fonteContexto: Fonte;
  achados: Achado[];
  exigeUmDe?: string[];
  alarmes: Nota[];
  comoConfirmar: Nota[];
  naoConfundir: { opcao: string; diferenca: string; fonte: Fonte }[];
  primeiroPasso: Nota;
  pegadinhaDeProva?: Nota;
  divergencias?: { texto: string; fontes: Fonte[] }[];
  resumo?: string;
  trechoResumo?: string;
  questoes?: string[];
};
export type Caso = { marcados: string[]; esperado: string };
export type Grupo = { id: string; nome: string; itens: { id: string; rotulo: string }[] };
export type Forca = keyof typeof pesos | "negada" | "contexto" | "foraDoContexto" | "semObrigatoria";
export type Motivo = { id: string; pontos: number; forca: Forca; porque: string; fonte: Fonte };
export type Hipotese = {
  opcao: Opcao;
  pontos: number;
  faixa: string;
  somou: Motivo[];
  contra: Motivo[];
  faltam: Achado[];
};
const ordem = { alta: 0, media: 1, normal: 2 };

/** Achado raro separa mais que achado comum. Calculada a partir do banco, nunca escrita à mão. */
const raridades = new WeakMap<readonly Opcao[], Map<string, number>>();
export function raridade(banco: readonly Opcao[]) {
  let mapa = raridades.get(banco);
  if (mapa) return mapa;
  const vezes = new Map<string, number>();
  for (const d of banco)
    for (const a of d.achados) if (a.peso !== "contra") vezes.set(a.id, (vezes.get(a.id) ?? 0) + 1);
  const n = banco.length + 1;
  mapa = new Map([...vezes].map(([id, v]) => [id, Math.log(n / v) / Math.log(Math.max(n, 9) / 8)]));
  raridades.set(banco, mapa);
  return mapa;
}
const porNome = (a: string, b: string) => a.localeCompare(b, "pt-BR");

/** Pontua inclusive os casos curtos do conferidor. A barreira para exibição fica em investigar. */
export function classificar(
  banco: readonly Opcao[],
  marcados: readonly string[],
  negados: readonly string[] = [],
) {
  const sim = new Set(marcados),
    nao = new Set(negados);
  const raro = raridade(banco);
  const hipoteses: Hipotese[] = [],
    alertas: Hipotese[] = [];
  for (const d of banco) {
    const contexto = Object.keys(d.contextos)
      .filter((i) => sim.has(i))
      .sort((a, b) => d.contextos[b] - d.contextos[a])[0];
    const foraDoContexto = !!contexto && !d.contextos[contexto];
    const semObrigatoria = !!d.exigeUmDe?.length && !d.exigeUmDe.some((i) => sim.has(i));
    const somou: Motivo[] = [],
      contra: Motivo[] = [],
      faltam: Achado[] = [];
    let saldo = 0,
      alerta = false,
      positivo = false;
    for (const a of d.achados) {
      const presente = sim.has(a.id);
      if (!presente && !nao.has(a.id)) {
        if (a.peso !== "contra") faltam.push(a);
        continue;
      }
      if (!presente && a.peso !== "marca") continue;
      const favor = presente && a.peso !== "contra";
      const pontos = favor ? pesos[a.peso] * raro.get(a.id)! : presente ? pesos.contra : -2;
      saldo += pontos;
      if (favor) positivo = true;
      if (favor && pesos[a.peso] >= 3) alerta = true;
      const { id, porque, fonte } = a;
      (favor ? somou : contra).push({ id, porque, fonte, pontos, forca: presente ? a.peso : "negada" });
    }
    const bonus = foraDoContexto ? -4 : contexto ? d.contextos[contexto] : 0;
    if (contexto)
      (foraDoContexto ? contra : somou).unshift({
        id: contexto,
        pontos: bonus,
        forca: foraDoContexto ? "foraDoContexto" : "contexto",
        porque: foraDoContexto ? "Contexto diferente" : "Contexto",
        fonte: d.fonteContexto,
      });
    if (semObrigatoria) {
      const chave = d.achados.find((a) => a.id === d.exigeUmDe![0]);
      saldo -= 4;
      contra.push({
        id: d.exigeUmDe![0],
        pontos: -4,
        forca: "semObrigatoria",
        porque: "Falta a pista que sustenta esta hipótese",
        fonte: chave?.fonte ?? d.fonteContexto,
      });
    }
    const pontos = saldo + bonus;
    const h = {
      opcao: d,
      pontos,
      somou,
      contra,
      faltam,
      faixa: pontos >= 12 ? "combina muito" : pontos >= 6 ? "combina" : "vale lembrar",
    };
    if (positivo && pontos > 0) hipoteses.push(h);
    if (d.naoPerder && alerta && !foraDoContexto && !semObrigatoria) alertas.push(h);
  }
  const marcas = (h: Hipotese) => h.somou.filter((m) => m.forca === "marca").length;
  const comparar = (a: Hipotese, b: Hipotese) =>
    (Math.abs(b.pontos - a.pontos) > 1e-9 ? b.pontos - a.pontos : 0) ||
    marcas(b) - marcas(a) ||
    Number(b.opcao.naoPerder) - Number(a.opcao.naoPerder) ||
    ordem[a.opcao.prioridade] - ordem[b.opcao.prioridade] ||
    porNome(a.opcao.nome, b.opcao.nome) ||
    porNome(a.opcao.id, b.opcao.id);
  return { hipoteses: hipoteses.sort(comparar), alertas: alertas.sort(comparar) };
}

export function investigar(
  banco: readonly Opcao[],
  marcados: readonly string[],
  negados: readonly string[] = [],
  ignorados: readonly string[] = [],
) {
  const respondidos = new Set([...marcados, ...negados]);
  const faltam = Math.max(0, 3 - respondidos.size);
  if (faltam) return { faltam, hipoteses: [] as Hipotese[], alertas: [] as Hipotese[], perguntas: [] as string[] };
  const resultado = classificar(banco, marcados, negados);
  ignorados.forEach((i) => respondidos.add(i));
  // Soma das diferenças absolutas de peso entre todos os pares do topo.
  const topo = resultado.hipoteses.slice(0, 5);
  const vetores = new Map<string, number[]>();
  topo.forEach(({ opcao }, j) =>
    opcao.achados.forEach((a) => {
      if (respondidos.has(a.id)) return;
      const v = vetores.get(a.id) ?? Array(topo.length).fill(0);
      v[j] = pesos[a.peso];
      vetores.set(a.id, v);
    }),
  );
  const perguntas = [...vetores]
    .map(([id, v]) => ({
      id,
      separacao:
        v.length === 1 ? Math.abs(v[0]) : v.reduce((s, x) => s + v.reduce((t, y) => t + Math.abs(x - y), 0), 0),
    }))
    .filter((a) => a.separacao > 0)
    .sort((a, b) => b.separacao - a.separacao || porNome(a.id, b.id))
    .slice(0, 5)
    .map((a) => a.id);
  return { ...resultado, faltam, perguntas };
}
