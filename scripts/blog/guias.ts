import type {Artigo} from "./artigos.ts";
import {escapar} from "../busca/pagina.ts";

const guias=[
  {slug:"planejar-a-semana",titulo:"Como organizar o estudo para o TEA ou o TSA entre plantões",
    resumo:"Use o banco de questões de anestesiologia para dividir a semana entre treino e revisão antes da prova de título.",
    passos:[
      ["Escolha um objetivo","Para ME1, ME2 ou ME3, anote o ano e a coleção que quer revisar. Para TEA, TSA ou concursos, identifique a prova de interesse. Confira as orientações no documento oficial."],
      ["Separe duas tarefas","Reserve o intervalo mais longo para resolver questões sem interrupção. Em um intervalo curto, retome uma dúvida já registrada."],
      ["Ajuste a semana","Se perder um período de estudo, escolha o que ainda cabe nos horários livres. Leve apenas a prioridade restante para a semana seguinte."]
    ]},
  {slug:"revisar-erros",titulo:"Como revisar erros no treino para o TEA ou o TSA",
    resumo:"Identifique o que levou à resposta e decida o que fazer na próxima revisão.",
    passos:[
      ["Reconstrua a escolha","Antes de ler o comentário, registre o trecho que pesou na decisão. Inclua também os acertos em que ficou em dúvida."],
      ["Verifique a chave","Confira se a resposta é preliminar, definitiva ou retificada. Deixe questões pendentes e anuladas fora da avaliação dos seus erros."],
      ["Teste de novo","Em outro dia, cubra a resposta e explique sua escolha. Se a dúvida continuar, formule uma pergunta específica para pesquisar no seu material."]
    ]},
  {slug:"ler-formatos",titulo:"Formatos de questão no treino para a prova de título em anestesiologia",
    resumo:"Adapte a leitura e a correção ao formato do caderno de anestesiologia.",
    passos:[
      ["Escolha única e julgamento","Na escolha única, compare as opções com o comando. Em itens de certo ou errado, destaque a expressão que determina seu julgamento."],
      ["Blocos de verdadeiro ou falso","Leia cada afirmativa com o enunciado comum. Registre uma decisão por linha e confira a ordem antes de comparar com a chave."],
      ["Discursivas","Divida o pedido em partes e escreva uma resposta para cada uma. Na releitura, marque os pedidos que ficaram sem resposta."]
    ]}
];

const caminho=(slug:string)=>"blog/"+slug+"/";
/** Os artigos sobre como estudar, no formato comum do blog. */
export const artigosDeEstudo:Artigo[]=guias.map(g=>({caminho:caminho(g.slug),titulo:g.titulo,resumo:g.resumo,categoria:"Como estudar",tipo:"BlogPosting",
  relacionados:[...guias.filter(o=>o!==g).map(o=>caminho(o.slug)),"temas-que-mais-caem-anestesiologia/"],
  partes:g.passos.map(([t],i)=>["passo-"+i,t]),
  corpo:g.passos.map(([t,...ps],i)=>`<h2 id="passo-${i}">${escapar(t)}</h2>`+ps.map(p=>`<p>${escapar(p)}</p>`).join("")).join("")}));
