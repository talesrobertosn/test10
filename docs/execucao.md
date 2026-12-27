# Execução: onde parou (25/12/2026)

Ordem completa: `../PROMPT-CLAUDE.md`. Nenhum commit feito ainda e nenhum remoto configurado.

## Pronto
- Importador da Biblioteca (`scripts/importador`), com o acervo em `../conteudo-local`, fora do Git.
- Arte própria em vetor (`src/arte`), gerada por `node scripts/arte/gerar.mjs`.
- Marca central em `src/marca.ts`; chaves de armazenamento com prefixo `anestesio:`.
- `vite.config.ts` e `scripts/leituras.ts` alterados para ler o acervo local. Ainda não testados rodando.

## No meio: o projeto não compila
- `programasR4.ts` virou `colecoes.ts`; `categorias.ts` agora é ME1, ME2, ME3, TEA, TSA e concursos.
- Falta em `src/inicio/dados.ts`: importar `idDaQuestao` e devolver `sba` e `afirmativas` em `numerosDoAcervo`.
- Falta em `src/inicio/Amostra.tsx`: importar `idDaQuestao`.
- Trocar `Especialidades` por `Colecoes` em `inicio/Painel.tsx` e `inicio/Vitrine.tsx`, e `SeletorR4` por `SeletorColecao` em `paginas/Planos.tsx`.
- Trocar `milQuestoes` por `maisDeQuestoes` em `src/sitePublico.ts` e reescrever os textos de pediatria.
- Usar `idDaQuestao` em `paginas/Treinar.tsx`, `citacoes.ts`, `buscaQuestoes.ts`, `Edicoes.tsx`, `sessao/Questao.tsx` e nos scripts.
- Gerar `src/arte/colecoes/<id>.webp` (incluir em `scripts/arte/lista.json`).
- `Animado.tsx` ainda usa `pivos.json` e imagens que foram removidas: trocar pelo Banco em vetor.
- Reescrever `falas.ts` e `dicasBanco.ts`.
- `scripts/pacote.mjs` ainda espera arquivos do projeto de origem.

## Depois
1. Rodar com o acervo real, retirar o conteúdo clínico herdado e só então fazer o primeiro commit.
2. Correção de blocos V/F na sessão e no resultado, com testes.
3. Recursos exclusivos do Orto, identidade, conta local, jornadas, offline, paridade, documentação e lançador.
4. Perguntar antes de qualquer envio ao GitHub: `test10` é público.
