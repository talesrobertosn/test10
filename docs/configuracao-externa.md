# Antes de publicar ou abrir vendas

- Em `src/marca.ts`, substituir domínio e e-mail reservados. Validar links, remetente, respostas, formulários, notificações, autenticação e descadastro. Só então ativar `caixaPronta` em `src/paginas/contato.ts`.
- Em `src/vendas/termos.ts`, identificar o fornecedor e controlador com nome ou razão social, documento e endereço. Conferir nos Termos e na Privacidade a natureza jurídica, o canal para direitos dos titulares e o responsável pelo atendimento.
- Revisar juridicamente Termos, Privacidade, Condições da Assinatura e E-mails. Conferir finalidades e bases legais, menores, dados coletados, retenção, exclusão, cópias, transferências internacionais e os operadores efetivos de hospedagem, autenticação, banco, mensagens e pagamento. Identificar os prestadores nas minutas depois de contratados.
- Conferir preços, períodos, limites gratuitos, recursos entregues, Pix avulso, renovação automática no cartão, cancelamento, desistência em 7 dias inclusive nas renovações, devoluções proporcionais, indisponibilidade, contestação, foro e prazos de atendimento.
- Conferir autorização para provas, livros e imagens, independência das bancas e avisos de uso educacional. Em Créditos, completar autoria, fonte, licença, links e alterações por ativo, inclusive modelos 3D, fotos, bibliotecas e dados. Preservar os avisos obrigatórios de terceiros antes de distribuir.
- Registrar novas versões e respectivos aceites, conferir a versão no serviço de cobrança e testar os fluxos em homologação. Manter `aprovadas` falso e as vendas fechadas até a aprovação formal.

## Variáveis das funções do Supabase

- `ANESTESIO_SITE` Origem HTTPS exata do aplicativo, sem barra final, para CORS, links e redirecionamentos.
- `SUPABASE_URL` Endereço da API do projeto.
- `SUPABASE_SERVICE_ROLE_KEY` Autorização das operações internas no Supabase.
- `RESEND_API_KEY` Autenticação dos envios pelo Resend.
- `EMAIL_REMETENTE` Remetente verificado dos e-mails.
- `EMAIL_RESPONDER_PARA` Caixa para respostas às mensagens.
- `EMAIL_SEGREDO` Assinatura dos links de descadastro.
- `CARTAS_SEGREDO` Autenticação do processamento agendado das cartas.
- `ANESTESIO_AVISOS_PARA` Destino dos avisos de venda e alternativa para o suporte.
- `ANESTESIO_SUPORTE_PARA` Destino das mensagens de suporte.
- `ANESTESIO_VENDAS_ABERTAS` Controle da abertura de vendas e das ofertas nas cartas.
- `ANESTESIO_CONDICOES_VERSAO` Versão das condições de compra exigida no aceite.
- `ANESTESIO_MP_AMBIENTE` Seleção do ambiente de pagamentos.
- `ANESTESIO_MP_APLICACAO` Identificação do aplicativo de pagamentos.
- `ANESTESIO_MP_VENDEDOR` Verificação da conta recebedora em produção.
- `ANESTESIO_MP_VENDEDOR_TESTE` Verificação da conta recebedora nos testes.
- `MERCADO_PAGO_ACCESS_TOKEN` Autenticação das chamadas ao Mercado Pago.
- `MERCADO_PAGO_WEBHOOK_SECRET` Verificação da assinatura das notificações de pagamento.
