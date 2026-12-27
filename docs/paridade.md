# Inventário de paridade

[Painel local](paridade/index.html) · [CSV em UTF-8](paridade/inventario.csv)

- O em 451ff75aba580581e4d9bbff5ea3dbd9792936ce
- P em f50de70f79994e916150e7b7f516c60ebf67adea

| Classificação | O | P | Total |
|---|---:|---:|---:|
| igual | 272 | 4809 | 5081 |
| adaptado | 0 | 56 | 56 |
| movido | 628 | 2 | 630 |
| mecanismo sem conteúdo | 0 | 0 | 0 |
| faltando | 0 | 0 | 0 |
| faltando ou não verificado | 11023 | 523 | 11546 |
| Total | 11923 | 5390 | 17313 |

| Tipo | O | P | Total |
|---|---:|---:|---:|
| armazenamento | 774 | 143 | 917 |
| atalho | 494 | 156 | 650 |
| ação | 2512 | 1248 | 3760 |
| botão | 2265 | 1021 | 3286 |
| campo | 423 | 266 | 689 |
| gesto | 270 | 82 | 352 |
| link | 1616 | 481 | 2097 |
| rota | 527 | 682 | 1209 |
| servidor | 292 | 106 | 398 |
| texto acessível | 2750 | 1205 | 3955 |

Cada ocorrência conta separadamente, inclusive controles, ações e rótulos do mesmo elemento. Igual indica coincidência estática do trecho, sem garantia de execução ou de acesso à tela. Movido exige trecho único e escopo nomeado. Adaptado reconhece troca de prefixo ou revisão manual.

A leitura cobre código de src, nucleo, planejador, public e index.html, sem testes, amostras ou bibliotecas minificadas. Expressões dinâmicas, componentes indiretos e HTML podem escapar à análise. Textos fora do vocabulário de interface aparecem como identificadores.

Execute `node scripts/paridade/conferir.mjs` para atualizar. Pendências retornam código 1. Em `scripts/paridade/revisoes.json` use o ID de origem como chave e os campos `estado` e `destino` (ID D) após verificar a implementação. Apenas ausência confirmada dispensa destino. Mecanismo sem conteúdo exige revisão.

Para localizar IDs do destino por arquivo, use `node scripts/paridade/conferir.mjs --destino src/App.tsx`.
