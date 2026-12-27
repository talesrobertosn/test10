import {caixaPronta} from "../paginas/contato";

/** A revisão jurídica e a identificação do fornecedor precedem a abertura. */
export const condicoes:{versao:string;aprovadas:boolean;fornecedor:{nome:string;documento:string;endereco:string}|null}={
  versao:"2026-12-27",
  aprovadas:false,
  fornecedor:null
};
/** Termos de uso e Privacidade andam juntos, com uma versão só. */
export const versaoTermos="2026-12-27";
export const condicoesProntas=condicoes.aprovadas&&condicoes.fornecedor!==null&&caixaPronta;
export const dataDaVersao=(v:string)=>new Date(v.slice(0,10)+"T12:00:00Z").toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
/** Devolução dia a dia: o valor pago, na proporção dos dias que faltam. */
export const proporcional=(centavos:number,faltam:number,total:number)=>Math.round(centavos*faltam/total);
