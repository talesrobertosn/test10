import {Indisponivel,usarRpc,Busca,Selo,Metrica,Painel,Estado,Carregando,inteiro,dataHora,data,haQuanto} from "./apoio";
import { useState } from 'react'

export interface Resgate { id_usuario: string | null; nome: string | null; email: string | null; codigo: string; resgatado_em: string; acesso_ate: string | null; conta_nova: boolean; assinante: boolean; questoes_depois: number }
interface Dados { agora: string; abre_em: string; fecha_em: string; dias: number; ativo: boolean; contas: number; resgates: Resgate[] }

export default function PresenteNatalAdmin() {
  const q = usarRpc<Dados>('presentes_natal_admin', 60_000)
  const [busca, definirBusca] = useState('')
  if (q.erro) return <Indisponivel tentar={q.recarregar} />
  if (!q.dados) return <Carregando linhas={5} />
  const d = q.dados, r = d.resgates, agora = Date.parse(d.agora)
  const assinantes = r.filter((x) => x.assinante).length, novas = r.filter((x) => x.conta_nova).length
  const estudaram = r.filter((x) => x.questoes_depois > 0).length
  const antes = agora < Date.parse(d.abre_em), acabou = !d.ativo || agora >= Date.parse(d.fecha_em)
  const termo = busca.trim().toLocaleLowerCase('pt-BR')
  const linhas = termo ? r.filter((x) => `${x.nome ?? ''} ${x.email ?? ''} ${x.codigo}`.toLocaleLowerCase('pt-BR').includes(termo)) : r

  return <div className="a3-pilha a3-pilha--larga">
    <Selo tom={antes ? 'aviso' : acabou ? 'neutro' : 'ok'}>{antes ? `Abre em ${dataHora(d.abre_em)}` : acabou ? 'Encerrado' : `Aberto até ${dataHora(d.fecha_em)}`}</Selo>
    <section className="a3-painel"><div className="a3-faixa-metricas" style={{ '--colunas': 4 } as React.CSSProperties}>
      <Metrica rotulo="Códigos ativados" valor={inteiro(r.length)} nota={`${d.contas ? (r.length/d.contas).toLocaleString('pt-BR',{style:'percent',maximumFractionDigits:1}) : 'Sem proporção'} das ${inteiro(d.contas)} contas confirmadas`} />
      <Metrica rotulo="Sem assinatura" valor={inteiro(r.length - assinantes)} nota={`${inteiro(assinantes)} já assinavam`} />
      <Metrica rotulo="Contas novas" valor={inteiro(novas)} nota="criadas a partir da véspera" />
      <Metrica rotulo="Estudaram depois" valor={inteiro(estudaram)} nota="ao menos uma questão após abrir" />
    </div></section>
    <Painel titulo="Quem ativou" descricao="Do resgate mais recente ao mais antigo. Atualiza a cada minuto."
      acoes={r.length > 0 ? <Busca valor={busca} mudar={definirBusca} rotulo="Buscar pessoa ou código" /> : undefined}>
      {!r.length ? <Estado titulo="Ninguém abriu ainda" texto={antes ? `O resgate começa em ${dataHora(d.abre_em)}.` : 'Assim que alguém abrir o presente, aparece aqui.'} />
        : !linhas.length ? <Estado titulo="Nada com essa busca" texto="Tente outro nome, e-mail ou código." />
          : <div style={{ overflowX: 'auto' }}><table className="a3-tabela"><thead><tr><th>Pessoa</th><th>Código</th><th>Abriu</th><th>Acesso até</th><th>Questões depois</th></tr></thead>
            <tbody>{linhas.map((x) => <tr key={x.codigo}>
              <td>{x.nome ?? x.email ?? 'Conta excluída'} {x.assinante && <Selo tom="ok">Assinante</Selo>} {x.conta_nova && <Selo tom="marca">Conta nova</Selo>}{x.nome && x.email && <><br /><small className="pn-mudo">{x.email}</small></>}</td>
              <td style={{ whiteSpace: 'nowrap' }}>{x.codigo}</td>
              <td title={dataHora(x.resgatado_em)}>{haQuanto(x.resgatado_em)}</td>
              <td>{x.acesso_ate ? data(x.acesso_ate) : 'Sem prazo'}</td>
              <td className="num">{inteiro(x.questoes_depois)}</td>
            </tr>)}</tbody></table></div>}
    </Painel>
  </div>
}
