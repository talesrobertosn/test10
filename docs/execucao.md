# Execução: estado em 27/12/2026

No ar em https://talesrobertosn.github.io/test10/, publicado pelo GitHub Actions a cada envio ao `main`.

## Pronto e conferido
- Tipos, 991 testes, montagem pública e jornada no navegador: abrir o acervo, responder bloco de V ou F, recarregar, usar sem internet, sem rolagem lateral em 390 px.
- Acervo: 2.764 questões de 175 cadernos (148 da SBA e 27 de concursos). 1.764 têm gabarito, 969 não têm e 31 foram anuladas. Sem gabarito, a questão não pontua.
- O acervo fica fora do Git e do site. Cada pessoa abre uma vez o arquivo `AnestesioQuestoes-acervo.anestesio`. `npm run acervo:privado` refaz o arquivo.
- `scripts/privacidade.mjs`, também em `src/privacidade.test.ts`: falha se enunciado, figura, pacote ou livro estiver no Git, em `public` ou em `dist`.
- Módulos do Orto ligados: ranking, banquinhos, ferramentas, conta (sem servidor), administração e servidor local de teste.
- Identidade nova, com três rodadas de revisão de arte.

## Aberto
- Comentários e resumos: nenhum publicado. Dependem dos livros em `../Biblioteca/livros` (lista em `../LIVROS-DE-REFERENCIA.md`).
- Conta, pagamento, e-mail, ranking público: a tela existe; falta servidor configurado. Sem ele, só vale o resultado do aparelho.
- Paridade: última contagem do inventário com 17.313 eventos, 5.081 iguais, 56 adaptados, 630 movidos e 11.546 faltando ou não verificados. Não há paridade total. Lista por função em `paridade/o-que-falta.md`.
- Testes de ponta a ponta: há falhas, a maioria do próprio teste.
- Nota estimada, Sair da conta, Lupa e baralho do resumo: escritos, ainda sem lugar na tela.
- Crítica de design: ordens 5, 6, 8, 11 e 14 ainda não aplicadas; 9, 10, 12 e 13 em parte.
- Lançador do Windows: só passou no autoteste; falta abrir pelo duplo clique.
- Cripta, Torre e Ligas retiradas em 30/12/2026, a pedido do Tales. O site tem um ranking só, de questões.
