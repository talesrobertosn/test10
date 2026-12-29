# Identidade: a ficha de anestesia

Cor, cena e personagem seguem a direção artística de 27/12/2026 (`DIRECAO-ARTISTICA.md`, na pasta acima do repositório): fundo branco, menu petróleo e o Banco como personagem. Ela vence este arquivo onde houver diferença.

O Banco do Anestesista herda do OrtoQuestões o DNA (função, fluxo, atalho, regra, estrutura) e tem morfologia própria. Se uma tela puder ser confundida com o Orto ou o Ped trocando só as cores, ela ainda não está pronta. Mudança drástica de aparência é bem-vinda; perda de função, não.

**A ideia.** A ficha de anestesia: folha quadriculada, campos com rótulo, linha do tempo, marcação à caneta. O desenho em nanquim com duas aguadas fica direto no papel, sem moldura.

- **Base:** `src/ficha.css`, carregado por último. Cor, raio, fonte e trilho vêm das variáveis dali. Nada de cor solta.
- **Papel:** a quadrícula mora só atrás dos desenhos. Todo texto, número e controle fica em fundo liso, em qualquer tela.
- **Caixa:** borda de 1 px, canto macio pelas variáveis `--r1`, `--r2`, `--r3`, e `--mao`/`--mao-2` (irregular, de traço à mão) nas folhas e botões principais; o site não pode parecer quadrado nem dividido em caixinhas; sem sombra, sem vidro, sem degradê. Prefira linha separando campos a cartão dentro de cartão. Círculo só para rosto, medalha e ponto de gráfico.
- **Letra:** `--fonte-titulo` (Archivo estreita, 680 a 720) em título, número e rótulo; `--fonte-texto` (Archivo normal) no resto. Rótulo em caixa normal, sem maiúsculas espaçadas. Número sempre tabular.
- **Cor:** petróleo nos números e nas aguadas; verde `--ped-marca` é ação e acerto; âmbar é marcação de caneta e destaque raro (no máximo um por tela); vermelho só erro. Escuro usa as mesmas variáveis.
- **Gráfico:** como a ficha de sala: pontos ou linhas finas de referência, eixo do tempo, ponto cheio e linha de 1,5 px. Nada de barra gorda arredondada.
- **Desenho:** só raster, montado por `scripts/arte/montar.py`. Nunca SVG, emoji ou ícone decorativo grande. Um desenho por tela. O Banco aparece uma vez e não repete o banco do cenário.
- **Layout:** trilho lateral claro, encostado na borda, de 248 px, a partir de 1180 px; barra de baixo no celular. Uma margem só: em toda página o título ou a folha começa no mesmo ponto. Evite três cartões iguais em fila: use lista de campos, tabela ou linha do tempo.
- **Movimento:** as cenas nascem em nanquim e a aguada toma o papel (`src/arte/animada/aquarela.ts`); no resto, curto e só para mostrar mudança de estado. Respeite movimento reduzido e a pausa.
- **Texto:** adulto e direto, sem emoji, sem travessão, sem slogan.
