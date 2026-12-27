import type { Banco } from "./Pagina";

const fonte = { obra: "Inventário fictício de exemplo", pagina: 1 };
const objetos = [
  ["chave", "Chave", "mesa", "dentes", "Dentes na borda"],
  ["moeda", "Moeda", "mesa", "relevo", "Relevo nas faces"],
  ["clipe", "Clipe", "caixa", "fio", "Fio dobrado"],
  ["anel", "Anel", "caixa", "aro", "Aro fechado"],
];
export const banco: Banco = {
  grupos: [
    { id: "contexto", nome: "Local", itens: [{id:"mesa",rotulo:"Mesa"}, {id:"caixa",rotulo:"Caixa"}] },
    { id: "aspecto", nome: "Aspecto", itens: [{id:"metal",rotulo:"Metal"}, {id:"brilho",rotulo:"Brilho"}] },
    { id: "detalhe", nome: "Detalhes", itens: objetos.map(([, , ,id,rotulo]) => ({id,rotulo})) },
  ],
  opcoes: objetos.map(([id,nome,local,pista,texto]) => ({
    id, nome, grupo:"Objetos perdidos", prioridade:"normal", naoPerder:id === "chave",
    contextos:{mesa:Number(local === "mesa"), caixa:Number(local === "caixa")}, fonteContexto:fonte,
    achados:[
      {id:"metal", peso:"comum", porque:"A peça é metálica.", fonte},
      {id:"brilho", peso:"possivel", porque:"A superfície pode refletir luz.", fonte},
      {id:pista, peso:"marca", porque:texto, fonte},
      ...objetos.filter(([outro]) => outro !== id).map(([, , ,id]) =>
        ({id, peso:"contra" as const, porque:"Detalhe de outro objeto do inventário.", fonte})),
    ],
    alarmes:[], comoConfirmar:[{texto, fonte}], primeiroPasso:{texto:"Confira o detalhe da peça.", fonte},
    naoConfundir:objetos.filter(([outro]) => outro !== id).map(([opcao,,,,outra]) =>
      ({opcao, diferenca:texto + " ou " + outra.toLowerCase() + "?", fonte})),
  })),
  casos: objetos.map(([esperado,,local,pista]) => ({esperado, marcados:[local,"metal","brilho",pista]})),
};
