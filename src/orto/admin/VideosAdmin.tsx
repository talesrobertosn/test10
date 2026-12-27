import {Indisponivel,usarRpc,Ranking,Metrica,Painel,Estado,Carregando,inteiro,haQuanto} from "./apoio";
import {AREAS,liberado} from "../videoaulas/catalogo";

interface Pedido { fila: number; pedidos: number; ultimo: string | null }

export default function VideosAdmin() {
  const q = usarRpc<Pedido[]>('videos_avisos_admin')
  const itens = AREAS.flatMap((a) => a.aulas.map((x) => ({ ...x, area: a.nome })))
  if (q.erro) return <Indisponivel tentar={q.recarregar} />
  if (!q.dados) return <Carregando linhas={5} />
  const porFila = new Map(q.dados.map((x) => [x.fila, x]))
  const emBreve = itens.filter((x) => !liberado(x))
  const pedidosEmBreve = emBreve.map((x) => ({ x, d: porFila.get(x.fila) })).filter((y) => y.d && y.d.pedidos > 0).sort((a, b) => b.d!.pedidos - a.d!.pedidos)
  const total = q.dados.reduce((s, x) => s + x.pedidos, 0)
  const ultimo = q.dados.map((x) => x.ultimo).filter(Boolean).sort().pop()
  const prontos = itens.filter((x) => liberado(x))
  return <div className="a3-pilha a3-pilha--larga">
    <section className="a3-painel"><div className="a3-faixa-metricas" style={{ '--colunas': 3 } as React.CSSProperties}>
      <Metrica rotulo="Pedidos de aviso" valor={inteiro(total)} nota={ultimo ? `último ${haQuanto(ultimo)}` : 'nenhum ainda'} />
      <Metrica rotulo="Temas pedidos" valor={inteiro(pedidosEmBreve.length)} nota={`de ${emBreve.length} em breve`} />
      <Metrica rotulo="Vídeos no ar" valor={inteiro(prontos.length)} nota={prontos.map((x) => x.numero).filter(Boolean).join(', ') || '-'} />
    </div></section>
    {q.dados.some(x=>!itens.some(i=>i.fila===x.fila))&&<Painel titulo="Pedidos sem vídeo no catálogo"><Ranking itens={q.dados.filter(x=>!itens.some(i=>i.fila===x.fila)).map(x=>({nome:"Fila "+x.fila,valor:x.pedidos}))}/></Painel>}
    <Painel titulo="O que gravar primeiro" descricao="Vídeos em breve, pelo número de pessoas que pediram aviso (cada conta conta uma vez)">
      {!itens.length?<Estado titulo="Catálogo de vídeos indisponível"/>:pedidosEmBreve.length
        ? <Ranking itens={pedidosEmBreve.map(({ x, d }) => ({ nome: x.titulo, valor: d!.pedidos, detalhe: `${x.area} · fila ${x.fila}` }))} />
        : <Estado titulo="Ninguém pediu aviso ainda" texto="Os pedidos aparecem aqui quando alguém toca em “Avise-me” num tema em breve." />}
    </Painel>
  </div>
}
