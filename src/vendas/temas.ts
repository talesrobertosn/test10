import {arteDaArea} from "../biblioteca/modelo";
const capas=import.meta.glob<string>("../arte/capas/*.webp",{eager:true,import:"default"});
/** O começo do ranking que a página de vendas mostra, contado no acervo desta instalação. Só o lugar, sem quantidades. */
const lista=typeof __TEMAS_PED__==="undefined"?[]:__TEMAS_PED__.lista;
export const areasQueCaem=lista.slice(0,3).map(a=>({nome:a.nome,barra:Math.round(100*a.questoes/lista[0].questoes)}));
export const assuntosQueCaem=lista.slice(3,6).map(a=>a.nome);
export const artesDasAreas=(nome:string)=>capas[`../arte/capas/${arteDaArea(nome)}.webp`];

/** Como um resumo aparece na leitura. Texto neutro, sem conteúdo clínico, até haver um resumo revisado para citar. */
export const trecho={
  id:"",fonte:"Como é um resumo",
  texto:"O texto começa pela ideia que organiza o assunto e segue na ordem em que as provas costumam cobrar. Cada afirmação traz o livro ou o documento de onde saiu.",
  naProva:"o quadro diz o que procurar no enunciado antes de ler as alternativas."
};
