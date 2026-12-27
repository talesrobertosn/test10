import {categorias,type Categoria} from "../treino/categorias";
import {linkTreinar} from "../treino/filtros/consulta";

/** O que cada pessoa vem buscar. Sem quantidades: a página de vendas só mostra o total geral. */
export type Objetivo={id:Categoria;nome:string;titulo:string;texto:string;destino:string};
const de=(c:Categoria,titulo:string,texto:string):Objetivo=>({id:c,nome:categorias[c].curto,titulo,texto,destino:linkTreinar({tipo:c==="concurso"?"externa":"objetiva",categoria:c})});
export const objetivos:Objetivo[]=[
  de("me1","O primeiro ano, trimestre a trimestre","As provas da Sociedade Brasileira de Anestesiologia para o ME1, por edição ou por tema, com blocos de verdadeiro ou falso."),
  de("me2","O segundo ano, sem garimpar cadernos","As provas trimestrais, substitutivas e nacionais do ME2 reunidas e separadas por assunto."),
  de("me3","O último ano com a prova final à vista","As provas do ME3 para revisar por tema ou responder na ordem do caderno."),
  de("tea","Para o Título de Especialista","As provas escritas do TEA em blocos, com cada afirmativa corrigida sozinha."),
  de("tsa","Para o Título Superior","Treine para o Título Superior em Anestesiologia por edição ou tema."),
  de("concurso","Para a vaga de anestesiologista","Provas de prefeituras, estados e hospitais públicos, com as questões da especialidade.")
];
