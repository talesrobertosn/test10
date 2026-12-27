import {Indisponivel,usarRpc,Ranking,Selo,Metrica,Painel,Estado,Carregando,inteiro,haQuanto} from "./apoio";
interface ItemIndice {id:string;nome:string;gratis:boolean;rota?:string}
const classificacoesEmDestaque=(em:string,agora:number)=>agora-Date.parse(em)<12*3600000
import { useState } from 'react'

interface Vista { id_usuario: string; usuario: string | null; classificacao: string; primeira_em: string; vista_em: string; vezes: number; assinante: boolean }
const DIA = 86_400_000

export default function ClassificacoesAdmin() {
  const q = usarRpc<Vista[]>('classificacoes_vistas_admin', 300_000)
  const catalogo = usarRpc<ItemIndice[]>('classificacoes_indice_admin')
  const indice = new Map(catalogo.dados?.map(c=>[c.id,c]))
  const [filtro, definirFiltro] = useState<string | null>(null)
  if (q.erro) return <Indisponivel tentar={q.recarregar} />
  if (!q.dados) return <Carregando linhas={5} />
  const dados = q.dados
  const agora = Date.now()
  const nome = (id: string) => indice.get(id)?.nome ?? id
  const pessoas = new Set(dados.map((x) => x.id_usuario))
  const assinantes = new Set(dados.filter((x) => x.assinante).map((x) => x.id_usuario))
  const recentes = new Set(dados.filter((x) => classificacoesEmDestaque(x.vista_em, agora)).map((x) => x.id_usuario))
  const semana = new Set(dados.filter((x) => agora - Date.parse(x.vista_em) < 7 * DIA).map((x) => x.id_usuario))
  const aberturas = dados.reduce((s, x) => s + x.vezes, 0)
  const porClassificacao = [...dados.reduce((m, x) => {
    const a = m.get(x.classificacao) ?? { pessoas: 0, vezes: 0 }
    m.set(x.classificacao, { pessoas: a.pessoas + 1, vezes: a.vezes + x.vezes })
    return m
  }, new Map<string, { pessoas: number; vezes: number }>())].sort((a, b) => b[1].pessoas - a[1].pessoas)
  const nuncaVistas = [...indice.values()].filter((c) => !porClassificacao.some(([id]) => id === c.id))
  const linhas = filtro ? dados.filter((x) => x.classificacao === filtro) : dados

  return <div className="a3-pilha a3-pilha--larga">
    <section className="a3-painel"><div className="a3-faixa-metricas" style={{ '--colunas': 4 } as React.CSSProperties}>
      <Metrica rotulo="Pessoas que abriram" valor={inteiro(pessoas.size)} nota={`${inteiro(assinantes.size)} assinantes`} />
      <Metrica rotulo="Nas últimas 12 h" valor={inteiro(recentes.size)} nota={`${inteiro(semana.size)} nos últimos 7 dias`} />
      <Metrica rotulo="Aberturas" valor={inteiro(aberturas)} nota="cada vez que alguém abre uma página" />
      <Metrica rotulo="Classificações vistas" valor={inteiro(porClassificacao.length)} nota={indice.size ? `de ${indice.size} no site` : 'sem total do catálogo'} />
    </div></section>
    {catalogo.erro&&<Estado titulo="Catálogo indisponível" texto="Não foi possível consultar os nomes e as classificações sem visitas."/>}
    <Painel titulo="Mais vistas" descricao="Pessoas diferentes por classificação (toque para filtrar a lista de baixo)">
      {porClassificacao.length
        ? <div className="a3-grade a3-grade--12" style={{ alignItems: 'start' }}>
          <div style={{ gridColumn: 'span 7' }}><Ranking itens={porClassificacao.slice(0, 20).map(([id, v]) => ({ nome: nome(id), valor: v.pessoas, detalhe: `${inteiro(v.vezes)} aberturas${indice.get(id)?.gratis ? ' · grátis' : ''}` }))} /></div>
          <div style={{ gridColumn: 'span 5', display: 'flex', flexWrap: 'wrap', gap: 6, alignContent: 'start' }}>
            <button type="button" className={`pn-botao${filtro ? ' contorno' : ''}`} aria-pressed={!filtro} onClick={() => definirFiltro(null)}>Todas</button>
            {porClassificacao.map(([id]) => <button key={id} type="button" className={`pn-botao${filtro === id ? '' : ' contorno'}`} aria-pressed={filtro === id} onClick={() => definirFiltro(id)}>{nome(id)}</button>)}
            {nuncaVistas.length > 0 && <p className="pn-mudo" style={{ width: '100%' }}>Ninguém abriu ainda: {nuncaVistas.map((c) => c.nome).join(', ')}.</p>}
          </div>
        </div>
        : <Estado titulo="Ninguém abriu uma classificação ainda" texto="Aparece aqui quem abre uma classificação estando com conta." />}
    </Painel>
    <Painel titulo={filtro ? `Quem viu ${nome(filtro)}` : 'Quem viu'} descricao="Da abertura mais recente à mais antiga. Em destaque, as visitas das últimas 12 h.">
      {linhas.length > 0 && <table className="a3-tabela"><thead><tr><th>Pessoa</th><th>Classificação</th><th>Última vez</th><th>Vezes</th><th>Primeira vez</th></tr></thead>
        <tbody>{linhas.slice(0, 500).map((x) => <tr key={`${x.id_usuario}-${x.classificacao}`} className={classificacoesEmDestaque(x.vista_em, agora) ? 'a3-classificacoes' : undefined}>
          <td>{x.usuario ?? 'sem e-mail'} {x.assinante && <Selo tom="ok">Assinante</Selo>}</td>
          <td>{indice.get(x.classificacao)?.rota?.startsWith("#/")?<a href={indice.get(x.classificacao)?.rota}>{nome(x.classificacao)}</a>:nome(x.classificacao)}</td>
          <td>{classificacoesEmDestaque(x.vista_em, agora) ? <span className="a3-tag a3-tag--classificacoes">{haQuanto(x.vista_em)}</span> : <span className="pn-mudo">{haQuanto(x.vista_em)}</span>}</td>
          <td className="num">{inteiro(x.vezes)}</td>
          <td className="pn-mudo">{haQuanto(x.primeira_em)}</td>
        </tr>)}</tbody></table>}
    </Painel>
  </div>
}
