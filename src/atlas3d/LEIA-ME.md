# Atlas 3D de anatomia

Rota `#/atlas[/<região>]?e=<id>&f=<proximal|diafise|distal>&lado=d|e&m=corpo&c=<camadas>`. Abre em tela cheia por cima
do site; o X volta à página de onde a pessoa veio. No menu: Ferramentas de estudo, "Atlas 3D", selo Novo.

## Integração

A entrada da rota fica em `PaginaAtlas.tsx`. A interface em `ui/` usa os estilos de `atlas.css`.
Visitantes veem ossos, a conta grátis também vê músculos e assinantes podem ligar todas as camadas.

## Como funciona

- Nada do atlas entra no resto do site: `src/App.tsx` importa `PaginaAtlas` com `lazy`, e three.js, o motor e a folha
  de estilo saem num pacote próprio. O Teste-se sai num segundo pacote, baixado só quando abre.
- Modelos em `public/atlas3d/v1/` (GLB com Draco). Cada camada é baixada quando é ligada e fica no Cache Storage
  (`atlas3d-v1`). Abrir o atlas baixa só os ossos e os catálogos.
- Motor (`motor/Motor.ts`): desenha sob demanda, baixa a resolução durante o giro, seleciona por raio (clicar de novo
  no mesmo ponto pega a estrutura de baixo), foca, isola, esconde, corta e troca de vista.
- Preferências (favoritas, recentes, guia visto, nomes no modelo) em `localStorage`, chave `anestesio:atlas3d:preferencias`.

## Conteúdo

O banco anatômico
(`anatomia.json`) abrange o aparelho locomotor: a ficha diz a fonte de cada registro. Os modelos são de adulto.
Licenças e créditos: `public/atlas3d/v1/LICENCAS.md` e `AVISOS-DE-TERCEIROS.md`.
