export const pendente = 'faltando ou não verificado'
export const classes = ['igual', 'adaptado', 'movido', 'mecanismo sem conteúdo', 'faltando']
export const codigoSaida = linhas => !linhas.length || linhas.some(l => !classes.includes(l.estado)) ? 1 : 0

function indice(eventos, chave) {
  const mapa = new Map()
  for (const e of eventos) {
    const k = chave(e)
    if (!mapa.has(k)) mapa.set(k, [])
    mapa.get(k).push(e)
  }
  return mapa
}

// Para revisões humanas, vincular os IDs de ambos os lados. Uma alteração
// do trecho invalida a revisão. Ausência confirmada exige nova conferência.
export function comparar(base, destino, revisoes = {}) {
  const locais = e => e.arquivo + ':' + e.chave
  const adaptados = e => e.arquivo + ':' + e.adaptada
  const original = indice(base, locais)
  const local = indice(destino, locais)
  const adaptada = indice(destino.filter(e => e.chave === e.adaptada), adaptados)
  const prefixos = indice(base, adaptados)
  const global = indice(destino, e => e.chave)
  const ocorrencias = indice(base, e => e.chave)
  const porId = new Map(destino.map(e => [e.id, e]))
  const usados = new Set()
  const linhas = base.map(e => ({ ...e, estado: pendente, motivo: 'sem correspondência segura' }))
  function associar(linha, alvo, estado, motivo) {
    if (alvo && usados.has(alvo.id)) return
    if (alvo) usados.add(alvo.id)
    Object.assign(linha, { alvo, estado, motivo })
  }
  for (const l of linhas) {
    const revisao = revisoes[l.id]
    if (revisao) {
      const alvo = porId.get(revisao.destino)
      if (revisao.estado === 'faltando' && !global.has(l.chave) && !adaptada.has(adaptados(l)))
        associar(l, null, 'faltando', 'ausência revisada')
      else if (alvo?.tipo === l.tipo && ['adaptado', 'movido', 'mecanismo sem conteúdo'].includes(revisao.estado))
        associar(l, alvo, revisao.estado, 'revisão por ID')
      else l.motivo = 'revisão desatualizada'
      continue
    }
    const candidatos = local.get(locais(l))
    if (candidatos?.length === original.get(locais(l)).length)
      associar(l, candidatos[l.n - 1], 'igual', 'mesmo arquivo, escopo e trecho')
    else if (candidatos) l.motivo = 'quantidade de repetições mudou'
  }
  for (const l of linhas) {
    if (l.alvo || revisoes[l.id] || local.has(locais(l))) continue
    const candidatos = adaptada.get(adaptados(l))
    const outros = global.get(l.chave)
    if (candidatos?.length === 1 && prefixos.get(adaptados(l)).length === 1)
      associar(l, candidatos[0], 'adaptado', 'prefixo de armazenamento')
    else if (l.escopo && outros?.length === 1 && ocorrencias.get(l.chave).length === 1)
      associar(l, outros[0], 'movido', 'trecho único no mesmo escopo')
    else if (outros || candidatos) l.motivo = 'correspondência ambígua'
  }
  return linhas
}
