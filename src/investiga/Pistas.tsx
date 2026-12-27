import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { classificar, pesos, type Opcao, type Grupo } from "../../nucleo/investiga";

export type Resposta = "Tem" | "Não tem" | "Não sei";
export type Escolhas = Record<string, Resposta>;
export const normal = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

export const pistasIniciais = (grupos: Grupo[]) =>
  grupos.filter(g => g.id !== "contexto").flatMap(g => g.itens.map(i => [i.id, i.rotulo] as const));

/** Antes dos três achados o motor ainda não pergunta: aqui vale o que mais aparece nas opções que já combinam. */
export function primeirasPerguntas(banco: Opcao[], estado: Escolhas, contextos: string[]) {
  const sim = Object.keys(estado).filter((i) => estado[i] === "Tem");
  const pista = sim.some((i) => !contextos.includes(i));
  if (!pista) return [];
  const conta = new Map<string, number>();
  for (const h of classificar(banco, sim).hipoteses.slice(0, 12))
    for (const a of h.faltam)
      if (!estado[a.id])
        conta.set(a.id, (conta.get(a.id) ?? 0) + pesos[a.peso]);
  return [...conta].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map((a) => a[0]).slice(0, 5);
}

type Item = { id: string; rotulo: string };
const semContexto = (grupos: Grupo[]) => grupos.filter((g) => g.id !== "contexto");
const visiveis = (g: Grupo) => g.itens;
/** Acha pelo nome do achado ou pelo nome curto da pista. O que começa com a busca vem primeiro. */
export function filtrarAchados(grupos: Grupo[], busca: string) {
  const partes = normal(busca).split(/\s+/).filter(Boolean);
  if (!partes.length) return [];
  const comeca = (t: string) => t.split(/[\s,()]+/).some((p) => p.startsWith(partes[0]));
  return semContexto(grupos)
    .flatMap((g) => visiveis(g).map((i) => ({ ...i, sistema: g.nome })))
    .map((i) => ({ ...i, texto: normal(i.rotulo + " " + i.sistema) }))
    .filter((i) => partes.every((p) => i.texto.includes(p)))
    .sort((a, b) => Number(comeca(b.texto)) - Number(comeca(a.texto)));
}

type Marcar = { estado: Escolhas; responder: (id: string, v: Resposta) => void };
function Lista({ itens, estado, responder }: { itens: (Item & { sistema?: string })[] } & Marcar) {
  return (
    <ul className="iv-achados">
      {itens.map((i) => (
        <li key={i.id}>
          <span id={"iv-" + i.id}>
            {i.rotulo}
            {i.sistema && <small>{i.sistema}</small>}
          </span>
          <span role="group" aria-labelledby={"iv-" + i.id}>
            {(["Tem", "Não tem"] as const).map((v) => (
              <button key={v} type="button" aria-pressed={estado[i.id] === v} onClick={() => responder(i.id, v)}>
                {v}
              </button>
            ))}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** A busca em todos os achados e, sem busca, um sistema aberto por vez, com o que já foi marcado à vista. */
export function Pistas({ grupos, estado, responder }: { grupos: Grupo[] } & Marcar) {
  const [busca, buscar] = useState("");
  const [aberto, abrir] = useState("");
  const achados = filtrarAchados(grupos, busca);
  return (
    <>
      <label className="iv-busca">
        <Search size={18} aria-hidden />
        <input
          type="search"
          aria-label="Buscar achados"
          placeholder="Buscar por achado ou grupo"
          value={busca}
          onChange={(e) => buscar(e.target.value)}
        />
      </label>
      {busca.trim() ? (
        achados.length ? (
          <Lista itens={achados} {...{ estado, responder }} />
        ) : (
          <p className="iv-nota" role="status">
            Nenhum achado com “{busca.trim()}”. Tente uma palavra só.
          </p>
        )
      ) : (
        <ul className="iv-sistemas">
          {semContexto(grupos).map(({id, nome}) => {
            const g = grupos.find((x) => x.id === id);
            if (!g) return null;
            const marcados = visiveis(g).filter((i) => estado[i.id] && estado[i.id] !== "Não sei");
            return (
              <li key={id}>
                <button
                  type="button"
                  aria-expanded={aberto === id}
                  aria-controls={"iv-sistema-" + id}
                  onClick={() => abrir(aberto === id ? "" : id)}
                >
                  <b>{nome}</b>
                  <small>{marcados.map((i) => (estado[i.id] === "Tem" ? "" : "sem ") + i.rotulo).join(", ")}</small>
                  <ChevronDown size={18} aria-hidden />
                </button>
                <div id={"iv-sistema-" + id} hidden={aberto !== id}>
                  {aberto === id && <Lista itens={visiveis(g)} {...{ estado, responder }} />}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
