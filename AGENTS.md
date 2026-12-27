# Continuidade do AnestesioQuestões

## Retomar o trabalho

1. Leia o pedido atual, este arquivo e o README. Confirme o escopo antes de editar. Preserve alterações simultâneas de outras pessoas.
2. Confira os comandos em `package.json` e leia o módulo afetado e seus testes. Consulte o último relatório para identificar pendências. Retome pela menor verificação que reproduza o problema.
3. Trabalhe apenas nos arquivos autorizados. Se uma integração exigir outro arquivo, entregue o trecho exato no relatório. Não faça commits, publicação ou instalação sem autorização.
4. Registre arquivos criados e removidos, alterações, comandos executados, resultados e pendências. Deixe claro o que ainda precisa ser verificado.

## Conteúdo e privacidade

- Resumos e questões são trabalho exclusivo do Claude. Não escreva, edite, classifique ou comente esse material, nem em exemplos. Em testes, use apenas marcadores neutros como “Enunciado de exemplo 1” ou “Seção de exemplo”.
- Preserve `src/treino/sessao/`, `src/biblioteca/`, `scripts/resumos/`, `scripts/comentarios/` e `scripts/importador/`. Descreva eventuais mudanças necessárias no relatório.
- Nunca versione provas, cadernos, figuras das provas, arquivos `.anestesio`, builds privados, credenciais ou dados de usuários. Mantenha o acervo privado fora do repositório. Publique somente a saída pública.
- Preserve os mecanismos ao retirar conteúdo de outras especialidades. Identifique exemplos. Não invente informações clínicas, doses, fórmulas, gabaritos, fontes, depoimentos ou métricas de uso.

## Código e interface

- Use `MARCA` de `src/marca.ts`. Escreva em pt-BR direto, sem emoji, travessão, meia-risca, promessas ou infantilização.
- Para ME1, ME2, ME3, TEA, TSA e concursos, consulte `src/treino/categorias.ts`, `src/treino/colecoes.ts` e `src/treino/temas/areas.ts`. Gere IDs apenas com `idDaQuestao(prova, numero)` de `src/treino/identidade.ts`, que formata o número com três casas. Use o prefixo `anestesio:` no armazenamento local.
- Arte somente raster, em nanquim e aquarela, montada por `scripts/arte/montar.py`. Reutilize `src/arte/`. Nunca desenhe em SVG, canvas ou CSS. Informe imagens ausentes. O Banco é um banco redondo de sala de cirurgia com rodízios, sem rosto, com estofado azul, verde ou âmbar.
- Use fundo #F7F8F8, texto #18242E, petróleo #104456 e ação verde #09685F. Reserve o âmbar para destaques. Confira contraste no tema escuro, alvos de toque de pelo menos 44 px e `prefers-reduced-motion`.
- Siga os arquivos vizinhos. Prefira nomes em português, tipos explícitos quando úteis e comentários curtos sobre o motivo. Evite dependências novas. Grave UTF-8 sem BOM. No PowerShell 5.1, leia com `Get-Content -Encoding utf8` e edite com apply_patch ou Node em UTF-8.

## Verificar

Execute `npx tsc --noEmit -p .` e depois `npx vitest run <arquivos-de-teste> --maxWorkers=2`, substituindo o marcador pelos caminhos reais. Use um comando pesado por vez. Evite a suíte inteira na máquina de trabalho. Se a criação de processos falhar com EPERM, tente `--pool=threads`. Para o lançador, siga o teste sem navegador do README. Preserve a porta 5391.
