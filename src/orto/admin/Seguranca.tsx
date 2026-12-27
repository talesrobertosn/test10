import {Indisponivel,usarRpc,chamarRpc,Faixa,Selo,Painel,Estado,Carregando,inteiro,haQuanto} from "./apoio";
const avisoRapido=(texto:string,_tipo?:string)=>window.alert(texto)
import { useEffect, useState } from 'react'

interface Limite { tipo: string; conta_hora: number; conta_dia: number; anonimo_dia: number; lote: number }
interface Maior {
  chave: string; total: number; recusas: number; hoje: number | null; pico_questoes_dia: number | null
  ultimo_em: string; ip: string | null; email: string | null; premium: boolean; bloqueado: boolean
}
interface Resumo {
  exposicao?: Array<{nome:string;endereco:string;situacao:"aberto"|"protegido"|"indisponivel";publico?:boolean}>
  cofre: Record<string, number>
  ultima_sincronizacao: string | null
  limites: Limite[]
  config: { anonimo_global_hora: number; marca_dagua: boolean }
  hoje: { entregas: number; recusas: number; contas: number; visitantes: number }
  maiores: Maior[]
  bloqueados: Array<{ chave: string; motivo: string | null; criado_em: string; email: string | null }>
}

const NOMES: Record<string, string> = { questao: 'Questões', comentario: 'Comentários', capitulo: 'Resumos', baralho: 'Baralhos de flashcards', resumao: 'Resumão' }

const quem = (m: { chave: string; email: string | null; ip?: string | null }) =>
  m.email ?? (m.chave.startsWith('ip:') ? `Visitante sem conta${m.ip ? ` (IP ${m.ip})` : ''}` : 'Conta sem e-mail')

export default function Seguranca() {
  const q = usarRpc<Resumo>('admin_seguranca_resumo')
  const r = q.dados && typeof q.dados === 'object' ? q.dados : null
  if(q.erro)return <Indisponivel tentar={q.recarregar}/>
  const bloquear = async (m: { chave: string; email: string | null; ip?: string | null }, bloquear: boolean) => {
    if (!window.confirm((bloquear?'Bloquear o acesso ao conteúdo de ':'Desbloquear o acesso ao conteúdo de ')+quem(m)+'?')) return
    try {
      await chamarRpc('admin_bloquear_conteudo', { p_chave: m.chave, p_motivo: 'Bloqueado no painel (consumo acima do normal)', p_bloquear: bloquear })
      avisoRapido(bloquear ? 'Bloqueado.' : 'Desbloqueado.')
      void q.recarregar()
    } catch { avisoRapido('Não deu para salvar agora.', 'erro') }
  }

  return <div className="a3-pilha a3-pilha--larga">
    <button className="pn-botao contorno" onClick={q.recarregar}>Atualizar</button>
    {!r ? (!q.erro && <Carregando linhas={4} />) : <>
      <Painel titulo="Acesso público" descricao="Resultado informado pelo servidor.">
        {r.exposicao?.length?<table className="a3-tabela"><thead><tr><th>Conteúdo</th><th>Endereço</th><th>Situação</th></tr></thead>
          <tbody>{r.exposicao.map(x=><tr key={x.endereco}><td>{x.nome}</td><td>{x.endereco}</td><td>{x.publico?"Público por decisão":x.situacao==="aberto"?"Aberto":x.situacao==="protegido"?"Protegido":"Sem resposta"}</td></tr>)}</tbody></table>
          :<Estado titulo="Verificação de acesso indisponível"/>}
      </Painel>
      <Painel titulo="Cofre" descricao={`Última sincronização: ${r.ultima_sincronizacao ? haQuanto(r.ultima_sincronizacao) : 'nunca'}.`}>
        <p>{Object.entries(r.cofre).map(([t, n]) => `${inteiro(n)} ${(NOMES[t] ?? t).toLowerCase()}`).join(' · ') || 'Sem itens.'}</p>
        <p className="pn-mudo">Hoje: {inteiro(r.hoje.entregas)} itens entregues a {inteiro(r.hoje.contas)} contas e {inteiro(r.hoje.visitantes)} visitantes; {inteiro(r.hoje.recusas)} pedidos barrados.</p>
      </Painel>

      <Painel titulo="Quem mais recebeu conteúdo (7 dias)" descricao="Consumo por conta e recusas no período.">
        {r.maiores.length === 0 ? <Estado titulo="Ninguém ainda" texto="Assim que o cofre estiver no ar, as entregas aparecem aqui." /> :
          <table className="a3-tabela"><thead><tr><th>Quem</th><th>7 dias</th><th>Hoje</th><th>Maior dia (questões)</th><th>Barrados</th><th>Última vez</th><th /></tr></thead>
            <tbody>{r.maiores.map((m) => {
              const suspeito = (m.pico_questoes_dia ?? 0) >= 500 || m.recusas > 0
              return <tr key={m.chave}>
                <td>{quem(m)} {m.premium && <Selo tom="ok">Assinante</Selo>} {m.bloqueado && <Selo tom="erro">Bloqueado</Selo>} {suspeito && !m.bloqueado && <Selo tom="aviso">Olhar</Selo>}</td>
                <td className="num">{inteiro(m.total)}</td><td className="num">{inteiro(m.hoje)}</td><td className="num">{inteiro(m.pico_questoes_dia)}</td>
                <td className="num">{inteiro(m.recusas)}</td><td className="pn-mudo">{haQuanto(m.ultimo_em)}</td>
                <td><button type="button" className="pn-botao contorno " onClick={() => void bloquear(m, !m.bloqueado)}>{m.bloqueado ? 'Desbloquear' : 'Bloquear'}</button></td>
              </tr>
            })}</tbody></table>}
      </Painel>

      <Limites resumo={r} recarregar={() => void q.recarregar()} />
      <Rastreador />

      {r.bloqueados.length > 0 && <Painel titulo="Bloqueados">
        <table className="a3-tabela"><thead><tr><th>Quem</th><th>Motivo</th><th>Desde</th><th /></tr></thead>
          <tbody>{r.bloqueados.map((b) => <tr key={b.chave}><td>{quem(b)}</td><td className="pn-mudo">{b.motivo}</td><td className="pn-mudo">{haQuanto(b.criado_em)}</td>
            <td><button type="button" className="pn-botao contorno " onClick={() => void bloquear(b, false)}>Desbloquear</button></td></tr>)}</tbody></table>
      </Painel>}
    </>}
  </div>
}

function Limites({ resumo, recarregar }: { resumo: Resumo; recarregar: () => void }) {
  const [rascunho, definir] = useState(resumo.limites)
  const [global, definirGlobal] = useState(resumo.config.anonimo_global_hora)
  const [salvando, definirSalvando] = useState(false)
  useEffect(() => { definir(resumo.limites); definirGlobal(resumo.config.anonimo_global_hora) }, [resumo])
  const mudar = (tipo: string, campo: 'conta_hora' | 'conta_dia' | 'anonimo_dia', valor: number) =>
    definir((l) => l.map((x) => (x.tipo === tipo ? { ...x, [campo]: Math.max(0, Math.min(100000, valor || 0)) } : x)))
  const salvar = async () => {
    definirSalvando(true)
    try {
      for (const l of rascunho) await chamarRpc('admin_definir_limite_conteudo', { p_tipo: l.tipo, p_conta_hora: l.conta_hora, p_conta_dia: l.conta_dia, p_anonimo_dia: l.anonimo_dia })
      await chamarRpc('admin_definir_config_cofre', { p_anonimo_global_hora: global, p_marca_dagua: resumo.config.marca_dagua })
      avisoRapido('Limites salvos.')
      recarregar()
    } catch { avisoRapido('Não deu para salvar agora.', 'erro') } finally { definirSalvando(false) }
  }
  const marca = async (v: boolean) => {
    try { await chamarRpc('admin_definir_config_cofre', { p_anonimo_global_hora: resumo.config.anonimo_global_hora, p_marca_dagua: v }); avisoRapido(v ? 'Marca invisível ligada.' : 'Marca invisível desligada.'); recarregar() }
    catch { avisoRapido('Não deu para salvar agora.', 'erro') }
  }
  const campo = (l: Limite, c: 'conta_hora' | 'conta_dia' | 'anonimo_dia') =>
    <input className="a3-entrada num" aria-label={(NOMES[l.tipo]??l.tipo)+" "+c.replaceAll("_"," ")} type="number" min={0} max={100000} value={l[c]} onChange={(e) => mudar(l.tipo, c, Number(e.target.value))} style={{ maxWidth: 110 }} />
  return <Painel titulo="Limites" descricao="Itens diferentes por pessoa. Repetir o mesmo item não conta. Administrador não tem limite."
    acoes={<button type="button" className="pn-botao " onClick={() => void salvar()} disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar limites'}</button>}>
    <table className="a3-tabela"><thead><tr><th>Conteúdo</th><th>Conta, por hora</th><th>Conta, por 24 h</th><th>Visitante sem conta, por 24 h</th></tr></thead>
      <tbody>{rascunho.map((l) => <tr key={l.tipo}><td>{NOMES[l.tipo] ?? l.tipo}</td><td>{campo(l, 'conta_hora')}</td><td>{campo(l, 'conta_dia')}</td><td>{campo(l, 'anonimo_dia')}</td></tr>)}</tbody></table>
    <label className="a3-campo" style={{ maxWidth: 360 }}><span>Teto de itens diferentes para todos os visitantes juntos, por hora (contra quem troca de IP)</span>
      <input className="a3-entrada num" type="number" min={0} value={global} onChange={(e) => definirGlobal(Math.max(0, Number(e.target.value) || 0))} /></label>
    <label><input type="checkbox" checked={resumo.config.marca_dagua} onChange={e=>void marca(e.target.checked)}/> Marca invisível nos comentários</label>
  </Painel>
}

function Rastreador() {
  const [texto, definirTexto] = useState('')
  const [resposta, definirResposta] = useState<{ achou: boolean; chave?: string; email?: string | null; bloqueado?: boolean } | null>(null)
  const [buscando, definirBuscando] = useState(false)
  const buscar = async () => {
    definirBuscando(true)
    try { definirResposta(await chamarRpc('admin_identificar_marca', { p_texto: texto })) }
    catch { avisoRapido('Não deu para consultar agora.', 'erro') } finally { definirBuscando(false) }
  }
  return <Painel titulo="De quem é este texto?" descricao="Cole um trecho copiado de outro site, de um PDF ou de um grupo (selecionando e copiando direto da página, não digitado).">
    <label className="a3-campo"><span>Trecho</span><textarea className="a3-entrada" rows={4} value={texto} onChange={(e) => definirTexto(e.target.value)} /></label>
    <button type="button" className="pn-botao " onClick={() => void buscar()} disabled={buscando || !texto.trim()}>{buscando ? 'Procurando…' : 'Procurar a marca'}</button>
    {resposta && (resposta.achou
      ? <Faixa tom="erro" titulo="Marca encontrada">Este texto saiu do site para {resposta.email ?? (resposta.chave?.startsWith('ip:') ? 'um visitante sem conta' : resposta.chave ?? 'uma conta removida')}{resposta.bloqueado ? ' (já bloqueado).' : '.'}</Faixa>
      : <Faixa tom="aviso" titulo="Sem marca">O trecho não tem a marca: foi digitado de novo, copiado antes da proteção ou de uma parte sem marca (só o conceito e a explicação da correta são marcados).</Faixa>)}
  </Painel>
}
