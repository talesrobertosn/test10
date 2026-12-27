import {separar,type Bloco} from "./leitor/texto";
/**
 * Dados da Biblioteca do aplicativo. O conteúdo vem de public/biblioteca.json (texto em markdown, sem alteração).
 * O que é do aluno continua nas chaves que o site já usava (nada muda de formato):
 *   anestesio:livros:favoritos, anestesio:livros:lidos, anestesio:livros:ultimo, anestesio:livros:busca|area|grupo|cor,
 *   anestesio:leitor:v1:<id> (grifos e notas), anestesio:leitor:v1:<id>:pos (bloco em que parou), anestesio:leitor:visual:v2.
 * Chaves novas, só acrescentadas: anestesio:livros:leituras (progresso por resumo) e anestesio:livros:vista.
 */
export type Referencia=string|{livro:string;edicao?:string;capitulo?:string;pagina?:string};
/**
 * Os campos opcionais só existem nos resumos do padrão novo (scripts/resumos/publicar.mjs): assuntos do banco,
 * questões explicadas, a seção em que cada uma aparece e as referências de livro.
 */
export type Resumo={versao?:"compacto";aprofundamento?:Resumo;id:string;titulo:string;area:string;texto:string;subtemas?:string[];questoes?:string[];
  ligacoes?:{secao:string;questoes:string[]}[];referencias?:Referencia[];geradoEm?:string;conferido?:boolean};
export type Secao={id:string;titulo:string;nivel:number};
/** `antigo`: resumo curto da primeira leva, ainda não reescrito no padrão novo. Vai para o fim das fileiras. */
export type Livro=Resumo&{quantidadeBlocos:number;antigo:boolean;slug:string;cor:string;volume:number;palavras:number;minutos:number;blocos:Bloco[];secoes:Secao[]};
export type Leitura={bloco:string;fracao:number;progresso:number;em:number;concluidoEm?:number};
export type Estado="novo"|"andamento"|"concluido";

export const AVISO_CLINICO="Material de estudo. Não use para orientar atendimento.";

export const normal=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export const slug=(s:string)=>normal(s).replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");

export const SELO_ANTIGO="versão antiga, em reescrita";
/** Os resumos do padrão novo primeiro; os antigos no fim, na ordem em que estavam. */
export const novosPrimeiro=<T extends {antigo:boolean}>(lista:T[])=>[...lista.filter(l=>!l.antigo),...lista.filter(l=>l.antigo)];
export const textoDaReferencia=(r:Referencia)=>typeof r==="string"?r:[r.livro,r.edicao,r.capitulo,r.pagina&&(/^\s*p/i.test(r.pagina)?r.pagina:"p. "+r.pagina)].filter(Boolean).join(", ");

/** As grandes áreas: cor da capa, arquivo da pintura e o tema correspondente no banco de questões. */
export const AREAS:Record<string,{cor:string;tema:string;arte:string}>={
  "Farmacologia":{cor:"#8A5F12",tema:"Farmacologia",arte:"farmacologia"},
  "Por especialidade":{cor:"#1D6079",tema:"Anestesia por especialidade",arte:"anestesia-por-especialidade"},
  "Perioperatório":{cor:"#9A4646",tema:"Perioperatório e complicações",arte:"perioperatorio"},
  "Fisiologia":{cor:"#8F4F58",tema:"Fisiologia",arte:"fisiologia"},
  "Equipamentos":{cor:"#2B7163",tema:"Física, equipamentos e monitorização",arte:"equipamentos"},
  "Via aérea":{cor:"#256C8C",tema:"Via aérea e ventilação",arte:"via-aerea"},
  "Regional":{cor:"#5D538F",tema:"Anestesia regional",arte:"anestesia-regional"},
  "Ética e segurança":{cor:"#4A6274",tema:"Ética, segurança e profissão",arte:"etica"},
  "Dor":{cor:"#94512F",tema:"Dor",arte:"dor"},
  "Avaliação e risco":{cor:"#516F31",tema:"Avaliação e risco",arte:"avaliacao-e-risco"},
  "Outros temas":{cor:"#56646D",tema:"Outros temas",arte:"outros-temas"},
};
export const arteDaArea=(area:string)=>AREAS[areaDaCapa(area)]?.arte??"outros-temas";
// Mantém os nomes publicados nos filtros, mas reúne as duas grafias no livro.
export const areaDaCapa=(area:string)=>Object.keys(AREAS).find(nome=>AREAS[nome].tema===area)??area;
export const corDaArea=(area:string)=>AREAS[areaDaCapa(area)]?.cor ?? "#6F6080";

export function montar(itens:Resumo[]):Livro[]{
  const ordem=new Map<string,number>();
  return itens.map(r=>{
    const blocos=separar(r.texto);
    const volume=(ordem.get(r.area)??0)+1;ordem.set(r.area,volume);
    const palavras=r.texto.split(/\s+/).length;
    return {...r,quantidadeBlocos:blocos.length,antigo:!Array.isArray(r.referencias),slug:slug(r.area),cor:corDaArea(r.area),volume,palavras,minutos:Math.ceil(palavras/200),blocos,
      secoes:blocos.filter(b=>b.nivel).map(b=>({id:b.id,titulo:b.texto.replace(/\*\*|==/g,""),nivel:b.nivel}))};
  });
}


export type FichaLivro=Omit<Livro,"texto"|"blocos"|"aprofundamento">&{
  arquivo:string;
  partesPortal?:string[];
  aprofundamento?:FichaLivro;
  abertura:{partes:number;blocos:number;previa:import("./porta").Previa};
};
export type Indice={livros:FichaLivro[];busca:string;previas:string};
