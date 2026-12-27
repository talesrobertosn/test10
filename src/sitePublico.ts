import {MARCA} from "./marca.ts";
import {secaoPorId} from "./secoes.ts";

export const dominio=MARCA.dominio;
type Livro={id:string;titulo:string;area:string};
type Pagina={titulo:string;descricao:string;caminho?:string;nome?:string};
const marca=` | ${MARCA.nome}`;
/** As outras formas de escrever o nome, com e sem espaço e acento, para o Google juntar todas ao mesmo site. */
export const outrosNomes=[MARCA.semAcento,MARCA.semAcento.toLowerCase(),MARCA.nome.replace(/(?=Q)/," ")];
/** O Google corta o título perto de 60 letras: o assunto vem primeiro e a marca só entra se couber. */
const tituloDoResumo=(t:string)=>[t+": resumo de anestesiologia"+marca,t+": resumo de anestesiologia",t+": resumo"].find(x=>x.length<=62)??t+": resumo";

export function paginasPublicas(livros:Livro[]):Pagina[]{
  return [
    {caminho:"",titulo:`Questões de anestesiologia para TEA e TSA | ${MARCA.nome}`,descricao:`${MARCA.slogan}. ${MARCA.promessa} Inclui ME1, ME2, ME3 e concursos.`},
    {caminho:"temas/",titulo:`Temas que mais caem nas provas | ${MARCA.nome}`,descricao:"Veja quais assuntos apareceram com mais frequência nas provas de anestesiologia e escolha o que revisar por área e período."},
    {caminho:"resumos/",titulo:`Resumos de anestesiologia | ${MARCA.nome}`,descricao:"Explore a biblioteca por área, encontre um assunto e retome a leitura dos resumos para a sua prova."},
    ...livros.map(l=>({caminho:"resumos/"+l.id+"/",nome:l.titulo,titulo:tituloDoResumo(l.titulo),
      descricao:l.titulo+" em anestesiologia: resumo com o que já caiu em prova e as referências. Área: "+l.area+"."}))
  ];
}

const outras=new Map<string,string[]>([
  ["investiga",["Investiga","Raciocínio clínico: marque os achados, compare as hipóteses e resolva casos."]],
  ["menu",["Menu",`Encontre as páginas do ${MARCA.nome}.`]],
  ["termos",["Termos de uso","Conheça as regras de uso do site."]],
  ["condicoes-assinatura",["Condições da Assinatura","Veja as regras de compra, renovação, cancelamento e devolução."]],
  ["privacidade",["Privacidade","Veja como cuidamos dos seus dados."]],
  ["emails",["E-mails do site",`Escolha quais e-mails do ${MARCA.nome} você quer receber.`]],
  ["contato",["Contato","Prepare uma mensagem para a equipe."]],
  ["conta",["Minha conta",`Acesse sua conta do ${MARCA.nome}.`]],
  ["conta/criar",["Criar conta","Cadastre-se para guardar seu progresso."]],
  ["admin",["Administração",`Painel da equipe do ${MARCA.nome}.`]],
  ["planos",["Planos",`Compare os planos do ${MARCA.nome} para treinar para o TEA ou o TSA.`]],
  ["atlas",["Atlas 3D","Explore as estruturas do corpo em três dimensões."]],
  ["sessao",["Sessão de estudo","Continue o seu treino."]],
  ["questao",["Questão de prova","Leia a questão e confira as alternativas."]],
  ["provas",["Provas","Escolha ME, TEA, TSA ou concurso e responda na ordem do caderno."]],
  ["treinar/provas",["Treinar por prova","Escolha uma edição para estudar."]],
  ["treinar/historico",["Suas sessões","Retome ou reveja seus treinos."]],
  ["resumos/caderno",["Meu caderno","Releia os destaques dos seus resumos."]]
]);

export function paginaAtual(rota:string[],livros:Livro[],ferramentas:typeof __FERRAMENTAS_PED__=[]):Pagina{
  const id=rota[0]?.split("?")[0]??"";
  const chave=rota.join("/");
  const publica=paginasPublicas(livros).find(p=>p.caminho===(chave?chave+"/":""));
  if(publica)return publica;
  const outra=outras.get(chave)??outras.get(id);
  const secao=id==="resumos"?undefined:secaoPorId(id);
  const ferramenta=id==="calculadoras"&&rota[1]?ferramentas.find(f=>f.id===rota[1]):undefined;
  return {
    titulo:(ferramenta?.nome??outra?.[0]??secao?.nome??"Página não encontrada")+` | ${MARCA.nome}`,
    descricao:ferramenta?.descricao??outra?.[1]??secao?.resumo??`Confira o endereço ou volte ao início do ${MARCA.nome}.`
  };
}

export function dados(p:Pagina,base:string){
  const organizacao={"@type":"Organization","@id":base+"#organizacao",name:MARCA.nome,alternateName:outrosNomes,about:MARCA.slogan,url:base,logo:{"@type":"ImageObject",url:base+"icone-512.png",width:512,height:512}};
  return {"@context":"https://schema.org","@type":p.caminho?"WebPage":"WebSite",
    // O nome do site na busca do Google sai daqui: o oficial e as outras formas de escrever (como no Orto).
    name:p.caminho?p.titulo:MARCA.nome,...(p.caminho?{}:{alternateName:outrosNomes}),description:p.descricao,url:base+p.caminho,inLanguage:"pt-BR",image:base+"icone-512.png",publisher:organizacao,
    ...(p.nome?{breadcrumb:{"@type":"BreadcrumbList",itemListElement:[[MARCA.nome,""],["Resumos","resumos/"],[p.nome,p.caminho]].map(([name,c],i)=>({"@type":"ListItem",position:i+1,name,item:base+c}))}}:{})};
}

let ultima=0;
export async function atualizarPagina(rota:string[]){
  const pedido=++ultima;
  const detalhe=!!rota[1];
  const livros=detalhe&&rota[0]==="resumos"&&rota[1]!=="caderno"
    ? await import("./inicio/livros").then(m=>m.livros).catch(()=>[]) : [];
  const ferramentas=detalhe&&rota[0]==="calculadoras"
    ? await import("../nucleo/catalogo").then(m=>m.ferramentas).catch(()=>[]) : [];
  if(pedido!==ultima)return;
  const p=paginaAtual(rota,livros,ferramentas);
  const base=__SITE_PED__;
  const url=base+(p.caminho??"");
  document.title=p.titulo;
  const meta=(nome:string,valor:string)=>document.querySelector<HTMLMetaElement>('meta['+(nome.startsWith("og:")?"property":"name")+'="'+nome+'"]')?.setAttribute("content",valor);
  meta("description",p.descricao);
  meta("og:title",p.titulo);
  meta("og:description",p.descricao);
  meta("og:url",url);
  meta("robots",p.caminho===undefined?"noindex":"index,follow,max-image-preview:large");
  document.querySelector('link[rel="canonical"]')?.setAttribute("href",url);
  const estruturados=document.querySelector('script[type="application/ld+json"]');
  if(estruturados)estruturados.textContent=JSON.stringify(p.caminho===undefined?{}:dados(p,base));

  // O servidor de prévias recebe só o caminho antes do #. Preserve filtros e links antigos.
  if(import.meta.env.PROD){
    const raiz=import.meta.env.BASE_URL;
    const simples=p.caminho!==undefined&&!location.hash.includes("?");
    const alvo=raiz+(p.caminho??"")+location.search+(simples?"":location.hash);
    if(alvo!==location.pathname+location.search+location.hash)history.replaceState(history.state,"",alvo);
  }
}
