import {caixaPronta} from "../paginas/contato";

// Dados públicos somente na cláusula de identificação, fornecidos na publicação.
const documento=import.meta.env.VITE_FORNECEDOR_DOCUMENTO?.trim();
const endereco=import.meta.env.VITE_FORNECEDOR_ENDERECO?.trim();
export const responsavel="Tales Roberto Siqueira Nascimento";
export const condicoes:{versao:string;aprovadas:boolean;fornecedor:{nome:string;documento:string;endereco:string}|null}={
  versao:"2026-12-30",
  aprovadas:true,
  fornecedor:documento&&/^pessoa física, CPF \d{3}\.\d{3}\.\d{3}-\d{2}$/.test(documento)&&endereco?.length>5
    ?{nome:responsavel,documento,endereco}:null
};
/** Termos de uso e Privacidade andam juntos, com uma versão só. */
export const versaoTermos="2026-12-30";
export const condicoesProntas=condicoes.aprovadas&&condicoes.fornecedor!==null&&caixaPronta;
export const dataDaVersao=(v:string)=>new Date(v.slice(0,10)+"T12:00:00Z").toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
/** Devolução dia a dia: o valor pago, na proporção dos dias que faltam. */
export const proporcional=(centavos:number,faltam:number,total:number)=>Math.round(centavos*faltam/total);
