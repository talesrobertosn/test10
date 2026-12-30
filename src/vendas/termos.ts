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
export const versaoTermos="2026-12-30.2";
export const condicoesProntas=condicoes.aprovadas&&condicoes.fornecedor!==null&&caixaPronta;
export const dataDaVersao=(v:string)=>new Date(v.slice(0,10)+"T12:00:00Z").toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"});
/** Devolução dia a dia: o valor pago, na proporção dos dias que faltam. */
export const proporcional=(centavos:number,faltam:number,total:number)=>Math.round(centavos*faltam/total);
/** O que a pessoa declara entender antes de pagar. A mesma lista aparece na janela de pagamento e nas Condições.
 *  Mudou uma frase aqui, muda a versão das Condições: é ela que fica gravada com o aceite. */
export const CIENCIA=[
  "Os comentários, resumos, flashcards e questões autorais são feitos com inteligência artificial e podem ter erros.",
  "O site serve só de apoio ao estudo e não substitui os livros, as diretrizes nem os professores.",
  "Nada daqui deve ser usado no cuidado de pessoas ou pacientes: nem doses, nem cálculos, nem condutas.",
  "Os comentários citam o livro e a página para facilitar o estudo. A citação também pode ter erro: tudo deve ser confirmado no livro, e é ele que vale.",
  "A assinatura não garante aprovação em prova."
] as const;
