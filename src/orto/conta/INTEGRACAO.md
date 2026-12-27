# Conta e assinatura

O módulo está em `src/orto/conta`. A entrada pública é `index.ts`. Para manter o carregamento sob demanda de backup, suporte e documentos, o exemplo do roteador importa só os arquivos necessários.

## Alterações fora do módulo

Em `src/App.tsx`, junto às importações, incluir

```tsx
import {AvisosConta,paginaConta} from "./orto/conta/integracao";
import {ProvedorConta,type ServidorConta} from "./orto/conta/contexto";
```

Dentro de `App`, após `const rota = useRota();`, começar com o servidor desligado

```tsx
const servidor:ServidorConta|null=null;
```

Antes de `<main id="conteudo" tabIndex={-1}>`, no retorno comum, inserir

```tsx
<ProvedorConta servidor={servidor}>
  <AvisosConta rota={rota}/>
</ProvedorConta>
```

Dentro de `Suspense`, substituir apenas `{pagina(rota)}` por

```tsx
<ProvedorConta servidor={servidor}>
  {paginaConta(rota)??pagina(rota)}
</ProvedorConta>
```

Em `src/treino/MinhaPagina.tsx`, junto ao link de dados da assinatura, incluir

```tsx
<a href="#/painel-conta">Conta e indicações</a>
<a href="#/detalhes-assinatura">Detalhes e recibos</a>
```

A página existente de planos tem uma chave de habilitação independente. Para manter o checkout anterior fechado em produção, em `src/vendas/planos.ts` substituir a declaração de `vendasAbertas` por

```ts
export const vendasAbertas=import.meta.env.DEV&&import.meta.env.VITE_PAGAMENTOS_HABILITADOS==="true";
```

Em `src/vendas/servico.ts`, no começo de `chamar`, inserir

```ts
if(!import.meta.env.DEV) throw new FalhaCompra("vendas_fechadas");
```

Esses dois guardas tratam o ambiente do cliente. Manter a chave antiga desligada até o servidor de testes restringir as transações ao sandbox. O módulo novo não chama esse checkout. Ele exige o adaptador de sandbox e bloqueia produção mesmo se o adaptador for informado.

## Contrato com o servidor

Trocar o valor nulo por um objeto reativo do tipo `ServidorConta` quando houver integração. O adaptador deve publicar somente dados da conta autenticada e descartar o estado anterior na troca de conta. Para visitantes, fornecer somente as funções públicas, a campanha pública sem resgate pessoal e as preferências de cookies. O identificador de usuário serve para separar o estado da interface. Toda autorização deve ocorrer no servidor.

* Usar `indicacao` para os totais e, se disponíveis, os primeiros nomes e o andamento. `previa` valida o código público. `usarConvite` devolve um dos resultados tipados. `conferirIndicacao` atualiza os dados depois da meta. Para dispará-la, passar a `AvisosConta` a prop `respondidas` com a contagem confirmada pela conta. O valor padrão é zero.
* Informar `campanha.abre` e `campanha.fecha` em milissegundos e, quando disponível, a diferença entre relógio do servidor e local em `diferencaMs`. O resgate é idempotente e a confirmação atualiza `campanha.meu` e o acesso.
* Fornecer `assinatura` no formato normalizado de `src/vendas/cobranca.ts`. Sem assinatura, informar `{ativa:false,plano:null,ate:null}`. Ausência de dados mantém os pagamentos bloqueados. Se houver vários períodos, passar também `periodos`. A autorização final, a validade, o valor e a elegibilidade para reembolso são do servidor.
* `sandbox.executar` recebe o pedido tipado. Resolver depois da confirmação e atualização da conta. Rejeitar em caso de falha. Conferir o ambiente, preço, versão das condições e idempotência no servidor. Não incluir segredos no cliente. `pagamentos`, `emitente` e `pagador` alimentam os recibos.
* `aceitarTermos` registra a versão na conta. `cookies` aplica ou revoga a escolha opcional. Não iniciar medição antes do aceite. `atualizar` permite consultar novamente os dados.
* A cota usa a leitura e a autorização existentes em `src/treino/cota.ts`, independentes do adaptador novo. A interface só exibe o saldo. Não chamar a autorização uma segunda vez.

## Controles e pontos de montagem

| Controle | Onde plugar | Comportamento |
| --- | --- | --- |
| Indicar | `#/indicar` | Link pessoal, totais, limite, cortesia, lista e andamento quando informados. |
| ConviteRecebido | `#/convite/CODIGO` | Validação pública, guarda por 30 dias e retorno do cadastro. |
| AplicarConvite | AvisosConta | Aplica no login, preserva em falha e reúne tentativas simultâneas. |
| SecaoIndique | Início ou painel de conta | Copiar, compartilhar pelo aparelho ou abrir WhatsApp. |
| ConviteCompartilhar | Início, via AvisosConta | Espera inicial, dispensa por gesto no celular e pausas de 7 ou 90 dias. |
| ConviteDiario | AvisosConta | Cinco minutos de uso, nova exibição após uma hora ativa, pausa de 30 dias ao compartilhar e rotas protegidas. |
| Presente | `#/presente` | Campanha, contagem, resgate, código, validade e convite aos colegas. |
| Assinatura | `#/assinatura` | Planos e preços da configuração de vendas, Pix ou cartão, aceite e confirmação de teste. |
| CondicoesAssinatura | `#/condicoes-assinatura` | Reexporta a página atual. Manter a rota existente. |
| DetalhesAssinatura | `#/detalhes-assinatura` | Plano, acesso, renovação, desistência, reembolso, recibos e contato. |
| AmpliarPlano | Assinatura e detalhes | Períodos maiores elegíveis, preservando o período pago. |
| AvisoVencimento | AvisosConta | Aviso nos últimos sete dias do Pix e lembrete no dia final, com dispensa diária. |
| RenovacaoPix | Assinatura e detalhes | Janela, fim vigente, próxima validade e bloqueio por recusa do servidor. |
| Recibos | Detalhes | Histórico e impressão individual de pagamento válido com emitente. |
| ResumoAssinatura | Painel, assinatura e detalhes | Situação, meio, renovação, cortesia e atualização. |
| CaixasAssinante | Início, dentro do provedor | Atalhos e espaços para os componentes de cronograma, temas e jornada do destino. |
| Conta | `#/painel-conta` | Busca e atalhos para as seções de Minha Página. Login continua em `#/conta`. |
| CompletarPerfil | App | Reexporta o fluxo atual, já montado. |
| AvisoTermos | AvisosConta e painel | Aceite versionado e adiamento só na aba. |
| AvisoCookies | AvisosConta | Escolha local e reabertura pelo painel. |
| BackupProgresso | Área de dados | Reexporta Backup com as mesmas props de exportação, validação e restauração. |
| Apoio | `#/apoio` | Links para Sobre, Contato e dados. Sobre, Contato e NaoEncontrada também são reexportados. |
| AcoesDeEmail | Suporte, junto ao relato | Copiar, Gmail e aplicativo local. Endereço reservado desativa o envio. |
| LimiteRespostas, AvisoLimite e PainelLimite | Treino ou flashcards | Saldo, falha, esgotamento e retorno. Manter usarCota e SaldoCota já existentes. |
| DiaCumprido | Fim do treino | Contagem e acesso aos erros e ao desempenho. |
| ConviteLimiteDoDia | AvisosConta | Um aviso por liberação da cota. |
| AvisoBloqueioDiario | AvisosConta | Faixa recolhível e botão compacto com relógio e revalidação. |

## Conferência e pendências

O teste local usa `npx vitest run src/orto/conta/regras.test.ts --maxWorkers=2 --pool=threads`. O contraste mínimo calculado nas cores do módulo é 6,25 para 1 no tema claro e 10,54 para 1 no escuro. Os controles têm mínimo de 44 px e o módulo não adiciona animações.

Faltam a montagem fora da pasta, os serviços remotos e a validação visual em navegador. O painel de assinante aceita as vistas reais de estudo por props e usa atalhos enquanto elas não forem fornecidas. As cenas ilustradas do projeto de origem não foram portadas. Para uma versão ilustrada, faltam as artes do Banco com convite e com presente fechado e aberto.
