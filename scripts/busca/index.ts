import {MARCA} from "../../src/marca.ts";
import {ferramentas} from "../../nucleo/registro.ts";
import {montar,slug,type Resumo} from "../../src/biblioteca/modelo.ts";
import {cortarLivro} from "../../src/biblioteca/porta.ts";
import {categoriaDaQuestao,comColecao,ehCategoria} from "../../src/treino/categorias.ts";
import {colecoes,colecoesDe,listaColecoes,urlColecao,documentoDaProva} from "../../src/treino/colecoes.ts";
import {idDaQuestao} from "../../src/treino/identidade.ts";
import {corrigirBloco} from "../../src/treino/blocos.ts";
import type {Prova,Questao,EstadoChave} from "../../src/treino/tipos.ts";
import type {Fonte} from "../conteudo.ts";
import {objetivos} from "./objetivos.ts";
import {cursos} from "./cursos.ts";
import {guiasDeProva} from "./guiasDeProva.ts";
import {escapar,pagina,link,lista,type PaginaDeBusca,type Link} from "./pagina.ts";
export {escapar,type PaginaDeBusca};

/** Negrito e realce viram negrito; a citação de livro fica entre parênteses. */
const linha=(s:string)=>escapar(s).replace(/\s*\[\[[^\]]*$/,"…").replace(/\[\[(.+?)\]\]/g,"($1)").replace(/==(.+?)==/g,"<strong>$1</strong>").replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(\S.*?)\*/g,"<em>$1</em>");
export function texto(s:string){
  const linhas=s.split("\n").map(l=>l.trim()).filter(Boolean);
  const marca=/^(?:[-*]|\d+[.)])\s+/;
  if(linhas.length&&linhas.every(l=>marca.test(l)))return "<ul>"+linhas.map(l=>`<li>${linha(l.replace(marca,""))}</li>`).join("")+"</ul>";
  return "<p>"+linhas.map(l=>linha(l.replace(/^>\s*/,""))).join("<br>")+"</p>";
}

export function aberturasDosResumos(conteudo:Fonte){
  const livros=conteudo.modo==="privado"?[]:conteudo.ler<Resumo[]>("biblioteca.json",[]);
  return new Map(montar(livros.filter(l=>l.texto?.trim())).map(l=>[l.id,cortarLivro(l).blocos.filter(b=>!b.extra).map(b=>
    b.nivel?`<h${b.nivel}>${escapar(b.texto)}</h${b.nivel}>`:/^\|/m.test(b.texto)?"":texto(b.texto)).join("\n")]));
}

type Tema=Pick<Questao,"tema"|"subtema">;
type Baralho={area:string;subtema:string;ids:string[]};
const estado=(e:EstadoChave)=>e==="provavel"?"provável":e;
const caminhoProva=(p:Prova)=>"provas-anteriores/"+p.id+"/";
const caminhoQuestao=(q:Questao)=>`questoes/${q.prova.id}-${q.numero}/`;
const categoria=(q:Questao)=>categoriaDaQuestao(q)??(ehCategoria(q.prova.modalidade)?q.prova.modalidade:undefined);
const assunto=(q:Questao)=>q.fora?"":[q.subtema,q.tema].find(s=>s?.trim()&&!/^(Outros|Sem classificação)$/i.test(s))??"";

function comentario(q:Questao){
  const partes=[q.conceito,q.comentario,q.correta,q.alerta].filter((s):s is string=>!!s?.trim());
  const porLetra=Object.entries({...q.incorretas,...q.porAlternativa}).filter(([,s])=>s?.trim());
  if(!partes.length&&!porLetra.length)return "";
  const refs=q.referencias?.map(r=>escapar(typeof r==="string"?r:[r.livro,r.edicao,r.capitulo,r.pagina].filter(Boolean).join(", ")))??[];
  return partes.map(texto).join("")+lista(porLetra.map(([l,s])=>escapar(l)+". "+texto(s)))+(refs.length?"<h3>Referências</h3>"+lista(refs):"");
}

function questao(base:string,q:Questao){
  const formato=q.formato??(q.prova.tipo==="discursiva"?"discursiva":"unica");
  const chave=q.gabarito||q.provavel;
  const semChave=(!chave&&!q.itens?.length)||(chave==="-"&&formato!=="vf");
  const situacao=q.anulada||q.estado==="anulada"||(formato!=="vf"&&chave==="*")?"anulada":
    !q.gabarito&&q.provavel?"provavel":q.estado??(semChave?"pendente":q.prova.preliminar?"preliminar":"publicada");
  let corpo=texto(q.enunciado??"");
  if(q.imagem&&/^[\w/-]+\.png$/.test(q.imagem))corpo+=`<img loading="lazy" src="${new URL(base).pathname}provas/${q.imagem}" alt="Figura da questão ${q.numero}">`;
  let resposta="";
  if(formato==="vf"){
    const {itens}=corrigirBloco({...q,gabarito:chave,anulada:situacao==="anulada"});
    corpo+="<p>Verdadeiro ou falso</p>"+lista(itens.map(i=>escapar(i.letra+") "+i.texto)));
    resposta=lista(itens.map((item,i)=>{
      const e=q.itens?.[i]?.estado;
      const valor=item.situacao==="anulada"?"Anulada":!item.chave||e==="pendente"?"Sem chave":item.chave==="V"?"Verdadeiro":"Falso";
      return item.letra+") "+valor+(e&&e!=="anulada"?" ("+estado(e)+")":"");
    }));
  }else{
    const julgamento=formato==="julgamento";
    const opcoes=julgamento?["Certo","Errado"]:q.alternativas??[];
    if(formato==="discursiva")corpo+="<p>Questão discursiva. Escreva sua resposta antes de revisar.</p>";
    else corpo+=(julgamento?"<p>Certo ou errado</p>":"<p>Escolha única</p>")+lista(opcoes.map((s,i)=>escapar((q.letras??(julgamento?"CE":"ABCDEFGHIJKLMNOPQRSTUVWXYZ"))[i]+") "+s)));
    if(chave&&situacao!=="anulada"&&situacao!=="pendente"){
      const rotulo=julgamento&&chave==="C"?"Certo":julgamento&&chave==="E"?"Errado":chave;
      resposta=texto(rotulo);
    }
  }
  return corpo+`<details><summary>Conferir gabarito</summary><strong>Chave ${estado(situacao)}</strong>${resposta}</details>`;
}

function lerQuestoes(conteudo:Fonte){
  const temas=conteudo.ler<Record<string,Tema>>("provas/temas.json",{});
  return conteudo.ler<Prova[]>("provas/catalogo.json",[]).flatMap(prova=>{
    if(!/^[a-z0-9][a-z0-9-]*$/.test(prova.id))throw Error("Identificador de prova inválido");
    const comentarios=conteudo.ler<Record<number,Partial<Questao>>>("provas/comentarios/"+prova.id+".json",{});
    return conteudo.ler<Questao[]>("provas/"+prova.id+".json",[]).filter(q=>q.enunciado?.trim()||q.alternativas?.length||q.imagem).map(q=>{
      const id=idDaQuestao(prova.id,q.numero);
      return {...q,...comentarios[q.numero],...temas[id],id,prova};
    });
  });
}

function grupos<T>(itens:T[],nome:(item:T)=>string){
  const mapa=new Map<string,T[]>();
  for(const i of itens){
    const s=nome(i);
    if(!s)continue;
    if(!mapa.has(s))mapa.set(s,[]);
    mapa.get(s)!.push(i);
  }
  const usados=new Set<string>();
  return [...mapa].sort((a,b)=>b[1].length-a[1].length).map(([nome,itens])=>{
    const raiz=slug(nome)||"grupo";
    let id=raiz;
    for(let n=2;usados.has(id);n++)id=raiz+"-"+n;
    usados.add(id);
    return {nome,itens,id};
  });
}

export function paginasDeBusca(base:string,conteudo:Fonte):PaginaDeBusca[]{
  if(conteudo.modo==="privado")return [];
  // Os guias valem mesmo sem provas no pacote público.
  const paginas:PaginaDeBusca[]=guiasDeProva(base);
  const a=(c:string,n:string)=>link(base,c,n);
  const criar=pagina.bind(null,base);
  const adicionar=(...args:Parameters<typeof criar>)=>paginas.push(criar(...args));
  const todos=lerQuestoes(conteudo);
  const cadernos=grupos(todos,q=>q.prova.id);
  const provas=todos.filter(q=>q.prova.tipo!=="simulado");
  const simulados=todos.filter(q=>q.prova.tipo==="simulado");
  const indice:Link=["provas-anteriores/","Provas anteriores de anestesiologia"];
  const temas:Link=["questoes/","Questões por tema"];
  const sim:Link=["simulados/","Simulados de anestesiologia"];
  const listaProvas=(itens:Questao[])=>lista([...new Set(itens.map(q=>q.prova))].map(p=>a(caminhoProva(p),p.nome)));
  const porTema=grupos(provas,assunto);
  const linksTemas=new Map(porTema.map(t=>[t.nome,a("questoes/tema/"+t.id+"/",t.nome)]));
  const assuntos=(itens:Questao[])=>lista(grupos(itens,assunto).map(t=>linksTemas.get(t.nome)??escapar(t.nome)));
  const destinos:string[]=[];
  for(const o of objetivos){
    const itens=provas.filter(q=>categoria(q)===o.id);
    if(!itens.length)continue;
    destinos.push(a(o.caminho,o.nome));
    const colecaoLinks:string[]=[];
    if(comColecao(o.id))for(const id of listaColecoes){
      const grupo=itens.filter(q=>colecoesDe(q.prova).includes(id));
      if(!grupo.length)continue;
      const rota=o.caminho+id+"/";
      colecaoLinks.push(a(rota,colecoes[id]));
      adicionar(rota,o.nome+" · "+colecoes[id],"Escolha uma edição da coleção para estudar.",
        a(urlColecao(o.id,id),"Treinar com a coleção")+listaProvas(grupo)+assuntos(grupo),[o.caminho,o.nome]);
    }
    const curso=cursos.find(c=>c.id===o.id)!;
    adicionar(curso.caminho,curso.titulo,curso.descricao,texto(curso.texto)+listaProvas(itens),[o.caminho,o.nome]);
    adicionar(o.caminho,o.nome+" · "+o.descricao,o.metodo,
      a(urlColecao(o.id),"Treinar questões")+lista(colecaoLinks)+listaProvas(itens)+assuntos(itens)+a(curso.caminho,curso.titulo),indice);
  }
  if(provas.length){
    const bancas=grupos(provas,q=>q.prova.banca?.trim()??"").map(b=>{
      const rota="bancas/"+b.id+"/";
      adicionar(rota,"Provas de anestesiologia · "+b.nome,"Consulte as edições desta banca e os assuntos presentes nas questões.",listaProvas(b.itens)+assuntos(b.itens),indice);
      return a(rota,b.nome);
    });
    adicionar(...indice,"Escolha um caderno para ler as questões e conferir a situação das respostas.",lista(destinos)+lista(bancas)+listaProvas(provas),undefined,"CollectionPage");
    adicionar("banco-de-questoes-de-anestesiologia/","Banco de questões de anestesiologia",MARCA.promessa,
      lista([...destinos,a(...indice),...porTema.length?[a(...temas)]:[]])+a("#/treinar","Treinar questões"));
  }
  if(simulados.length)adicionar(...sim,"Escolha um caderno de treino e confira as respostas depois de resolver as questões.",listaProvas(simulados)+a("#/treinar/provas","Escolher simulado"));
  for(const {itens} of cadernos){
    const p=itens[0].prova;
    const fonte=documentoDaProva(p);
    const secoes=itens.map(q=>{
      const titulo="Questão "+q.numero;
      const nota=comentario(q);
      const corpo=questao(base,q);
      const abrir=a("#/questao/"+encodeURIComponent(q.id),"Abrir questão no aplicativo");
      const tema=linksTemas.get(assunto(q))??"";
      if(nota)adicionar(caminhoQuestao(q),p.nome+" · "+titulo+" comentada","Resolva a questão antes de conferir o comentário.",
        corpo+"<h2>Comentário</h2>"+nota+abrir+tema,[caminhoProva(p),p.nome]);
      return `<section id="q${q.numero}"><h2>${titulo}</h2>${corpo}${nota?a(caminhoQuestao(q),"Ler comentário"):abrir} ${tema}</section>`;
    });
    adicionar(caminhoProva(p),p.nome,p.preliminar?"A chave preliminar pode mudar após recursos.":"Leia cada questão e confira a chave quando disponível.",
      a("#/treinar?prova="+p.tipo+"&edicao="+p.id+"&n=todas","Responder no aplicativo")+
      (fonte?` <a href="${escapar(fonte)}">Documento da banca</a>`:"")+secoes.join(""),p.tipo==="simulado"?sim:indice);
  }
  if(porTema.length)adicionar(...temas,"Assuntos em ordem de frequência nas provas disponíveis.",lista([...linksTemas.values()]),undefined,"CollectionPage");
  for(const t of porTema){
    const filtro=[...new Set(t.itens.map(q=>"tema="+encodeURIComponent(q.tema+"/"+q.subtema)))].join("&");
    adicionar("questoes/tema/"+t.id+"/","Questões de "+t.nome,"Revise o assunto nas edições abaixo.",
      a("#/treinar?"+filtro,"Treinar este tema")+lista(t.itens.map(q=>a(comentario(q)?caminhoQuestao(q):caminhoProva(q.prova)+"#q"+q.numero,q.prova.nome+", questão "+q.numero))),temas);
  }
  const baralhos=conteudo.ler<{baralhos:Baralho[]}>("flashcards/indice.json",{baralhos:[]}).baralhos.filter(b=>b.ids.length);
  if(baralhos.length)adicionar("flashcards/","Flashcards de anestesiologia","Tente responder antes de virar cada cartão.",
    a("#/flashcards","Abrir flashcards")+lista(baralhos.map(b=>escapar(b.area+" · "+b.subtema))));
  const calc:Link=["calculadoras/","Calculadoras de anestesiologia"];
  if(ferramentas.length)adicionar(...calc,"Ferramentas para estudo. Consulte as instruções de cada calculadora.",
    lista(ferramentas.map(f=>a(calc[0]+f.id+"/",f.nome))));
  for(const f of ferramentas)adicionar(calc[0]+f.id+"/",f.nome,f.descricao,texto(f.publico)+a("#/calculadoras/"+f.id,"Abrir calculadora"),calc);
  return paginas;
}

export function textoDaTela(caminho:string|undefined,base:string,busca:PaginaDeBusca[]=[]){
  return caminho==="temas/"?lista(busca.filter(p=>p.caminho.startsWith("questoes/tema/")).map(p=>link(base,p.caminho,p.titulo))):"";
}
export const comTexto=(html:string,conteudo:string)=>html.replace(/(<div id="(?:ped|anestesio)-retomar"[\s\S]*?<\/div>\s*<\/div>)/,(_,m)=>m+
  `<div class="abertura-site" style="max-width:44rem;margin:auto;padding:1rem;font:16px/1.7 system-ui">${conteudo}</div>`);
export const textoInicial=(base:string,links:Link[]=[])=>`<h1>${MARCA.slogan}</h1>
<p>${MARCA.promessa} Você também pode estudar para ME1, ME2, ME3 e concursos.</p>
<p>${MARCA.titulos} ${MARCA.independencia}</p>
<p>${link(base,"#/treinar","Treinar questões")}</p>
${lista(links.map(([c,n])=>link(base,c,n)))}`;
