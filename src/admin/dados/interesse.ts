import type {Cobranca,Sinal} from "./fontes";
import {recente,type Visita} from "./visitas";

type Compra=Pick<Sinal,"compra"|"compra_estado"|"compra_meio"|"compra_expira"|"plano">;
export function interesse(v?:Visita,s?:Compra,agora=Date.now()){
  const inicio=Date.parse(s?.compra??"");
  if(s&&!s.plano&&s.compra_estado==="pending"&&inicio<=agora&&inicio>agora-86400000&&
    (!s.compra_expira||Date.parse(s.compra_expira)>agora)){
    return {classe:"compra-pendente",texto:s.compra_meio==="pix"?"Pix pendente":"Cartão pendente"};
  }
  if(!recente(v,agora)||!v)return null;
  const minutos=Math.floor((agora-Date.parse(v.ultima))/60000);
  return {classe:"viu-planos",texto:"Viu planos "+(minutos<1?"agora":minutos<60?"há "+minutos+" min":"há "+Math.floor(minutos/60)+" h")};
}

export function reembolsavel(c:Pick<Cobranca,"situacao"|"conta"|"id"|"centavos"|"devolvidos">){
  return c.situacao==="aprovada"&&!!c.conta&&!!c.id&&Number.isSafeInteger(c.centavos)&&c.centavos>0&&c.devolvidos===0;
}
