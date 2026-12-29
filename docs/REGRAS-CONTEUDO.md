# Regras de conteúdo

Questões e resumos são trabalho exclusivo do Claude, com revisão do dono do projeto. Outros agentes não escrevem, editam nem classificam.

- **Ordem:** do assunto que mais cai para o que menos cai, pela contagem das questões classificadas do acervo (ME1, ME2, ME3, TEA, TSA).
- **Fonte:** todo comentário e todo trecho de resumo cita livro, edição, capítulo e página, ou diretriz com ano e link oficial. Sem fonte lida, não se publica.
- **Gabarito:** vale o da banca. Prova sem gabarito publicado fica pendente e não conta acerto nem erro. Divergência entre banca e literatura é dita no comentário, sem trocar a chave.
- **Data:** conduta que mudou é comentada pela regra de hoje, avisando qual era a regra no ano da prova.
- **Doses:** só com fonte, unidade, via e população. Na dúvida, não entra.
- **Bloco V/F:** um enunciado e cinco itens. O comentário explica cada item.
- **Ids:** sempre por `src/treino/identidade.ts` (`me2-2024-tri-03-regular:007`, item `:vf:b`). Nunca montados à mão.
- **Privado:** prova, gabarito, figura e livro não entram no Git nem na pasta pública. Vivem em `../conteudo-local` e no arquivo `.anestesio`.
- **Estilo:** adulto e direto, sem emoji e sem travessão.

## O ciclo de cada tema (Tales, 27/12/2026)

1. Ler o livro: o capítulo inteiro que o tema toca, antes de escrever.
2. Classificar as questões e contar o que mais cai. A lista contada manda na ordem.
3. Responder e comentar **todas** as questões do tema. No fim da fila, todas as do acervo têm de estar comentadas.
4. Criar os **Simulados do Banco do Anestesista** do tema, a partir do que já caiu.
5. Só então escrever o resumo, ao redor das questões. Antes, reler como o Orto faz.
6. Passar ao tema seguinte da lista.

O que segue vem dos padrões aprovados pelo Tales no Orto e no Ped (`docs/REGRAS-CONTEUDO.md` de cada um, só leitura). Na dúvida, abrir lá um exemplo aprovado: `docs/exemplos/mao-2384.json` no Orto e a questão 17 do TEP 2021 no Ped.

## Comentário é miniaula

- **Para um ME1:** termo, sigla e epônimo explicados na primeira vez; cada fato com o porquê (mecanismo) e o que muda na sala. Teste: quem nunca viu o assunto consegue explicar de volta?
- **Sem molde:** cada comentário abre de um jeito. Nada de "Peça 1" nem de parágrafo repetido entre questões.
- **Tamanho pela importância:** fato seco, 0,8 a 2 mil caracteres; conceito com pegadinha, 2 a 3 mil; mecanismo, 3 a 5 mil; conduta ou questão-chave, 4 a 8 mil.
- **`conceito`:** a aula, com subtítulos `### ` em frase natural e tabela só quando compara. Não cita alternativa por letra.
- **`correta`:** começa com `**X: texto.**`. **`incorretas`:** uma por letra, cada uma com o motivo próprio, quando seria verdadeira e por que o aluno cai nela.
- **Bloco V ou F:** a aula vale para o bloco; depois, cada item diz se é V ou F, a palavra que decide e a versão corrigida do item falso.
- **`alerta`:** quando a banca diverge da literatura ou a conduta mudou. Nunca ensinar algo falso para defender a chave.
- **Livro com moderação:** em geral uma etiqueta por parágrafo, `[[Miller, 9ª ed., cap. 19, p. 487]]`. Trecho literal curto só quando a letra do livro decide, em `> **No livro:**`. Mais de um livro quando divergem.
- `==trecho==` em duas a oito frases. `> **Na prova:**` só quando houver frase de memória que valha. No fim, a ponte para o resumo.
- Sai com `conferido: false` até a revisão médica.

## Simulados do Banco do Anestesista

- Ler antes todas as questões oficiais do tema e anotar o que a banca repete, o nível e o formato. Aqui o bloco V ou F de cinco itens é formato principal.
- Cada questão nasce de um fato do livro: gêmea do que caiu ou o fato vizinho que ainda não perguntaram. Quantas o tema merecer, sem cota.
- Sete palavras seguidas iguais às de uma prova é cópia.
- O comentário termina com `### Por que esta questão foi criada`, com a prova e o ano.

## Resumo é aula

- Abre com "Como ler este resumo": de que livro vem, a ideia que organiza o tema e como a banca cobra.
- Cada seção ensina como miniaula, com fonte própria. Ao fim de cada ponto cobrado, bloco `!questoes` com `conceito`, `como` e `armadilha`: prova em `relacionadas=`, simulado em `treino=`.
- Todas as questões do tema ligadas na seção certa. 25 a 45 mil caracteres ou mais, sem enchimento, com texto nosso, nunca traduzido do livro.

## Livros prontos para consulta

`Biblioteca/texto-extraido/livros/`: um texto por livro, com `@@@ pdf N @@@` no início de cada página, e `<livro>-paginas.csv` com a página impressa, que é a que se cita. Página sem número na tabela: conferir no PDF, nunca deduzir.
