import {MARCA} from "../../../src/marca.ts";
import type {Contexto,Tipo,Versao} from "./cartas.ts"

/**
 * Cartas para médicos em especialização e candidatos a títulos e concursos.
 * Regras: assunto de até 55 letras, sem emoji nem exclamação; no máximo um link; nenhum dado que o banco não tenha;
 * sem supor gênero, resultado de prova ou motivo da pausa; sem cobrança, urgência ou preço.
 */
const prova=(c:Contexto)=>c.falta!==null&&c.falta>1?`Faltam ${c.falta} dias para a sua prova.`:null
const acerto=(c:Contexto)=>c.acerto!==null?`No total, você acertou ${c.acerto}% das que têm gabarito.`:null
const ate=(c:Contexto)=>c.questoes?`Até aqui foram ${c.questoes}.`:null
const plano=(c:Contexto)=>c.p.acesso?.plano?"plano "+c.p.acesso.plano:"plano"
const renovar=(c:Contexto)=>c.vendas&&c.link("Ver como renovar","planos")
const guardado="Suas respostas, favoritas e anotações continuam guardadas na sua conta."

export const TEXTOS:Record<Tipo,Versao[]>={
 boas_vindas:[
  {id:"v1",assunto:()=>`Boas-vindas ao ${MARCA.nome}`,corpo:c=>[
   `Sua conta está criada. O ${MARCA.nome} reúne questões de anestesiologia para ME1, ME2, ME3, TEA, TSA e concursos.`,
   "Escolha uma prova ou um tema da sua especialização. Responda cinco questões e consulte os comentários disponíveis.",
   c.link("Responder as primeiras questões","treinar"),
   "Se tiver alguma dúvida sobre o site, responda este e-mail."]},
  {id:"v2",assunto:()=>`Por onde começar no ${MARCA.nome}`,corpo:c=>[
   "Escolha como estudar para a próxima avaliação de anestesiologia.",
   "• Questões: por prova ou por tema, com o que você errou guardado para rever.\n• Temas que mais caem: a lista dos assuntos mais cobrados.\n• Flashcards: revisão curta, para quando não dá tempo de uma questão inteira.",
   c.link("Ver os temas que mais caem","temas"),
   "Dúvidas ou problemas no site podem vir por aqui, é só responder."]},
  {id:"v3",assunto:()=>`Sua conta no ${MARCA.nome} está pronta`,corpo:c=>[
   "Comece pela prova que corresponde à sua etapa de formação ou ao edital que está acompanhando.",
   "Responda cinco questões. Leia os comentários disponíveis e consulte as páginas Desempenho e Revisão.",
   c.link("Escolher uma prova","treinar"),
   "Este endereço recebe respostas. Se algo não funcionar, conte para nós."]}],
 primeiras_10:[
  {id:"v1",assunto:()=>"Suas primeiras questões estão feitas",corpo:c=>[
   `Você já respondeu ${c.questoes} no ${MARCA.nome}. A partir daqui a Revisão começa a ser útil: o que você errou volta nos próximos dias.`,
   "Se acertou com dúvida, compare o motivo da sua escolha com o comentário da questão.",
   prova(c),c.link("Abrir a Revisão","revisao")]},
  {id:"v2",assunto:()=>"O que fazer depois das primeiras questões",corpo:c=>[
   `Com ${c.questoes} respondidas, já dá para escolher um rumo.`,
   "Para o TEA, o TSA ou um concurso, compare os temas mais cobrados com o edital. Durante a especialização, você também pode escolher um tema discutido no serviço.",
   c.link("Ver os temas que mais caem","temas")]},
  {id:"v3",assunto:()=>"Um jeito de manter o ritmo",corpo:c=>[
   `Suas primeiras ${c.questoes} já estão no Desempenho.`,
   "Ao organizar sua escala de estudo, reserve um horário para resolver dez questões de um tema.",
   "Quando faltar tempo, faça só a Revisão do dia.",c.link("Continuar treinando","treinar")]}],
 nunca_comecou:[
  {id:"v1",assunto:()=>"Um começo de dez minutos",corpo:c=>[
   `Sua conta no ${MARCA.nome} ainda não tem nenhuma resposta guardada.`,
   "Reserve dez minutos para responder cinco questões de uma área da sua especialização.",
   c.link("Responder cinco questões","treinar")]},
  {id:"v2",assunto:()=>"Comece pelo que mais cai",corpo:c=>[
   "Use a frequência dos temas nas provas anteriores como critério para escolher uma sessão curta.",
   "A página Temas que mais caem mostra os assuntos mais cobrados e abre as questões de cada um. Escolha o primeiro que fizer sentido e responda algumas.",
   prova(c),c.link("Ver os temas que mais caem","temas")]},
  {id:"v3",assunto:()=>"Sua conta continua disponível",corpo:c=>[
   `Você criou a conta no ${MARCA.nome} e ainda não respondeu nenhuma questão com ela aberta.`,
   "Se respondeu em outro dispositivo, verifique se usou a mesma conta.",
   "Se ainda não começou, três questões bastam para ver como funciona.",c.link("Abrir as questões","treinar")]},
  {id:"v4",assunto:()=>"Uma questão por vez",corpo:c=>[
   "Escolha uma questão, leia o enunciado e justifique a alternativa antes de consultar o comentário.",
   "Ao encerrar a sessão, consulte os itens separados para revisão.",
   c.link("Responder uma questão","treinar"),
   "Para relatar um problema com o acesso ou o conteúdo, responda a este e-mail."]}],
 comecou_parou:[
  {id:"v1",assunto:()=>"Seu treino está onde você deixou",corpo:c=>[
   `Faz ${c.dias(c.parada!)} desde a sua última sessão no ${MARCA.nome}. ${guardado}`,
   "Na Revisão, retome as questões que errou na preparação para a prova.",c.link("Retomar pela Revisão","revisao")]},
  {id:"v2",assunto:()=>"Dez questões para retomar",corpo:c=>[
   "Escolha um tema do programa da sua prova e resolva um bloco de dez questões.",
   prova(c),c.link("Escolher um tema","treinar"),
   "Se o site não ajudou como você esperava, conte o que faltou. É só responder."]},
  {id:"v3",assunto:()=>"Outro caminho para estudar no site",corpo:c=>[
   "Se dispõe de poucos minutos entre compromissos, use os flashcards para revisar um conceito.",
   "O histórico de questões continua na sua conta.",c.link("Abrir os flashcards","flashcards")]},
  {id:"v4",assunto:()=>"Um tema para esta semana",corpo:c=>[
   `Faz ${c.dias(c.parada!)} desde a sua última sessão. Se quiser voltar, escolha um tema só para esta semana e deixe o resto para depois.`,
   "Consulte a frequência de cada tema nas provas anteriores de anestesiologia.",c.link("Ver os temas que mais caem","temas")]}],
 pausa_3:[
  {id:"v1",assunto:()=>"Questões disponíveis para revisão",corpo:c=>[
   `Faz ${c.dias(c.parada!)} desde a sua última sessão. Nesse intervalo, a Revisão separou questões que você já respondeu e que vale ver de novo.`,
   "Compare seu raciocínio de hoje com o da última sessão.",c.link("Fazer a Revisão","revisao")]},
  {id:"v2",assunto:()=>"Uma sessão curta para hoje",corpo:c=>[
   `${ate(c)} Para continuar, dez questões já bastam por hoje.`,prova(c),
   "Para uma sessão breve, selecione os erros de um tema do seu programa de estudo.",c.link("Abrir o Caderno de erros","erros")]},
  {id:"v3",assunto:()=>"De volta ao estudo, aos poucos",corpo:c=>[
   "Para retomar, escolha um assunto que já estudou durante a especialização ou na preparação para a prova.",
   "Comece pela Revisão, que traz o que você já viu, e só depois abra um tema novo.",acerto(c),c.link("Começar pela Revisão","revisao")]}],
 parado_7:[
  {id:"v1",assunto:()=>"Seu estudo continua guardado",corpo:c=>[
   `Sua última sessão foi há ${c.dias(c.parada!)}. ${guardado}`,ate(c),
   "Selecione dez questões da Revisão e anote as dúvidas que persistirem.",c.link("Abrir a Revisão","revisao")]},
  {id:"v2",assunto:()=>"Um plano pequeno para voltar",corpo:c=>[
   "Uma sugestão para a primeira semana de volta: dez questões por dia, só de temas que você já viu.",
   "Na semana seguinte, avalie se há espaço na sua escala para incluir um tema novo.",prova(c),c.link("Voltar a treinar","treinar")]},
  {id:"v3",so:c=>c.falta!==null&&c.falta>30,assunto:c=>`Faltam ${c.falta} dias para a sua prova`,corpo:c=>[
   `Pela data que está no seu cronograma, faltam ${c.falta} dias para a prova.`,
   "Confira a data no edital e ajuste o cronograma se necessário.",c.link("Ver os temas que mais caem","temas")]},
  {id:"v4",assunto:()=>"Revise suas respostas anteriores",corpo:c=>[
   `Faz ${c.dias(c.parada!)} desde a sua última sessão. Se tiver pouco tempo, o Caderno de erros é o caminho mais direto: são as suas dúvidas, já separadas.`,
   "Refaça as questões sem consultar o comentário e compare as justificativas.",c.link("Abrir o Caderno de erros","erros")]}],
 voltou:[
  {id:"v1",assunto:()=>"Bom ver você de volta ao estudo",corpo:c=>[
   "Você voltou a responder questões depois de um intervalo. O que já tinha feito continua guardado, sem precisar recomeçar.",ate(c),
   "Alterne sessões de revisão com temas do programa que ainda não estudou.",c.link("Ver a Revisão de hoje","revisao")]},
  {id:"v2",assunto:()=>"Para o ritmo se firmar de novo",corpo:c=>[
   "Para a primeira semana de volta, experimente uma meta de dez questões por dia.",prova(c),
   "O Caderno de erros mostra o que ainda gera dúvida.",c.link("Abrir o Caderno de erros","erros")]},
  {id:"v3",assunto:()=>"Uma ideia para esta semana",corpo:c=>[
   "Consulte o Desempenho para identificar os temas que tiveram menos respostas.",
   "Escolha um e fique nele até o fim da semana.",c.link("Abrir o Desempenho","desempenho")]}],
 marco:[
  {id:"v1",assunto:c=>`Você passou de ${c.n(+c.ref)} questões`,corpo:c=>[
   `Você passou de ${c.n(+c.ref)} questões diferentes respondidas no ${MARCA.nome}.`,acerto(c),
   +c.ref<=250?"Compare os resultados por tema e escolha uma área para revisar."
    :"Reserve parte da semana para revisar os erros das provas anteriores.",
   +c.ref<=250?c.link("Ver o Desempenho","desempenho"):c.link("Abrir o Caderno de erros","erros")]},
  {id:"v2",assunto:c=>`${c.n(+c.ref)} questões respondidas`,corpo:c=>[
   `${c.n(+c.ref)} questões diferentes: cada uma foi um enunciado lido, uma decisão e uma conferência.`,
   "Antes de avançar no programa, reveja as questões que ainda geram dúvida.",c.link("Fazer a Revisão","revisao")]},
  {id:"v3",assunto:c=>`Um marco no seu estudo: ${c.n(+c.ref)} questões`,corpo:c=>[
   `Suas respostas chegaram a ${c.n(+c.ref)} questões diferentes. A página de Conquistas reúne os emblemas que você já ganhou.`,acerto(c),
   "A participação no ranking é opcional. Se participar, escolha um apelido para exibir na classificação.",c.link("Ver as Conquistas","conquistas")]}],
 cronograma_pronto:[
  {id:"v1",assunto:()=>"Seu cronograma está montado",corpo:c=>[
   "Seu cronograma está salvo na conta e mostra o que estudar em cada dia.",prova(c),
   "Confira os dias de folga quando houver mudança na escala de plantões e ajuste o cronograma.",c.link("Abrir o cronograma","cronograma")]},
  {id:"v2",assunto:()=>"Como usar o cronograma no dia a dia",corpo:c=>[
   "Consulte o cronograma antes da próxima sessão de estudo.",
   "• Abrir a lista do dia antes de escolher qualquer outra coisa.\n• Fazer a Revisão quando sobrar tempo, em vez de adiantar o dia seguinte.\n• Mudar as folgas quando a escala de plantão mudar.",
   c.link("Ver a lista de hoje","cronograma")]},
  {id:"v3",assunto:()=>"Sua lista de estudo para cada dia",corpo:c=>[
   "A lista do dia reúne as atividades previstas para sua preparação.",prova(c),
   "Se a escala mudar, refaça o plano. As respostas anteriores permanecem no histórico.",c.link("Abrir o cronograma","cronograma")]}],
 reta_final:[
  {id:"v1",assunto:c=>`Faltam ${c.falta} dias para a sua prova`,corpo:c=>[
   `Faltam ${c.falta} dias. Nesta fase, vale trocar parte das questões novas pela revisão do que você errou.`,
   "Justifique sua escolha antes de consultar o comentário. Confira também os motivos para descartar as outras alternativas.",c.link("Abrir o Caderno de erros","erros")]},
  {id:"v2",assunto:()=>"Rever o raciocínio antes da prova",corpo:c=>[
   prova(c),"Além dos erros, olhe para os acertos que vieram com dúvida. Tente explicar a escolha antes de ler o comentário e compare.",
   "Anote quais alternativas ainda exigem revisão.",c.link("Fazer a Revisão","revisao")]},
  {id:"v3",assunto:()=>"Treinar o tempo de prova",corpo:c=>[
   prova(c),"Resolva uma prova anterior com o tempo indicado no edital. Registre quais questões exigiram mais tempo.",
   c.link("Escolher uma prova anterior","treinar/provas")]},
  {id:"v4",assunto:()=>"Um recorte para os próximos dias",corpo:c=>[
   prova(c),"Selecione um tema frequente, resolva dez questões e releia os comentários. Retome os erros na sessão seguinte.",
   c.link("Ver os temas que mais caem","temas")]}],
 vespera:[
  {id:"v1",assunto:()=>"Sua prova é amanhã",corpo:()=>[
   "Segundo o cronograma, sua prova é amanhã.",
   "Confira os horários, o local e os documentos exigidos. Se decidir revisar, consulte suas anotações.","Boa prova."]},
  {id:"v2",assunto:()=>"Para a véspera da prova",corpo:c=>[
   "A data registrada para a prova é amanhã. Confira as orientações da banca para o dia da avaliação.",ate(c),
   "Antes de começar, verifique as regras de preenchimento e entrega das respostas.","Boa prova."]},
  {id:"v3",assunto:()=>"Organize a véspera da sua prova",corpo:()=>[
   "Sua prova está prevista para amanhã. Planeje o deslocamento e reserve tempo para descansar.",
   "Consulte no edital o horário de entrada e os documentos aceitos.","Boa prova."]}],
 depois_prova:[
  {id:"v1",assunto:()=>"Como foi a prova?",corpo:()=>[
   "Pela data do seu cronograma, a sua prova já passou.",
   "Quais temas mereciam mais espaço na sua preparação? Se quiser compartilhar sua experiência, responda a este e-mail."]},
  {id:"v2",assunto:()=>"O que você achou da prova?",corpo:()=>[
   "A data de prova que está no seu cronograma já passou. O que você achou do nível das questões e do tempo?",
   "Se quiser comentar o formato da avaliação, responda a este e-mail."]},
  {id:"v3",assunto:()=>"Uma pergunta depois da prova",corpo:c=>[
   "Se a prova ocorreu na data prevista, registre quais assuntos gostaria de rever antes da próxima avaliação.",
   guardado,"Se vier outra prova pela frente, é só trocar a data no cronograma.",c.link("Abrir o cronograma","cronograma")]}],
 pix_3:[
  {id:"v1",assunto:c=>"Seu acesso vai até "+c.fim,corpo:c=>[
   `O seu ${plano(c)}, pago no Pix, vai até ${c.fim}. O Pix não renova sozinho, por isso o aviso.`,
   c.vendas&&"Você pode renovar antes do vencimento. O novo período começa ao término do atual.",
   "Se preferir não renovar, suas respostas continuam guardadas na conta.",renovar(c)]},
  {id:"v2",assunto:()=>"O período do seu Pix está perto do fim",corpo:c=>[
   `O período que você pagou no Pix termina em ${c.fim}.`,
   c.vendas&&"A renovação é opcional e pode ser feita antes da data: os dias restantes continuam valendo.",
   "Seu histórico de estudo permanece na conta após o fim do período.",renovar(c)]}],
 pix_hoje:[
  {id:"v1",assunto:()=>"Seu acesso vai até hoje",corpo:c=>[
   `Hoje, ${c.fim}, termina o período do seu ${plano(c)} pago no Pix.`,
   c.vendas&&"Se renovar hoje, o novo período começa ao fim do atual. Depois do vencimento, o início coincide com o novo pagamento.",
   "Suas respostas e anotações continuam guardadas de qualquer forma.",renovar(c)]},
  {id:"v2",assunto:()=>"Último dia do período pago no Pix",corpo:c=>[
   `O acesso que você pagou no Pix vai até hoje, ${c.fim}.`,
   "O pagamento por Pix é avulso. Sem renovação, a conta e o histórico permanecem disponíveis.",renovar(c)]}],
 acesso_terminou:[
  {id:"v1",assunto:()=>"Seu histórico continua na sua conta",corpo:c=>[
   `O período do seu ${plano(c)} terminou em ${c.fim}. ${guardado}`,ate(c),
   "Sua conta permanece ativa para consulta do histórico de estudo.",
   c.convida?c.link("Ver os planos","planos"):c.link("Abrir minha conta","minha-pagina")]},
  {id:"v2",assunto:()=>`O que continua com você no ${MARCA.nome}`,corpo:c=>[
   `O seu acesso de assinante terminou em ${c.fim}. O Caderno de erros, as favoritas e o Desempenho continuam na sua conta.`,
   "Se alguma coisa no site não funcionou como você esperava, responda contando. Isso ajuda a corrigir.",
   c.convida?c.link("Ver os planos","planos"):c.link("Abrir o Desempenho","desempenho")]},
  {id:"v3",assunto:()=>"Seu período de assinatura terminou",corpo:c=>[
   `O período pago terminou em ${c.fim} e nenhuma cobrança nova será feita.`,ate(c),
   "Entre na conta para consultar as questões que já respondeu.",
   c.convida?c.link("Ver os planos","planos"):c.link("Continuar treinando","treinar")]}],
 relatorio:[
  {id:"v1",assunto:c=>"Seu estudo em "+c.mes,corpo:c=>[
   `Em ${c.mes} você respondeu ${c.n(c.p.mes.respostas)} questões, em ${c.dias(c.p.mes.dias)} de estudo${c.acertoMes!==null?`, com ${c.acertoMes}% de acerto`:""}.`,
   c.p.mes.antes>=10&&c.p.mes.respostas>c.p.mes.antes&&`Foram mais do que no mês anterior, quando você respondeu ${c.n(c.p.mes.antes)}.`,
   "Consulte o Desempenho por tema para planejar o próximo mês de preparação.",c.link("Ver o Desempenho","desempenho")]},
  {id:"v2",assunto:c=>"Resumo de "+c.mes+` no ${MARCA.nome}`,corpo:c=>[
   `Seu resumo de ${c.mes}:`,
   [`• ${c.n(c.p.mes.respostas)} respostas`,`• ${c.dias(c.p.mes.dias)} com estudo`,c.acertoMes!==null&&`• ${c.acertoMes}% de acerto`].filter(Boolean).join("\n"),
   "Escolha um tema com erros recorrentes e programe uma revisão semanal.",c.link("Abrir o Caderno de erros","erros")]},
  {id:"v3",assunto:c=>"Como foi "+c.mes+" para o seu estudo",corpo:c=>[
   `Você estudou em ${c.dias(c.p.mes.dias)} de ${c.mes} e respondeu ${c.n(c.p.mes.respostas)} questões.`,
   c.acertoMes!==null&&`Nas que têm gabarito, o acerto foi de ${c.acertoMes}%.`,prova(c),
   "Abra a Revisão para consultar os itens pendentes do mês anterior.",c.link("Fazer a Revisão","revisao")]}],
 simulado_lembrete:[
  {id:"v1",assunto:()=>"Sua inscrição no Simulado Nacional",corpo:c=>[
   `Você se inscreveu em "${c.p.simulado!.titulo}". ${quando(c)}`,
   "Se a sua escala permitir, reserve um período contínuo para simular o tempo de prova.",c.link("Abrir o Simulado Nacional","simulado-nacional")]},
  {id:"v2",assunto:()=>"Um horário para o Simulado Nacional",corpo:c=>[
   `Um lembrete do simulado em que você se inscreveu, "${c.p.simulado!.titulo}". ${quando(c)}`,
   "Confira o período de acesso e programe o início de acordo com sua escala.",c.link("Ver o simulado","simulado-nacional")]}],
 simulado_resultado:[
  {id:"v1",assunto:()=>"Resultado do Simulado Nacional",corpo:c=>[
   `A edição "${c.p.simulado!.titulo}" fechou. Agradecemos por ter participado.`,resultado(c),
   "Na correção, comece pelas questões em que teve dúvida, inclusive as que acertou.",c.link("Ver a correção","simulado-nacional")]},
  {id:"v2",assunto:()=>"Depois do simulado, a correção",corpo:c=>[
   `"${c.p.simulado!.titulo}" terminou e a sua prova está corrigida.`,resultado(c),
   "Separe cinco questões por sessão e compare suas justificativas com os comentários disponíveis.",c.link("Abrir o simulado","simulado-nacional")]}],
 convite:[
  {id:"v1",assunto:()=>"O que a assinatura acrescenta",corpo:c=>[
   `Você já respondeu ${c.questoes} no ${MARCA.nome} e pediu para receber novidades, por isso este convite.`,
   "A assinatura acrescenta os resumos inteiros, a lista completa dos temas que mais caem, o cronograma até a prova e questões sem limite.",
   "Confira quais recursos já estão disponíveis na sua conta antes de decidir.",c.link("Comparar os planos","planos")]},
  {id:"v2",assunto:()=>`Um convite do ${MARCA.nome}`,corpo:c=>[
   `Até aqui foram ${c.questoes}. Se quiser ir além delas, a assinatura junta questões, resumos e cronograma no mesmo plano de estudo.`,prova(c),
   "Compare os recursos com os da conta gratuita e confira as condições de desistência em até 7 dias.",c.link("Ver os planos","planos")]}]
}
function quando(c:Contexto){
 const s=c.p.simulado!,d=(x:string)=>new Date(x).toLocaleString("pt-BR",{day:"numeric",month:"long",hour:"2-digit",minute:"2-digit",timeZone:"America/Sao_Paulo"})
 return Date.parse(s.abre)>c.agora.getTime()?`Ele abre em ${d(s.abre)} e fecha em ${d(s.fecha)}, no horário de Brasília.`:`Ele fecha em ${d(s.fecha)}, no horário de Brasília.`
}
function resultado(c:Contexto){
 const {acertos,total}=c.p.simulado!
 return acertos!==null&&total&&acertos/total>=.5?`Você acertou ${acertos} de ${total}.`:null
}
