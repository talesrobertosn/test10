import type {Estado} from "./motor";

// Aceitar a entrega já registrada por outra aba, inclusive ao voltar de suspensão.
export function entregaMaisRecente(atual:Estado,salvo:Estado|null){
  if(!salvo||salvo.assinatura!==atual.assinatura||!salvo.itens||atual.fim)return false;
  if(salvo.fim)return true;
  // Abrir sem registro também cria um estado ativo. Não confundir isso com retomar.
  if(atual.assinatura.startsWith("simulado:")&&salvo.criada===atual.criada){
    if((salvo.revisaoPausa??0)>(atual.revisaoPausa??0))return true;
    if(!salvo.revisaoPausa&&!atual.revisaoPausa&&salvo.pausada!==atual.pausada&&
       salvo.inicio>atual.inicio&&salvo.decorrido>=atual.decorrido)return true;
  }
  return Object.keys(salvo.itens).some(id=>salvo.itens[id]?.enviada&&!atual.itens[id]?.enviada);
}

export function entregarUmaVez(chave:string,executar:()=>void){
  if(!navigator.locks){executar();return}
  return navigator.locks.request("anestesio:entrega:"+chave,executar);
}
