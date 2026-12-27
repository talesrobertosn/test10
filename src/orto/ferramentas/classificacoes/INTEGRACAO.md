# Ferramentas de estudo

## Integração pendente fora das quatro pastas

Em `src/App.tsx`, acrescente o import e coloque as duas linhas seguintes no início da função `pagina`. O Suspense da aplicação já envolve essa chamada.

```tsx
import {paginaFerramenta} from "./orto/ferramentas/classificacoes/rotas";
```

```tsx
const ferramenta = paginaFerramenta(rota);
if (ferramenta) return ferramenta;
```

Em `src/componentes/portal/rotas.ts`, acrescente o import e insira o trecho seguinte dentro do array `paginas`. O menu continua sem as quatro entradas enquanto os catálogos estiverem vazios.

```ts
import {menuFerramentas} from "../../orto/ferramentas/classificacoes/rotas";
```

```ts
...menuFerramentas.map(({nome,href}): Pagina => ({
  destino: href.slice(1), rotulo: nome, texto: "Consultar fichas e treinar.", icone: "livro"
})),
```

## Publicação

Cada pasta exporta a página nomeada e padrão com a propriedade `rota: string[]`. Para ativar a entrada, preencha o array de `catalogo.ts` com pelo menos uma ficha revisada e gere nova versão do aplicativo. O contrato `Ficha` está em `classificacoes/modelo.ts`. Use identificadores únicos e estáveis em letras minúsculas, dígitos e hífen. Reserve `laboratorio`. Informe título, grupo e campos. Use imagens locais com texto alternativo, camadas alinhadas e fontes autorizadas. Troque a URL se mudar a geometria da imagem para evitar reutilizar medidas antigas.

| Rota | Página | Material para ativação |
| --- | --- | --- |
| #/classificacoes | PaginaClassificacoes | Fichas por tipo com nomes de campo consistentes para comparação |
| #/atlas-casos | PaginaAtlasCasos | Casos com vistas e descrições acessíveis |
| #/ultrassom | PaginaUltrassom | Regiões com cortes em ordem e camadas registradas por corte |
| #/planejador | PaginaPlanejador | Estudos com imagem de referência e distância conhecida para calibração em mm |

Acrescente `/<id>` para acessar a ficha. Em desenvolvimento, acrescente `/laboratorio` antes do ID opcional. Exemplo: `#/planejador/laboratorio/exemplo-1`. Exemplos usam imagens do Banco. Dados de teste e publicados têm chaves locais separadas.

## Conferência funcional

| Controle | Comportamento implementado |
| --- | --- |
| Busca | Termos combinados sem acentos. A tecla / dá foco à busca. |
| Filtros | Grupo, somente favoritos e limpeza. |
| Favoritos | Inclusão e remoção por catálogo. |
| Comparação | Duas ou mais fichas, miniaturas e campos alinhados pelo nome. |
| Ficha | Link próprio, fontes opcionais, anterior, próxima e conclusão. |
| Treino | Autoavaliação da seleção filtrada, revelação, repetição e últimas 30 avaliações. |
| Casos | Miniatura e troca de vista. |
| Camadas | Opacidade independente, zoom, brilho e restauração. |
| Varredura | No ultrassom, sequência de cortes publicados com intervalo ajustável e parada. |
| Régua | Dois pontos, pixels originais, conversão após calibração. |
| Ângulo | Três pontos, vértice no segundo. |
| Calibração | Dois pontos e distância conhecida em mm. A última referência ativa recalcula as réguas da vista. |
| Desfazer | Ctrl ou Cmd + Z, inclusive para pontos em andamento. |
| Refazer | Ctrl ou Cmd + Shift + Z ou Ctrl + Y para etapas completas. |
| Histórico | Retorno a uma etapa e limpeza reversível. Nova medida descarta o futuro desfeito. |
| Imagem | Download do original. Os marcadores numerados são texto na tela e na impressão. |
| Relatório | TXT com medidas ativas, coordenadas e opacidades. |
| Memória | Armazenamento local de medidas por vista, favoritos, progresso e avaliações. |
| Glossário | Busca textual e seleção por área. |
| Guia | Passos expansíveis por ficha. |
| Lições | Lista de passos com progresso local. |
| Impressão | Impressão nativa da tela, com os detalhes abertos pelo leitor. |
| Teclado | Setas movem o cursor, Shift acelera, Enter ou espaço marca e Esc cancela pontos. |
| Estados vazios | Catálogo vazio, busca sem resultado, ficha ausente, imagem indisponível, glossário e histórico vazios. |

## Limites

O planejador trabalha em 2D. Ficaram fora a cena 3D, câmera, manipulação espacial de modelos, malhas, implantes, extração de tabelas de fabricantes em PDF, montagem de modelos e simulações cirúrgicas. A imagem baixada não incorpora as anotações. O ultrassom percorre imagens fornecidas, sem sintetizar tecidos, Doppler, transdutor ou agulha em 3D. O treino é de autoavaliação, sem correção automática. A referência de tumores não estava na cópia consultada, então a paridade do atlas não pôde ser verificada. Não houve validação em navegador.
