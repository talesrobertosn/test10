import {copiaManual,somenteLogin,type configurarConta} from "./configConta";
import type {Questao} from "./tipos";

declare const __CONTA_PED__:ReturnType<typeof configurarConta>;
/** A configuração pública do Supabase do aplicativo, ou null no desenvolvimento local sem as variáveis. */
export const autenticacao=()=>typeof __CONTA_PED__==="undefined"?null:__CONTA_PED__;
/** Ranking, edição, turma, Simulado Nacional e painel: pedem as tabelas no servidor. */
export const contaPed=()=>copiaManual?null:autenticacao();
/** O acervo continua exigindo login mesmo quando a cobrança está disponível. */
export const contaDeVendas=()=>somenteLogin&&import.meta.env.VITE_PAGAMENTOS_HABILITADOS!=="true"?null:autenticacao();

/** Bucket público das imagens enviadas pelo administrador (migração edicoes_questoes). */
export const BUCKET="anestesio-questoes";
export const baseImagens=()=>{const conta=autenticacao();return conta&&conta.url+"/storage/v1/object/public/"+BUCKET+"/"};

const CAMINHO=/^[\w-][\w./-]*\.(?:jpe?g|png|webp)$/i;
/**
 * O endereço de uma figura citada no conteúdo, ou null quando ela não pode aparecer. Só valem dois lugares: os
 * arquivos de public/figuras e o bucket de imagens do próprio projeto. Qualquer outro site fica de fora.
 */
export function enderecoDaFigura(arquivo:string):string|null{
  if(arquivo.includes("..")) return null;
  if(arquivo.startsWith("figuras/")&&CAMINHO.test(arquivo)) return import.meta.env.BASE_URL+arquivo;
  const base=baseImagens();
  return base&&arquivo.startsWith(base)&&CAMINHO.test(arquivo.slice(base.length))?arquivo:null;
}

export const temFigura=(q:Pick<Questao,"imagem"|"figuras">)=>!!(q.imagem||q.figuras?.length);
