# Banco do Anestesista | Preparação comercial

O Banco do Anestesista reúne questões de anestesiologia para quem vai fazer a prova de título e quer treinar por edição ou tema, rever erros e acompanhar o desempenho.

## Antes de abrir vendas

**Risco de direitos autorais das provas da SBA.** Não presumir que ter um caderno ou encontrá-lo na internet autoriza sua exploração comercial. Antes de cobrar pelo acesso, identificar os titulares, conferir as autorizações de reprodução e distribuição digital e registrar, por edição, o que pode ser exibido, inclusive figuras e materiais de terceiros. Encaminhar dúvidas para revisão jurídica. Manter fora da oferta qualquer material sem respaldo documentado. O aviso de independência não resolve a questão dos direitos.

O site é independente e não tem vínculo com a Sociedade Brasileira de Anestesiologia (SBA). A marca e os materiais de venda não devem sugerir chancela, parceria ou garantia de aprovação.

## Para quem

- Quem se prepara para o TEA, Título de Especialista em Anestesiologia, pode começar por uma edição e localizar os temas em que teve dúvidas.
- Quem se prepara para o TSA, Título Superior em Anestesiologia, pode direcionar o treino para essa coleção e comparar o desempenho por tema.
- Médicos em especialização podem acompanhar ME1, ME2 e ME3. Quem vai prestar concurso pode selecionar a banca de interesse. São opções de estudo, sem indicação de pré-requisitos para os títulos.

## Dúvidas de quem está escolhendo

**Já faço um curso. Para que serve o banco?** Use o banco para praticar o que estudou. Escolha uma prova ou um tema, registre sua certeza ao responder e volte aos erros na revisão.

**Posso testar antes de pagar?** Veja a demonstração em Planos. A conta gratuita permite responder questões e acompanhar o desempenho. Confira os limites exibidos na sua conta.

**Todas as questões têm resposta comentada?** Não. Há comentários quando disponíveis. Provas sem gabarito publicado ficam fora da nota.

**Tenho pouco tempo entre plantões. Preciso terminar um caderno?** Não. Selecione um tema para uma sessão curta. Em outra sessão, abra o caderno de erros para decidir o que retomar.

**Vale assinar só para revisar?** A conta gratuita já inclui revisão. A assinatura faz sentido para quem precisa ultrapassar a cota de treino ou usar recursos como o cronograma pessoal.

**É possível prever o que vai cair?** A frequência descreve o acervo disponível. Consulte o edital da prova para conferir as regras e o programa.

## Comparação com contas e limites habilitados

| Recurso | Conta gratuita | Assinatura |
| --- | --- | --- |
| Responder questões e consultar gabaritos e comentários disponíveis | 20 questões por 24 horas | Sem cota diária |
| Estudar flashcards | 10 por 24 horas | Sem cota diária |
| Revisão, favoritas, caderno de erros e desempenho | Incluídos, com a cota de respostas | Incluídos |
| Resumos | Trecho inicial | Texto inteiro |
| Temas mais cobrados | Início da lista | Lista completa |
| Cronograma | Demonstração | Plano pessoal |
| Respostas da turma | Indisponíveis | Disponíveis quando houver dados |
| Simulado Nacional, quando aberto | Primeira edição | Todas as edições |
| Atlas 3D | Ossos e músculos | Todas as camadas |

Cada janela de 24 horas começa no primeiro uso da respectiva cota. Refazer e revisar também consome respostas. Sem conta, o visitante pode ler questões e consultar a lista de flashcards. A disponibilidade depende do acervo liberado.

**Conferência interna.** A comparação segue [Comparacao.tsx](../src/vendas/Comparacao.tsx), [niveis.ts](../src/treino/niveis.ts) e [cota.ts](../src/treino/cota.ts). Sem VITE_LIMITES_HABILITADOS ativo, a conta tem acesso completo por padrão. Sem serviço de contas, o ambiente local libera recursos para desenvolvimento. A cobrança é controlada separadamente por VITE_PAGAMENTOS_HABILITADOS em [planos.ts](../src/vendas/planos.ts). Não anunciar restrições desativadas nem vender um benefício que já está aberto.

Mensal, semestral e anual oferecem os mesmos recursos por 1, 6 e 12 meses. A página deve ler valores de [PRECOS](../supabase/functions/_shared/precos.ts). O equivalente mensal dos períodos longos não é o valor de uma parcela. A proposta prevê Pix único por período e cartão com renovação automática até o cancelamento. Validar o fluxo antes de oferecer.

## Texto para busca

**Título**  
Questões de anestesiologia para TEA e TSA | Banco do Anestesista

**Descrição**  
Banco de questões de anestesiologia para a prova de título. Treine para o TEA ou o TSA por prova ou tema e revise seus erros. Inclui ME1, ME2, ME3 e concursos.

**Abertura da página**  
Escolha a prova de título que vai fazer. No Banco do Anestesista, você pode resolver uma edição do TEA ou do TSA, selecionar um tema e voltar às questões em que ficou em dúvida.

**Botão**  
Treinar questões

## Três e-mails de boas-vindas

Rascunhos para contas ativas. Substituir {{site}} pela origem pública aprovada, sem barra final. Conferir o remetente e as preferências de comunicação antes de qualquer envio.

### 1. Ao criar a conta

**Assunto**  
Escolha sua primeira prova de anestesiologia

Olá,

Boas-vindas ao Banco do Anestesista. Abra Treinar e selecione o TEA ou o TSA. Se estiver estudando para outra etapa, escolha ME1, ME2, ME3 ou concursos.

Para começar, selecione uma edição. Se preferir uma sessão curta, escolha um tema que estudou nesta semana.

[Treinar questões]({{site}}/#/treinar)

Equipe do Banco do Anestesista

### 2. Depois do primeiro treino

**Assunto**  
Quais respostas você quer rever?

Olá,

Ao responder, indique se tinha certeza ou se ficou em dúvida. Essa informação ajuda a definir quando a questão deve voltar.

Abra Revisão e veja o que está previsto para hoje. Se ainda não houver itens, consulte o Caderno de erros para retomar uma dificuldade do treino anterior.

[Abrir revisão]({{site}}/#/revisao)

Equipe do Banco do Anestesista

### 3. Depois de algumas sessões

**Assunto**  
Como escolher o próximo tema de treino

Olá,

Abra Desempenho e compare os resultados por área. Considere também quantas questões você respondeu em cada uma. Um único erro em uma área pouco treinada pode mudar bastante a porcentagem.

Escolha um tema em que as dúvidas se repetiram e faça outra sessão curta. Depois, confira se os mesmos erros voltaram a aparecer.

[Ver meu desempenho]({{site}}/#/desempenho)

Equipe do Banco do Anestesista

## Decisões de Tales antes do lançamento

- [ ] Aprovar preços, períodos, limites gratuitos, condições de renovação, cancelamento e reembolso. Registrar preços somente na configuração compartilhada.
- [ ] Definir fornecedor, razão social, CNPJ, endereço, domínio, suporte e remetente.
- [ ] Aprovar o conjunto de provas e imagens com direitos documentados para uso comercial e decidir o que retirar ou licenciar.
- [ ] Aprovar, após revisão jurídica, Termos de Uso, Privacidade, Condições da Assinatura e comunicações. Registrar as versões aceitas e o canal de atendimento.
- [ ] Autorizar a abertura após homologar compra, renovação, cancelamento, restituição e acesso. A configuração de pagamento é independente do estado de aprovação em [termos.ts](../src/vendas/termos.ts). Conferir também [configuração externa](configuracao-externa.md).
