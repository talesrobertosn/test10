import { spawnSync } from 'node:child_process'
import { closeSync, openSync, readFileSync, readdirSync, unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, resolve } from 'node:path'

export const raiz = fileURLToPath(new URL('../../', import.meta.url))
export const doadores = {
  O: ['C:/Users/tales_zh0ni7/ortoquestoes', '451ff75aba580581e4d9bbff5ea3dbd9792936ce'],
  P: ['C:/Users/tales_zh0ni7/PedQuestoes/pediatriaquest', 'f50de70f79994e916150e7b7f516c60ebf67adea'],
}
const entradas = ['src', 'nucleo', 'planejador', 'public', 'index.html']
const ignorar = /(^|\/)(?:\.|testes?\/|__tests__\/|node_modules\/|vendor\/|amostras\/|draco\/|credencia|secrets?\/)|\.(?:spec|test|d|min)\.[^.]+$/i
const codigo = caminho => !ignorar.test(caminho) && /\.(?:[cm]?[jt]sx?|html)$/i.test(caminho)

// Com descritor local também funciona em ambientes Windows sem pipes de subprocesso.
function git(repo, argumentos) {
  const temporario = join(raiz, 'scripts/paridade/.leitura-' + process.pid)
  const fd = openSync(temporario, 'wx+', 0o600)
  try {
    const r = spawnSync('git', ['-C', repo, ...argumentos], {
      stdio: ['ignore', fd, 'inherit'], windowsHide: true,
    })
    if (r.error) throw r.error
    if (r.status !== 0) throw Error('Falha em git ' + argumentos[0])
    return readFileSync(temporario)
  } finally {
    closeSync(fd)
    unlinkSync(temporario)
  }
}

export function* doador(sigla) {
  const [repo, commit] = doadores[sigla]
  const arvore = git(repo, ['ls-tree', '-rlz', commit, '--', ...entradas])
  const arquivos = []
  for (const linha of arvore.toString().split('\0').filter(Boolean)) {
    const [meta, caminho] = linha.split('\t')
    const [modo, tipo, hash, tamanho] = meta.split(/\s+/)
    if (tipo === 'blob' && modo.startsWith('100') && codigo(caminho))
      arquivos.push({ caminho, hash, tamanho: Number(tamanho) })
  }
  // show concatena os blobs crus. Os tamanhos vêm da mesma árvore, em bytes.
  for (let i = 0; i < arquivos.length; i += 100) {
    const lote = arquivos.slice(i, i + 100)
    const hashes = [...new Set(lote.map(a => a.hash))]
    const bytes = git(repo, ['show', '--no-textconv', ...hashes])
    const textos = new Map()
    let inicio = 0
    for (const { hash, tamanho } of lote) {
      if (textos.has(hash)) continue
      textos.set(hash, bytes.toString('utf8', inicio, inicio + tamanho))
      inicio += tamanho
    }
    if (inicio !== bytes.length) throw Error('Lote incompleto em ' + sigla)
    for (const { caminho, hash } of lote) yield [caminho, textos.get(hash)]
  }
}

export function* destino(pasta = '') {
  for (const item of readdirSync(resolve(raiz, pasta), { withFileTypes: true })) {
    if (!pasta && !entradas.includes(item.name)) continue
    const caminho = pasta ? pasta + '/' + item.name : item.name
    if (item.isDirectory() && !ignorar.test(caminho + '/')) yield* destino(caminho)
    if (item.isFile() && codigo(caminho)) yield [caminho, readFileSync(join(raiz, caminho), 'utf8')]
  }
}
