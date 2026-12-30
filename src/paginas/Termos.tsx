import {MARCA} from "../marca";
import {condicoes,dataDaVersao,versaoTermos} from "../vendas/termos";
import {GRATIS,LIMITES,LIVRE_ATE} from "../treino/cota";
import {Canal,Destaque,Documento,I} from "./Clausulas";

/** Mudou o texto de forma relevante: versão nova em vendas/termos.ts e esta lista refeita. */
const MUDANCAS=[
  "O aviso de que o conteúdo nunca deve ser usado com pacientes reais ganhou destaque e regras próprias.",
  "Ficou dito às claras que comentários, resumos, flashcards e questões autorais são feitos com inteligência artificial e podem ter erros.",
  "Entrou uma regra sobre as citações de livro, capítulo e página: para que servem e quais são os seus limites.",
  "O acesso da conta grátis e os recursos só do assinante foram atualizados.",
  "O ranking passou a incluir toda conta, com o primeiro nome, e você pode sair quando quiser.",
  "Entraram regras sobre pedidos de titulares de direitos, sites externos, moderação e registros."
];

export default function Termos(){
  const responsavel=condicoes.fornecedor?.nome;
  return <Documento titulo="Termos de uso" versao={<><p>Versão {versaoTermos}, de {dataDaVersao(versaoTermos)}.</p>{!condicoes.aprovadas&&<p className="faixa-teste">Texto em revisão</p>}</>}
    abertura={<p>Estes Termos regem o acesso, o cadastro e o uso do {MARCA.nome}. O tratamento dos seus dados está na página de <a href="#/privacidade">Privacidade</a>, e a compra de planos segue também as <a href="#/condicoes-assinatura">Condições da Assinatura</a>. As duas fazem parte destes Termos.</p>}
    destaque={<Destaque id="doc-aviso" titulo="Leia antes de usar">
      <p><strong>O {MARCA.nome} é só apoio ao estudo. Nunca use este site com pacientes reais.</strong></p>
      <ul>
        <li><strong>Vale para tudo:</strong> doses, cálculos, algoritmos, condutas, tabelas, resumos, comentários, flashcards e gabaritos.</li>
        <li><strong>É feito com inteligência artificial.</strong> Comentários, resumos, flashcards e questões autorais são feitos com inteligência artificial, a partir da bibliografia. Podem ter erros, e não há garantia de que tenham sido revisados por um anestesiologista. Os enunciados e os gabaritos oficiais das provas são das bancas.</li>
        <li><strong>Não substitui</strong> livro, diretriz, bula, professor, preceptor nem avaliação médica.</li>
        <li><strong>Confirme tudo no livro.</strong> As citações de livro, capítulo e página existem para facilitar isso. Em caso de diferença, vale o livro.</li>
        <li><strong>Não é dispositivo médico</strong> nem apoio à decisão clínica.</li>
        <li><strong>Não há garantia de aprovação</strong> em prova, título ou concurso.</li>
        <li><strong>Não há vínculo</strong> com a Sociedade Brasileira de Anestesiologia (SBA) nem com bancas examinadoras.</li>
      </ul></Destaque>}
    mudancas={MUDANCAS}
    resumo={<>
      <li><strong>O que é:</strong> uma ferramenta de estudo para provas de Anestesiologia. Não é curso, não dá certificado, não tem vínculo com a SBA, com bancas ou com editoras e não garante aprovação.</li>
      <li><strong>Quem escreve:</strong> comentários, resumos, flashcards e questões autorais são feitos com inteligência artificial, a partir da bibliografia. Podem ter erros, e não há garantia de revisão por um anestesiologista. Se achar um erro, relate na própria questão. Os enunciados e os gabaritos oficiais são das bancas.</li>
      <li><strong>Livro, capítulo e página:</strong> comentários e resumos citam a fonte para você estudar e conferir. A citação pode faltar ou ter erro e não substitui a leitura. Em caso de diferença, vale o livro.</li>
      <li><strong>Só apoio ao estudo:</strong> não substitui livro, diretriz, bula, professor, preceptor nem avaliação médica. Tudo deve ser confirmado no livro.</li>
      <li><strong>Nunca em pessoas:</strong> doses, cálculos, algoritmos e condutas do site não devem ser usados em pessoas ou pacientes reais, em nenhuma hipótese. O site não é dispositivo médico nem apoio à decisão clínica.</li>
      <li><strong>A conta é só sua:</strong> não compartilhe, não revenda o acesso e não copie o acervo. Isso pode levar à suspensão da conta.</li>
      <li><strong>Grátis e planos:</strong> a conta grátis não pede cartão e tem limites. Os planos são opcionais, com garantia de 7 dias e cancelamento por botão. As regras de compra estão nas Condições da Assinatura.</li>
      <li><strong>Se o site fechar, deixar de vender planos ou ficar gratuito para todos,</strong> quem tem período pago recebe de volta os dias que faltam.</li>
      <li><strong>Ranking:</strong> toda conta entra automaticamente, com o primeiro nome. Você pode trocar o apelido ou sair a qualquer momento em Minha página. Quem não tem conta vê só as iniciais.</li>
      <li><strong>É autor, editora ou banca?</strong> Peça a correção ou a retirada de um conteúdo em <a href="#/creditos">Direitos autorais e fontes</a>.</li>
      <li><strong>Algum problema?</strong> Fale com a gente. A resposta sai em até 5 dias, e seus direitos de consumidor continuam garantidos.</li></>}>

    <section><h2>1. Quem somos e como estes Termos se aplicam</h2>
      <I n="1.1">O {MARCA.nome} (“site” ou “nós”), em {MARCA.dominio}, é um projeto independente criado e mantido por {responsavel?responsavel+", pessoa física, responsável pelo site":"Tales Roberto, pessoa física, com identificação completa nas Condições da Assinatura antes da abertura das vendas"} e, para a lei de proteção de dados, controlador dos dados pessoais tratados nele. O atendimento é pelo <Canal/>.</I>
      <I n="1.2">Estes Termos formam um contrato entre o {MARCA.nome} e cada pessoa que usa o site. Para quem cria uma conta, valem com a concordância dada no cadastro, que mostra o link para este texto. Para quem só visita páginas públicas, valem as regras de uso, de propriedade intelectual e de privacidade.</I>
      <I n="1.3">Fazem parte destes Termos: (a) as <a href="#/condicoes-assinatura">Condições da Assinatura</a>, que prevalecem em assuntos de compra; (b) a página de <a href="#/privacidade">Privacidade</a>; e (c) os avisos mostrados nas próprias telas, como os das questões e das calculadoras. Em caso de dúvida entre os documentos, prevalece a interpretação mais favorável ao consumidor.</I>
      <I n="1.4">O cadastro registra a versão destes Termos aceita por você. O texto em vigor fica sempre disponível, sem login, pelo link “Termos de uso” no rodapé.</I>
      <I n="1.5">Se você não concordar com estes Termos, não crie uma conta. Quem já tem conta pode encerrá-la a qualquer momento, como diz a cláusula 15.</I></section>

    <section><h2>2. Definições</h2>
      <I n="2.1">“Conta”: o cadastro individual, ligado a um e-mail ou a uma conta externa, que permite registrar e sincronizar o estudo.</I>
      <I n="2.2">“Acervo”: questões, enunciados, alternativas, gabaritos, imagens, comentários, resumos, flashcards e demais materiais do site.</I>
      <I n="2.3">“Provas”: ME1, ME2, ME3, TEA, TSA e concursos. Parte das provas não tem gabarito publicado e não entra na nota.</I>
      <I n="2.4">“Conteúdo feito com IA”: comentários, resumos, flashcards do site e questões autorais, feitos com inteligência artificial generativa a partir da bibliografia. Não inclui os enunciados e os gabaritos oficiais das provas, que são das bancas.</I>
      <I n="2.5">“Conteúdo do usuário”: o que você registra ou envia, como respostas, anotações, flashcards próprios, relatos de erro, avaliações de comentários, apelido e mensagens ao suporte.</I>
      <I n="2.6">“Recurso em teste”: o que aparece no site como prévia ou em teste.</I>
      <I n="2.7">“Plano pago” ou “assinatura”: a contratação opcional de acesso, por período determinado, aos recursos anunciados para o plano, na forma das Condições da Assinatura.</I>
      <I n="2.8">“Conteúdo clínico”: qualquer dose, diluição, concentração, volume, cálculo, escore, curva, algoritmo, parâmetro de ventilação ou monitorização, sequência de atendimento, técnica ou conduta que apareça no site, em qualquer formato.</I>
      <I n="2.9">“Fornecedores”: empresas contratadas para o funcionamento do site, como as de banco de dados e acesso, hospedagem, pagamentos e envio de e-mails.</I></section>

    <section><h2>3. O que é o {MARCA.nome}</h2>
      <I n="3.1">É uma ferramenta de apoio ao estudo teórico, com questões, comentários, resumos, revisão, flashcards, simulados, cronograma e estatísticas de desempenho, destinada a médicos em especialização, anestesiologistas, outros profissionais de saúde e estudantes da área.</I>
      <I n="3.2">Não é curso, instituição de ensino, mentoria ou preceptoria. O uso não gera certificado, carga horária, pontuação para título de especialista nem validação acadêmica ou profissional. Também não habilita ninguém a realizar anestesia, sedação ou qualquer outro ato médico.</I>
      <I n="3.3">O {MARCA.nome} não tem vínculo institucional, comercial ou de afiliação com a Sociedade Brasileira de Anestesiologia (SBA), suas regionais, bancas examinadoras, programas e serviços de residência, centros de ensino, instituições de ensino, fabricantes de medicamentos e equipamentos, editoras ou autores das obras citadas. Nenhum deles elaborou, revisou, aprovou, patrocina ou endossa o site. Nomes, siglas, marcas e títulos de obras pertencem aos seus titulares e são citados só para indicar a qual prova, tema ou fonte um conteúdo se refere.</I>
      <I n="3.4">Percentual de acerto, posição em ranking ou no Simulado Nacional, cronograma e incidência de temas são ferramentas de estudo, calculadas com as respostas feitas no site e as provas já aplicadas. Não são avaliação oficial nem previsão de resultado ou do que vai cair.</I></section>

    <section><h2>4. Só para estudo: limites do conteúdo e proibição de uso em pacientes</h2>
      <I n="4.1"><strong>Nunca use em pessoas ou pacientes reais, em nenhuma hipótese.</strong> O site serve só de apoio ao estudo. Nenhum conteúdo clínico pode ser usado para avaliar, preparar, anestesiar, sedar, ventilar, medicar, monitorizar ou reanimar uma pessoa, nem para decidir, conferir ou justificar uma conduta. Isso vale no centro cirúrgico, na emergência, na terapia intensiva, no consultório e em qualquer outro lugar, e vale também para o próprio usuário e sua família.</I>
      <I n="4.2"><strong>Doses, cálculos, algoritmos e condutas.</strong> Existem no site só para estudo. O {MARCA.nome} não é dispositivo médico, produto para saúde nem sistema de apoio à decisão clínica, e isso inclui as calculadoras, que podem conter erros e não passaram, uma a uma, por revisão médica. Um erro de vírgula, unidade, via, peso ou concentração pode causar dano grave. O aceite pedido antes do uso de uma calculadora confirma que você leu este aviso.</I>
      <I n="4.3"><strong>Confirme tudo no livro.</strong> Toda informação estudada aqui deve ser confirmada nos livros, em edição atual, e, conforme o tema, nas diretrizes em vigor e na bula registrada na Anvisa. Confirmar não transforma o site em fonte para o atendimento: a decisão clínica é do médico que atende, com base nessas fontes, no protocolo do serviço e na avaliação do paciente.</I>
      <I n="4.4"><strong>Resposta de prova não é conduta.</strong> O gabarito mostra o que uma banca considerou correto em certa data. A questão pode ser antiga, simplificar um caso ou refletir uma prática que mudou. Acertar a questão não indica que aquela seja a conduta adequada hoje para um paciente.</I>
      <I n="4.5"><strong>Sem garantia de aprovação.</strong> O resultado em provas depende de muitos fatores fora do nosso alcance. O site não promete aprovação, nota mínima ou classificação, nem afirma que o acervo basta, sozinho, para a preparação.</I>
      <I n="4.6"><strong>Apoio, não substituto.</strong> O site não substitui livro, diretriz, bula, professor, preceptor, residência, protocolo do serviço, julgamento clínico nem avaliação médica. Para inscrição, programa, datas e critérios de correção, valem os editais e as informações oficiais das bancas.</I>
      <I n="4.7"><strong>Feito com inteligência artificial.</strong> Os comentários, resumos, flashcards do site e questões autorais são feitos com inteligência artificial, a partir da bibliografia. Podem trazer afirmações incorretas, desatualizadas, incompletas ou sem respaldo na fonte, ainda que escritas com aparência de rigor. Há também divergências legítimas entre autores, edições e serviços.</I>
      <I n="4.8"><strong>O que é das bancas.</strong> Os enunciados, as alternativas e os gabaritos oficiais das provas já aplicadas são das bancas, e não da inteligência artificial. A explicação que acompanha cada questão é do site. Quando a banca não publicou o gabarito, a resposta sugerida também é do site e vem sinalizada.</I>
      <I n="4.9"><strong>Revisão.</strong> O responsável pelo projeto define o padrão dos textos, escolhe as obras de referência e corrige o conteúdo a partir das conferências e dos relatos. Ele não é anestesiologista. Não há garantia de que um texto tenha sido revisado por um anestesiologista, e o site só indica revisão médica individual quando ela existiu.</I>
      <I n="4.10"><strong>Relato de erro.</strong> O acervo é corrigido aos poucos. Erros, imprecisões e dúvidas podem ser relatados na própria questão, na avaliação do comentário ou pelo <Canal/>. Os relatos são analisados de boa-fé, em prazo compatível com cada caso. Se o erro envolver dose ou conduta, diga isso na mensagem.</I>
      <I n="4.11"><strong>Sem relação médico-paciente.</strong> O site não presta assistência, teleconsulta, segunda opinião, diagnóstico ou prescrição, e o uso não cria relação médico-paciente. Quem tiver dúvida sobre a própria saúde deve procurar atendimento médico. Em emergência, ligue 192.</I></section>

    <section><h2>5. Origem do acervo e citação de fontes</h2>
      <I n="5.1"><strong>Provas já aplicadas.</strong> O acervo reúne questões de edições anteriores, com indicação da prova e, quando conhecidos, do ano e do gabarito da banca, para estudo, crítica e comentário. O site não afirma que esse material seja oficial nem que sua reprodução tenha sido autorizada pelas bancas. A titularidade continua com as bancas e instituições, o {MARCA.nome} não reivindica direitos sobre ele, os planos pagos não mudam isso, e o titular pode pedir a retirada na forma do item 5.7.</I>
      <I n="5.2"><strong>{MARCA.simulados}.</strong> Quando disponíveis, as questões autorais são feitas com inteligência artificial, a partir da bibliografia e do formato conhecido das provas. Não são oficiais, não foram feitas, revisadas nem endossadas por banca e não reproduzem material sigiloso. Isso está indicado na tela.</I>
      <I n="5.3"><strong>Gabaritos.</strong> Pode haver erro de digitalização, figura ausente ou diferença para o gabarito definitivo, inclusive por anulação posterior. Quando a banca não divulgou o gabarito, a resposta é do site, não da banca, e aparece como provável ou provisória. Quando o comentário diverge do gabarito oficial, o site mantém a letra da banca e explica a divergência.</I>
      <I n="5.4"><strong>Livro, capítulo e página.</strong> Os comentários e resumos, feitos com inteligência artificial, explicam com outras palavras o que as obras de referência dizem e citam o livro, o capítulo e a página, para facilitar o estudo e a conferência na fonte. Parte dos textos ainda está sendo reescrita e pode estar sem a citação completa. A citação: (a) pode ter erro; (b) pode não coincidir com o seu exemplar, porque a edição, a numeração impressa e a página do arquivo digital podem diferir; (c) aponta onde estudar, e não que cada frase esteja literalmente ali; e (d) não substitui a leitura do livro. Em caso de diferença entre o site e o livro, vale o livro.</I>
      <I n="5.5"><strong>Uso das obras.</strong> Trechos e figuras reproduzidos são pontuais, identificados e na medida justificada pelo estudo, pela crítica ou pela explicação, nos termos do artigo 46 da Lei nº 9.610/1998. Citar uma obra não significa parceria, autorização nem aval de autores ou editoras. O site não vende nem distribui os livros citados e recomenda a leitura da obra original.</I>
      <I n="5.6"><strong>Edições novas.</strong> As obras têm edições sucessivas, e as diretrizes mudam. O conteúdo pode levar tempo para ser revisto e pode refletir a edição anterior. Confira a edição em vigor.</I>
      <I n="5.7"><strong>Titular de direitos.</strong> Quem for titular de direitos sobre um conteúdo pode pedir a correção, o crédito ou a retirada em <a href="#/creditos">Direitos autorais e fontes</a> ou pelo <Canal/>, indicando a página, o conteúdo, a obra e a titularidade. O pedido é analisado de boa-fé e respondido em até 5 dias, e o conteúdo identificado pode sair do ar de forma preventiva durante a análise.</I>
      <I n="5.8"><strong>Acervo dinâmico.</strong> Questões, gabaritos, comentários e outros materiais podem ser incluídos, corrigidos, reclassificados, reescritos ou retirados, para corrigir erros, atender a titulares de direitos, cumprir a lei ou melhorar o estudo. Nem o uso grátis nem a assinatura garantem a permanência de uma questão ou prova específica ou de uma quantidade de questões, ressalvada a cláusula 14.</I>
      <I n="5.9"><strong>Simulados.</strong> Os simulados montados por você e o Simulado Nacional combinam questões do acervo e não correspondem a uma prova real aplicada por qualquer instituição.</I></section>

    <section><h2>6. Conta de usuário</h2>
      <I n="6.1">Criar a conta é grátis. Responder questões e guardar o estudo exige conta. As páginas informativas e estes textos podem ser lidos sem ela.</I>
      <I n="6.2">Ao se cadastrar, você declara que: (a) tem capacidade civil para contratar ou, se for menor de 18 anos, está assistido ou representado por seu responsável legal, que também aceita estes Termos e responde pela compra de planos; (b) as informações são verdadeiras e serão mantidas atualizadas; e (c) terá uma única conta, pessoal e intransferível.</I>
      <I n="6.3">Você é responsável por guardar sua senha e o acesso à conta externa usada no cadastro, e pelo que for feito na sua conta, salvo falha de segurança do site. Avise logo se notar uso não autorizado.</I>
      <I n="6.4">Você pode manter até duas sessões abertas ao mesmo tempo, por exemplo, no celular e no computador. Cada navegador em que você entrar conta como uma sessão. Ao abrir uma terceira, a mais antiga é encerrada. Contas administrativas permitem apenas uma sessão por vez. O progresso já sincronizado é preservado. A conta é pessoal e não pode ser compartilhada.</I>
      <I n="6.5">O {MARCA.nome} não confere se os dados do cadastro são verdadeiros, inclusive formação e instituição, e não responde pelas consequências de informações falsas ou desatualizadas dadas pelo próprio usuário.</I></section>

    <section><h2>7. Acesso grátis e assinatura</h2>
      <I n="7.1"><strong>Conta grátis.</strong> Não exige cartão nem pagamento. Ela responde até {GRATIS.questao} questões a cada 24 horas, lê cerca de 20% de cada resumo, vê o começo dos temas que mais caem, o próprio desempenho e um cronograma de exemplo, e participa do ranking e do Simulado Nacional. {LIMITES?"As contas criadas antes da abertura das assinaturas seguem sem esses limites até "+LIVRE_ATE.texto+".":"Esses limites ainda não estão ligados. Eles passam a valer quando as assinaturas abrirem, com aviso antes a quem já tem conta."}</I>
      <I n="7.2"><strong>Só para assinante.</strong> Flashcards, provas na íntegra, revisão do dia, caderno de erros, resumos inteiros, lista completa de temas, cronograma próprio e questões sem limite. A página de <a href="#/planos">Planos</a> mostra o que cada tipo de conta abre.</I>
      <I n="7.3">O acesso grátis pode mudar, com aviso no site. Nenhuma mudança nele reduz um período já pago.</I>
      <I n="7.4">A assinatura é opcional. Planos, preços, renovação, garantia de 7 dias, cancelamento e devolução estão nas <a href="#/condicoes-assinatura">Condições da Assinatura</a>, aceitas à parte antes de cada compra.</I>
      <I n="7.5">O site pode liberar recursos do plano a todos por um tempo, fazer promoções e dar cortesias. Isso não cria direito permanente para quem não assina e não reduz o que foi contratado por quem assina.</I></section>

    <section><h2>8. Propriedade intelectual e licença de uso</h2>
      <I n="8.1">O código próprio, o desenho das páginas, as ilustrações, os personagens, a marca “{MARCA.nome}”, os textos originais, incluindo comentários, resumos, flashcards e questões autorais na medida em que forem protegidos, e a seleção e organização do acervo pertencem ao {MARCA.nome} ou a seu responsável e são protegidos pelas Leis nº 9.610/1998 e nº 9.279/1996 e pela proteção legal das bases de dados, no que couber. Códigos, modelos e dados de terceiros seguem as licenças indicadas em <a href="#/creditos">Direitos autorais e fontes</a>.</I>
      <I n="8.2">Enquanto estes Termos forem cumpridos, você tem uma licença pessoal, limitada, não exclusiva, intransferível e sem direito de sublicenciar, para usar o site e o acervo no seu próprio estudo, sem finalidade comercial. Para o assinante, ela abrange os recursos do plano pelo período pago.</I>
      <I n="8.3">A licença não transfere a você nenhum direito de propriedade sobre o site ou o acervo e pode ser suspensa ou encerrada nos casos da cláusula 15.</I>
      <I n="8.4">Você pode citar uma questão ou um trecho curto em conversa de estudo, com a fonte, desde que isso não sirva para reproduzir ou substituir o acervo.</I></section>

    <section><h2>9. Regras de conduta e usos proibidos</h2>
      <I n="9.1">Use o site de boa-fé, para estudo próprio, respeitando a lei, estes Termos e as outras pessoas.</I>
      <I n="9.2">Sem autorização prévia e por escrito, é proibido: (a) compartilhar a conta ou a senha, permitir o uso por outra pessoa ou usar conta alheia; (b) revender, alugar ou ceder o acesso, inclusive em grupos de estudo, cursos ou serviços; (c) copiar, publicar, distribuir ou vender parte relevante do acervo, inclusive por prints sistemáticos, exportação ou transcrição; (d) usar robôs, raspagem, extração automatizada ou outro meio para coletar o acervo em massa ou contornar limites; (e) usar o acervo para criar banco de questões, curso ou produto para terceiros; (f) usar o conteúdo para treinar, ajustar ou avaliar sistemas de inteligência artificial; (g) tentar acessar dados de outras pessoas, áreas restritas ou a infraestrutura, ou sobrecarregá-la; (h) manipular ranking, simulados ou cortesias, inclusive com contas falsas ou múltiplas; (i) enviar conteúdo ilícito, ofensivo, discriminatório, difamatório ou publicidade não solicitada; (j) passar-se por outra pessoa, instituição ou banca, ou atribuir-se qualificação falsa; (k) remover avisos de autoria, origem ou uso; e (l) apresentar o conteúdo do site como próprio ou de outra instituição, inclusive em apostilas, cursos e grupos. O código aberto indicado nos créditos segue a licença própria.</I>
      <I n="9.3"><strong>Uso em atendimento.</strong> Também é proibido usar o site, as calculadoras ou qualquer conteúdo clínico no atendimento de pacientes, incorporá-los a prontuário, prescrição, protocolo, sistema ou equipamento de saúde, ou apresentá-los a outra pessoa como orientação médica.</I>
      <I n="9.4"><strong>Dados de pacientes.</strong> Não escreva nome, foto, exame ou qualquer dado que identifique um paciente em anotações, flashcards, relatos de erro ou mensagens ao suporte.</I>
      <I n="9.5">O descumprimento pode levar às medidas da cláusula 15, sem prejuízo da reparação dos danos, na forma da lei.</I></section>

    <section><h2>10. Ranking, Simulado Nacional e áreas compartilhadas</h2>
      <I n="10.1"><strong>Entrada automática e saída livre.</strong> Toda conta entra no ranking automaticamente, com o primeiro nome e um número, se necessário. Ela aparece na lista a partir de cinco questões diferentes respondidas. Você pode trocar o apelido ou sair a qualquer momento em <a href="#/minha-pagina/ranking">Minha página</a>, sem justificar e sem perder nenhum outro recurso. Quem saiu, ou já tinha escolhido não participar, só entra se quiser.</I>
      <I n="10.2"><strong>O que aparece.</strong> Quem tem conta vê o apelido, o total de questões diferentes respondidas e a posição, além dos emblemas e dos dias seguidos de estudo de quem escolher mostrar. Quem não tem conta vê só as iniciais, o total e a posição. Nunca aparecem no ranking e-mail, instituição, respostas dadas ou percentual de acerto.</I>
      <I n="10.3"><strong>Apelidos.</strong> O apelido não pode ser ofensivo, discriminatório, obsceno, enganoso, trazer dados de outra pessoa ou se passar por alguém ou por uma instituição. O {MARCA.nome} pode recusar, trocar ou retirar apelidos que violem esta regra e tirar do ranking contas que o manipulem, avisando quando possível.</I>
      <I n="10.4"><strong>Simulado Nacional.</strong> É aberto a toda conta, grátis ou assinante, nas datas de cada edição. A classificação considera as entregas no prazo, os acertos e o tempo. A lista pública só aparece a partir de dez entregas e não mostra nomes. Regras e horários de cada edição ficam na página dela.</I>
      <I n="10.5"><strong>Como a turma respondeu.</strong> Essas estatísticas são exibidas só de forma agregada, a partir de 3 pessoas, sem identificar ninguém.</I></section>

    <section><h2>11. Conteúdo enviado por você</h2>
      <I n="11.1">Você continua titular do que escreve e responde por isso. Ao enviar um conteúdo, declara que pode fazê-lo e que ele não viola a lei nem direitos de outras pessoas.</I>
      <I n="11.2"><strong>Conteúdo privado.</strong> Respostas, anotações, favoritas, flashcards próprios, cronograma e progresso não são exibidos a outros usuários, exceto nas formas da cláusula 10.</I>
      <I n="11.3"><strong>Relatos, avaliações e sugestões</strong> são usados para corrigir o acervo e melhorar o site, sem exibição pública. Você autoriza esse uso gratuito, sem que isso gere remuneração ou obrigação de adotar a sugestão.</I>
      <I n="11.4"><strong>Moderação.</strong> O {MARCA.nome} pode ocultar ou retirar conteúdo do usuário que viole estes Termos ou a lei, informando o motivo quando solicitado.</I></section>

    <section><h2>12. Recursos em teste</h2>
      <I n="12.1">Recursos marcados como prévia ou em teste podem conter falhas, mudar de regra ou aparência, ter o progresso reiniciado por necessidade técnica, ser suspensos ou deixar de existir.</I>
      <I n="12.2">Isso não altera preços nem limites em vigor. Se um recurso em teste tiver sido anunciado como parte do plano no momento da compra, sua retirada segue as Condições da Assinatura.</I></section>

    <section><h2>13. Disponibilidade e mudanças no serviço</h2>
      <I n="13.1">Trabalhamos para manter o site disponível, mas ele pode ficar fora do ar por manutenção, falha própria ou de fornecedores, ataques, falhas da internet ou ordem de autoridade. Não há garantia de funcionamento ininterrupto ou livre de erros.</I>
      <I n="13.2">Para o assinante, se o site ficar inteiramente indisponível por mais de 3 dias seguidos por falha nossa ou de fornecedores, vale a extensão do período prevista nas Condições da Assinatura, sem prejuízo dos direitos previstos em lei.</I>
      <I n="13.3">O site pode criar, alterar, reorganizar ou retirar recursos. Mudanças que afetem o plano pago seguem as Condições da Assinatura e a cláusula 14.</I>
      <I n="13.4">Você pode baixar uma cópia dos seus dados de estudo em <a href="#/minha-pagina/dados">Minha página</a>. Recomendamos guardar uma cópia de tempos em tempos.</I>
      <I n="13.5"><strong>Sites externos.</strong> O site pode trazer links para páginas de terceiros, como bancas, sociedades e fornecedores. Não controlamos o conteúdo, a disponibilidade nem as práticas dessas páginas.</I></section>

    <section><h2>14. Fim do serviço ou da venda de planos</h2>
      <I n="14.1">O {MARCA.nome} pode encerrar o site, parar de vender planos, tornar todo o conteúdo gratuito ou retirar recurso essencial do plano pago. Você é avisado pelo e-mail da conta e no site, com pelo menos 30 dias de antecedência sempre que possível, e a cópia dos dados de estudo fica disponível durante o aviso.</I>
      <I n="14.2">O assinante com período em vigor recebe de volta os dias que faltam, calculados dia a dia, como diz a cláusula 13 das <a href="#/condicoes-assinatura">Condições da Assinatura</a>, que traz as hipóteses, o cálculo e o prazo.</I></section>

    <section><h2>15. Suspensão e encerramento da conta</h2>
      <I n="15.1"><strong>Por você.</strong> A conta pode ser excluída a qualquer momento em <a href="#/minha-pagina/dados">Minha página</a> ou pelo <a href="#/contato?assunto=exclusao-conta">pedido de exclusão</a>. Com uma assinatura no cartão que ainda renova, cancele antes a renovação na página de Planos. O acesso termina na exclusão. Se você tem direito a uma devolução, peça antes de excluir ou fale com a gente: a exclusão não elimina esse direito.</I>
      <I n="15.2"><strong>Pelo {MARCA.nome}.</strong> Podemos advertir, suspender ou encerrar uma conta em caso de fraude, risco à segurança, dados falsos ou descumprimento destes Termos, em especial das cláusulas 9 e 10. A medida é proporcional ao fato e, salvo urgência de segurança ou fraude, vem depois de aviso por e-mail, com pelo menos 5 dias para você explicar ou corrigir.</I>
      <I n="15.3"><strong>Para o assinante.</strong> A suspensão interrompe o acesso enquanto durar. Se a conta for encerrada por descumprimento, a renovação é cancelada e os dias que faltam são devolvidos na forma das Condições da Assinatura, sem prejuízo da reparação dos danos comprovados, na forma da lei.</I>
      <I n="15.4">O encerramento não afeta obrigações já existentes nem as cláusulas que, por sua natureza, continuam valendo, como as de propriedade intelectual, responsabilidade, guarda de dados e foro.</I></section>

    <section><h2>16. Responsabilidades e seus limites</h2>
      <I n="16.1">O {MARCA.nome} responde, nos termos da lei, pelos danos que causar. Nada nestes Termos exclui ou reduz direitos que o Código de Defesa do Consumidor (Lei nº 8.078/1990) ou outra lei garanta e que não possam ser afastados por contrato.</I>
      <I n="16.2">Dentro desse limite, e pela natureza educacional do site, avisada de forma clara nas cláusulas 3 e 4, não respondemos por: (a) decisões clínicas, acadêmicas ou profissionais tomadas com base no conteúdo, contra as ressalvas destes Termos, inclusive o uso de doses, cálculos, algoritmos e condutas com pacientes; (b) resultado em provas, concursos ou seleções; (c) danos por culpa exclusiva do usuário ou de terceiros, como senha compartilhada ou aparelho inseguro; (d) falhas de serviços que não fazem parte do site, como a internet, o aparelho ou o banco emissor do cartão; e (e) danos indiretos ou lucros cessantes que não decorram de falha do nosso serviço.</I>
      <I n="16.3">Quando a contratação for feita por pessoa jurídica, ou fora de relação de consumo, a responsabilidade total do {MARCA.nome} fica limitada ao valor pago nos 12 meses anteriores ao fato, ressalvados os casos de dolo.</I>
      <I n="16.4">O usuário responde, na forma da lei, pelos danos que causar ao violar estes Termos, a lei ou direitos de terceiros, inclusive pelo conteúdo que enviar e pelo uso do site em atendimento.</I>
      <I n="16.5">Nenhuma das partes responde por descumprimento causado por caso fortuito ou força maior (artigo 393 do Código Civil), mantida a devolução dos dias que faltam prevista na cláusula 14.</I></section>

    <section><h2>17. Privacidade e proteção de dados</h2>
      <I n="17.1">O tratamento dos seus dados segue a Lei nº 13.709/2018 (LGPD) e está descrito na página de <a href="#/privacidade">Privacidade</a>, com os dados tratados, as finalidades, os prazos, os compartilhamentos e o modo de exercer seus direitos.</I>
      <I n="17.2">Você pode pedir acesso, correção, cópia ou exclusão dos seus dados em <a href="#/minha-pagina">Minha página</a> ou pelo <Canal/>, e pode se opor à exibição no ranking saindo dele, como diz a cláusula 10.</I></section>

    <section><h2>18. Comunicações e avisos</h2>
      <I n="18.1">Falamos com você pelo e-mail da conta ou por avisos no site. Mantenha o e-mail atualizado e confira também o spam. Para falar com a gente, use o <Canal/>.</I></section>

    <section><h2>19. Alterações destes Termos</h2>
      <I n="19.1">Estes Termos podem mudar para acompanhar o site, a lei ou as práticas do projeto. Cada versão traz data e número próprios. Mudanças relevantes são avisadas com antecedência razoável, por e-mail ou no site, com um resumo do que mudou, e pode ser pedida a sua concordância com a nova versão.</I>
      <I n="19.2">O que reduzir direitos do assinante ou aumentar seus deveres não vale para o período já pago, só a partir da renovação seguinte, salvo concordância expressa ou exigência legal.</I>
      <I n="19.3">Quem não concordar com a nova versão pode encerrar a conta e cancelar a renovação, sem custo, mantidas as regras de devolução.</I></section>

    <section><h2>20. Atendimento e solução amigável</h2>
      <I n="20.1">Dúvidas, reclamações e pedidos são recebidos pelo <Canal/>, com resposta em até 5 dias, como prevê o Decreto nº 7.962/2013.</I>
      <I n="20.2">Buscamos primeiro, de boa-fé, uma solução amigável. Isso não é condição para nenhum direito seu: você pode procurar, a qualquer tempo, o Procon, os outros órgãos de defesa do consumidor e a Justiça.</I></section>

    <section><h2>21. Lei aplicável e foro</h2>
      <I n="21.1">Estes Termos seguem as leis brasileiras, em especial o Código de Defesa do Consumidor, o Código Civil, o Marco Civil da Internet (Lei nº 12.965/2014), a LGPD e o Decreto nº 7.962/2013.</I>
      <I n="21.2">Para o consumidor, vale o foro do seu domicílio, sem prejuízo de outro que a lei permita. Fora das relações de consumo, vale o foro do domicílio do responsável pelo {MARCA.nome}.</I></section>

    <section><h2>22. Disposições gerais</h2>
      <I n="22.1"><strong>Tolerância.</strong> Tolerar o descumprimento de uma cláusula não significa abrir mão dela nem altera estes Termos.</I>
      <I n="22.2"><strong>Independência das cláusulas.</strong> Se alguma for considerada inválida, as demais continuam valendo, e a afetada é interpretada de modo a preservar sua finalidade dentro da lei.</I>
      <I n="22.3"><strong>Acordo completo.</strong> Estes Termos, com os documentos do item 1.3, formam o acordo entre as partes sobre o uso do site e substituem as versões anteriores, ressalvado o item 19.2. As ofertas e os anúncios feitos ao consumidor continuam obrigando quem os fez, na forma da lei.</I>
      <I n="22.4"><strong>Cessão.</strong> Você não pode ceder sua conta nem os direitos destes Termos. O {MARCA.nome} pode passar a outro responsável, com aviso prévio, e ele assume todas as obrigações, inclusive as da cláusula 14.</I>
      <I n="22.5"><strong>Idioma e títulos.</strong> Estes Termos são escritos em português. Os títulos e o resumo em linguagem simples servem só para facilitar a leitura.</I>
      <I n="22.6"><strong>Registros.</strong> Os registros eletrônicos de aceite, de pagamentos, de devoluções e das mensagens trocadas podem ser usados como prova por qualquer das partes, nos termos da lei.</I></section>

    <section><h2>23. Contato</h2>
      <I n="23.1">Dúvidas sobre estes Termos, relatos e pedidos sobre dados: <Canal/>. Pedidos de autores, editoras e bancas: <a href="#/creditos">Direitos autorais e fontes</a>. A identificação do fornecedor fica na cláusula 1 das <a href="#/condicoes-assinatura">Condições da Assinatura</a>.</I></section>

    <p className="condicoes-acoes"><a className="botao principal" href="#/treinar">Voltar a estudar</a> <a className="botao" href="#/privacidade">Privacidade</a> <a className="botao" href="#/condicoes-assinatura">Condições da Assinatura</a> <a className="botao" href="#/creditos">Direitos autorais e fontes</a></p>
  </Documento>;
}
