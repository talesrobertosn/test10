import {MARCA} from "../marca";
import {GRATIS,LIMITES,LIVRE_ATE} from "../treino/cota";
import {plano,planos,reais,vendasAbertas} from "../vendas/planos";
import {CIENCIA,condicoes,condicoesProntas,dataDaVersao,proporcional} from "../vendas/termos";
import {Canal,Destaque,Documento,I,Tabela} from "./Clausulas";

/** Mudou o texto de forma relevante: versão nova em vendas/termos.ts, a mesma no servidor, e esta lista refeita. */
const MUDANCAS=[
  "Foi atualizado o que a conta grátis abre e o que é só do assinante.",
  "O Simulado Nacional é de toda conta e não conta como benefício do plano.",
  "Entraram regras sobre comprovantes, cortesias, promoções e cupons.",
  "Entrou uma cláusula de consentimento e ciência, com o que você declara entender ao comprar."
];


export default function CondicoesAssinatura(){
  const {fornecedor}=condicoes,anual=plano("anual"),gestao=<a href="#/planos">Planos</a>;
  return <Documento titulo="Condições da Assinatura"
    versao={<><p>Versão {condicoes.versao}, de {dataDaVersao(condicoes.versao)}.</p>
      {!(condicoesProntas&&vendasAbertas)&&<p className="faixa-teste">{condicoes.aprovadas?"As assinaturas ainda não abriram. Este é o texto que valerá quando abrirem.":"Minuta em revisão. As assinaturas ainda não abriram, e este texto ainda não vale como contrato."}</p>}</>}
    abertura={<p>Estas Condições regem a compra dos planos pagos do {MARCA.nome} e completam os <a href="#/termos">Termos de uso</a> e a <a href="#/privacidade">Privacidade</a>. Elas são apresentadas para aceite separado antes de cada pagamento, e a versão aceita fica registrada. Nada aqui afasta os direitos garantidos pelo Código de Defesa do Consumidor.</p>}
    destaque={<Destaque id="doc-aviso" titulo="Antes de assinar">
      <ul>
        <li><strong>Você compra acesso a um material de estudo.</strong> Nunca use doses, cálculos, algoritmos ou condutas do site com pacientes reais. Ele não substitui livro, diretriz, bula, professor, preceptor nem avaliação médica. Confirme tudo no livro.</li>
        <li><strong>Comentários, resumos, flashcards e questões autorais são feitos com inteligência artificial</strong>, a partir da bibliografia. Podem ter erros, e não há garantia de revisão por um anestesiologista. Os enunciados e os gabaritos oficiais das provas são das bancas.</li>
        <li><strong>Assinar não garante aprovação.</strong> O site não tem vínculo com a SBA nem com bancas.</li>
        <li><strong>Você pode desistir em 7 dias</strong> e receber todo o valor de volta, sem justificar.</li>
      </ul></Destaque>}
    mudancas={MUDANCAS}
    resumo={<>
      <li><strong>Planos:</strong> {planos.map(p=>p.nome.toLowerCase()+" "+reais(p.centavos)).join(", ")}, por período. Os três liberam os mesmos recursos.</li>
      <li><strong>O valor é cobrado de uma vez</strong>, no início de cada período. Não é parcelamento.</li>
      <li><strong>O cartão renova sozinho. O Pix não.</strong> No cartão, você cancela a renovação com um botão. No Pix, o acesso termina no fim do período, e nos 7 dias finais dá para renovar sem perder dias.</li>
      <li><strong>Garantia de 7 dias:</strong> até 7 dias depois de cada cobrança aprovada, inclusive renovações, você pede a devolução integral por um botão, sem justificar.</li>
      <li><strong>Depois dos 7 dias</strong>, cancelar impede a próxima cobrança e mantém o acesso até o fim do período pago, sem devolução dos dias restantes, salvo nos casos destas Condições e da lei.</li>
      <li><strong>Se o site fechar, deixar de vender planos, ficar gratuito para todos ou perder um recurso essencial do plano</strong>, você recebe de volta os dias que faltam, em até 30 dias.</li>
      <li><strong>Preço novo só na renovação</strong>, com aviso de pelo menos 30 dias. Cobrança recusada não gera multa nem juros.</li>
      <li><strong>A assinatura é pessoal</strong> e não garante aprovação em prova. Compartilhar a conta ou revender o acesso pode levar à suspensão.</li></>}>

    <section><h2>1. Fornecedor e objeto</h2>
      {fornecedor?<I n="1.1">O fornecedor é o responsável pelo {MARCA.nome}: {fornecedor.nome}, {fornecedor.documento}, com endereço {fornecedor.endereco}. O atendimento é pelo <Canal/> (Decreto nº 7.962/2013, art. 2º).</I>:
        <I n="1.1"><mark>A completar antes da abertura das vendas: nome, CPF ou CNPJ e endereço do responsável.</mark> O atendimento é pelo <Canal/>.</I>}
      <I n="1.2">A assinatura dá acesso, durante o período pago, aos recursos anunciados para o plano no momento da compra (cláusula 3). Ela também ajuda a manter um projeto independente: a estrutura do site, a inclusão de provas e a produção e correção dos comentários.</I>
      <I n="1.3">A assinatura não é compra de curso, de livro, de material para baixar, de licença perpétua nem de acesso vitalício. Não transfere direitos sobre o conteúdo e não garante aprovação em provas de especialização, títulos ou concursos.</I>
      <I n="1.4">O que se compra é apoio ao estudo teórico. O plano não inclui orientação médica, assistência, segunda opinião, dispositivo médico nem apoio à decisão clínica, e as ressalvas da cláusula 4 dos <a href="#/termos">Termos de uso</a> valem também para os recursos pagos.</I></section>

    <section><h2>2. Planos, preços e meios de pagamento</h2>
      <Tabela nome="Tabela de planos" colunas={["Plano","Período","Valor do período"]} linhas={planos.map(p=>[p.nome,p.meses===1?"1\u00a0mês":p.meses+"\u00a0meses",reais(p.centavos)])}/>
      <I n="2.1">Cada valor é cobrado por inteiro no início do período. O valor por mês mostrado no site serve só para comparação: os planos semestral e anual não são parcelados pelo {MARCA.nome}.</I>
      <I n="2.2">O pagamento é feito pelo intermediador de pagamentos, de duas formas: cartão de crédito, com renovação automática na mesma periodicidade até o cancelamento; ou Pix, como pagamento único do período, sem renovação automática.</I>
      <I n="2.3">Os dados do cartão são digitados no intermediador de pagamentos, e o {MARCA.nome} não os recebe. No Pix, o CPF de quem paga e o e-mail da conta vão para o intermediador de pagamentos gerar o código. O {MARCA.nome} não guarda o CPF.</I>
      <I n="2.4"><strong>Comprovante.</strong> A confirmação do pagamento vai para o e-mail da conta, e a situação do plano fica na página de {gestao}. Se você precisar de outro comprovante ou da identificação da operação, peça pelo <Canal/>. Documentos fiscais seguem a lei aplicável a quem vende.</I></section>

    <section><h2>3. O que a assinatura inclui</h2>
      <I n="3.1">Os três planos liberam os mesmos recursos, nas condições anunciadas na página de {gestao} na data da compra.</I>
      <I n="3.2"><strong>Conta grátis.</strong> Parte do site pode ser usada sem pagar. A conta grátis responde até {GRATIS.questao} questões a cada 24 horas, lê cerca de 20% de cada resumo, vê o começo dos temas que mais caem, o próprio desempenho e um cronograma de exemplo, e participa do ranking e do Simulado Nacional.{LIMITES?" As contas criadas antes da abertura das assinaturas seguem sem esses limites até "+LIVRE_ATE.texto+".":" Esses limites passam a valer quando as assinaturas abrirem."}</I>
      <I n="3.3"><strong>Só para assinante.</strong> A assinatura libera, pelo período pago: questões sem limite diário, provas na íntegra, revisão do dia, caderno de erros, flashcards, resumos inteiros, lista completa dos temas que mais caem e cronograma próprio até a prova, além do que mais estiver anunciado como do assinante na página de {gestao} na data da compra.</I>
      <I n="3.4"><strong>O que não é exclusivo.</strong> O Simulado Nacional e o ranking são de toda conta, grátis ou assinante, e não são vendidos como benefício do plano.</I>
      <I n="3.5">Quando disponíveis, as questões dos {MARCA.simulados} não são oficiais. Elas, os comentários, os resumos e os flashcards são feitos com inteligência artificial e servem só de apoio ao estudo. Os comentários e resumos citam o livro, o capítulo e a página, para facilitar o estudo e a conferência, mas parte deles ainda está sendo reescrita e pode estar sem a citação completa. A citação pode ter erro ou diferir da sua edição e não substitui a leitura. Em caso de diferença, vale o livro, como explica o item 5.4 dos <a href="#/termos">Termos de uso</a>.</I>
      <I n="3.6">Posição, desempenho, cronograma e incidência de temas são ferramentas de estudo calculadas a partir das respostas feitas no site e das provas já aplicadas. Não são avaliação oficial nem previsão de resultado.</I>
      <I n="3.7">Recursos marcados como prévia ou em teste podem mudar. As calculadoras servem só para estudo e nunca devem ser usadas com paciente, em teste ou não.</I>
      <I n="3.8">O acervo muda com o tempo. Questões, provas, comentários e resumos podem ser incluídos, corrigidos ou retirados, inclusive a pedido de titulares de direitos. A quantidade mostrada no site é a da data da consulta. Se a retirada reduzir substancialmente o que foi contratado, vale a cláusula 12.</I></section>

    <section><h2>4. Como a contratação acontece</h2>
      <I n="4.1">Antes do pagamento, o site mostra o plano, o valor inteiro do período, a forma de pagamento, se haverá renovação automática, a lista de ciência da cláusula 18 e um aceite separado destas Condições e dos Termos de uso, em caixas que não vêm marcadas. O aceite fica registrado com a versão, o plano, o valor, o período e a data.</I>
      <I n="4.2">O aceite não gera cobrança. No cartão, a compra só se conclui quando você confirma no intermediador de pagamentos, que mostra os dados finais. Se o preço, o período ou a próxima cobrança mostrados lá forem diferentes, não conclua e avise a gente.</I>
      <I n="4.3">No Pix, o código vale até o horário mostrado na tela. Se não for pago até lá, perde a validade sem cobrança. O acesso começa quando o intermediador de pagamentos confirma o pagamento, e a confirmação também vai para o e-mail da conta.</I>
      <I n="4.4">Com um período pago em vigor, não é possível comprar outro, exceto na renovação antecipada do Pix (cláusula 5.3).</I></section>

    <section><h2>5. Renovação</h2>
      <I n="5.1"><strong>Cartão.</strong> A assinatura renova sozinha no fim de cada período, no mesmo plano e pelo preço em vigor, até você cancelar a renovação na página de {gestao}. Cada renovação é uma nova cobrança, coberta pela garantia da cláusula 7.</I>
      <I n="5.2"><strong>Pix.</strong> Não há renovação automática nem cobrança futura. O acesso termina sozinho no fim do período pago, e podemos avisar por e-mail alguns dias antes.</I>
      <I n="5.3"><strong>Renovação antecipada do Pix.</strong> Nos 7 dias finais de um período pago por Pix, você pode pagar o período seguinte por Pix ou passar para o cartão. Os dias restantes continuam valendo, e o período novo começa quando o atual termina, sem perda de nenhum dia. No cartão, a primeira cobrança só acontece nessa data.</I></section>

    <section><h2>6. Reajuste de preço</h2>
      <I n="6.1">O preço pode ser reajustado para novas compras e renovações futuras. Quem já assina no cartão é avisado com pelo menos 30 dias de antecedência, pelo e-mail da conta e no site. O valor novo só vale nas renovações depois desse prazo, e quem não concordar pode cancelar a renovação antes, sem custo.</I>
      <I n="6.2">O reajuste nunca muda o valor de um período já pago. No Pix, vale o preço mostrado no momento da compra.</I>
      <I n="6.3">Se uma mudança de preço mantiver o valor antigo para quem já assina, a condição é anunciada junto dela, com as regras e o prazo.</I></section>

    <section><h2>7. Arrependimento e garantia de 7 dias</h2>
      <I n="7.1"><strong>Direito de arrependimento.</strong> Como a compra é feita pela internet, você pode desistir em até 7 dias da contratação, com devolução integral do valor pago, nos termos do artigo 49 do Código de Defesa do Consumidor.</I>
      <I n="7.2"><strong>Garantia do {MARCA.nome}.</strong> Além do mínimo legal, a mesma devolução integral vale por 7 dias depois de <strong>cada</strong> cobrança aprovada, inclusive as renovações no cartão e no Pix, sem necessidade de justificativa.</I>
      <I n="7.3"><strong>Como pedir.</strong> Pelo botão “Desistir e receber de volta”, na página de {gestao}, ou pelo <Canal/>. Se o intermediador de pagamentos não confirmar o pedido automático, ele é atendido pela equipe, valendo a data em que você pediu.</I>
      <I n="7.4"><strong>Devolução.</strong> O pedido é enviado ao intermediador de pagamentos sem demora. No cartão, o valor volta na fatura, conforme os prazos do emissor. No Pix, volta para a conta de origem do pagamento. Com a devolução, o período correspondente termina e a renovação é cancelada. Se havia outro período pago em andamento, ele continua até o fim. Respostas, revisões e dados de estudo ficam preservados.</I></section>

    <section><h2>8. Cancelamento</h2>
      <I n="8.1">Você pode cancelar a renovação a qualquer momento, sem justificativa e sem multa, na página de {gestao}, no intermediador de pagamentos ou pelo <Canal/>. O cancelamento impede novas cobranças daquela assinatura.</I>
      <I n="8.2">Fora do prazo de 7 dias da cláusula 7, o acesso continua até o fim do período já pago, e não há devolução dos meses restantes, salvo nas hipóteses das cláusulas 12, 13, 14 e 15 e nos direitos previstos em lei. Por exemplo, quem cancela o semestral depois de três meses mantém o acesso até o fim dos seis meses pagos.</I>
      <I n="8.3">Cancelar não apaga respostas, revisões nem o histórico de estudo. <strong>Para excluir a conta, cancele antes a renovação do cartão.</strong></I>
      <I n="8.4">Excluir a conta encerra o acesso, mas não elimina o direito à devolução dentro do prazo da cláusula 7. Se puder, peça a devolução antes de excluir, porque o botão depende da conta aberta. Depois, o pedido é feito pelo <Canal/>.</I></section>

    <section><h2>9. Cobrança recusada</h2>
      <I n="9.1">Se a renovação no cartão for recusada, o intermediador de pagamentos pode tentar de novo conforme as regras dele. Se o pagamento não for aprovado, o acesso pago termina e a conta volta a ser grátis, com os dados preservados.</I>
      <I n="9.2">O {MARCA.nome} não cobra multa, juros nem valores retroativos por cobrança recusada e não inclui o seu nome em cadastros de inadimplentes por esse motivo. Para voltar a ter o acesso pago, basta assinar de novo.</I></section>

    <section><h2>10. Contestação de pagamento</h2>
      <I n="10.1">O caminho mais rápido para desistir da compra é a garantia de 7 dias ou o atendimento. Se você contestar a cobrança no emissor do cartão ou no intermediador de pagamentos, o acesso ligado a ela pode ficar suspenso até a decisão. Se a contestação for aceita, a conta volta a ser grátis, com os dados preservados.</I>
      <I n="10.2">Contestações repetidas e de má-fé de períodos já usados podem levar às medidas da cláusula 15 dos Termos de uso, sem prejuízo do seu direito de reclamar pelos meios legais.</I></section>

    <section><h2>11. Cortesias, promoções e cupons</h2>
      <I n="11.1"><strong>Cortesias.</strong> Dias de acesso dados sem pagamento não são convertidos em dinheiro, não geram devolução, não são transferíveis e não reduzem um período pago.</I>
      <I n="11.2"><strong>Promoções e cupons.</strong> Quando houver preço promocional ou cupom, as regras da oferta, como validade, planos incluídos e quantidade de usos por conta, aparecem junto dela. Salvo indicação em contrário, o desconto vale só para o período comprado com ele, e a renovação segue o preço em vigor, mostrado antes da compra.</I>
      <I n="11.3">Criar contas falsas ou múltiplas para obter cortesia ou desconto permite cancelar o benefício obtido assim, sem afetar o que foi pago.</I></section>

    <section><h2>12. Mudanças nos recursos do plano</h2>
      <I n="12.1">Recursos podem ser acrescentados ao plano sem custo para quem já assina. Mudanças de aparência, nome, organização ou funcionamento que preservem a utilidade do recurso não são redução.</I>
      <I n="12.2">A retirada ou redução de recurso do plano é informada com antecedência razoável, pelo e-mail da conta e no site. Se for substancial, vale a cláusula 13, com direito de optar pela devolução dos dias que faltam.</I></section>

    <section><h2>13. Fim do serviço ou da venda de planos</h2>
      <I n="13.1"><strong>Hipóteses.</strong> Esta cláusula vale se o {MARCA.nome}, por decisão própria ou por fatores externos de qualquer natureza: (a) encerrar definitivamente o site; (b) encerrar definitivamente a venda de planos; (c) tornar gratuito para todos, de forma permanente, o que integra o plano pago; ou (d) retirar de forma permanente um recurso essencial do plano, ou reduzir substancialmente os recursos pagos, sem oferecer substituto equivalente.</I>
      <I n="13.2"><strong>O que não entra aqui.</strong> (a) Indisponibilidades temporárias, tratadas na cláusula 14; (b) liberações temporárias, promoções e ampliação do acesso grátis que mantenham recursos exclusivos do plano; (c) inclusão, correção, reorganização ou retirada pontual de questões, comentários ou provas; (d) mudanças que preservem a utilidade do recurso; e (e) ajustes em recursos em teste, salvo se anunciados como parte do plano no momento da compra.</I>
      <I n="13.3"><strong>Aviso.</strong> Os assinantes são avisados pelo e-mail da conta e no site, sempre que possível com pelo menos 30 dias de antecedência, com a data em que a mudança passa a valer e a forma da devolução.</I>
      <I n="13.4"><strong>Acesso até a data.</strong> O acesso contratado é mantido até a data avisada. Nas hipóteses (a), (b) e (c), novas cobranças e renovações param a partir do aviso, e a cópia dos dados de estudo fica disponível durante todo o período.</I>
      <I n="13.5"><strong>Devolução.</strong> Nas hipóteses (a), (b) e (c), quem tem período pago em vigor recebe o valor dos dias que faltam, sem precisar pedir. Na hipótese (d), você escolhe, em até 30 dias do aviso, entre manter a assinatura até o fim do período ou cancelar e receber os dias que faltam, contados da escolha.</I>
      <I n="13.6"><strong>Cálculo.</strong> A conta é feita dia a dia: valor pago pelo período, vezes os dias que faltam, dividido pelo total de dias do período. Exemplo: no plano anual de {reais(anual.centavos)}, faltando 146 de 365 dias, a devolução é de {reais(proporcional(anual.centavos,146,365))}. Um período já pago e ainda não iniciado, como o da renovação antecipada do Pix, é devolvido por inteiro. Dias de cortesia não entram na conta.</I>
      <I n="13.7"><strong>Prazo e meio.</strong> A devolução sai em até 30 dias da data avisada, ou da sua escolha na hipótese (d), pelo mesmo meio de pagamento. Se isso não for possível, será por Pix para uma conta sua, e o prazo passa a contar de quando você informar a conta.</I>
      <I n="13.8"><strong>Sucessão.</strong> Estas obrigações valem também se o site passar a outro responsável ou se o fim decorrer de impossibilidade do responsável, inclusive por morte ou incapacidade. Nesses casos, são cumpridas por quem o suceder ou representar, e as cobranças automáticas são interrompidas.</I>
      <I n="13.9"><strong>Alcance.</strong> O aviso, a manutenção do acesso até a data e a devolução dos dias que faltam são a compensação combinada para as hipóteses desta cláusula, sem prejuízo dos direitos que a lei garante ao consumidor e que não podem ser afastados por contrato.</I></section>

    <section><h2>14. Indisponibilidade temporária</h2>
      <I n="14.1">Manutenções e falhas técnicas podem deixar o site fora do ar por algum tempo, sem gerar, por si só, devolução ou indenização. Se ele ficar inteiramente indisponível por mais de 3 dias seguidos por falha do {MARCA.nome} ou de seus fornecedores, seu período é estendido pelo mesmo número de dias, a seu pedido, sem prejuízo dos direitos previstos em lei. Indisponibilidades mais longas ou repetidas são tratadas caso a caso, com os mesmos direitos.</I></section>

    <section><h2>15. Uso pessoal e suspensão por violação</h2>
      <I n="15.1">A assinatura é pessoal e intransferível. Compartilhar a conta, revender ou ceder o acesso e extrair o conteúdo em massa violam os <a href="#/termos">Termos de uso</a> (cláusula 9).</I>
      <I n="15.2">Nesses casos, valem as medidas da cláusula 15 dos Termos, com aviso prévio, salvo urgência de segurança ou fraude. Se a conta de um assinante for encerrada, a renovação é cancelada e os dias que faltam são devolvidos pelas cláusulas 13.6 e 13.7, sem prejuízo da reparação dos danos comprovados, na forma da lei.</I></section>

    <section><h2>16. Atendimento e solução amigável</h2>
      <I n="16.1">A situação da assinatura e as datas ficam na página de {gestao}. Dúvidas, reclamações e pedidos são recebidos pelo <Canal/>, com resposta em até 5 dias, conforme o Decreto nº 7.962/2013.</I>
      <I n="16.2">Buscamos primeiro uma solução amigável pelo atendimento. Isso não impede você de procurar, a qualquer tempo, o Procon, os outros órgãos de defesa do consumidor e a Justiça. Lei aplicável e foro seguem a cláusula 21 dos Termos de uso, com o foro da sua cidade.</I></section>

    <section><h2>17. Alterações destas Condições</h2>
      <I n="17.1">Cada alteração é publicada em nova versão, identificada no topo desta página, e avisada com antecedência razoável. O que reduzir direitos seus não vale para período já pago, só a partir da renovação seguinte, salvo concordância expressa ou exigência legal. Cada compra fica ligada à versão aceita no momento do pagamento.</I></section>

    <section><h2>18. Consentimento e ciência de quem compra</h2>
      <I n="18.1">Antes de pagar, a janela de pagamento mostra a lista abaixo. Ao comprar, você declara que leu e entendeu cada ponto:</I>
      <ul>{CIENCIA.map(x=><li key={x}>{x}</li>)}</ul>
      <I n="18.2"><strong>Duas confirmações separadas.</strong> Você marca uma caixa para dizer que entendeu esses pontos e outra para aceitar estas Condições e os Termos de uso. Nenhuma vem marcada, e sem as duas o pagamento não segue.</I>
      <I n="18.3"><strong>O que fica registrado.</strong> O aceite é guardado com a versão destas Condições, que inclui a lista acima, o plano, o valor e a data. Assim, você e nós podemos conferir depois o que foi combinado.</I>
      <I n="18.4"><strong>Valor, período e renovação.</strong> Ao aceitar, você concorda com o plano, o valor e o período escolhidos, com renovação automática no cartão ou pagamento único, sem renovação automática, no Pix.</I>
      <I n="18.5"><strong>Seus direitos continuam.</strong> Esta ciência informa os limites do serviço. Ela não é renúncia a direito, não afasta a nossa responsabilidade prevista em lei e não muda o direito de desistir em 7 dias (cláusula 7). Se algum ponto não estiver claro, fale pelo <Canal/> antes de comprar.</I></section>

    <p className="condicoes-acoes"><a className="botao principal" href="#/planos">Voltar aos planos</a> <a className="botao" href="#/termos">Termos de uso</a> <a className="botao" href="#/privacidade">Privacidade</a></p>
  </Documento>;
}
