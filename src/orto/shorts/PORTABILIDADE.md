# Integração de Shorts e videoaulas

## Alterações externas pendentes

Em src/App.tsx, junto aos demais carregamentos sob demanda

```tsx
const Shorts=lazy(()=>import("./orto/shorts").then(m=>({default:m.PaginaShorts})));
const Videoaulas=lazy(()=>import("./orto/videoaulas").then(m=>({default:m.PaginaVideoaulas})));
```

Em pagina, depois de desestruturar rota

```tsx
if(primeiro==="shorts")return <AguardaConta><Shorts rota={rota}/></AguardaConta>;
if(primeiro==="videos")return <AguardaConta><Videoaulas rota={rota}/></AguardaConta>;
```

Na div folha, preserve o componente da videoteca ao abrir e fechar um vídeo para restaurar o cartão, a busca e a posição da lista.

```tsx
<div className="folha" key={rota[0]==="videos"?"videos":chaveDaPagina(rota)}>
```

Em src/secoes.ts, dentro de secoes

```ts
{ id:"shorts", nome:"Shorts", grupo:"Estudar", resumo:"Responda uma questão por tela.", pronto:true },
{ id:"videos", nome:"Videoaulas", grupo:"Estudar", resumo:"Consulte vídeos por tema e capítulo.", pronto:true },
```

Em src/componentes/portal/rotas.ts, dentro de paginas

```ts
{ destino:"/shorts", rotulo:"Shorts", texto:"Responda uma questão por tela.", icone:"treinar", chaves:"treino rapido questoes shorts" },
{ destino:"/videos", rotulo:"Videoaulas", texto:"Consulte vídeos por tema e capítulo.", icone:"livro", chaves:"videos videoaulas capitulos" },
```

Em ROTAS_DO_SITE acrescente os dois itens e, na lista links de Estudar, os dois pares

```ts
"shorts", "videos",
["/shorts","Shorts"], ["/videos","Videoaulas"],
```

Para incluir na descoberta padrão em vitest.config.ts, dentro de include

```ts
"src/orto/shorts/**/*.test.ts", "src/orto/videoaulas/**/*.test.ts",
```

Os componentes das outras telas estão disponíveis para encaixe nos pontos equivalentes. O catálogo vazio não indica nenhum vídeo.

```tsx
import {PrateleiraShorts,QuadradoShorts,CartaoShortsVertical} from "../orto/shorts/Vitrine"
import {QuadroVideos} from "../orto/videoaulas/QuadroVideos"
import {VideoDoTema} from "../orto/videoaulas/VideoDoTema"
// Início
<PrateleiraShorts/>
<QuadradoShorts/>
<QuadroVideos/>
// Treinar
<CartaoShortsVertical/>
// Questão, ajustando o caminho relativo do import conforme a pasta
<VideoDoTema questao={q.id} subtemas={[q.subtema]}/>
// Resumo ou tema
<VideoDoTema subtemas={subtemas}/>
```

Em App.tsx, junto aos avisos globais

```tsx
const AvisoVideoNovo=lazy(()=>import("./orto/videoaulas/AvisoVideoNovo"));
<Suspense fallback={null}><AvisoVideoNovo caminho={"/"+rota.join("/")}/></Suspense>
```

## Conferência por controle

Caminhos relativos a src no Orto e a src/orto no destino. Feito indica implementação em código. As interações visuais e a reprodução real não foram testadas. As respostas e favoritas usam o histórico do treino. O saldo específico de Shorts, as curtidas, a agenda surpresa e o progresso dos vídeos ficam neste navegador. A autorização geral de questões usa treino/cota.ts. Falta um contrato de servidor para sincronizar os dados específicos e consolidar totais e atividade no painel.

| Controle | O | Destino | Situação |
|---|---|---|---|
| Link direto | paginas/Shorts.tsx:58 | shorts/Shorts.tsx:36 | Feito |
| Feed e carregamento antecipado | paginas/Shorts.tsx:131 | shorts/Shorts.tsx:97 | Feito |
| Deslizar entre questões | paginas/Shorts.tsx:215 | shorts/Shorts.tsx:177 | Feito |
| Alternativas na revisão | paginas/Shorts.tsx:203 | shorts/Shorts.tsx:168 | Feito |
| Resposta e tempo | paginas/Shorts.tsx:253 | shorts/Shorts.tsx:216 | Feito |
| Curtir e descurtir | paginas/Shorts.tsx:298 | shorts/Shorts.tsx:267 | Parcial, local |
| Compartilhar e copiar | paginas/Shorts.tsx:311 | shorts/Shorts.tsx:280 | Feito |
| Fechar e voltar | paginas/Shorts.tsx:321 | shorts/Shorts.tsx:291 | Feito |
| Aplicar preferências | paginas/Shorts.tsx:329 | shorts/Shorts.tsx:299 | Feito |
| Escape | paginas/Shorts.tsx:344 | shorts/Shorts.tsx:314 | Feito |
| Seta abaixo, J, PageDown e espaço | paginas/Shorts.tsx:345 | shorts/Shorts.tsx:315 | Feito |
| Seta acima, K e PageUp | paginas/Shorts.tsx:346 | shorts/Shorts.tsx:316 | Feito |
| Responder por A a E e V/F | paginas/Shorts.tsx:347 | shorts/Shorts.tsx:317 | Feito |
| H para curtir | paginas/Shorts.tsx:348 | shorts/Shorts.tsx:318 | Feito |
| C para comentário | paginas/Shorts.tsx:349 | shorts/Shorts.tsx:319 | Feito |
| Erro e nova tentativa | paginas/Shorts.tsx:367 | shorts/Shorts.tsx:337 | Feito |
| Carregamento e vazio | paginas/Shorts.tsx:368 | shorts/Shorts.tsx:338 | Feito |
| Fechar no topo | paginas/Shorts.tsx:395 | shorts/Shorts.tsx:365 | Feito |
| Criar conta | paginas/Shorts.tsx:399 | shorts/Shorts.tsx:369 | Feito |
| Saldo e sequência | paginas/Shorts.tsx:405 | shorts/Shorts.tsx:375 | Feito |
| Abrir preferências | paginas/Shorts.tsx:420 | shorts/Shorts.tsx:390 | Feito |
| Fechar no canto | paginas/Shorts.tsx:422 | shorts/Shorts.tsx:392 | Feito |
| Anterior | paginas/Shorts.tsx:424 | shorts/Shorts.tsx:394 | Feito |
| Próxima | paginas/Shorts.tsx:425 | shorts/Shorts.tsx:395 | Feito |
| Fechar zoom | paginas/Shorts.tsx:432 | shorts/Shorts.tsx:402 | Feito |
| Toque amplia, dois toques curtem | paginas/Shorts.tsx:510 | shorts/Shorts.tsx:480 | Feito |
| Recarregar questão | paginas/Shorts.tsx:550 | shorts/Shorts.tsx:520 | Feito |
| Expandir enunciado | paginas/Shorts.tsx:562 | shorts/Shorts.tsx:532 | Feito |
| Marcar alternativa | paginas/Shorts.tsx:570 | shorts/Shorts.tsx:540 | Feito |
| Reabrir comentário | paginas/Shorts.tsx:577 | shorts/Shorts.tsx:547 | Feito |
| Avançar pelo corpo | paginas/Shorts.tsx:578 | shorts/Shorts.tsx:548 | Feito |
| Coração lateral | paginas/Shorts.tsx:585 | shorts/Shorts.tsx:555 | Feito |
| Abrir explicação | paginas/Shorts.tsx:588 | shorts/Shorts.tsx:558 | Feito |
| Enviar | paginas/Shorts.tsx:591 | shorts/Shorts.tsx:561 | Feito |
| Favoritar | paginas/Shorts.tsx:594 | shorts/Shorts.tsx:564 | Feito |
| Pular | paginas/Shorts.tsx:598 | shorts/Shorts.tsx:568 | Feito |
| Gaveta de comentário | paginas/Shorts.tsx:614 | shorts/Shorts.tsx:584 | Feito |
| Iniciar arrasto | paginas/Shorts.tsx:630 | shorts/Shorts.tsx:598 | Feito |
| Mover gaveta | paginas/Shorts.tsx:636 | shorts/Shorts.tsx:604 | Feito |
| Soltar e encaixar | paginas/Shorts.tsx:641 | shorts/Shorts.tsx:609 | Feito |
| Avançar com roda | paginas/Shorts.tsx:656 | shorts/Shorts.tsx:624 | Feito |
| Puxar no fim | paginas/Shorts.tsx:663 | shorts/Shorts.tsx:631 | Feito |
| Subir e baixar | paginas/Shorts.tsx:677 | shorts/Shorts.tsx:645 | Feito |
| Recarregar comentário | paginas/Shorts.tsx:693 | shorts/Shorts.tsx:660 | Feito |
| Avaliar e consultar referências | paginas/Shorts.tsx:707 | shorts/Shorts.tsx:660 | Feito |
| Relatar erro | paginas/Shorts.tsx:709 | shorts/Shorts.tsx:661 | Feito |
| Ler tudo | paginas/Shorts.tsx:713 | shorts/Shorts.tsx:665 | Feito |
| Próxima e prévia | paginas/Shorts.tsx:714 | shorts/Shorts.tsx:666 | Feito |
| Contagem automática | paginas/Shorts.tsx:724 | shorts/Shorts.tsx:676 | Feito |
| Aproximar e afastar | paginas/Shorts.tsx:736 | shorts/Shorts.tsx:685 | Feito |
| Limite e relógio | paginas/Shorts.tsx:760 | shorts/Shorts.tsx:709 | Parcial, cota específica local |
| Entrar e retomar | paginas/Shorts.tsx:787 | shorts/Shorts.tsx:735 | Feito |
| Continuar olhando | paginas/Shorts.tsx:803 | shorts/Shorts.tsx:751 | Feito |
| Resumo de dez | paginas/Shorts.tsx:809 | shorts/Shorts.tsx:757 | Feito |
| Continuar bloco | paginas/Shorts.tsx:830 | shorts/Shorts.tsx:779 | Feito |
| Desempenho | paginas/Shorts.tsx:831 | shorts/Shorts.tsx:780 | Feito |
| Filtros de prova | paginas/Shorts.tsx:843 | shorts/Shorts.tsx:792 | Feito |
| Passar ao acertar | paginas/Shorts.tsx:846 | shorts/Shorts.tsx:794 | Feito |
| Sons | paginas/Shorts.tsx:847 | shorts/Shorts.tsx:795 | Feito |
| Só com imagem | paginas/Shorts.tsx:848 | shorts/Shorts.tsx:796 | Feito |
| Só inéditas | paginas/Shorts.tsx:849 | shorts/Shorts.tsx:797 | Feito |
| Revisão surpresa | paginas/Shorts.tsx:850 | shorts/Shorts.tsx:798 | Feito |
| Ouvir amostra | paginas/Shorts.tsx:863 | shorts/Shorts.tsx:811 | Feito |
| Aplicar | paginas/Shorts.tsx:867 | shorts/Shorts.tsx:815 | Feito |
| Vistas e pulos | paginas/Shorts.tsx:222 | shorts/Shorts.tsx:184 | Parcial, local |
| Abrir capa | shorts/Vitrine.tsx:41 | shorts/Vitrine.tsx:32 | Feito |
| Prateleira | shorts/Vitrine.tsx:56 | shorts/Vitrine.tsx:47 | Feito |
| Assistir | shorts/Vitrine.tsx:67 | shorts/Vitrine.tsx:58 | Feito |
| Rolar atrás | shorts/Vitrine.tsx:70 | shorts/Vitrine.tsx:61 | Feito |
| Rolar adiante | shorts/Vitrine.tsx:74 | shorts/Vitrine.tsx:65 | Feito |
| Cartão vertical | shorts/Vitrine.tsx:87 | shorts/Vitrine.tsx:78 | Feito |
| Atalho quadrado | shorts/Vitrine.tsx:113 | shorts/Vitrine.tsx:104 | Feito |
| Elegibilidade | shorts/sorteio.ts:84 | shorts/sorteio.ts:63 | Feito |
| Peso das figuras | shorts/sorteio.ts:96 | shorts/sorteio.ts:75 | Feito |
| Prazo de retorno | shorts/sorteio.ts:103 | shorts/sorteio.ts:82 | Feito |
| Revisões vencidas | shorts/sorteio.ts:113 | shorts/sorteio.ts:93 | Feito |
| Peso de tema e extensão | shorts/sorteio.ts:138 | shorts/sorteio.ts:118 | Feito |
| Sorteio sem repetição | shorts/sorteio.ts:158 | shorts/sorteio.ts:138 | Feito |
| Texto da revisão | shorts/sorteio.ts:197 | shorts/sorteio.ts:177 | Feito |
| Histórico | shorts/sorteio.ts:203 | shorts/sorteio.ts:183 | Feito |
| Reprodução solicitada | paginas/Videoaulas.tsx:24 | videoaulas/Videoaulas.tsx:45 | Feito |
| Abrir por link e segundo | paginas/Videoaulas.tsx:34 | videoaulas/Videoaulas.tsx:55 | Feito |
| Vídeo ausente | paginas/Videoaulas.tsx:46 | videoaulas/Videoaulas.tsx:67 | Feito |
| Escolher área | paginas/Videoaulas.tsx:97 | videoaulas/Videoaulas.tsx:113 | Feito |
| Restaurar foco e posição | paginas/Videoaulas.tsx:101 | videoaulas/Videoaulas.tsx:117 | Feito |
| Avisar quando publicado | paginas/Videoaulas.tsx:130 | videoaulas/Videoaulas.tsx:146 | Feito |
| Continuar | paginas/Videoaulas.tsx:179 | videoaulas/Videoaulas.tsx:196 | Feito |
| Mais recente | paginas/Videoaulas.tsx:180 | videoaulas/Videoaulas.tsx:197 | Feito |
| Título, prova e número | paginas/Videoaulas.tsx:196 | videoaulas/Videoaulas.tsx:213 | Feito |
| Progresso | paginas/Videoaulas.tsx:198 | videoaulas/Videoaulas.tsx:215 | Feito |
| Ordenação | paginas/Videoaulas.tsx:204 | videoaulas/Videoaulas.tsx:221 | Feito |
| Todas as áreas | paginas/Videoaulas.tsx:211 | videoaulas/Videoaulas.tsx:228 | Feito |
| Área específica | paginas/Videoaulas.tsx:212 | videoaulas/Videoaulas.tsx:229 | Feito |
| Limpar | paginas/Videoaulas.tsx:218 | videoaulas/Videoaulas.tsx:235 | Feito |
| Mostrar mais | paginas/Videoaulas.tsx:223 | videoaulas/Videoaulas.tsx:240 | Feito |
| Voltar aos filtros | paginas/Videoaulas.tsx:234 | videoaulas/Videoaulas.tsx:251 | Feito |
| Ver tudo | paginas/Videoaulas.tsx:273 | videoaulas/Videoaulas.tsx:293 | Feito |
| Rolar atrás | paginas/Videoaulas.tsx:276 | videoaulas/Videoaulas.tsx:296 | Feito |
| Rolar adiante | paginas/Videoaulas.tsx:279 | videoaulas/Videoaulas.tsx:299 | Feito |
| Cartão e progresso | paginas/Videoaulas.tsx:293 | videoaulas/Videoaulas.tsx:312 | Feito |
| Pedir ou cancelar aviso | paginas/Videoaulas.tsx:332 | videoaulas/Videoaulas.tsx:350 | Feito |
| Destaque | paginas/Videoaulas.tsx:347 | videoaulas/Videoaulas.tsx:363 | Feito |
| Retomar ou reiniciar | paginas/Videoaulas.tsx:395 | videoaulas/Videoaulas.tsx:411 | Feito |
| Treino completo | paginas/Videoaulas.tsx:402 | videoaulas/Videoaulas.tsx:418 | Feito |
| Ler resumo | paginas/Videoaulas.tsx:403 | videoaulas/Videoaulas.tsx:419 | Feito |
| Capítulo anterior | paginas/Videoaulas.tsx:411 | videoaulas/Videoaulas.tsx:427 | Feito |
| Avançar capítulo | paginas/Videoaulas.tsx:412 | videoaulas/Videoaulas.tsx:428 | Feito |
| Linha de capítulos | paginas/Videoaulas.tsx:415 | videoaulas/Videoaulas.tsx:431 | Feito |
| Prévia do capítulo | paginas/Videoaulas.tsx:421 | videoaulas/Videoaulas.tsx:437 | Feito |
| Como funciona e aviso de IA | paginas/Videoaulas.tsx:450 | videoaulas/Videoaulas.tsx:461 | Feito |
| Busca | paginas/Videoaulas.tsx:488 | videoaulas/Videoaulas.tsx:499 | Feito |
| Teclado da busca, setas, Enter e Escape | paginas/Videoaulas.tsx:506 | videoaulas/Videoaulas.tsx:516 | Feito |
| Pesquisar tema ou frase | paginas/Videoaulas.tsx:523 | videoaulas/Videoaulas.tsx:533 | Feito |
| Sugestões | paginas/Videoaulas.tsx:529 | videoaulas/Videoaulas.tsx:539 | Feito |
| Abrir resultado | paginas/Videoaulas.tsx:540 | videoaulas/Videoaulas.tsx:550 | Feito |
| Pausas por fala | videoaulas/AulaVideo.tsx:28 | videoaulas/AulaVideo.tsx:28 | Feito |
| Próximo vídeo | videoaulas/AulaVideo.tsx:39 | videoaulas/AulaVideo.tsx:39 | Feito |
| Preferência de pausa | videoaulas/AulaVideo.tsx:45 | videoaulas/AulaVideo.tsx:45 | Feito |
| Volume persistente | videoaulas/AulaVideo.tsx:50 | videoaulas/AulaVideo.tsx:50 | Feito |
| Salvar o ponto | videoaulas/AulaVideo.tsx:129 | videoaulas/AulaVideo.tsx:115 | Feito |
| Acompanhar o tempo | videoaulas/AulaVideo.tsx:143 | videoaulas/AulaVideo.tsx:128 | Feito |
| Ir ao segundo | videoaulas/AulaVideo.tsx:182 | videoaulas/AulaVideo.tsx:166 | Feito |
| Ativar pausa | videoaulas/AulaVideo.tsx:193 | videoaulas/AulaVideo.tsx:177 | Feito |
| Ir às questões | videoaulas/AulaVideo.tsx:198 | videoaulas/AulaVideo.tsx:182 | Feito |
| Responder agora | videoaulas/AulaVideo.tsx:203 | videoaulas/AulaVideo.tsx:187 | Feito |
| Continuar vídeo | videoaulas/AulaVideo.tsx:211 | videoaulas/AulaVideo.tsx:195 | Feito |
| Tocar e pausar | videoaulas/AulaVideo.tsx:218 | videoaulas/AulaVideo.tsx:202 | Feito |
| Velocidades | videoaulas/AulaVideo.tsx:219 | videoaulas/AulaVideo.tsx:203 | Feito |
| Regular volume | videoaulas/AulaVideo.tsx:224 | videoaulas/AulaVideo.tsx:208 | Feito |
| Silenciar | videoaulas/AulaVideo.tsx:231 | videoaulas/AulaVideo.tsx:215 | Feito |
| Tela cheia e alternativa na página | videoaulas/AulaVideo.tsx:234 | videoaulas/AulaVideo.tsx:218 | Feito |
| K e espaço | videoaulas/AulaVideo.tsx:263 | videoaulas/AulaVideo.tsx:247 | Feito |
| J | videoaulas/AulaVideo.tsx:264 | videoaulas/AulaVideo.tsx:248 | Feito |
| L | videoaulas/AulaVideo.tsx:265 | videoaulas/AulaVideo.tsx:249 | Feito |
| M | videoaulas/AulaVideo.tsx:266 | videoaulas/AulaVideo.tsx:250 | Feito |
| F | videoaulas/AulaVideo.tsx:267 | videoaulas/AulaVideo.tsx:251 | Feito |
| C | videoaulas/AulaVideo.tsx:268 | videoaulas/AulaVideo.tsx:252 | Feito |
| Pausa e responde | videoaulas/AulaVideo.tsx:309 | videoaulas/AulaVideo.tsx:293 | Feito |
| Ignorar pausa | videoaulas/AulaVideo.tsx:310 | videoaulas/AulaVideo.tsx:294 | Feito |
| Treino ao concluir | videoaulas/AulaVideo.tsx:322 | videoaulas/AulaVideo.tsx:306 | Feito |
| Assistir de novo | videoaulas/AulaVideo.tsx:326 | videoaulas/AulaVideo.tsx:310 | Feito |
| Retomar após inatividade | videoaulas/AulaVideo.tsx:331 | videoaulas/AulaVideo.tsx:315 | Feito |
| Pausar nas questões | videoaulas/AulaVideo.tsx:349 | videoaulas/AulaVideo.tsx:333 | Feito |
| Ver capítulos | videoaulas/AulaVideo.tsx:355 | videoaulas/AulaVideo.tsx:339 | Feito |
| Questões | videoaulas/AulaVideo.tsx:356 | videoaulas/AulaVideo.tsx:340 | Feito |
| Revisão | videoaulas/AulaVideo.tsx:357 | videoaulas/AulaVideo.tsx:341 | Feito |
| Próximo capítulo | videoaulas/AulaVideo.tsx:360 | videoaulas/AulaVideo.tsx:344 | Feito |
| Fazer questões | videoaulas/AulaVideo.tsx:366 | videoaulas/AulaVideo.tsx:350 | Feito |
| Retomar após resposta | videoaulas/AulaVideo.tsx:389 | videoaulas/AulaVideo.tsx:373 | Feito |
| Posição no trilho | videoaulas/AulaVideo.tsx:408 | videoaulas/AulaVideo.tsx:392 | Feito |
| Setas, PageUp, PageDown e Home | videoaulas/AulaVideo.tsx:412 | videoaulas/AulaVideo.tsx:396 | Feito |
| Tocar ou pausar | videoaulas/AulaVideo.tsx:431 | videoaulas/AulaVideo.tsx:415 | Feito |
| Voltar dez segundos | videoaulas/AulaVideo.tsx:435 | videoaulas/AulaVideo.tsx:419 | Feito |
| Avançar dez segundos | videoaulas/AulaVideo.tsx:438 | videoaulas/AulaVideo.tsx:422 | Feito |
| Mudo | videoaulas/AulaVideo.tsx:442 | videoaulas/AulaVideo.tsx:426 | Feito |
| Volume | videoaulas/AulaVideo.tsx:452 | videoaulas/AulaVideo.tsx:429 | Feito |
| Legenda | videoaulas/AulaVideo.tsx:457 | videoaulas/AulaVideo.tsx:434 | Feito |
| Velocidade | videoaulas/AulaVideo.tsx:458 | videoaulas/AulaVideo.tsx:435 | Feito |
| Alternar tela cheia | videoaulas/AulaVideo.tsx:459 | videoaulas/AulaVideo.tsx:436 | Feito |
| Buscar capítulo | videoaulas/AulaVideo.tsx:490 | videoaulas/AulaVideo.tsx:467 | Feito |
| Só capítulos com questões | videoaulas/AulaVideo.tsx:491 | videoaulas/AulaVideo.tsx:468 | Feito |
| Nenhum capítulo | videoaulas/AulaVideo.tsx:494 | videoaulas/AulaVideo.tsx:471 | Feito |
| Capítulo em produção | videoaulas/AulaVideo.tsx:501 | videoaulas/AulaVideo.tsx:478 | Feito |
| Selecionar e ver progresso | videoaulas/AulaVideo.tsx:508 | videoaulas/AulaVideo.tsx:485 | Feito |
| Carregar API sob demanda | videoaulas/PlayerYoutube.tsx:38 | videoaulas/PlayerYoutube.tsx:23 | Feito |
| Iniciar e repetir após erro | videoaulas/PlayerYoutube.tsx:187 | videoaulas/PlayerYoutube.tsx:166 | Feito |
| Toque e clique duplo | videoaulas/PlayerYoutube.tsx:209 | videoaulas/PlayerYoutube.tsx:187 | Feito |
| Indicação do salto | videoaulas/PlayerYoutube.tsx:216 | videoaulas/PlayerYoutube.tsx:194 | Feito |
| Toques laterais e saltos acumulados | videoaulas/PlayerYoutube.tsx:222 | videoaulas/PlayerYoutube.tsx:200 | Feito |
| Tela cheia com clique duplo | videoaulas/PlayerYoutube.tsx:243 | videoaulas/PlayerYoutube.tsx:221 | Feito |
| Questões na ordem do capítulo | videoaulas/QuestaoCapitulo.tsx:27 | videoaulas/QuestaoCapitulo.tsx:12 | Feito |
| Capítulos com questões | videoaulas/QuestaoCapitulo.tsx:78 | videoaulas/QuestaoCapitulo.tsx:62 | Feito |
| Tentar outra vez | videoaulas/QuestaoCapitulo.tsx:91 | videoaulas/QuestaoCapitulo.tsx:75 | Feito |
| Cota e registro | videoaulas/QuestaoCapitulo.tsx:115 | videoaulas/QuestaoCapitulo.tsx:99 | Feito |
| Alternativas | videoaulas/QuestaoCapitulo.tsx:149 | videoaulas/QuestaoCapitulo.tsx:130 | Feito |
| Rever trecho | videoaulas/QuestaoCapitulo.tsx:166 | videoaulas/QuestaoCapitulo.tsx:147 | Feito |
| Abrir comentário | videoaulas/QuestaoCapitulo.tsx:167 | videoaulas/QuestaoCapitulo.tsx:148 | Feito |
| Selecionar questão | videoaulas/QuestaoCapitulo.tsx:169 | videoaulas/QuestaoCapitulo.tsx:150 | Feito |
| Próxima ou primeira | videoaulas/QuestaoCapitulo.tsx:171 | videoaulas/QuestaoCapitulo.tsx:152 | Feito |
| Abrir sessão | videoaulas/EstudeOTema.tsx:22 | videoaulas/EstudeOTema.tsx:15 | Feito |
| Todas as questões | videoaulas/EstudeOTema.tsx:82 | videoaulas/EstudeOTema.tsx:54 | Feito |
| Só as do capítulo | videoaulas/EstudeOTema.tsx:87 | videoaulas/EstudeOTema.tsx:59 | Feito |
| Resumo vinculado | videoaulas/EstudeOTema.tsx:99 | videoaulas/EstudeOTema.tsx:71 | Feito |
| Resumos do tema | videoaulas/EstudeOTema.tsx:112 | videoaulas/EstudeOTema.tsx:84 | Feito |
| Sincronização específica com a conta | videoaulas/progresso.ts:29 | videoaulas/progresso.ts:18 | Não, só consolidação local |
| Retomada por vídeo | videoaulas/progresso.ts:39 | videoaulas/progresso.ts:27 | Feito |
| Pedidos de aviso | videoaulas/progresso.ts:47 | videoaulas/progresso.ts:34 | Parcial, local |
| Marcar aos 90% | videoaulas/progresso.ts:64 | videoaulas/progresso.ts:47 | Feito |
| Última posição | videoaulas/progresso.ts:77 | videoaulas/progresso.ts:60 | Feito |
| Percentual assistido | videoaulas/progresso.ts:83 | videoaulas/progresso.ts:66 | Feito |
| Sorteio sem repetição | videoaulas/sorteio.ts:61 | videoaulas/sorteio.ts:15 | Feito |
| Rodízio de termos | videoaulas/sorteio.ts:129 | videoaulas/sorteio.ts:42 | Feito |
| Indicação por questão ou assunto | videoaulas/VideoDoTema.tsx:23 | videoaulas/VideoDoTema.tsx:19 | Feito |
| Cartão do tema | videoaulas/VideoDoTema.tsx:45 | videoaulas/VideoDoTema.tsx:41 | Componente pronto, encaixe externo pendente |
| Avisar uma vez | videoaulas/AvisoVideoNovo.tsx:27 | videoaulas/AvisoVideoNovo.tsx:21 | Feito |
| Dispensar aviso | videoaulas/AvisoVideoNovo.tsx:49 | videoaulas/AvisoVideoNovo.tsx:43 | Feito |
| Quadro inicial | videoaulas/QuadroVideos.tsx:26 | videoaulas/QuadroVideos.tsx:20 | Componente pronto, encaixe externo pendente |
| Ver todos | videoaulas/QuadroVideos.tsx:42 | videoaulas/QuadroVideos.tsx:36 | Feito |
| Abrir vídeo | videoaulas/QuadroVideos.tsx:60 | videoaulas/QuadroVideos.tsx:54 | Feito |

## Arquivos criados

**shorts/** dados.ts, Icones.tsx, index.ts, integracao.tsx, PORTABILIDADE.md, Shorts.css, shorts.test.ts, Shorts.tsx, ShortsCapas.css, som.ts, sorteio.ts, vitest.config.ts, Vitrine.tsx, volta.ts

**videoaulas/** agenda.ts, atividade.ts, AulaVideo.tsx, AvisoIA.tsx, avisos.ts, AvisoVideoNovo.css, AvisoVideoNovo.tsx, catalogo.ts, conquistas.ts, EstudeOTema.tsx, fila.ts, index.ts, laboratorio.ts, ligacoes.json, PlayerYoutube.tsx, progresso.ts, progressoLeve.ts, QuadroVideos.tsx, QuestaoCapitulo.tsx, sorteio.ts, Videoaulas.css, videoaulas.test.ts, Videoaulas.tsx, VideoDoTema.css, VideoDoTema.tsx

