import type { Banco } from "./modelo";

const fonte = { obra:"Oficina fictícia de exemplo", pagina:1 };
const formas = [
  ["quadrado", "Quadrado", "quatro", "Quatro lados", "20,20 80,20 80,80 20,80"],
  ["triangulo", "Triângulo", "tres", "Três lados", "50,15 90,85 10,85"],
  ["pentagono", "Pentágono", "cinco", "Cinco lados", "50,10 90,40 75,85 25,85 10,40"],
];
export const banco: Banco = {
  grupos:[
    {id:"contexto",nome:"Suporte",pergunta:"Qual é o suporte?",itens:[{id:"papel",rotulo:"Papel"},{id:"tela",rotulo:"Tela"}]},
    {id:"desenho",nome:"Desenho",pergunta:"Como é o contorno?",itens:[{id:"reto",rotulo:"Linhas retas"},{id:"fechado",rotulo:"Fechado"}]},
    {id:"detalhe",nome:"Detalhe",pergunta:"Quantos lados há?",itens:formas.map(([, ,id,rotulo]) => ({id,rotulo}))},
  ],
  opcoes:formas.map(([id,nome,pista,texto,pontos],i) => ({
    id,nome,grupo:"Linhas retas",origem:"Plano",prioridade:i === 0 ? "media" : "normal",naoPerder:false,
    contextos:{papel:1,tela:1},fonteContexto:fonte,frase:texto,
    achados:[
      {id:"reto",peso:"comum",porque:"Segmentos de reta.",fonte},
      {id:"fechado",peso:"comum",porque:"O contorno se fecha.",fonte},
      {id:pista,peso:"marca",porque:texto,fonte},
    ],
    alarmes:[],primeiroPasso:{texto:"Observe o contorno.",fonte},comoConfirmar:[{texto:"Conte os lados.",fonte}],
    quadro:[{texto,fonte}],identidade:{material:{texto:"Papel ou tela",fonte}},
    naoConfundir:formas.filter(([outro]) => outro !== id).map(([opcao,,,outro]) =>
      ({opcao,diferenca:texto + " em vez de " + outro.toLowerCase() + ".",fonte})),
    tempo:{desenho:[0,1],montagem:[1,2],revisao:[2,3+i],marcos:[{dia:2,texto:"Contorno fechado"}],fonte},
    trajeto:{passos:[["Pontos"],["Segmentos"],["Contorno"]],fonte},
    figuras:["#104456","#09685F"].map(cor => ({
      arquivo:"data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><rect width="100" height="100" fill="#F7F8F8"/><polygon fill="'+cor+'" points="'+pontos+'"/></svg>'),
      legenda:nome,credito:"Ilustração gerada para o exemplo",
    })),
  })),
  casos:formas.map(([id,,pista,texto]) => ({
    id,esperado:id,marcados:["papel","reto",pista],historia:"Identifique a figura de contorno fechado. "+texto+".",explica:texto+".",fonte,
  })),
};
