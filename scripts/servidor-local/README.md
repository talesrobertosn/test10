# Servidor de desenvolvimento

Na raiz do projeto, execute `node scripts/servidor-local/servidor.mjs` com Node 24. A API escuta apenas em `http://127.0.0.1:54321`. Não inicia o Vite. Use somente informações fictícias. Este processo é um simulador local e aceita origens HTTP de localhost e 127.0.0.1.

Na primeira execução, o servidor cria `../dados-locais/local.sqlite`, `../dados-locais/acessos.txt` e `../dados-locais/emails/`. O arquivo de acessos contém uma conta e sua senha inicial por linha. A base guarda hashes com sal individual. Reiniciar não troca as senhas. Se o arquivo de acessos já existir sem a base, a inicialização falha para evitar sobrescrita. Alterações posteriores de senha não atualizam o arquivo inicial.

- Visitante tem apenas permissões públicas para dados e funções. Para conferir a interface sem sessão, saia da conta.
- Gratuito tem cotas com janela de 24 horas e deduplicação por chave.
- Assinante começa com um mês de cartão simulado. Administrador pode operar o painel.
- A sessão mais recente prevalece. Para trabalhar simultaneamente com contas diferentes, use perfis separados do navegador.
- Cada mensagem vira um JSON local. Para concluir um cadastro ou entrada por link, use o link do arquivo no mesmo navegador que iniciou o fluxo PKCE. Não há entrega externa.
- O Pix retorna um marcador sem valor de pagamento. A primeira consulta fica pendente e a segunda aprova. O cartão abre uma página local de confirmação. Após confirmar, volte ao aplicativo. Nenhum pedido guarda o CPF.
- A base começa sem edições ou provas. No Nacional, somente o administrador fornece os itens. A correção usa os dados recebidos pelo servidor.

## Integração pendente fora desta pasta

Para ativar exclusivamente com `vite --mode servidor-local`, em `src/treino/configConta.ts` substitua a declaração da função pelo trecho abaixo e preserve as validações que vêm depois. A chave pública fictícia é só um identificador para inicializar o SDK.

```ts
export function configurarConta(url = "", chave = "", local = false) {
  if (local) return {url:"http://127.0.0.1:54321", chave:"sb_publishable_desenvolvimento_local"};
```

Em `vite.config.ts`, substitua a linha que declara `const conta`. A decisão precisa ficar na configuração do Vite porque a função roda no Node.

```ts
const conta = configurarConta(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY,
  command === "serve" && mode === "servidor-local");
```

Em `src/vendas/cobranca.ts`, logo depois de criar `u` em `lerEndereco`, acrescente a exceção restrita ao checkout local.

```ts
if (import.meta.env.DEV && import.meta.env.MODE === "servidor-local" &&
    u.origin === "http://127.0.0.1:54321" && !u.username && !u.password &&
    /^\/checkout\/[\w-]{43}$/.test(u.pathname) && !u.search && !u.hash) return u.href;
```

## Conferência

```powershell
npx.cmd tsc --noEmit -p .
npx.cmd vitest run scripts/servidor-local/contratos.test.mjs scripts/servidor-local/producao.test.mjs --config scripts/servidor-local/vitest.config.mjs --configLoader native --pool=threads --maxWorkers=2 --no-file-parallelism
```

Os testes usam porta efêmera em loopback, com base descartável nesta pasta. O teste de produção empacota a entrada real do React em memória com o Vite em modo de produção. Examina os módulos e os chunks, sem carregar a configuração do projeto, executar geradores ou publicar arquivos. Não verifica o conteúdo adicional copiado pelos plugins do projeto.

## Contratos sem cobertura integral

- Auth cobre senha, sessão, cadastro, PKCE, link, reenvio, recuperação e atualização local. Google OAuth está desativado. Não há verificação de troca de e-mail, limites de frequência, assinatura JWT externa ou compatibilidade geral com GoTrue.
- PostgREST cobre as operações usadas em `ped_progresso` e as RPCs do cliente. Não implementa consultas arbitrárias, administração SQL, Realtime ou políticas completas do Supabase. O Storage atende upload e leitura pública do bucket do editor.
- O ranking grava posições nas consultas. O Nacional processa vencimentos na próxima consulta, sem cron nem RPC pública de serviço. O teste do ciclo usa uma edição vazia só em memória. Não há teste com itens, correção por área ou dez participantes. Restrições de calendário, alteração com participantes e desempates não reproduzem todas as regras SQL.
- Os indicadores do painel usam os eventos locais disponíveis. Séries históricas, coortes, origens, uso de arquivos, sessões detalhadas, exclusão de contas de teste dos relatórios, versões das avaliações e auditoria financeira são parciais. Os testes validam o formato de todas as fontes, sem verificar cada cálculo e cada ação de escrita.
- Sem webhook, reprocessamento de avisos do provedor, conciliação, renovação automática, expiração por tarefa agendada ou pagamento real. Os valores vêm da tabela compartilhada. O aceite local usa a versão de termos indicada em `compras.mjs`.
- Cartas usam o seletor e os textos compartilhados. Não há fila assíncrona, reenvio de falhas, agendamento, entrega externa ou eventos do provedor. Os dados de cronograma e retomada são parciais. Os JSONs do correio ficam no disco mesmo após exclusão da conta fictícia.
- RPCs internas de serviço e rotas desconhecidas não são expostas. Não houve teste visual do navegador, de uma instância persistente fora do projeto ou do fluxo completo de checkout pela interface.
