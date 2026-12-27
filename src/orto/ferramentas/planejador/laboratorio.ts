import azul from "../../../arte/banco/prancheta-azul.webp";
import verde from "../../../arte/banco/prancheta-verde.webp";
import ambar from "../../../arte/banco/prancheta-ambar.webp";
import type {Ficha} from "../classificacoes/modelo";

export const exemplos: Ficha[] = [azul, verde, ambar].map((src,i)=>({
  id:"exemplo-"+(i+1), titulo:"Estudo de exemplo "+(i+1), grupo:"Grupo de exemplo "+(i%2+1),
  campos:[{nome:"Seção de exemplo", texto:"Marcador de exemplo "+(i+1)}],
  imagens:[src, [verde,ambar,azul][i]].map((url,j)=>({
    nome:"Vista de exemplo "+(j+1), src:url, alt:"O Banco em uma imagem de exemplo",
    camadas:[{nome:"Camada de exemplo",src:[ambar,azul,verde][i]}]
  })),
  guia:["Selecione uma vista.","Ajuste a opacidade da camada de exemplo."],
  licoes:[{nome:"Lição de exemplo", passos:["Abra a régua.","Marque dois pontos distintos."]}],
  termos:[{nome:"Termo de exemplo "+(i+1), texto:"Definição de exemplo"}]
}));
