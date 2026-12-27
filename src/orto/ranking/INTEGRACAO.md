# Tarefa 11

As mudanças abaixo ficam fora das três pastas autorizadas. Não foram aplicadas. Todos os caminhos de código partem de `src`. Para o servidor, incorporar o conteúdo integral de `orto/ligas/ligas.sql` e `orto/ranking/torneio.sql` em duas novas migrações depois das atuais em `supabase/migrations`. Elas usam os esquemas de acesso, progresso e ranking existentes. Não houve execução em PostgreSQL.

## Rotas

Em `util/precarga.ts`, substituir a entrada de ranking em `carregadores` por

```ts
ranking:()=>import("../orto/ranking"),
ligas:()=>import("../orto/ligas"),
banquinhos:()=>import("../orto/bichos"),
```

Em `App.tsx`, manter o Ranking preguiçoso e acrescentar junto a ele

```tsx
const Ligas=lazy(carregadores.ligas);
const Banquinhos=lazy(carregadores.banquinhos);
const SalaBanquinhos=lazy(()=>import("./orto/bichos").then(m=>({default:m.SalaBanquinhos})));
const AvisosExtras=lazy(()=>import("./orto/ranking/AvisosConquistas").then(m=>({default:m.AvisosExtras})));
```

Substituir o teste de ranking em `pagina` por

```tsx
if(primeiro==="ranking"&&(!segundo||["cripta","torre","flashcards"].includes(segundo)))return <AguardaConta><Ranking rota={rota}/></AguardaConta>;
if(primeiro==="ligas")return <AguardaConta><Ligas rota={rota}/></AguardaConta>;
if(primeiro==="banquinhos")return <AguardaConta><Banquinhos rota={rota}/></AguardaConta>;
```

Para a sala no início, substituir o retorno de Inicio por

```tsx
if(!primeiro)return <><Inicio/><Suspense fallback={null}><SalaBanquinhos/></Suspense></>;
```

A área de convites já está disponível no álbum. Se houver uma página de indicações, usar nela `<SalaBanquinhos convites/>`. Para as metas fora do treino, colocar depois do fechamento de main em App

```tsx
{["flashcards","resumos"].includes(rota[0])&&<Suspense fallback={null}><AguardaConta><AvisosExtras/></AguardaConta></Suspense>}
```

## Menu e catálogo

Em `componentes/portal/rotas.ts`, após o item de ranking em `paginas`

```ts
{destino:"/ligas",rotulo:"Ligas por serviço",texto:"Veja a classificação privada do seu serviço.",icone:"menu-7",chaves:"residencia equipe convite"},
{destino:"/ranking/cripta",rotulo:"Ranking da Cripta",texto:"Consulte seu melhor andar.",icone:"menu-15",chaves:"flashcards torneio"},
{destino:"/ranking/torre",rotulo:"Ranking da Torre",texto:"Consulte seu melhor andar.",icone:"menu-15",chaves:"flashcards torneio"},
{destino:"/banquinhos",rotulo:"Banquinhos",texto:"Explore as poses do Banco e as pistas do álbum.",icone:"menu-7",chaves:"colecao raridades"},
```

Em `ROTAS_DO_SITE`, após `"ranking",` incluir `"ligas","banquinhos",`. As modalidades usam a mesma raiz de ranking.

Em `secoes.ts`, após a seção de ranking

```ts
{id:"ligas",nome:"Ligas por serviço",grupo:"Acompanhar",resumo:"Classificação privada geral e semanal.",pronto:true},
{id:"banquinhos",nome:"Banquinhos",grupo:"Acompanhar",resumo:"Poses do Banco e álbum de descobertas.",pronto:true},
```

## Jogo e privacidade

Em `orto/cripta/componentes/Arena.tsx`, acrescentar o import e a chamada no bloco `if (resposta)`, logo após registrarEstudo

```tsx
import {registrarTurno} from "../../ranking/turno"
```
```tsx
void registrarTurno(r.estado,resposta.id)
```

A autorização do turno usa `ped_autorizar` uma vez por rodada distinta de participante do ranking. A Arena atual não solicita essa autorização separadamente. Se esse fluxo mudar, compartilhar a mesma autorização para evitar dupla contagem. Sem confirmação, o jogo continua local. O placar não importa recordes antigos do navegador.

Em `orto/cripta/componentes/Entrada.tsx`, ao lado do link do inventário

```tsx
<a className="fc-extra" href="#/ranking/cripta">Ranking da Cripta</a>
<a className="fc-extra" href="#/ranking/torre">Ranking da Torre</a>
```

Em `treino/ranking/Pagina.tsx`, importar `import {Servicos} from "../../orto/ranking/Servico";`. Envolver a div raiz, trocando `return <div className="rk">` por `return <Servicos ranking={ativa?r:null} periodo={periodo}><div className="rk">` e o fechamento final por `</div></Servicos>;`.

Em `treino/ranking/Lista.tsx`, importar `import {SeloServico} from "../../orto/ranking/Servico";`. Após cada `<Nome l={l}/>`, inserir `<SeloServico apelido={l.apelido}/>`. A exibição depende de consentimento e usa o valor salvo no momento da escolha.

## Conquistas

Em `paginas/Treinar.tsx`, substituir o import atual por `import {AvisosConquistas} from "../orto/ranking/AvisosConquistas";`. Manter apenas um controlador no treino.

Em `treino/MinhaPagina.tsx`, importar `import {OpcaoMetas} from "../orto/ranking/AvisosConquistas";`. No lugar do interruptor de conquistas

```tsx
<Interruptor ligado={album.avisos} aoMudar={album.ligarAvisos} detalhe="Durante o treino, o aviso aguarda a correção. Desativar os avisos preserva as conquistas.">Avisar quando eu conquistar um emblema</Interruptor>
<OpcaoMetas avisos={album.avisos}/>
```

## Conferência dos controles

O indica caminhos em src da referência. Os destinos abreviados ligas, ranking e bichos ficam em src/orto. Feito indica implementação no módulo. As conexões externas acima continuam pendentes.

| Controle | O arquivo e linha | Destino | Situação |
|---|---|---|---|
| Lista, liderança, posição e número de membros | paginas/Ligas.tsx:42,103 | ligas/index.tsx:89 | Feito |
| Criar e validar nome | paginas/Ligas.tsx:54,94 | ligas/index.tsx:76, ligas/regras.ts | Feito |
| Acesso e limite de 5 ligas próprias | paginas/Ligas.tsx:63,69 | ligas/ligas.sql, ligas/index.tsx:98 | Feito, sem lista fictícia |
| Convite, prévia e retorno de login | paginas/Ligas.tsx:125,162 | ligas/index.tsx:36,87, ranking/Comum.tsx:16 | Feito, prévia só após login |
| Entrar, reabrir, limites de 20 ligas e 300 membros | paginas/Ligas.tsx:136,148,164 | ligas/ligas.sql, ligas/index.tsx:43,85 | Feito |
| Copiar, retorno por 2,5 s e WhatsApp | paginas/Ligas.tsx:203,237 | ligas/index.tsx:110,130 | Feito |
| Alternar geral e semana | paginas/Ligas.tsx:245 | ligas/index.tsx:115 | Feito |
| Meta para subir, totais e barras | paginas/Ligas.tsx:222,249 | ligas/regras.ts, ligas/index.tsx:116 | Feito |
| Remover membro | paginas/Ligas.tsx:212,255 | ligas/index.tsx:121 | Feito, identificador restrito à liga |
| Renomear | paginas/Ligas.tsx:216,268 | ligas/index.tsx:142 | Feito |
| Voltar, sair ou encerrar | paginas/Ligas.tsx:208,267 | ligas/index.tsx:69,133,147 | Feito |
| Mostrar serviço e abrir selo | componentes/ServicoRanking.tsx:12,28 | ranking/Servico.tsx | Feito, desligado por padrão |
| Abas e atualizar | paginas/Ranking.tsx:163,167,188 | ranking/index.tsx:12, ranking/Comum.tsx:8 | Feito |
| Troca de líder por 4,2 s | paginas/Ranking.tsx:128 | ranking/Servico.tsx:24 | Feito como aviso textual |
| Período, pódio, movimento, localizar, expandir até 100 | paginas/Ranking.tsx:171,196 | treino/ranking/Pagina.tsx, Lista.tsx:29,46,74 | Reutilizado |
| Apelido, participação, emblemas, sequência | conta/perfilRanking.ts:28,115 | treino/ranking/Perfil.tsx, api.ts | Reutilizado |
| Inventário, filtro, limpar e salvar até três | paginas/Ranking.tsx:236, componentes/Inventario.tsx:159,168,241 | treino/Conquistas.tsx:55,58,135 | Reutilizado |
| Assuntos por prova, área, prioridade e treino | paginas/RankingModalidade.tsx:38,69,110,144,166,168 | treino/temas/Temas.tsx, ranking.ts | Já existe fluxo de temas. Não portei a classificação por prova do Orto |
| Cripta, Torre, dificuldade e posição fora dos 50 | paginas/RankingCripta.tsx:25, flashcards/servidor.ts:259,274,292 | ranking/index.tsx:23,57, torneio.sql | Feito |
| Conferir rodada, maior andar e empate | flashcards/servidor.ts:249,284 | ranking/turno.ts, torneio.sql | Feito, requer chamada na Arena |
| Pódio, posição, meta, lista e barras | paginas/RankingCripta.tsx:34,56,68 | ranking/index.tsx:57 | Feito |
| Jogar, inventário, emblemas e regras | paginas/RankingCripta.tsx:50,91,100 | ranking/index.tsx:35,48 | Parcial, usa a vitrine existente sem emblemas exclusivos do Orto |
| Poses anterior, seguinte, seletor e repetir | paginas/Bichos.tsx:113,114,115,118 | bichos/index.tsx:94 | Feito com 11 imagens por cor, algumas estáticas |
| Outra fala sem repetição | paginas/Bichos.tsx:87,124 | bichos/index.tsx:106 | Feito |
| Álbum, pistas e retorno | paginas/Bichos.tsx:24,170 | bichos/album.ts, index.tsx:112 | Feito, 16 descobertas |
| Toque e três toques em 6 s | componentes/inicio/cena/CenaDiorama.tsx:208,503 | bichos/index.tsx:73 | Feito |
| Digitação e sequência de setas | componentes/inicio/cena/CenaDiorama.tsx:516 | bichos/album.ts:31 | Feito com palavra banco |
| Visitas de 10% e 20%, sorteio de raras de 40%, horários e pesos | componentes/inicio/cena/CenaDiorama.tsx:302,351,398,766 | bichos/album.ts:38, index.tsx:40 | Adaptado à sala fixa, sem cenários sazonais do Orto |
| Convites, dois toques simples e triplo em 5 s | paginas/Indicar.tsx:69,82,211 | bichos/index.tsx:73 | Feito no álbum |
| Importação silenciosa e fila | conquistas/motorAvisos.ts:29 | treino/conquistas/album.ts | Reutilizado |
| Prioridade de conquista, raridade e agrupamento | conquistas/AvisosConquistas.tsx:102 | ranking/avisos.ts:5, AvisosConquistas.tsx:60 | Feito |
| Metas, pausa de 5 min, 10 ações, duas por contexto e validade de 90 s | conquistas/motorAvisos.ts:56,79 | ranking/avisos.ts:34, AvisosConquistas.tsx:72 | Feito para contagens diretas do catálogo local |
| Bloqueio em simulado, edição, diálogo e aba oculta | conquistas/motorAvisos.ts:48 | ranking/AvisosConquistas.tsx:19 | Feito |
| Dispensar, 7 s, movimento reduzido, link, preferências | conquistas/AvisosConquistas.tsx:79,126,134, conquistas/CartaoConquista.tsx:22 | ranking/AvisosConquistas.tsx:49,98,125 | Feito |
| Trava entre abas e troca de rota | conquistas/AvisosConquistas.tsx:129,148 | ranking/AvisosConquistas.tsx:81 | Feito |

O componente Conquistas da referência está em paginas/Ranking.tsx. Os cálculos de duração de assinatura de conta/dias.ts e o registro de feitos exclusivos do servidor de conta/feitos.ts não foram migrados. A solução usa as permissões e o álbum do destino.
