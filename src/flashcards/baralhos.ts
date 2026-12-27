import {idDaQuestao as montarId,idCanonico,partesDoId} from "../treino/identidade";
import {useCallback,useEffect,useState} from "react";
import type {Baralho,Indice,ItemIndice} from "./tipos";

/** Os baralhos publicados: o índice abre com a página e cada arquivo só é baixado quando um cartão dele aparece. */
const base = () => import.meta.env.BASE_URL + "flashcards/";
async function baixar<T>(nome: string): Promise<T> {
  const r = await fetch(base() + nome + ".json", { cache: "no-cache" });
  if (!r.ok) throw Error(nome);
  return r.json();
}
/**
 * Só no desenvolvimento, com VITE_FLASHCARDS_EXEMPLO=1: entra o baralho de exemplo, que mora fora de public/ e nunca vai
 * para o site (no build a condição é falsa e o arquivo não é empacotado).
 */
const exemplo = import.meta.env.DEV && import.meta.env.VITE_FLASHCARDS_EXEMPLO === "1"
  ? () => import("./exemplo/baralho-exemplo.json").then(m => m.default as Baralho) : null;
const CAMINHO_EXEMPLO = "exemplo/cartoes-de-exemplo";

let indice: Promise<ItemIndice[]> | undefined;
export function carregarIndice() {
  return indice ??= (async () => {
    const { baralhos } = await baixar<Indice>("indice");
    if (!exemplo) return baralhos;
    const b = await exemplo();
    return [...baralhos, { area: b.area, subtema: b.subtema, caminho: CAMINHO_EXEMPLO, cobrado: 0, ids: b.cartoes.map(c => c.id) }];
  })().catch(e => { indice = undefined; throw e; });
}
const pedidos = new Map<string, Promise<Baralho>>();
export function carregarBaralho(caminho: string) {
  let pedido = pedidos.get(caminho);
  if (!pedido) {
    pedido = (exemplo && caminho === CAMINHO_EXEMPLO ? exemplo() : baixar<Baralho>(caminho)).catch(e => { pedidos.delete(caminho); throw e; });
    pedidos.set(caminho, pedido);
  }
  return pedido;
}

/** Espera uma promessa: undefined enquanto carrega, null quando falhou. */
export function useCarga<T>(chave: string, carregar: () => Promise<T>) {
  const [res, definir] = useState<{ chave: string; valor: T | null }>();
  const [vez, repetir] = useState(0);
  useEffect(() => {
    let vivo = true;
    carregar().then(valor => { if (vivo) definir({ chave, valor }); }, () => { if (vivo) definir({ chave, valor: null }); });
    return () => { vivo = false; };
  }, [chave, vez]); // eslint-disable-line react-hooks/exhaustive-deps
  const tentar = useCallback(() => { definir(undefined); repetir(n => n + 1); }, []);
  return { valor: res?.chave === chave ? res.valor : undefined, tentar };
}
export const useIndice = () => useCarga("indice", carregarIndice);

export function idDaQuestao(origem:string){
  const partes=/^([a-z0-9-]+)-(\d+)$/.exec(origem);
  return partes?montarId(partes[1],partes[2]):idCanonico(origem);
}
export function nomeDaQuestao(origem: string) {
  const p=partesDoId(idDaQuestao(origem));
  return p ? p.prova.toUpperCase()+" · Questão "+p.numero : "Questão de origem";
}
