import {MARCA} from "../marca";
export function configurarConta(url = "", chave = "", local = false) {
  if (local) return {url: "http://127.0.0.1:54321", chave: "sb_publishable_desenvolvimento_local"};
  if (!url && !chave) return null;
  if (!/^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url) ||
      !/^sb_publishable_[\w-]{20,}$/.test(chave)) {
    throw Error(`Confira a URL e a chave publicável do Supabase do ${MARCA.nome}.`);
  }
  return {url: url.replace(/\/$/, ""), chave};
}

export const somenteLogin=import.meta.env?.VITE_SUPABASE_SOMENTE_LOGIN==="true" && import.meta.env.MODE!=="servidor-local";
/**
 * O servidor já tem as tabelas de ranking, painel, edição e Simulado Nacional? Ligar só depois de aplicar as migrações.
 * A venda não depende disto: ela tem as próprias chaves (vendaLigada, abaixo).
 */
export const bancoCompleto=import.meta.env?.VITE_SUPABASE_BANCO_COMPLETO==="true";
/** Limites ou pagamento ligados na publicação: as regras do plano passam a valer e o cadastro fica aberto a todos. */
export const vendaLigada=import.meta.env?.VITE_LIMITES_HABILITADOS==="true"||import.meta.env?.VITE_PAGAMENTOS_HABILITADOS==="true";
/** O estudo só vai para a conta quando a pessoa manda. Com o banco completo, vai sozinho. */
export const copiaManual=somenteLogin&&!bancoCompleto;
