# Cripta e Torre

## Integração pendente

No arquivo `src/App.tsx`, após a declaração de Flashcards (linha 14), inserir

```tsx
const Cripta=lazy(()=>import("./orto/cripta"));
```

Antes da rota de flashcards (linha 64), inserir

```tsx
if(primeiro==="cripta")return <AguardaConta><Cripta rota={rota}/></AguardaConta>;
```

No menu `src/componentes/portal/rotas.ts`, após a entrada de Flashcards (linha 41), inserir

```ts
{ destino: "/cripta", rotulo: "Cripta e Torre", texto: "Jogue com seus flashcards.", icone: "menu-15", chaves: "jogo flashcards cripta torre" },
```

Em `src/flashcards/Pagina.tsx`, junto dos imports, inserir

```tsx
import {CartaoCripta} from "../orto/cripta/CartaoCripta";
```

Na linha 33, substituir apenas `<ListaBaralhos baralhos={baralhos} />` por

```tsx
<CartaoCripta/><ListaBaralhos baralhos={baralhos} />
```

## Critérios e limites

O combate associa a frente ao verso original entre até quatro versos distintos. Com verso único usa autoavaliação. O acerto corresponde a Bom, o assistido a Difícil e o erro a De novo. A dificuldade segue o último resultado. Para a raridade foram adotadas faixas de 40%, 70% e 90% em relação à maior incidência publicada. Não há estatísticas de turma. O calendário e os baralhos abrem as telas existentes. O ranking mostra recordes locais. A vitrine e a partida ficam no aparelho. A contagem de dias seguidos pode subestimar revisões antigas. Os efeitos visuais compartilham pinturas e os arquivos ainda não existem. Não houve validação em navegador.

[Lista de imagens e dimensões](ARTE.md)

## Controles

Caminhos de origem relativos a src do Orto. Caminhos de destino relativos a esta pasta. Feito indica o controle no código. As adaptações e os limites acima se aplicam a todas as linhas.

| Controle | Orto | Destino | Estado |
|---|---|---|---|
| Volume | flashcards/componentes/Entrada.tsx:116 | componentes/Entrada.tsx:104 | Feito |
| Entrar ou continuar a Cripta | flashcards/componentes/Entrada.tsx:132 | componentes/Entrada.tsx:120 | Feito |
| Jogar o assunto de hoje | flashcards/componentes/Entrada.tsx:139 | componentes/Entrada.tsx:127 | Feito |
| Começar do zero | flashcards/componentes/Entrada.tsx:143 | componentes/Entrada.tsx:131 | Feito |
| Biblioteca | flashcards/componentes/Entrada.tsx:149 | componentes/Entrada.tsx:137 | Feito |
| Seguir cronograma | flashcards/componentes/Entrada.tsx:156 | componentes/Entrada.tsx:144 | Calendário do destino |
| Como jogar | flashcards/componentes/Entrada.tsx:164 | componentes/Entrada.tsx:152 | Feito |
| Altar do Saber | flashcards/componentes/Entrada.tsx:165 | componentes/Entrada.tsx:153 | Feito |
| Bestiário | flashcards/componentes/Entrada.tsx:166 | componentes/Entrada.tsx:154 | Feito |
| Ranking | flashcards/componentes/Entrada.tsx:167 | componentes/Entrada.tsx:155 | Apenas recordes locais |
| Continuar a partida | flashcards/componentes/Entrada.tsx:178 | componentes/Entrada.tsx:166 | Feito |
| Começar do zero | flashcards/componentes/Entrada.tsx:179 | componentes/Entrada.tsx:167 | Feito |
| Comprar talento | flashcards/componentes/Entrada.tsx:199 | componentes/Entrada.tsx:187 | Feito |
| Fechar | flashcards/componentes/Entrada.tsx:204 | componentes/Entrada.tsx:192 | Feito |
| Fechar | flashcards/componentes/Entrada.tsx:230 | componentes/Entrada.tsx:218 | Feito |
| Experimentar | flashcards/componentes/Tutorial.tsx:25 | componentes/Tutorial.tsx:25 | Feito |
| Responder ao exemplo | flashcards/componentes/Tutorial.tsx:26 | componentes/Tutorial.tsx:26 | Feito |
| Entendi, continuar | flashcards/componentes/Tutorial.tsx:27 | componentes/Tutorial.tsx:27 | Feito |
| Avaliar lembrança | flashcards/componentes/Tutorial.tsx:28 | componentes/Tutorial.tsx:28 | Feito |
| Escolher meu treino | flashcards/componentes/Tutorial.tsx:29 | componentes/Tutorial.tsx:29 | Feito |
| Pular tutorial | flashcards/componentes/Tutorial.tsx:31 | componentes/Tutorial.tsx:31 | Feito |
| Batalha | flashcards/componentes/Arena.tsx:1331 | componentes/Arena.tsx:1261 | Feito |
| Estudo | flashcards/componentes/Arena.tsx:1334 | componentes/Arena.tsx:1264 | Feito |
| Menu: som, ajustes, recomeçar e voltar ao menu inicial | flashcards/componentes/Arena.tsx:1364 | componentes/Arena.tsx:1294 | Feito |
| Volume | flashcards/componentes/Arena.tsx:1368 | componentes/Arena.tsx:1298 | Feito |
| Atributos do adversário | flashcards/componentes/Arena.tsx:1381 | componentes/Arena.tsx:1311 | Feito |
| Outras habilidades | flashcards/componentes/Arena.tsx:1416 | componentes/Arena.tsx:1346 | Feito |
| Ver o seu herói: atributos, poderes e relíquias | flashcards/componentes/Arena.tsx:1471 | componentes/Arena.tsx:1400 | Feito |
| Ver seus atributos, poderes e relíquias | flashcards/componentes/Arena.tsx:1474 | componentes/Arena.tsx:1403 | Feito |
| Selecionar alternativa | flashcards/componentes/Arena.tsx:1533 | componentes/Arena.tsx:1462 | Feito |
| Atacar ou seguir | flashcards/componentes/Arena.tsx:1551 | componentes/Arena.tsx:1480 | Feito |
| Tentar validar acesso novamente | flashcards/componentes/Arena.tsx:1613 | Sem equivalente direto | Não |
| Ver os planos | flashcards/componentes/Arena.tsx:1614 | Sem equivalente direto | Não |
| Voltar ao site | flashcards/componentes/Arena.tsx:1629 | componentes/Arena.tsx:1542 | Feito |
| Continuar jogando | flashcards/componentes/Arena.tsx:1630 | componentes/Arena.tsx:1543 | Feito |
| Continuar | flashcards/componentes/Arena.tsx:1642 | componentes/Arena.tsx:1555 | Feito |
| Cancelar | flashcards/componentes/Arena.tsx:1647 | componentes/Arena.tsx:1560 | Feito |
| Recomeçar | flashcards/componentes/Arena.tsx:1648 | componentes/Arena.tsx:1561 | Feito |
| Recomeçar a partida | flashcards/componentes/Arena.tsx:1651 | componentes/Arena.tsx:1564 | Feito |
| Voltar ao menu inicial | flashcards/componentes/Arena.tsx:1652 | componentes/Arena.tsx:1565 | Feito |
| Volume geral | flashcards/componentes/Arena.tsx:1656 | componentes/Arena.tsx:1569 | Feito |
| Efeitos | flashcards/componentes/Arena.tsx:1657 | componentes/Arena.tsx:1570 | Feito |
| Música | flashcards/componentes/Arena.tsx:1658 | componentes/Arena.tsx:1571 | Feito |
| Ambiente | flashcards/componentes/Arena.tsx:1659 | componentes/Arena.tsx:1572 | Feito |
| Ligar ou silenciar som | flashcards/componentes/Arena.tsx:1660 | componentes/Arena.tsx:1573 | Feito |
| Reduzir movimento | flashcards/componentes/Arena.tsx:1664 | componentes/Arena.tsx:1577 | Feito |
| Animações rápidas | flashcards/componentes/Arena.tsx:1665 | componentes/Arena.tsx:1578 | Feito |
| Sem tremor | flashcards/componentes/Arena.tsx:1669 | componentes/Arena.tsx:1582 | Feito |
| Alto contraste | flashcards/componentes/Arena.tsx:1670 | componentes/Arena.tsx:1583 | Feito |
| Texto maior | flashcards/componentes/Arena.tsx:1671 | componentes/Arena.tsx:1584 | Feito |
| Selecionar área | flashcards/componentes/Arena.tsx:1702 | componentes/Arena.tsx:1615 | Feito |
| Selecionar subtema | flashcards/componentes/Arena.tsx:1712 | componentes/Arena.tsx:1625 | Feito |
| Cancelar | flashcards/componentes/Arena.tsx:1718 | componentes/Arena.tsx:1631 | Feito |
| Confirmar rota | flashcards/componentes/Arena.tsx:1719 | componentes/Arena.tsx:1632 | Feito |
| Fechar | flashcards/componentes/Arena.tsx:1794 | componentes/Arena.tsx:1707 | Feito |
| Escolher recompensa | flashcards/componentes/Arena.tsx:1842 | componentes/Arena.tsx:1755 | Feito |
| Encerrar com a vitória | flashcards/componentes/Arena.tsx:1858 | componentes/Arena.tsx:1771 | Feito |
| Fazer a questão ↗ | flashcards/componentes/Arena.tsx:1894 | componentes/Arena.tsx:1807 | Feito |
| Revisar no Estudo | flashcards/componentes/Arena.tsx:1901 | componentes/Arena.tsx:1814 | Feito |
| Enviar opinião | flashcards/componentes/Arena.tsx:1902 | Sem equivalente direto | Não |
| Menu | flashcards/componentes/Arena.tsx:1903 | componentes/Arena.tsx:1816 | Feito |
| Voltar ao site | flashcards/componentes/Arena.tsx:1904 | componentes/Arena.tsx:1817 | Feito |
| Recomeçar do térreo | flashcards/componentes/Arena.tsx:1907 | componentes/Arena.tsx:1820 | Feito |
| Voltar ao patamar | flashcards/componentes/Arena.tsx:1908 | componentes/Arena.tsx:1821 | Feito |
| Nova partida ou nova subida | flashcards/componentes/Arena.tsx:1910 | componentes/Arena.tsx:1823 | Feito |
| estado === 'falhou' ? 'A imagem não carregou: tentar de novo' : 'Abrir a imagem maior' | flashcards/componentes/Cartao.tsx:86 | componentes/Cartao.tsx:86 | Feito |
| Ampliar imagem | flashcards/componentes/Cartao.tsx:92 | componentes/Cartao.tsx:92 | Feito |
| Ampliar imagem | flashcards/componentes/Cartao.tsx:98 | componentes/Cartao.tsx:98 | Feito |
| Ver a imagem de novo | flashcards/componentes/Cartao.tsx:243 | componentes/Cartao.tsx:244 | Feito |
| De onde veio | flashcards/componentes/Cartao.tsx:258 | componentes/Cartao.tsx:259 | Feito |
| Fazer a questão ↗ | flashcards/componentes/Cartao.tsx:259 | componentes/Cartao.tsx:260 | Feito |
| Usar poder | flashcards/componentes/Hud.tsx:208 | componentes/Hud.tsx:53 | Feito |
| Examinar relíquia | flashcards/componentes/Hud.tsx:227 | componentes/Hud.tsx:72 | Feito |
| Ver relíquias | flashcards/componentes/Hud.tsx:252 | componentes/Hud.tsx:97 | Feito |
| Escolher porta | flashcards/componentes/Salas.tsx:89 | componentes/Salas.tsx:89 | Feito |
| Seguir para o próximo andar | flashcards/componentes/Salas.tsx:157 | componentes/Salas.tsx:151 | Feito |
| Comprar item | flashcards/componentes/Salas.tsx:174 | componentes/Salas.tsx:168 | Feito |
| Escolher oferta | flashcards/componentes/Salas.tsx:202 | componentes/Salas.tsx:196 | Feito |
| Escolher ação da sala | flashcards/componentes/Salas.tsx:265 | componentes/Salas.tsx:259 | Feito |
| Abrir volume | flashcards/componentes/Volume.tsx:40 | componentes/Volume.tsx:40 | Feito |
| Aumentar o volume | flashcards/componentes/Volume.tsx:45 | componentes/Volume.tsx:45 | Feito |
| Volume dos flashcards | flashcards/componentes/Volume.tsx:48 | componentes/Volume.tsx:48 | Feito |
| Diminuir o volume | flashcards/componentes/Volume.tsx:50 | componentes/Volume.tsx:50 | Feito |
| Alternar mudo | flashcards/componentes/Volume.tsx:51 | componentes/Volume.tsx:51 | Feito |
| Diminuir canal | flashcards/componentes/Volume.tsx:75 | componentes/Volume.tsx:75 | Feito |
| rotulo | flashcards/componentes/Volume.tsx:76 | componentes/Volume.tsx:76 | Feito |
| Aumentar canal | flashcards/componentes/Volume.tsx:78 | componentes/Volume.tsx:78 | Feito |
| Fechar e voltar ao site | flashcards/componentes/ModalJogo.tsx:56 | componentes/ModalJogo.tsx:56 | Feito |
| Fechar imagem | flashcards/componentes/Visualizador.tsx:77 | componentes/Visualizador.tsx:77 | Feito |
| Diminuir o zoom | flashcards/componentes/Visualizador.tsx:95 | componentes/Visualizador.tsx:95 | Feito |
| Aumentar o zoom | flashcards/componentes/Visualizador.tsx:97 | componentes/Visualizador.tsx:97 | Feito |
| Ajustar | flashcards/componentes/Visualizador.tsx:98 | componentes/Visualizador.tsx:98 | Feito |
| Usar ação da dica | flashcards/componentes/Dica.tsx:129 | componentes/Dica.tsx:129 | Feito |
| Entrar na Torre | paginas/FlashcardsJogo.tsx:17 | componentes/Entrada.tsx:105 | Feito |
| Torre, Cripta e Estudo | paginas/FlashcardsJogo.tsx:16 | index.tsx:28 | Feito |
| Cartão de entrada | componentes/CartaoCripta.tsx:11 | CartaoCripta.tsx:5 | Adaptado, sem oferta comercial |
| Aba Cripta | flashcards/componentes/RankingCripta.tsx:59 | componentes/Inventario.tsx:95 | Local |
| Aba Torre | flashcards/componentes/RankingCripta.tsx:60 | componentes/Inventario.tsx:95 | Local |
| Voltar | flashcards/componentes/RankingCripta.tsx:69 | componentes/Inventario.tsx:93 | Feito |
| Ranking público | paginas/RankingCripta.tsx:25 | componentes/Inventario.tsx:94 | Não, sem servidor |
| Detalhes de medalha | componentes/Inventario.tsx:35 | componentes/Inventario.tsx:104 | Feito |
| Seleção para vitrine | componentes/Inventario.tsx:158 | componentes/Inventario.tsx:109 | Feito |
| Salvar e cancelar | componentes/Inventario.tsx:168 | componentes/Inventario.tsx:99 | Feito |
| Editar vitrine | componentes/Inventario.tsx:219 | componentes/Inventario.tsx:99 | Feito |
| Próximas, conquistadas e todas | componentes/Inventario.tsx:241 | componentes/Inventario.tsx:101 | Feito |
| Emblemas | componentes/EmblemasFlashcards.tsx:24 | componentes/Inventario.tsx:98 | Local |
| Famílias de conquistas | estado/conquistas.ts:539 | componentes/Inventario.tsx:14 | Parcial, dias reconstruídos das últimas revisões |
| Palavras-chave | flashcards/componentes/Chaves.tsx:8 | componentes/Chaves.tsx:8 | Feito |
| Associação e avaliação | flashcards/componentes/Arena.tsx:1525 | componentes/Arena.tsx:1454 | Adaptado aos versos |
| Revisão | flashcards/componentes/Arena.tsx:1121 | local.ts:21 | Agenda do destino |
| Estudo | flashcards/componentes/Arena.tsx:1374 | componentes/Estudo.tsx:8 | Parcial, baralhos e calendário no destino |
| Ciclo do céu | flashcards/efeitos/cicloExterior.ts:3 | componentes/Cenario.tsx:9 | Feito |
| Estações | flashcards/biblioteca/estacoes.ts:4 | biblioteca/estacoes.ts:4 | Feito |
| Clima | flashcards/componentes/ClimaEstudo.tsx:25 | componentes/ClimaEstudo.tsx:10 | Regras preservadas, arte pendente |
| Efeitos sonoros | flashcards/efeitos/sons.ts:325 | efeitos/sons.ts:325 | Feito |
| Música | flashcards/efeitos/sons.ts:677 | efeitos/sons.ts:665 | Síntese local |
| Retomar patamar | flashcards/componentes/Arena.tsx:1228 | componentes/Arena.tsx:1148 | Feito |
| Aviso de outro aparelho | flashcards/componentes/Arena.tsx:255 | componentes/Arena.tsx:395 | Sem sincronização remota |
| Gravar partida | flashcards/componentes/Arena.tsx:385 | componentes/Arena.tsx:344 | Local |

## Arquivos criados

- ARTE.md
- CartaoCripta.tsx
- RELATORIO.md
- biblioteca/estacoes.ts
- biblioteca/horas.ts
- biblioteca/sessao.ts
- componentes/AparenciaFlashcards.tsx
- componentes/Arena.tsx
- componentes/Cartao.tsx
- componentes/Cenario.tsx
- componentes/Chaves.tsx
- componentes/ClimaEstudo.tsx
- componentes/Dica.tsx
- componentes/Entrada.tsx
- componentes/Estudo.tsx
- componentes/Hud.tsx
- componentes/Inventario.tsx
- componentes/ModalJogo.tsx
- componentes/Salas.tsx
- componentes/Sprite.tsx
- componentes/Texto.tsx
- componentes/Tutorial.tsx
- componentes/Visualizador.tsx
- componentes/Volume.tsx
- continuidade.test.ts
- continuidade.ts
- cripta.css
- dados/acervo.ts
- efeitos/ambiente.ts
- efeitos/ataques.ts
- efeitos/cicloExterior.ts
- efeitos/deslizar.ts
- efeitos/mixBiblioteca.ts
- efeitos/paisagens.ts
- efeitos/palco.ts
- efeitos/personagens.ts
- efeitos/sons.ts
- index.tsx
- integracao.test.ts
- local.ts
- motor.test.ts
- motor/aleatorio.ts
- motor/altar.ts
- motor/bestiario.ts
- motor/herois.ts
- motor/hipnose.ts
- motor/poderes.ts
- motor/regras.ts
- motor/selecao.ts
- progresso.ts
- rotaCronograma.ts
- rotaNaTela.ts
- tipos.ts
- vitest.config.ts

Nenhum arquivo removido.

## Verificação

Os três arquivos passaram com seis testes. A configuração geral do Vitest não inclui a pasta. Para repetir localmente, use

```powershell
npx.cmd --offline --no-install vitest run --config src/orto/cripta/vitest.config.ts src/orto/cripta/motor.test.ts src/orto/cripta/continuidade.test.ts src/orto/cripta/integracao.test.ts
npx.cmd --offline --no-install tsc --noEmit -p .
```

O TypeScript não apontou erros nesta pasta. O projeto tinha erros em src/treino/temas/ranking.ts na conferência.
