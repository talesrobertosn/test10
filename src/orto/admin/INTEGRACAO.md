# Integração do painel

As alterações abaixo ficam fora da pasta autorizada. Aplicar em conjunto.

## Registro e navegação

Em `src/admin/rotas.ts`, importar e inserir o espalhamento imediatamente antes de `] as const;` de partes, com vírgula no fim do item supabase.

```ts
import {modulosOrto} from "../orto/admin/rotas";
```
```ts
  ...modulosOrto
```

Em `src/admin/Tela.tsx`, importar e acrescentar ao final do switch.

```tsx
import {TelaOrto} from "../orto/admin/TelaOrto";
```
```tsx
    default:return <TelaOrto parte={parte} versao={versao}/>;
```

Em `src/rota.ts`, importar e substituir a definição de ler. A consulta original é convertida antes da primeira leitura e em hashchange, sem empilhar outra entrada no histórico.

```ts
import {atualizarLinkAdmin} from "./orto/admin/rotas";
const ler = (): string[] => {
  atualizarLinkAdmin();
  return partes()[0].split("/").filter(Boolean).map(decodificar);
};
```

Em `src/App.tsx`, junto da definição de Emails e no lugar de `if(primeiro==="emails")return <Emails/>;`, respectivamente.

```tsx
const EmailsAntigos=lazy(()=>import("./orto/admin/Emails"));
```
```tsx
  if(primeiro==="emails"){
    const q=lerConsulta();
    return !q.has("c")&&(q.has("u")||q.has("t"))?<EmailsAntigos key={q.toString()}/>:<Emails/>;
  }
```

## Filtros em src/admin/modulos

Nos seis arquivos abaixo, importar

```ts
import {filtrosAdmin} from "../../orto/admin/rotas";
```

| Arquivo | Substituir | Por |
|---|---|---|
| ListaAssinantes.tsx | `useState<keyof typeof grupos>("vigentes")` | `useState<keyof typeof grupos>(()=>filtrosAdmin().grupo)` |
| Pessoas.tsx | `[planos,filtrarPlanos]=useState(false)` | `[planos,filtrarPlanos]=useState(()=>filtrosAdmin().planos)` |
| Triagem.tsx | `useState<Fila>("relatos")` | `useState<Fila>(()=>filtrosAdmin().fila)` |
| Agora.tsx | `useState<"7"\|"14"\|"30">("14")` | `useState<"7"\|"14"\|"30"\|"90">(()=>{const p=filtrosAdmin().periodo;return p&&p!=="0"?p:"14"})` |
| Agora.tsx | `["14","14 dias"],["30","30 dias"]` | `["14","14 dias"],["30","30 dias"],["90","90 dias"]` |
| CrescimentoCorpo.tsx | `useState<"30"\|"90">("30")` | `useState<"0"\|"7"\|"30"\|"90">(()=>filtrosAdmin().periodo??"30")` |
| CrescimentoCorpo.tsx | `rotulo="Janela do estudo" valor={janela} mudar={mudar} opcoes={[[` | `rotulo="Janela do estudo" valor={janela} mudar={mudar} opcoes={[["0","Desde sempre"],["7","7 dias"],[` |
| ResumoFinanceiro.tsx | `escala==="dia"?30:escala==="semana"?12` | `escala==="dia"?(Number(filtrosAdmin().periodo)||30):escala==="semana"?12` |

Em `src/admin/Casca.tsx` trocar `<Tela parte={parte}` por `<Tela key={location.hash.split("?")[1]??""} parte={parte}` para reiniciar os filtros mesmo ao seguir outro favorito da mesma aba.

## Controles adicionais

Em `src/admin/modulos/Ficha.tsx` importar `import {ExcluirConta,ReprocessarAviso} from "../../orto/admin/Complementos";`. Para os comandos abaixo o servidor deve conferir a autorização administrativa. A função excluir-conta requer email, id_usuario e solicitacao_confirmada e deve confirmar ok e excluida.

| Substituir | Por |
|---|---|
| `<Acoes f={f} feito={reler}/>` | `<Acoes f={f} feito={reler}/><ExcluirConta key={f.conta.id} id={f.conta.id} email={f.conta.email}/>` |
| `x.erro??x.situacao] as [string,ReactNode]` | `<>{x.erro??x.situacao}{(x.erro\|\|x.situacao==="erro")&&<ReprocessarAviso id={x.id} feito={feito}/>}</>] as [string,ReactNode]` |

Em `src/admin/Tela.tsx` importar `import {Exclusividade} from "../orto/admin/Complementos";` e trocar o caso ajustes por

```tsx
    case "ajustes":return <><AcessoPagamentos parte={parte}/><Exclusividade key={versao}/></>;
```

Em `src/admin/modulos/AcoesFicha.tsx` importar `import {DiasCortesia} from "../../orto/admin/Complementos";` e incluir antes do campo Vale até o fim do dia

```tsx
      {!sem&&<DiasCortesia base={base} escolher={escolher}/>}
```

Em `src/admin/modulos/Cartas.tsx` importar `import {usarSelecaoCartas} from "../../orto/admin/Complementos";`. Em Candidatas, depois do estado de filtro e antes dos retornos condicionais

```tsx
  const selecao=usarSelecaoCartas(()=>pedir(false),()=>repetir(v=>v+1));
```

Trocar `CENARIOS.filter(c=>valem.some` por `CENARIOS.filter(c=>selecao.todos||valem.some` e a definição de vistos por

```tsx
  const vistos=(filtro==="todas"?valem:filtro==="puladas"?fora:valem.filter(x=>x.tipo===filtro)).filter(x=>selecao.combina(x.pessoa));
```

Inserir `{selecao.controles}` antes de `{vista.prontas.length>0&&<Escolha`. Usar `<Tabela key={filtro+vistos.length} rotulo="Candidatas"` na tabela. Trocar a chave local `"anestesio-cartas-puladas"` por `"anestesio:cartas-puladas"`.

## Dependências do servidor

As consultas usam o cliente já configurado e requerem autorização administrativa no servidor. Sem resposta não há simulação de atividade. Os nomes originais são presentes_natal_admin, listar_opinioes_flashcards_admin, shorts_painel_admin, shorts_pessoas_admin, videos_avisos_admin, classificacoes_vistas_admin e admin_seguranca_resumo. Os controles usam obter_config_premium_admin, definir_config_premium_admin, admin_bloquear_conteudo, admin_definir_limite_conteudo, admin_definir_config_cofre e admin_identificar_marca. O descadastro antigo requer a função pública enviar-email com ação descadastrar.

Dois contratos adicionais propostos porque o destino não tem o catálogo de O nem seus caminhos públicos. Nenhum desses contratos foi instalado.

```ts
// retorno de classificacoes_indice_admin
type Indice = Array<{id:string;nome:string;gratis:boolean;rota?:string}>;
// campo opcional na resposta de admin_seguranca_resumo
type Exposicao = {exposicao?:Array<{nome:string;endereco:string;situacao:"aberto"|"protegido"|"indisponivel";publico?:boolean}>};
```

A rota do índice deve começar por #/. O quadro de acesso público exibe o relatório do servidor. O botão Atualizar consulta novamente esse relatório. A checagem dos endereços específicos de O pelo navegador não foi migrada.
