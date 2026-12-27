import type {Quem} from "./Personagem";
import {dicasDoBanco} from "./dicasBanco";

/*
 * O que o Banco diz quando alguém toca nele. O mecanismo está em conversa.ts.
 *
 * O Banco é o mocho com rodízios da sala. Não tem rosto, não dá aula de medicina e não promete resultado. Fala pouco,
 * seco, do ponto de vista de um móvel que já viu muita anestesia de baixo para cima. São três estofados do mesmo Banco:
 *   petróleo ("azul"): método de estudo. Traz a dica com fonte quando dicasBanco.ts tiver alguma conferida.
 *   verde: observações de quem vive no chão da sala.
 *   âmbar: o mais gasto. Reclama, mas dá conselho certo.
 *
 * Fala nova: até 130 caracteres, sem emoji, sem travessão, sem conduta, dose ou número clínico.
 */
export type Dica={id:string;baralho:string;resumo:string;fonte:{livro:string;edicao:string;pagina:number|string};texto:string};
export type Hora="madrugada"|"manha"|"tarde"|"noite";
export type Dueto={de:"verde"|"ambar";fala:string;para:Quem;resposta:string};

export const salaQuatro={
  desconfiado:[
    "Quando dizem que a sala está livre, eu olho atrás da porta.",
    "Você vai devolver a altura do jeito que encontrou?",
    "Conheço esse olhar. Quem foi que sumiu com a cadeira da outra sala?",
    "Se a escala é definitiva, por que veio a lápis?",
    "Disseram que era só para cobrir o almoço. De que dia?",
    "Guardei seu lugar. Se perguntarem, eu estava no caminho.",
  ],
  girando:[
    "Fui promovido. Agora alcanço a bancada.",
    "Esse rodízio da esquerda tem planos de carreira em outro setor.",
    "Minha primeira volta no hospital foi com a etiqueta do preço.",
    "A direção mudou de novo. Dessa vez fui eu.",
    "Fiz a volta completa. A senha do computador ainda é a mesma.",
    "Com esse piso encerado, até o café vem até mim.",
  ],
  entediado:[
    "O cirurgião disse só mais vinte minutos. Dá tempo de um bloco inteiro.",
    "Senta. Todo mundo senta. Ninguém pergunta como foi o meu dia.",
    "Já decorei o mural. Inclusive o verso.",
    "O café estava quente quando começaram a discutir onde almoçar.",
    "Estou na fila da manutenção. Aprendi a conviver com o rangido.",
    "A planta e eu entramos juntos. Ela já mudou de setor duas vezes.",
  ],
  encolhendo:[
    "Outra reunião em pé. Faço o quê com a minha formação?",
    "Pediram um banco mais baixo. Custava pedir por favor?",
    "O esparadrapo era provisório. Fez aniversário em maio.",
    "A escala nova chegou. Nem abri e já senti na coluna.",
    "Levaram minha vaga na copa para pôr uma lixeira com pedal.",
    "O sofá ganhou uma manta. Eu ganhei um número de patrimônio.",
  ],
  dormindo:[
    "Estou de sobreaviso. Avise baixo.",
    "Se alguém perguntar, estou testando o travesseiro.",
    "Pode estudar. Viro a página com você daqui a pouco.",
    "O descanso é coletivo. O travesseiro é meu.",
    "Fechei os rodízios só um minuto.",
    "Deixei o abajur aceso pra você. Foi sem querer.",
  ],
} as const;

const azul=[
  "Leia a última frase do enunciado primeiro. Ela diz o que a banca quer.",
  "Marque a confiança antes de ver o gabarito. Depois ninguém lembra com honestidade.",
  "Em bloco de verdadeiro ou falso, cada linha é uma questão. Julgue uma por vez.",
  "Acertou no chute? Marque chute. A revisão volta mais cedo e você agradece na prova.",
  "Errar hoje sai de graça. O caderno de erros existe para isso.",
  "Se duas alternativas dizem a mesma coisa, desconfie das duas.",
  "Refaça a questão errada sem olhar o comentário. Se errar de novo, aí leia.",
  "Vinte questões por dia parecem pouco. Olhe o total no fim do mês.",
  "Misture os temas. Dez seguidas do mesmo assunto enganam a sua memória.",
  "Palavra absoluta no enunciado pede uma segunda leitura.",
  "Uma nota curta com as suas palavras vale mais do que o parágrafo inteiro copiado.",
  "Prova antiga na ordem do caderno treina o relógio. Tema separado treina o assunto.",
  "Questão sem gabarito ainda serve. Discuta com alguém e anote a conclusão.",
  "Revisar no dia marcado custa cinco minutos. Reaprender custa a noite.",
  "Pule a que travou e volte depois. Ela fica exatamente no mesmo lugar.",
  "Escreva por que a errada está errada. É aí que o assunto gruda.",
  "Comece pelo tema que você evita. Você sabe qual é.",
  "Antes de trocar a resposta, ache o motivo no enunciado. Só vontade não conta.",
  "Se o tema apareceu em três provas seguidas, ele merece um lugar na sua semana.",
  "Terminou o bloco? Confira as linhas em branco antes de responder.",
] as const;
const verde=[
  "Tenho cinco rodízios. Um deles sempre quer ir para outro lado.",
  "Já fui para o corredor três vezes hoje. Ninguém admite.",
  "Conheço todos os tênis deste centro cirúrgico.",
  "Aqui de baixo, todo monitor parece televisão de bar.",
  "Sou regulável. Isso não vale para o meu humor.",
  "Fio no chão é o meu quebra-molas.",
  "Me chamaram de mocho. Aceito. Sou curto e atento.",
  "Se eu ranger, é opinião.",
  "Ninguém me passa no plantão. Eu simplesmente fico.",
  "A alavanca é de um lado só. Você sempre procura no outro.",
  "Rolo bem para frente, para trás e para debaixo da bancada.",
  "Tenho freio. Falta alguém lembrar dele.",
  "Trocaram o piso e eu perdi todos os meus atalhos.",
  "Eu e o suporte de soro disputamos a mesma vaga.",
  "Me empurraram com o pé. Foi com carinho, acho.",
  "Subi dois centímetros e já me sinto preceptor.",
  "O carrinho tem gavetas. Eu tenho personalidade.",
  "Hoje dei quatro voltas na sala. Atividade física feita.",
  "Se a sala está em silêncio, dá para ouvir o meu rodízio pensar.",
  "Alguém sentou de lado. Passei a tarde inclinado.",
] as const;
const ambar=[
  "Meu estofado já ouviu muita promessa de estudar no fim de semana.",
  "Não tenho encosto. Nem por isso reclamo das suas costas. Ajeite a postura.",
  "Meu gás está no fim. O seu também, pelo horário.",
  "Faz dez com atenção. Vinte com sono dão o dobro do trabalho.",
  "Fechei o freio. Se quiser companhia, estude aqui.",
  "Já fui novo. Tinha até etiqueta.",
  "Cada um tem o seu furo no estofado. O meu aparece.",
  "Se a revisão acumular, ninguém vai empurrar por você.",
  "Bebe uma água. Eu não posso ir buscar.",
  "Todo mundo descansa em mim. Em quem eu descanso?",
  "Deixar para a véspera pesa. E quem aguenta o peso sou eu.",
  "Fecha as outras abas. Já basta esta sala cheia.",
  "Tem banco com couro melhor. Com mais plantão, duvido.",
  "Levanta um pouco. É bom para você e ótimo para mim.",
  "Me trocaram de sala sem avisar. Achei falta de educação.",
  "Lê o enunciado inteiro. Reler cansa mais.",
  "Parei no canto. É aqui que eu penso.",
  "Anota por que errou. Eu já esqueci, e estava do lado.",
  "Disseram que eu ia para a manutenção. Continuo esperando.",
  "Termina essa e apaga a luz da sala, por gentileza.",
] as const;

export const falasProprias={azul,verde,ambar} as const;
export const dicas=dicasDoBanco;

/** Uma por visita, no primeiro toque, pela hora de Brasília. */
export const falasDaHora:Record<Hora,Record<Quem,readonly string[]>>={
  madrugada:{
    azul:["Madrugada. Uma dica curta e pronto:","Sala vazia, bom silêncio. Só uma:"],
    verde:["De madrugada eu rolo mais baixo.","Você acordado a esta hora? Eu não tenho escolha."],
    ambar:["É madrugada. Eu moro aqui. E você?","A esta hora até o rodízio range mais alto."]
  },
  manha:{
    azul:["Bom dia. Para começar:","Primeira da manhã:"],
    verde:["Bom dia. Já me tiraram do lugar.","Primeiro turno. Estofado frio, rodízio solto."],
    ambar:["Bom dia. Vá com calma na sentada.","Manhã de novo. Ontem também teve."]
  },
  tarde:{
    azul:["Boa tarde. Esta cabe entre duas questões:","No meio da tarde rende:"],
    verde:["Boa tarde. A sala já me deu três voltas.","Troca de turno. Segura a porta que eu passo."],
    ambar:["Boa tarde. Meu gás baixou depois do almoço.","Ainda é de tarde. Conferi duas vezes."]
  },
  noite:{
    azul:["Boa noite. Antes de fechar o dia:","Última luz acesa. Então:"],
    verde:["Boa noite. O corredor é todo meu.","Luz baixa. Cuidado para não tropeçar em mim."],
    ambar:["Boa noite. Falo baixo e ranjo pouco.","Já escureceu. Eu estacionaria."]
  }
};

/** Quando a pessoa volta depois de três dias ou mais. */
export const falasDaVolta:Record<Quem,readonly string[]>={
  azul:["Você voltou. Para retomar:","Guardei o seu lugar. Comece por aqui:"],
  verde:["Você voltou. Ninguém ajustou a minha altura nesse tempo.","Olha quem chegou. Rolei até a porta."],
  ambar:["Uns dias fora se chamam descanso. Agora cinco questões.","Voltou? Juntei pó, mas esperei."]
};

/** Uma por dia, depois da meta de questões cumprida. */
export const falasDaMeta:Record<Quem,readonly string[]>={
  azul:["Meta de hoje cumprida. Se quiser mais uma:","Você já fez a sua parte. De sobra:"],
  verde:["Meta cumprida. Dei uma volta inteira.","Bateu a meta. Pode girar uma vez, eu deixo."],
  ambar:["Meta feita. Freio puxado, está liberado.","Cumpriu a meta. Agora levanta e estica as costas."]
};

/** Toques seguidos, na ordem. Cada degrau tem variações. */
export const insistencia:Record<Quem,readonly (readonly string[])[]>={
  azul:[
    ["Mais uma? Certo:","Outra, então:"],
    ["Você está trocando questão por dica. Só esta:","Daqui a pouco eu cobro resposta:"],
    ["Já deu para montar um caderno. Última:","Esta é a última. Anote:"],
    ["Eu disse que a anterior era a última. Mas vá lá:","Se não vai parar, abra um treino depois desta:"]
  ],
  verde:[
    ["Três toques. Procurando a alavanca?","Isso é o assento, não a campainha."],
    ["Mais um e eu rolo.","Cuidado, estou sem freio."],
    ["Rolei. Você pediu.","Fui parar do outro lado da sala."],
    ["Voltei. Vamos fingir que não aconteceu.","Dei a volta completa. Podemos começar de novo."]
  ],
  ambar:[
    ["Três toques. É consulta ou é teste de estofado?","Eu sinto, sabia?","Assim você gasta o pouco que sobrou."],
    ["Mais um e eu puxo o freio.","Último aviso antes de estacionar.","Já estou de olho naquele canto."],
    ["Freio puxado. Estacionado.","Pronto. Estacionei.","Fui para o canto. Atendo depois."]
  ]
};

/** O Banco âmbar estacionado depois do quinto toque: não atende até soltar o freio. */
export const roncos=["Estacionado.","Freio puxado.","Fora de serviço por alguns segundos.","Manutenção preventiva.","Volto já."] as const;
/** O primeiro toque depois da pausa. */
export const despertares=["Soltei o freio. Diga.","Voltei. O canto estava ótimo.","Pronto, disponível. Mais ou menos."] as const;

/** De vez em quando, dois deles conversam. */
export const duetos:readonly Dueto[]=[
  {de:"verde",fala:"Alguém viu a minha rodinha?",para:"azul",resposta:"Está embaixo de você. É assim que funciona."},
  {de:"verde",fala:"Quantas questões cabem em uma tarde?",para:"azul",resposta:"As que você ler até o fim."},
  {de:"verde",fala:"Vamos apostar corrida?",para:"ambar",resposta:"Vamos. Quem ficar parado ganha."},
  {de:"verde",fala:"Me empresta o seu canto?",para:"ambar",resposta:"Não. Foi conquistado."},
  {de:"ambar",fala:"Quem subiu a minha altura?",para:"verde",resposta:"Eu que não fui. Não alcanço."},
  {de:"ambar",fala:"Dá para rolar sem fazer barulho?",para:"verde",resposta:"Dá. Mas aí ninguém sabe que eu cheguei."},
  {de:"ambar",fala:"Falta muito para acabar?",para:"azul",resposta:"Falta a revisão de hoje."},
  {de:"ambar",fala:"Resume a matéria em uma palavra.",para:"azul",resposta:"Releia."}
];
