# Banco do Anestesista

Aplicativo de estudo de anestesiologia em português do Brasil, feito com React 18, TypeScript e Vite. Reúne treino por prova ou tema, simulados e revisão de erros. O acervo abrange ME1, ME2, ME3, TEA, TSA e concursos. O projeto é independente da Sociedade Brasileira de Anestesiologia (SBA).

## Abrir no Windows

Use Node.js 24, a mesma versão da publicação. Na pasta acima do projeto, dê dois cliques em `Abrir AnestesioQuestoes.cmd`. O lançador e a pasta `lancador` ficam fora do repositório e precisam estar presentes para usar esse atalho.

O lançador serve `../app-local/index.html` quando disponível. Caso contrário, inicia o Vite com as dependências do projeto. Ele escuta apenas em `127.0.0.1`, tenta as portas de 5410 a 5509 e abre o navegador depois que a página responde. Outro clique com o servidor ativo mantém a primeira instância.

Mantenha a janela aberta. Use Ctrl+C para encerrar. Se precisar reabrir a página, consulte a URL na janela ou em `../lancador/registro.txt`. Uma porta diferente cria outra origem no navegador. Se os dados locais parecerem ausentes, confira a porta e o perfil usados antes.

Para testar sem abrir o navegador, execute na raiz do repositório pelo PowerShell

```powershell
& '..\Abrir AnestesioQuestoes.cmd' --teste
```

O teste verifica a resposta HTTP, registra o endereço e encerra. Para ver alterações no código quando já existe um build privado, use o servidor de desenvolvimento.

## Desenvolvimento

Com Node.js 24 e npm, abra o terminal na pasta do `package.json`. Em uma instalação nova com acesso ao registro de pacotes, execute `npm ci`. Depois execute `npm run dev` e abra o endereço mostrado pelo Vite.

| Comando | Resultado |
| --- | --- |
| `npm run dev` | Inicia o Vite com atualização durante a edição. Usa o acervo privado se o catálogo local estiver disponível. |
| `npm run build` | Verifica tipos, compila com Vite e gera o manifesto `pacote.json`. Por padrão, a saída pública vai para `dist/`. |
| `npm run preview` | Serve o build já gerado para conferência local. |
| `npm run build:privado` | Compila com o acervo local e gera o manifesto em `../app-local/`. Requer a fonte privada configurada. |
| `npm run acervo:privado` | Refaz o build privado e gera `../AnestesioQuestoes-acervo.anestesio`. |
| `npm test` | Executa a suíte geral do Vitest e depois os testes das calculadoras. |
| `npm run test:contas` | Executa os testes com a configuração de `scripts/calculadoras/`. |

## Conteúdo público e acervo privado

O site público usa os catálogos de `public/` e funciona sem distribuir provas. Para conferir esse modo mesmo com o acervo local disponível, defina `$env:ANESTESIO_CONTEUDO = 'publico'` antes de iniciar o Vite no PowerShell. Use `Remove-Item Env:ANESTESIO_CONTEUDO` para voltar à seleção automática.

O modo `privado` requer o catálogo de provas e seus arquivos fora do repositório. A variável `ANESTESIO_CONTEUDO_LOCAL` permite indicar a pasta de origem. A geração privada refaz a pasta de saída. Guarde os originais separadamente. Nunca versione ou publique provas, o build privado ou o arquivo de acervo.

Para usar um acervo no site público, abra `#/acervo` no endereço do aplicativo, clique em **Escolher o arquivo** e selecione o arquivo `.anestesio`. O navegador lê e guarda o conteúdo localmente, sem enviar o arquivo ao servidor. Repita a importação em cada aparelho ou perfil. Use **Trocar por outro arquivo** para atualizar ou **Tirar deste aparelho** para remover as provas e manter respostas e anotações.

## Publicação e serviços externos

No GitHub, selecione **GitHub Actions** como origem em **Settings > Pages**. O fluxo `.github/workflows/pages.yml` roda em atualizações da branch `main` ou por execução manual nessa branch. Ele instala as dependências, força `ANESTESIO_CONTEUDO=publico`, usa `MARCA.dominio` de `src/marca.ts` e publica apenas `dist/`. Para domínio próprio, ajuste esse endereço com a barra final e configure o domínio no Pages e no DNS. A variável opcional `ANESTESIO_URL_PUBLICA` substitui o endereço para builds em outros caminhos.

Recursos de conta dependem de um projeto Supabase configurado com autenticação, banco e permissões. A compilação lê `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY`. O fluxo de publicação precisa receber esses valores para habilitar a integração. Use apenas a chave publicável no cliente. O domínio e o contato em `src/marca.ts` são provisórios.

## Onde trabalhar

| Caminho | Responsabilidade |
| --- | --- |
| `src/App.tsx`, `src/rota.ts`, `src/paginas/` | Navegação e páginas, incluindo a importação do acervo |
| `src/marca.ts`, `src/arte/`, `src/componentes/` | Identidade, imagens e componentes comuns |
| `src/treino/`, `src/estado/` | Provas, temas, sessões e progresso |
| `src/biblioteca/`, `src/flashcards/`, `src/calculadoras/` | Leitura, cartões e ferramentas |
| `public/`, `scripts/`, `vite.config.ts` | Arquivos públicos, preparação de dados e compilação |

## Verificação local

Execute um comando por vez. Para uma alteração pequena, selecione somente os testes relacionados. Exemplo de verificação do acervo e do lançador externo

```sh
npx tsc --noEmit -p .
npx vitest run src/treino/acervoPrivado.test.ts --maxWorkers=2
npx vitest run --root ../lancador abrir.test.mjs --maxWorkers=2 --pool=threads
```
