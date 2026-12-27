import type {Prova,Questao} from "./tipos";

/** As provas por etapa da formação. A ordem é a que aparece no site. */
export const categorias={
  me1:{nome:"ME1",curto:"ME1",descricao:"Médico em especialização, primeiro ano",publico:"Para quem está no primeiro ano: provas trimestrais, quadrimestrais, substitutivas e a Prova Nacional."},
  me2:{nome:"ME2",curto:"ME2",descricao:"Médico em especialização, segundo ano",publico:"Para quem está no segundo ano: provas trimestrais, quadrimestrais, substitutivas e a Prova Nacional."},
  me3:{nome:"ME3",curto:"ME3",descricao:"Médico em especialização, terceiro ano",publico:"Para quem está no terceiro ano: provas trimestrais, quadrimestrais, substitutivas e a Prova Nacional."},
  tea:{nome:"TEA",curto:"TEA",descricao:"Título de Especialista em Anestesiologia",publico:"Para quem vai fazer a prova escrita do título de especialista."},
  tsa:{nome:"TSA",curto:"TSA",descricao:"Título Superior em Anestesiologia",publico:"Para quem já tem o título de especialista e busca o Título Superior."},
  concurso:{nome:"Concursos para anestesiologista",curto:"Concursos",descricao:"Prefeituras, estados, hospitais e forças de segurança",
    publico:"Para quem quer a vaga de anestesiologista em prefeituras, estados e hospitais públicos."},
} as const;
export type Categoria=keyof typeof categorias;
export const listaCategorias=Object.keys(categorias) as Categoria[];
export const ehCategoria=(x:unknown):x is Categoria=>typeof x==="string"&&Object.hasOwn(categorias,x);
/** Categorias que têm mais de uma coleção de provas. */
export const comColecao=(c?:Categoria)=>c==="me1"||c==="me2"||c==="me3";

/** Prova conjunta dos três anos não tem categoria própria: cada questão diz de que ano é. */
export function categoria(p:Pick<Prova,"id"|"nome"|"tipo"|"modalidade">):Categoria|undefined{
  if(p.tipo==="simulado"||p.tipo==="discursiva")return undefined;
  if(ehCategoria(p.modalidade))return p.modalidade;
  return p.tipo==="externa"?"concurso":undefined;
}
/** A categoria da questão, que na prova conjunta sai do nível marcado nela. */
export function categoriaDaQuestao(q:Pick<Questao,"prova"|"nivel">):Categoria|undefined{
  const propria=categoria(q.prova);
  if(propria||q.prova.modalidade!=="me")return propria;
  const nivel=q.nivel?.toLowerCase();
  return ehCategoria(nivel)?nivel:undefined;
}
/** A especialidade do caderno. O concurso guarda a instituição; as provas da SBA, a coleção. */
export function especialidades(p:Pick<Prova,"nome"|"colecao"|"banca">):string[]{
  return [p.colecao||"Outras"];
}
