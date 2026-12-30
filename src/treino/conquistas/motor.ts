import {ehArea} from "../temas/areas";
import {categoriaDaQuestao} from "../categorias";
import {calcularStreak, META_STREAK_DIARIA, proximoMarco} from "../../estado/streak";
import {chaveDoDia, diaDaSemana, somarDias, FUSO_DIA} from "../../util/dia";
import type {Dados, Questao} from "../tipos";
import type {Rodada} from "../historico";
import type {Estado} from "../sessao/motor";

/** A ordem é a da arte: do emblema 49 ao 58. */
export const TEMAS_COM_EMBLEMA=["Farmacologia","Anestesia por especialidade","Perioperatório e complicações","Fisiologia",
  "Física, equipamentos e monitorização","Via aérea e ventilação","Anestesia regional","Ética, segurança e profissão","Dor","Avaliação e risco"];
export type SessaoLocal={rodada:Rodada; estado:Estado|null};
/** O que não vem do histórico de respostas: leituras marcadas na biblioteca e o banco do cronograma. */
export type Extras={lidos?:number; cartoes?:number; banco?:{vistos:number;total:number}};
export type Emblema={id:number;nome:string;descricao:string;valor:number;meta:number;ganhou:boolean;emBreve?:boolean};
export function calcular(dados:Dados, questoes:Questao[], sessoes:SessaoLocal[], agora:number,cronograma=false,extras:Extras={}){
  const indice=new Map(questoes.map(q=>[q.id,q]));
  const porDia=new Map<string,number>();
  const eventos=dados.historico.filter(t=>t.data<=agora&&t.data>0&&t.resposta.trim()).sort((a,b)=>a.data-b.data);
  const sequencia=calcularStreak(Object.fromEntries(eventos.map((t,i)=>[i,{q:t.data}])),agora);
  const hora=new Intl.DateTimeFormat("pt-BR",{hour:"2-digit",hourCycle:"h23",timeZone:FUSO_DIA});
  const anteriores=new Map<string,typeof eventos[number]>();
  const areas=new Set<string>(), praticadas=new Set<string>(), dominadas=new Set<string>();
  const temaValido=ehArea;
  let erros=0,duvidas=0,emergencia=0,acertos=0,matinal=0,noite=0,certas=0,avaliadas=0,segundos=0;
  const porTema=new Map<string,{total:number;feitas:number}>();
  const erradas=new Set<string>(),corrigidas=new Set<string>(),notas=new Map<string,{n:number;certas:number}>();
  let seguidos=0,melhorSerie=0,refeitas=0,volta=0,passado=0;
  const esclarecidas=new Set<string>(),fixadas=new Set<string>(),ultimoAcerto=new Map<string,number>(),areasDoDia=new Map<string,Set<string>>();
  const DIA=86400000;
  let madrugada=0,comConfianca=0;
  const diasDeManha=new Set<string>(),diasDeNoite=new Set<string>(),fins=new Set<string>(),acertadas=new Set<string>();
  const notaDoDia=new Map<string,{n:number;certas:number}>();
  for(const q of questoes)if(temaValido(q.tema)){
    areas.add(q.tema);
    const t=porTema.get(q.tema)??{total:0,feitas:0};
    t.total++;porTema.set(q.tema,t);
  }
  for(const t of eventos){
    const dia=chaveDoDia(t.data),h=Number(hora.format(t.data));
    porDia.set(dia,(porDia.get(dia)??0)+1);
    if(passado&&t.data-passado>=14*DIA)volta++;
    passado=t.data;
    if(h>=5&&h<12)matinal++;
    if(h>=18){noite++;diasDeNoite.add(dia)}
    if(h>=5&&h<12)diasDeManha.add(dia);
    if(h<5)madrugada++;
    if([0,6].includes(diaDaSemana(dia)))fins.add(dia);
    if(t.confianca==="duvida"||t.confianca==="chute")comConfianca++;
    if(t.certa===true)acertadas.add(t.id);
    if(t.certa!==null){const n=notaDoDia.get(dia)??{n:0,certas:0};n.n++;if(t.certa)n.certas++;notaDoDia.set(dia,n)}
    const tema=indice.get(t.id)?.tema;
    if(t.certa!==null){
      avaliadas++;if(t.certa)certas++;
      seguidos=t.certa?seguidos+1:0;melhorSerie=Math.max(melhorSerie,seguidos);
      if(tema&&temaValido(tema)){const n=notas.get(tema)??{n:0,certas:0};n.n++;if(t.certa)n.certas++;notas.set(tema,n)}
    }
    segundos+=Number.isFinite(t.segundos)?t.segundos:0;
    if(tema&&temaValido(tema)){
      if(!anteriores.has(t.id))porTema.get(tema)!.feitas++;
      praticadas.add(tema);
      areasDoDia.set(dia,(areasDoDia.get(dia)??new Set()).add(tema));
      if(t.certa===true)dominadas.add(tema);
    }
    const anterior=anteriores.get(t.id);
    if(anterior)refeitas++;
    if(t.certa&&anterior?.confianca==="duvida")esclarecidas.add(t.id);
    if(t.certa){const antes=ultimoAcerto.get(t.id);if(antes&&t.data-antes>=30*DIA)fixadas.add(t.id);ultimoAcerto.set(t.id,t.data)}
    else if(t.certa===false)ultimoAcerto.delete(t.id);
    if(anterior?.certa===false)erros++;
    if(t.certa===false)erradas.add(t.id);else if(t.certa&&erradas.has(t.id))corrigidas.add(t.id);
    if(anterior?.confianca==="duvida")duvidas++;
    if(anterior&&tema==="Via aérea e ventilação")emergencia++;
    if(t.certa===true)acertos++;
    anteriores.set(t.id,t);
  }
  // Provas, anos, bancas e formatos saem das questões diferentes já respondidas: não dependem das sessões guardadas.
  const porProva=new Map<string,{total:number;feitas:number}>(),anos=new Set<number>(),categorias=new Map<string,number>();
  let blocosVF=0;
  for(const q of questoes){
    const p=porProva.get(q.prova.id)??{total:0,feitas:0};
    p.total++;porProva.set(q.prova.id,p);
    if(!anteriores.has(q.id))continue;
    p.feitas++;
    if(q.prova.tipo==="simulado")continue;
    anos.add(q.prova.ano);
    const c=categoriaDaQuestao(q);
    if(c)categorias.set(c,(categorias.get(c)??0)+1);
    if(q.formato==="vf")blocosVF++;
  }
  const provasInteiras=[...porProva.values()].filter(p=>p.feitas===p.total).length;
  const feitasEm=(c:string)=>categorias.get(c)??0;
  const degraus=["me1","me2","me3"].reduce((n,c)=>n+Math.min(50,feitasEm(c)),0);
  const completos=sessoes.filter(({rodada:r,estado:e})=>e?.fim && r.ids.length &&
    e.assinatura===r.modo+":"+r.ids.join("|") && r.ids.every(id=>e.itens[id]?.valor?.trim()));
  const mistas=completos.filter(({rodada:r})=>new Set(r.ids.map(id=>indice.get(id)?.tema??"").filter(temaValido)).size>1);
  // Só conta a questão com uma letra no gabarito: anulada e discursiva ficam fora da nota.
  const nota=({rodada:r,estado:e}:SessaoLocal)=>{
    const comGabarito=r.ids.filter(id=>/^[A-E]$/.test(indice.get(id)?.gabarito??""));
    return comGabarito.length>=20?Math.floor(100*comGabarito.filter(id=>e!.itens[id].valor===indice.get(id)!.gabarito).length/comGabarito.length):0;
  };
  const melhorSimulado=Math.max(0,...completos.filter(s=>s.rodada.modo==="simulado").map(nota));
  const maiorDia=Math.max(0,...porDia.values());
  // A melhor semana corrida: a soma de sete dias seguidos, terminando em cada dia com estudo.
  const melhorSemana=Math.max(0,...[...porDia.keys()].map(d=>Array.from({length:7},(_,i)=>porDia.get(somarDias(d,-i))??0).reduce((a,b)=>a+b,0)));
  const variedade=Math.max(0,...[...areasDoDia.values()].map(a=>a.size));
  const percorridas=[...porTema.values()].filter(n=>n.feitas>=20).length;
  const firmes=[...notas.values()].filter(n=>n.n>=20&&n.certas/n.n>=.7).length;
  const dia=chaveDoDia(agora);
  const semana=Array.from({length:7},(_,i)=>{
    const data=somarDias(dia,i-6);
    return {data,n:porDia.get(data)??0};
  });
  const diaEVolta=[...diasDeManha].filter(d=>diasDeNoite.has(d)).length;
  const meses=new Set([...porDia.keys()].map(d=>d.slice(0,7))).size;
  const diasFirmes=[...notaDoDia.values()].filter(n=>n.n>=20&&n.certas/n.n>=.7).length;
  const maiorTema=Math.max(0,...[...porTema.values()].map(t=>t.feitas));
  const favoritas=new Set(dados.favoritas).size;
  // Em porcentagem, para o tamanho do banco não aparecer na barra do emblema.
  const parte=(n:number,de:number)=>Math.floor(100*n/de);
  const emblema=(id:number,nome:string,descricao:string,valor:number,meta=1):Emblema=>({id,nome,descricao,valor,meta,ganhou:valor>=meta});
  // A área mais adiantada: a que tem a maior parte das questões já respondida.
  const frente=[...porTema.values()].sort((a,b)=>b.feitas/b.total-a.feitas/a.total||a.total-b.total)[0]??{total:1,feitas:0};
  // Um emblema por grande tema da especialidade: cinquenta questões diferentes dele.
  const doTema=(id:number,tema:string)=>emblema(id,tema,"Responda 50 questões diferentes de "+tema+".",porTema.get(tema)?.feitas??0,50);
  const anotadas=Object.values(dados.notas).filter(n=>n.trim()).length;
  const horas=Math.floor(segundos/3600),simulados=completos.filter(s=>s.rodada.modo==="simulado").length;
  const banco=extras.banco&&extras.banco.total>0?extras.banco:{vistos:0,total:1};
  const total=Math.max(1,areas.size);
  const emblemas=[
    emblema(1,"Primeira questão","Responda uma questão.",anteriores.size),
    emblema(3,"Primeiro acerto","Acerte uma questão com gabarito.",acertos),
    emblema(13,"Primeiro dia de estudo","Responda em um dia.",porDia.size),
    emblema(2,"7 dias seguidos","Faça cinco questões por dia por uma semana.",sequencia.recorde,7),
    emblema(4,"100 questões","Responda 100 questões diferentes.",anteriores.size,100),
    emblema(6,"Primeira revisão de erro","Refaça uma questão que errou.",erros),
    emblema(10,"Revisão de via aérea","Refaça uma questão de Via aérea e ventilação.",emergencia),
    emblema(17,"Dúvida revisada","Refaça uma questão em que marcou dúvida.",duvidas),
    emblema(23,"Seleção pessoal","Mantenha cinco questões favoritas.",favoritas,5),
    emblema(11,"10 questões seguidas","Complete uma sessão de dez questões ou mais.",Math.max(0,...completos.map(s=>s.rodada.ids.length)),10),
    emblema(9,"Sessão cronometrada","Complete um simulado com limite de tempo.",completos.filter(s=>s.rodada.modo==="simulado"&&s.estado!.limite>0).length),
    emblema(12,"Simulado completo","Entregue um simulado sem deixar questões em branco.",completos.filter(s=>s.rodada.modo==="simulado").length),
    emblema(14,"30 dias de estudo","Responda em 30 dias diferentes.",porDia.size,30),
    emblema(15,"Sessão matinal","Responda entre 5h e meio-dia.",matinal),
    emblema(16,"Sessão noturna","Responda entre 18h e meia-noite.",noite),
    emblema(21,"Primeiro cronograma","Personalize seu ritmo no cronograma.",Number(cronograma)),
    emblema(22,"Temas mistos","Complete uma sessão com dois temas ou mais.",mistas.length),
    emblema(19,"Todas as áreas visitadas","Responda em cada grande tema do acervo.",praticadas.size,total),
    emblema(24,"Todas as áreas praticadas","Acerte em cada grande tema do acervo.",dominadas.size,total),
    emblema(5,"Primeiro resumo lido","Marque um resumo como lido na biblioteca.",extras.lidos??0),
    emblema(7,"10 resumos lidos","Marque dez resumos como lidos na biblioteca.",extras.lidos??0,10),
    emblema(8,"Primeira área concluída","Responda todas as questões de um grande tema.",parte(frente.feitas,frente.total),100),
    emblema(20,"Plano concluído","Responda todas as objetivas do banco do cronograma.",parte(banco.vistos,banco.total),100),
    emblema(18,"Primeiro lote de cartões","Responda dez flashcards diferentes.",extras.cartoes??0,10),
    emblema(27,"Três dias de prática","Faça cinco questões por dia por três dias seguidos.",sequencia.recorde,3),
    emblema(28,"30 dias consecutivos","Faça cinco questões por dia por 30 dias seguidos.",sequencia.recorde,30),
    emblema(36,"100 dias de estudo","Responda em 100 dias diferentes.",porDia.size,100),
    emblema(33,"50 respostas no dia","Responda 50 questões em um só dia.",maiorDia,50),
    emblema(25,"500 questões","Responda 500 questões diferentes.",anteriores.size,500),
    emblema(26,"Mil questões","Responda 1.000 questões diferentes.",anteriores.size,1000),
    emblema(29,"Dez acertos consecutivos","Acerte dez questões seguidas.",melhorSerie,10),
    emblema(34,"Simulado com 70% ou mais","Entregue um simulado de 20 questões ou mais com 70% de acerto.",melhorSimulado,70),
    emblema(30,"25 erros corrigidos","Volte a 25 questões que errou e acerte.",corrigidas.size,25),
    emblema(35,"Cinco temas firmes","Mantenha 70% de acerto, com 20 respostas ou mais, em cinco grandes temas.",firmes,5),
    emblema(31,"25 leituras","Marque 25 resumos como lidos na biblioteca.",extras.lidos??0,25),
    emblema(32,"Caderno de anotações","Escreva em dez questões.",anotadas,10),
    emblema(37,"Diversidade de temas","Responda questões de cinco grandes temas no mesmo dia.",variedade,5),
    emblema(38,"Duas semanas de prática","Faça cinco questões por dia por 14 dias seguidos.",sequencia.recorde,14),
    emblema(39,"Retomada","Retome o estudo após uma pausa de pelo menos 14 dias.",volta),
    emblema(40,"Dez erros corrigidos","Volte a dez questões que errou e acerte.",corrigidas.size,10),
    emblema(41,"100 respostas na semana","Responda 100 questões em sete dias corridos.",melhorSemana,100),
    emblema(42,"Dúvida esclarecida","Acerte dez questões em que havia marcado dúvida.",esclarecidas.size,10),
    emblema(43,"Dez áreas praticadas","Responda 20 questões ou mais em dez grandes temas.",percorridas,10),
    emblema(44,"Dez horas de estudo","Some dez horas respondendo questões.",horas,10),
    emblema(45,"Revisão após 30 dias","Acerte de novo dez questões, 30 dias ou mais depois do último acerto.",fixadas.size,10),
    emblema(46,"Hora da revisão","Refaça questões já respondidas 100 vezes.",refeitas,100),
    emblema(47,"100 cartões revisados","Responda 100 flashcards diferentes.",extras.cartoes??0,100),
    emblema(48,"3.000 questões","Responda 3.000 questões diferentes.",anteriores.size,3000),
    ...TEMAS_COM_EMBLEMA.map((tema,i)=>doTema(49+i,tema)),
    emblema(59,"300 cartões revisados","Responda 300 flashcards diferentes.",extras.cartoes??0,300),
    emblema(60,"50 leituras","Marque 50 resumos como lidos na biblioteca.",extras.lidos??0,50),
    emblema(61,"Caderno cheio","Escreva em 30 questões.",anotadas,30),
    emblema(62,"60 dias de estudo","Responda em 60 dias diferentes.",porDia.size,60),
    emblema(63,"60 dias consecutivos","Faça cinco questões por dia por 60 dias seguidos.",sequencia.recorde,60),
    emblema(64,"20 acertos consecutivos","Acerte 20 questões seguidas.",melhorSerie,20),
    emblema(65,"250 questões","Responda 250 questões diferentes.",anteriores.size,250),
    emblema(66,"Simulado com 80% ou mais","Entregue um simulado de 20 questões ou mais com 80% de acerto.",melhorSimulado,80),
    emblema(67,"30 horas de estudo","Some 30 horas respondendo questões.",horas,30),
    emblema(68,"100 erros corrigidos","Volte a 100 questões que errou e acerte.",corrigidas.size,100),
    emblema(69,"Cinco simulados","Entregue cinco simulados sem deixar questões em branco.",simulados,5),
    emblema(70,"200 respostas na semana","Responda 200 questões em sete dias corridos.",melhorSemana,200),
    emblema(71,"100 respostas no dia","Responda 100 questões em um só dia.",maiorDia,100),
    emblema(72,"2.000 questões","Responda 2.000 questões diferentes.",anteriores.size,2000),
    emblema(73,"Coruja do plantão","Responda 30 questões entre meia-noite e 5h.",madrugada,30),
    emblema(74,"Visita pré-anestésica","Responda 100 questões entre 5h e meio-dia.",matinal,100),
    emblema(75,"Troca de plantão","Responda 100 questões entre 18h e meia-noite.",noite,100),
    emblema(76,"Da indução ao despertar","Responda antes do meio-dia e depois das 18h no mesmo dia, em cinco dias.",diaEVolta,5),
    emblema(77,"Sobreaviso","Responda em dez sábados ou domingos diferentes.",fins.size,10),
    emblema(78,"Estado de equilíbrio","Responda em seis meses diferentes.",meses,6),
    emblema(79,"Infusão contínua","Faça cinco questões por dia por 100 dias seguidos.",sequencia.recorde,100),
    emblema(80,"Sem intercorrências","Entregue um simulado de 20 questões ou mais com 90% de acerto.",melhorSimulado,90),
    emblema(81,"Alta da recuperação","Responda todas as questões de uma prova.",provasInteiras),
    emblema(82,"Mapa cirúrgico cheio","Responda todas as questões de dez provas.",provasInteiras,10),
    emblema(83,"Arquivo do centro cirúrgico","Responda todas as questões de 30 provas.",provasInteiras,30),
    emblema(84,"Do éter ao sevoflurano","Responda questões de provas de dez anos diferentes.",anos.size,10),
    emblema(85,"Degraus da residência","Responda 50 questões diferentes de ME1, 50 de ME2 e 50 de ME3.",degraus,150),
    emblema(86,"Rumo ao título","Responda 100 questões diferentes de provas do TEA.",feitasEm("tea"),100),
    emblema(87,"Nível superior","Responda 50 questões diferentes de provas do TSA.",feitasEm("tsa"),50),
    emblema(88,"Edital aberto","Responda 300 questões diferentes de concursos.",feitasEm("concurso"),300),
    emblema(89,"Onda quadrada","Responda 200 questões diferentes de verdadeiro ou falso.",blocosVF,200),
    emblema(90,"Sinais estáveis","Em sete dias, responda 20 questões ou mais com 70% de acerto.",diasFirmes,7),
    emblema(91,"Trem de quatro","Acerte 40 questões seguidas.",melhorSerie,40),
    emblema(92,"Titulação fina","Responda 100 questões marcando dúvida ou chute.",comConfianca,100),
    emblema(93,"Prontuário completo","Escreva em 100 questões.",anotadas,100),
    emblema(94,"Carrinho de anestesia","Mantenha 50 questões favoritas.",favoritas,50),
    emblema(95,"Subespecialista","Responda 150 questões diferentes de um mesmo grande tema.",maiorTema,150),
    emblema(96,"Curva de aprendizado","Acerte 1.000 questões diferentes.",acertadas.size,1000)
  ];
  const numeros={respondidas:anteriores.size,respostas:eventos.length,acerto:avaliadas?Math.round(100*certas/avaliadas):null,
    dias:porDia.size,segundos,maiorDia,temas:praticadas.size,totalTemas:areas.size};
  return {emblemas,numeros,porDia,sequencia,semana,marco:proximoMarco(sequencia.atual),faltam:Math.max(0,META_STREAK_DIARIA-sequencia.hojeContagem)};
}
