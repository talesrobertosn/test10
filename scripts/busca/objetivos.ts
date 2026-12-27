import {categorias,listaCategorias} from "../../src/treino/categorias.ts";

const metodo={
  me1:"Resolva uma edição sem consultar a chave. Separe dúvidas de leitura das dúvidas de conteúdo.",
  me2:"Compare duas edições da mesma coleção. Volte às afirmativas em que mudou de resposta e registre o motivo.",
  me3:"Alterne um caderno completo com sessões curtas sobre os assuntos em que ainda hesita.",
  tea:"Reserve uma edição para testar sua preparação. Nas demais, escreva por que descartou cada alternativa.",
  tsa:"Tente justificar a resposta sem olhar as opções. Compare com o comentário quando disponível.",
  concurso:"Comece pela banca de interesse. Separe os erros de outras matérias para avaliar o estudo de anestesiologia."
};
export const objetivos=listaCategorias.map(id=>({
  id,caminho:id==="concurso"?"concursos/":id+"/",...categorias[id],metodo:metodo[id]
}));
