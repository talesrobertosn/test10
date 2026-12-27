# União do painel

Leitura estática dos módulos. As linhas agrupam controles que operam a mesma lista ou formulário. P indica o código mantido em src/admin. Os complementos e as novas telas estão em src/orto/admin. [Integração e contratos](INTEGRACAO.md).

| Aba ou origem em O | Controles e informações | Destino e diferenças |
|---|---|---|
| rotas, nav, Painel, AdminAssinaturas | Grupos, menu, busca, migalhas, atualizar, navegação entre partes | P Casca, Paleta e Tela. AdminAssinaturas reexportava Painel. O favorito vai para assinantes |
| nav | Abrir pessoa e seção, filtro, vista, período, grupo, subaba, detalhe | P lerRota, linkDaPessoa, consulta parte. Tradução e leitura adicional em rotas.ts |
| comando, agora, pendencias, Inicio | Totais, online, ausentes, planos, limite, estudantes e cadastros | comando em P Agora |
| dia | Lista do dia, busca, expandir, abrir ficha, linha do tempo | P Agora |
| fila | Prioridades, detalhe, destino e resolução | P Agora e ações na tela de destino |
| central | Comparar hoje, ontem e média da semana, trocar período do gráfico | P Agora e CrescimentoCorpo. Ampliar períodos conforme integração |
| usuarios, Explorador | Todas, online, hoje, ativos, novos, novas paradas, planos, assinantes, sem respostas | P Pessoas e sinais. planos usa o botão separado |
| Explorador | Buscar, ordenar, abrir ficha, CSV do recorte | P Pessoas. Busca pelos campos do cadastro de P, sem garantia de serviço e cidade |
| Ficha | Fechar, resumo, atividade, assinatura, carta, ações, histórico | P Ficha, AcoesFicha e Gaveta |
| Ficha | Pagamento, reembolso, nova consulta do aviso com erro | P Reembolso e complemento ReprocessarAviso |
| Ficha, prazoCortesia | Prazo predefinido, quantidade de dias, data, sem prazo, motivo, concessão e retirada | P AcoesFicha e DiasCortesia. Mantém a data final de P |
| Ficha | Encerrar renovação, desconectar, fora do público, exclusão confirmada | P AcoesFicha, CrescimentoBase e complemento ExcluirConta |
| crescimento, Crescimento, crescimentoHub | Âncoras, comparações, dia, semana, mês, eventos e ficha | P CrescimentoCorpo |
| ritmo, conversaoEstudo | Cadastros, conversão, estudo diário, coortes, retorno e CSV | P CrescimentoCorpo e dados de negócio |
| PulsoCrescimento, qualidade | Anotar data, apagar, selecionar contas, excluir dos números, restaurar, duplicidades | P CrescimentoBase. Campos específicos de serviço não reproduzidos |
| semanaTipica | Métrica, média por dia, horários, tabela | P SemanaTipica |
| presente, PresenteNatalAdmin | Vigência, ativações, assinaturas, contas novas, estudo posterior, busca por pessoa ou código, atualização por minuto | Nova PresenteNatalAdmin |
| assinaturas, Assinaturas | Acesso, pendências, falhas, encerradas, todas, plano, meio, dias, busca, ordem, limpar, CSV e ficha | assinantes em P ListaAssinantes |
| riscoAbandono | Pesos, nível, expandir lista, abrir pessoa | P ListaAssinantes |
| financeiro, Receita | Recebido, caixa, comparação, carteira, meio, escala, previsão, simulador, histórico | P Financeiro e ResumoFinanceiro |
| calendario, taxaPix | Mês, vencimentos, renovação Pix, ajustar taxa e restaurar | P Calendario e ResumoFinanceiro |
| metas, Metas, metasResumo | Objetivos, ritmo, semanas, projeção, cenário, simular, guardar e apagar | P FaixaMetas, MetasCorpo e Simulador. Sem o calendário da prova de O |
| cobrancas, Cobrancas | Período, busca, situação, tipo, plano, meio, reembolso e exportação | extrato em P Financeiro e Reembolso |
| pagamentos, Avisos | Grupo, busca, abrir aviso, conferir, ignorar, reabrir, nota, nova consulta, auditoria | P Financeiro |
| conteudo, Triagem | Relatos, avaliações, suspeitas, fáceis, temas, mínimo, filtros, navegar, marcar leitura e situação | notas em P Triagem. Avaliações abre notas por faixa |
| notasHub | Distribuição, semanas, dispersão, achados, temas e abertura | P NotasComentarios e Triagem. Paridade de cada gráfico não verificada |
| questoes, Editor | Abrir acervo, detalhe e histórico | P Acervo e editor existente. Fora do porte a edição de questão, gabarito, imagens, comentário e resumo |
| simulados, Simulados | Edições, calendário, montagem, sorteio, publicação e acompanhamento | P Simulados, Nacional, agenda e montagem |
| opinioes, Opinioes | Buscar texto, aparelho ou e-mail, filtrar categoria, contagens, som, facilidade, visual, mural | Nova Opinioes |
| shorts, ShortsAdmin | Limite, uso, revisões, corações, pessoas, presença, série diária, mais puladas, abrir item | Nova ShortsAdmin |
| videos, VideosAdmin | Pedidos, último aviso, publicados, fila ordenada e pedidos sem correspondência | Nova VideosAdmin com catálogo do destino |
| classificacoes, ClassificacoesAdmin | Pessoas, assinantes, recência, ranking, todas, filtro individual, nunca vistas, abrir classificação | Nova ClassificacoesAdmin. Nomes, links e não visitadas dependem do índice |
| prontas, lembretes, cartas, HubEmails | Atualizar seleção, mostrar cenários vazios, buscar, selecionar cenário, iniciar e confirmar | emails em P Cartas e usarSelecaoCartas |
| Prontas, Cartas, cartas-comum | Ver pessoa e mensagem, assunto, corpo, variação, pular, incluir, desfazer | P Cartas e carta pessoal da ficha |
| Campanhas, cartasLote | Público, prévia, lote, andamento, pausa, retomada, repetição de falhas | P Cartas usa fila do servidor. Sem disparador paralelo das campanhas antigas |
| envios, Envios, HistoricoRodadas | Situação, destino, modelo, período, totais, rodadas e falhas | historico em P Emails, ResumoEmails e EnviosDeCartas. Detalhe de cenários por rodada depende dos dados de P |
| todas, Catalogo | Busca, tipo, gatilho, amostra, versão, prévia, chaves gerais | modelos em P Emails e Cartas |
| ajustes, Ajustes | Vendas, limite gratuito, revisão, salvar, exclusividade | P Ajustes e complemento Exclusividade |
| aviso, AvisoTopo | No ar, novo aviso, texto, cor, duração, prévia, publicar, retirar | aviso em P EditorAviso |
| exportar, Exportar | Privacidade, ocultar e-mail, pseudonimizar, gerar, copiar, baixar | P Exportar e relatório, com níveis de privacidade |
| supabase, UsoSupabase | Plano, banco, arquivos, contas, medidores, tabelas, atualização | P Ajustes |
| seguranca, Seguranca | Atualizar, acesso público, cofre, entregas, recusas, consumo, bloquear e desbloquear | Nova Seguranca. Relatório de exposição pelo servidor em lugar dos caminhos de O |
| Seguranca | Limites por tipo, conta, hora, dia e visitante, teto global, salvar, marca invisível e consulta de trecho | Nova Seguranca. Sem edição de conteúdo |
| página pública Emails | Link assinado, conquistas, relatório, lembretes, cartas, confirmação, erro, preferências | Emails.tsx para links antigos. P paginas/Emails mantém as categorias atuais e a opção de desligar tudo |

## Limites da conferência

O registro e as chamadas externas ainda precisam das linhas em INTEGRACAO.md. A tabela identifica equivalência funcional por leitura do código, sem afirmar que os serviços existem ou que todas as ações foram executadas. Sem servidor, as novas consultas exibem indisponibilidade. Não houve envio de mensagens, alteração de conta, operação financeira ou publicação.
