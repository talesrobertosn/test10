import {readFileSync} from "node:fs";
import {MARCA} from "../../src/marca.ts";
import {anos,pontos} from "./programa.ts";
import {escapar,link,lista,type PaginaDeBusca} from "./pagina.ts";
import {paginaDoArtigo,type Artigo,type Categoria} from "../blog/artigos.ts";
import {artigosDeEstudo} from "../blog/guias.ts";

/**
 * Páginas públicas sobre as provas. Não dependem do acervo: usam só o edital da SBA e a contagem de questões por
 * ponto (frequencia.json, gerado por frequencia.mjs). Regra, prazo e valor de prova só entram com o documento oficial.
 */
type Grupo="me1"|"me2"|"me3"|"tea"|"tsa"|"concurso";
type Frequencia={contadoEm:string;anosSBA:number[];anosConcurso:number[];provas:Record<string,number>;pontos:Record<Grupo,Record<string,number>>};
export const frequencia:Frequencia=JSON.parse(readFileSync(new URL("./frequencia.json",import.meta.url),"utf8"));
const REVISADO="2026-12-28";
const editalTEA="https://www.sbahq.org/wp-content/uploads/2025/02/Edital-TEA-2026-3.pdf";
const editalTSA="https://www.sbahq.org/wp-content/uploads/2026/02/EDITAL-TSA-2026-V4-20-02.pdf";

const p=(...s:string[])=>s.map(x=>`<p>${escapar(x)}</p>`).join("");
const tabela=(legenda:string,colunas:string[],linhas:(string|number)[][])=>`<div class="tabela" tabindex="0" role="region" aria-label="${escapar(legenda)}"><table><caption>${escapar(legenda)}</caption><thead><tr>${
  colunas.map(c=>`<th scope="col">${escapar(c)}</th>`).join("")}</tr></thead><tbody>${linhas.map(l=>"<tr>"+l.map((c,i)=>i?`<td>${escapar(String(c))}</td>`:`<th scope="row">${escapar(String(c))}</th>`).join("")+"</tr>").join("")}</tbody></table></div>`;
const secoes=(itens:[string,string][])=>itens.map(([t,h],i)=>`<section><h2 id="parte-${i+1}">${escapar(t)}</h2>${h}</section>`).join("");
const fontes=(itens:[string,string][])=>`<section class="fontes"><h2>Fontes</h2>${lista(itens.map(([u,n])=>`<a href="${u}" rel="noopener">${escapar(n)}</a>`))}${
  p("Conferido em 28/12/2026. Datas, taxas e regras mudam a cada edição: antes de se inscrever, leia o edital em vigor no site da SBA.",MARCA.independencia)}</section>`;
const soma=(gs:Grupo[],n?:number)=>gs.reduce((t,g)=>t+(n===undefined?Object.entries(frequencia.pontos[g]).reduce((a,[k,v])=>a+(+k?v:0),0):frequencia.pontos[g][n]??0),0);
const ordem=(gs:Grupo[],excluir:number[]=[])=>Object.keys(pontos).map(Number).filter(n=>!excluir.includes(n)).map(n=>({n,nome:pontos[n],q:soma(gs,n)})).filter(x=>x.q).sort((a,b)=>b.q-a.q||a.n-b.n);
const pct=(a:number,b:number)=>(100*a/b).toFixed(1).replace(".",",")+"%";
const SBA:Grupo[]=["me1","me2","me3","tea","tsa"];

export function artigosDasProvas(base:string):Artigo[]{
  const artigos:Artigo[]=[];
  const a=(c:string,n:string)=>link(base,c,n);
  const convite=(texto:string)=>`<aside class="convite"><p>${escapar(texto)}</p>${a("#/treinar","Treinar questões")} ${a("#/conta/criar","Criar conta")}</aside>`;
  const veja=(...c:[string,string][])=>c.map(x=>x[0]);
  const criar=(categoria:Categoria,caminho:string,titulo:string,resumo:string,corpo:string,relacionados:string[])=>artigos.push({categoria,caminho,titulo,resumo,corpo,relacionados,tipo:"Article",data:REVISADO,
    partes:[...corpo.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map(m=>[m[1],m[2].replaceAll("&quot;",'"').replaceAll("&lt;","<").replaceAll("&gt;",">").replaceAll("&amp;","&")])});
  const L={tea:["prova-tea/","Prova do TEA: como funciona"],tsa:["prova-tsa/","Prova do TSA: como funciona"],dif:["tea-ou-tsa/","TEA ou TSA: qual é a diferença"],
    me:["provas-me1-me2-me3/","Provas de ME1, ME2 e ME3"],temas:["temas-que-mais-caem-anestesiologia/","Temas que mais caem em anestesiologia"],
    pontos:["54-pontos-anestesiologia/","Os 54 pontos do programa"],conc:["concurso-anestesiologista/","Concurso para anestesiologista"]} satisfies Record<string,[string,string]>;
  const totalSBA=soma(SBA),rank=ordem(SBA),provasSBA=["me1","me2","me3","me","tea","tsa"].reduce((t,m)=>t+(frequencia.provas[m]??0),0);
  const dez=rank.slice(0,10).reduce((t,x)=>t+x.q,0);

  criar("Sobre a prova",L.tea[0],"Prova do TEA: como funciona o título em anestesiologia",
    "Etapas, número de questões, nota de corte, requisitos e programa do Título de Especialista em Anestesiologia, segundo o edital de 2026 da SBA.",
    p("TEA é o Título de Especialista em Anestesiologia. O exame tem duas etapas escritas, uma objetiva e outra com casos clínicos, e exige 60% de aproveitamento em cada uma.")+secoes([
      ["Como são as duas etapas",tabela("Etapas do TEA no edital de 2026",["Item","Primeira etapa","Segunda etapa"],[
        ["Tipo","Teórico-objetiva","Teórico-prática"],["Formato","80 questões de múltipla escolha","Casos clínicos com respostas curtas"],["Duração","3 horas","3 horas"],
        ["Para passar","60% da prova","60% da prova"],["Data em 2026","10 de julho","16 de setembro"]])+
        p("Resposta errada não tira ponto. Quem passa na primeira etapa já fica inscrito na segunda, sem novo pedido. Quem falta ou não atinge a nota na segunda precisa refazer as duas em outra edição.")],
      ["Quantas questões preciso acertar",p("Na primeira etapa, 60% de 80 questões são 48 acertos. São 180 minutos de prova, o que dá 2 minutos e 15 segundos por questão.","Use esse ritmo no treino: faça blocos de 20 questões em 45 minutos e deixe a revisão das dúvidas para o fim.")],
      ["Quem pode fazer a prova",p("O edital de 2026 pede uma destas duas comprovações, além dos demais documentos:")+
        lista([escapar("Conclusão da residência médica em anestesiologia, em programa aprovado pela CNRM."),escapar("Ou atuação profissional em anestesiologia no Brasil por pelo menos 6 anos, iniciada depois da graduação em medicina.")])+
        p("Trabalho voluntário e atuação fora do país não contam para os 6 anos. Certificado de residência feita no exterior só vale com a equivalência reconhecida no Brasil.")],
      ["O que estudar",p("O programa tem 54 pontos, divididos nos três anos de especialização. A bibliografia do edital traz os tratados de Barash, Miller, Stoelting, Hadzic e o da SAESP.")+
        lista([a(...L.pontos as [string,string]),a(...L.temas as [string,string])])],
      ["Como treinar para cada etapa",p("Para a etapa objetiva, resolva questões com tempo marcado e anote o motivo de cada erro: conteúdo, leitura ou distração.","Para a etapa de casos, cubra as alternativas de uma questão clínica e escreva a resposta em uma ou duas linhas. Só depois compare. Quem reconhece a alternativa certa nem sempre consegue escrevê-la.")]
    ])+convite("Treine por prova ou por tema e volte às questões que errou.")+fontes([[editalTEA,"SBA. Edital do TEA 2026 (itens 2, 3, 9, 15 e 16)"]]),veja(L.dif as [string,string],L.tsa as [string,string]));

  criar("Sobre a prova",L.tsa[0],"Prova do TSA: como funciona o Título Superior",
    "Prova escrita, prova de títulos, prova oral, nota mínima e quem pode se inscrever no Título Superior em Anestesiologia, segundo o edital de 2026 da SBA.",
    p("TSA é o Título Superior em Anestesiologia, concedido pela SBA aos seus membros. O candidato passa primeiro na prova escrita e depois na oral, com uma inscrição para cada uma.")+secoes([
      ["Como são as provas",tabela("Provas do TSA no edital de 2026",["Item","Escrita","Oral"],[
        ["Formato","100 questões em forma de teste","Resolução de casos com examinadores"],["Duração","4 horas","Um turno, de manhã ou à tarde"],["Para passar","60 pontos","Nota 6, de 0 a 10"],
        ["Datas em 2026","23 de outubro","26 a 28 de junho e 6 a 8 de novembro"],["Local","13 cidades","Rio de Janeiro"],["Taxa em 2026","R$ 1.550","R$ 1.750"]])+
        p("Resposta errada não tira ponto na escrita. Na oral, pelo menos três examinadores avaliam o candidato em separado, e a nota final é a média.")],
      ["Fiz entre 50 e 59 pontos: e agora",p("Quem faz de 50 a 59 pontos pode somar até 10 pontos de títulos e alcançar os 60. Isso só vale para quem escolheu essa opção e enviou os documentos no prazo da inscrição.","Entram na conta, entre outros, mestrado, doutorado, artigos publicados, cursos como ACLS e ATLS e participação em congressos. Cada item tem um limite próprio no edital.")],
      ["Quem pode se inscrever",p("Membros ativos da SBA e membros remidos que antes eram ativos, em dia com a SBA e com a regional.","Quem completou as duas etapas do diploma europeu EDAIC pode pedir dispensa da escrita e se inscrever direto na oral.")],
      ["Quanto tempo tenho por questão",p("São 240 minutos para 100 questões, ou 2 minutos e 24 segundos em cada uma. A prova mistura ciências básicas, ciências básicas aplicadas e casos clínicos.")],
      ["Como se preparar para a oral",p("Escolha um caso, marque dez minutos e fale em voz alta: o que você avalia, o que prepara, qual é a conduta e o que faz se der errado. Peça a um colega que pergunte o porquê de cada decisão.")]
    ])+convite("Treine no formato de teste e reveja os temas em que hesita.")+fontes([[editalTSA,"SBA. Edital do TSA 2026 (itens 2 a 5)"]]),veja(L.dif as [string,string],L.tea as [string,string]));

  criar("Sobre a prova",L.dif[0],"TEA ou TSA: qual é a diferença",
    "Compare o Título de Especialista e o Título Superior em Anestesiologia: para quem são, etapas, número de questões, tempo e nota para passar.",
    p("O TEA é o título de especialista. O TSA é o título superior, concedido pela SBA a seus membros. São exames separados, com edital, prova e inscrição próprios.")+secoes([
      ["Comparação lado a lado",tabela("TEA e TSA nos editais de 2026",["Item","TEA","TSA"],[
        ["Nome","Título de Especialista em Anestesiologia","Título Superior em Anestesiologia"],
        ["Quem se inscreve","Residência em anestesiologia ou 6 anos de atuação comprovada","Membro ativo da SBA, ou remido que já foi ativo"],
        ["Primeira prova","80 questões em 3 horas","100 questões em 4 horas"],["Segunda prova","Escrita, com casos e respostas curtas","Oral, com casos e examinadores"],
        ["Para passar","60% em cada etapa","60 pontos na escrita e nota 6 na oral"],["Conta títulos","Não prevê","Sim, para quem faz de 50 a 59 pontos na escrita"],
        ["Passou só na primeira","Refaz as duas em outra edição, se não passar na segunda","Pode se inscrever em uma prova oral seguinte"]])],
      ["Qual fazer primeiro",p("Se você ainda não tem o título de especialista, comece pelo edital do TEA e confira seus documentos. Se já é membro ativo da SBA, veja as regras do TSA.","Na dúvida sobre a sua situação, pergunte à SBA. Só ela confirma se a sua inscrição será aceita.")],
      ["O estudo é diferente",p("A base é parecida, mas o treino final muda. No TEA, pratique respostas curtas por escrito. No TSA, pratique explicar a conduta em voz alta.")]
    ])+convite("Escolha a prova e monte uma sessão de questões.")+fontes([[editalTEA,"SBA. Edital do TEA 2026"],[editalTSA,"SBA. Edital do TSA 2026"]]),veja(L.tea as [string,string],L.tsa as [string,string],L.temas as [string,string]));

  criar("O que estudar",L.temas[0],"Temas que mais caem nas provas de anestesiologia",
    `Contagem de ${totalSBA.toLocaleString("pt-BR")} questões de ME1, ME2, ME3, TEA e TSA pelos 54 pontos do programa. Veja o que mais aparece e por onde começar.`,
    p(`Classificamos ${totalSBA.toLocaleString("pt-BR")} questões de ${provasSBA} provas da SBA, de ${frequencia.anosSBA.join(" a ")}, pelo ponto do programa. ${rank[0].nome} lidera, com ${rank[0].q} questões. Os dez primeiros pontos somam ${pct(dez,totalSBA)} do total.`)+secoes([
      ["Os 20 pontos mais cobrados",tabela("Pontos com mais questões nas provas da SBA",["Ponto","Questões","Parte do total"],rank.slice(0,20).map(x=>[x.n+". "+x.nome,x.q,pct(x.q,totalSBA)]))],
      ["Os mais cobrados em cada ano",anos.map(y=>{const t=soma([y.id]);return `<h3>${y.nome}</h3>`+tabela(`Cinco primeiros na prova de ${y.nome}`,["Ponto","Questões","Parte do total"],ordem([y.id]).slice(0,5).map(x=>[x.n+". "+x.nome,x.q,pct(x.q,t)]));}).join("")],
      ["Como usar esta lista",p("Comece pelos dez primeiros. Faça um bloco curto de questões de cada um antes de ler, para descobrir o que você já sabe. Depois leia só o que errou.","Deixe os pontos do fim da lista para uma passada rápida, sem pular nenhum: uma questão de ponto raro vale o mesmo que as outras.")],
      ["Limites da contagem",p(`A maior parte vem das provas de ME1, ME2 e ME3, que cobram sobretudo os pontos do próprio ano. Há poucos cadernos de título no acervo: ${frequencia.provas.tea} do TEA e ${frequencia.provas.tsa} do TSA.`,"Cada questão entrou uma vez, no ponto principal. A lista mostra o que já caiu e não prevê a próxima prova.")]
    ])+convite("Escolha um dos temas da lista e resolva as questões.")+fontes([[editalTEA,"SBA. Edital do TEA 2026 (item 15, programa teórico)"]]),veja(L.pontos as [string,string],L.me as [string,string],L.tea as [string,string]));

  criar("O que estudar",L.pontos[0],"Os 54 pontos do programa de anestesiologia da SBA",
    "Lista completa dos 54 pontos do programa teórico, separados por ME1, ME2 e ME3, com o número de questões de prova em cada um.",
    p("O programa do TEA usa os mesmos três blocos da especialização: 19 pontos no primeiro ano, 17 no segundo e 18 no terceiro. Ao lado de cada ponto está o número de questões que encontramos nas provas da SBA.")+secoes(
      anos.map(y=>[`${y.nome}: pontos ${y.de} a ${y.ate}`,tabela(`Pontos do ${y.ano} e questões de prova`,["Ponto","Questões"],
        Object.keys(pontos).map(Number).filter(n=>n>=y.de&&n<=y.ate).map(n=>[n+". "+pontos[n],soma(SBA,n)]))] as [string,string]))+
    `<section><h2>Como dividir os 54 pontos</h2>${p("Com 6 meses até a prova, são cerca de 2 pontos por semana, com as últimas semanas livres para revisão e provas inteiras. Com 3 meses, são de 4 a 5 pontos por semana.","Marque cada ponto com uma de três cores: domino, preciso rever, não estudei. Atualize depois de cada bloco de questões, e não depois da leitura.")}</section>`+
    convite("Monte uma sessão com um ponto por vez.")+fontes([[editalTEA,"SBA. Edital do TEA 2026 (item 15, programa teórico)"]]),veja(L.temas as [string,string],L.me as [string,string],["blog/planejar-a-semana/","Como organizar o estudo entre plantões"]));

  criar("Sobre a prova",L.me[0],"Provas de ME1, ME2 e ME3 em anestesiologia",
    "O que cai em cada ano da especialização, quais pontos o programa prevê e como usar as provas anteriores de ME1, ME2 e ME3 no estudo.",
    p("ME é o médico em especialização em anestesiologia. O número indica o ano: ME1 é o primeiro, ME2 o segundo e ME3 o terceiro. Cada ano tem o seu bloco de pontos no programa da SBA.")+secoes([
      ...anos.map(y=>{const t=soma([y.id]),r=ordem([y.id]).slice(0,8);return [`O que cai na prova de ${y.nome}`,
        p(`O ${y.ano} vai do ponto ${y.de} ao ${y.ate}. Em ${t} questões classificadas, estes foram os pontos mais cobrados:`)+tabela(`Pontos mais cobrados em ${y.nome}`,["Ponto","Questões"],r.map(x=>[x.n+". "+x.nome,x.q]))] as [string,string];}),
      ["Quais provas existem no banco",p(`O banco reúne ${frequencia.provas.me1} provas de cada ano, entre trimestrais, quadrimestrais, substitutivas e nacionais, de 2018 a 2026, além de uma Prova Nacional conjunta.`,"Grande parte das provas trimestrais usa afirmativas de verdadeiro ou falso. Leia e decida uma por vez, sem deixar que uma afirmativa influencie a outra.")],
      ["Como usar as provas anteriores",p("Separe a prova mais recente para o fim. Use as outras por tema, no ritmo do que você está estudando no serviço. Na semana da prova, faça a que guardou com o tempo marcado.")]
    ])+convite("Escolha o seu ano e resolva uma prova anterior.")+fontes([[editalTEA,"SBA. Edital do TEA 2026 (item 15, divisão dos pontos por ano)"]]),veja(L.pontos as [string,string],L.temas as [string,string],["blog/ler-formatos/","Como ler cada formato de questão"]));

  const con=frequencia.pontos.concurso,tudo=Object.values(con).reduce((x,y)=>x+y,0),clin=tudo-(con[0]??0)-(con[2]??0);
  criar("Sobre a prova",L.conc[0],"Concurso para anestesiologista: o que cai na prova",
    `O que mais aparece em ${frequencia.provas.concurso} concursos públicos para anestesiologista: SUS, conhecimentos gerais e os temas de anestesia mais cobrados.`,
    p(`Analisamos ${tudo.toLocaleString("pt-BR")} questões de ${frequencia.provas.concurso} concursos, de ${frequencia.anosConcurso.join(" a ")}. Só ${pct(clin,tudo)} delas eram de anestesiologia. O resto era SUS e matérias gerais.`)+secoes([
      ["Como as questões se dividem",tabela("Questões de concurso por grupo",["Grupo","Questões","Parte do total"],[["Anestesiologia",clin,pct(clin,tudo)],["SUS e organização profissional",con[2],pct(con[2],tudo)],["Outras matérias",con[0],pct(con[0],tudo)]])+
        p("A parte de anestesiologia foi de 12% a 100% da prova, conforme o concurso. Veja no edital do seu concurso quantas questões cada matéria tem e qual é o peso de cada uma.")],
      ["Os temas de anestesia mais cobrados",tabela("Pontos de anestesiologia com mais questões em concursos",["Ponto","Questões","Parte das de anestesia"],ordem(["concurso"],[2]).slice(0,15).map(x=>[x.n+". "+x.nome,x.q,pct(x.q,clin)]))],
      ["O que muda em relação ao título",p("Nos concursos, a farmacologia pesa mais: anestésicos inalatórios, venosos e locais ficam entre os primeiros. Nas provas da SBA, a lista é liderada pela anestesia no paciente cardíaco.")],
      ["Como dividir o estudo",p("Some as questões de cada matéria no edital e divida as horas na mesma proporção. Quem estuda só anestesia deixa de lado boa parte da prova.")]
    ])+convite("Resolva questões de concursos anteriores."),veja(L.temas as [string,string],L.pontos as [string,string]));
  return artigos;
}
export function guiasDeProva(base:string):PaginaDeBusca[]{
  const artigos=artigosDasProvas(base),todos=[...artigos,...artigosDeEstudo];
  return artigos.map(a=>paginaDoArtigo(base,a,todos));
}
export const caminhosDosGuias=["prova-tea/","prova-tsa/","tea-ou-tsa/","temas-que-mais-caem-anestesiologia/","54-pontos-anestesiologia/","provas-me1-me2-me3/","concurso-anestesiologista/"];
