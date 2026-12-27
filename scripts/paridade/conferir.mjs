import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { doador, doadores, destino, raiz } from './fontes.mjs'
import { extrair } from './extrair.mjs'
import { classes, codigoSaida, comparar, pendente } from './comparar.mjs'

function inventario(sigla, arquivos) {
  const eventos = []
  for (const [arquivo, fonte] of arquivos) eventos.push(...extrair(sigla, arquivo, fonte))
  if (!eventos.length || new Set(eventos.map(e => e.id)).size !== eventos.length)
    throw Error('Inventário vazio ou IDs duplicados em ' + sigla)
  return eventos
}

const atual = inventario('D', destino())
if (process.argv[2] === '--destino') {
  const filtro = process.argv[3] ?? ''
  const encontrados = atual.filter(e => e.arquivo.includes(filtro))
  for (const e of encontrados)
    console.log(e.id, e.arquivo + ':' + e.linha + ':' + e.coluna, e.tipo, e.detalhe)
  process.exit(encontrados.length ? 0 : 1)
}
const revisoes = JSON.parse(readFileSync(new URL('revisoes.json', import.meta.url), 'utf8'))
const linhas = Object.keys(doadores).flatMap(s => comparar(inventario(s, doador(s)), atual, revisoes))
const colunas = ['ID', 'Origem', 'Tipo', 'Detalhe', 'Arquivo', 'Linha', 'Coluna', 'Classificação',
  'Destino', 'Linha destino', 'Coluna destino', 'ID destino', 'Evidência']
const dados = linhas.map(l => [l.id, l.origem, l.tipo, l.detalhe, l.arquivo, l.linha, l.coluna, l.estado,
  l.alvo?.arquivo ?? '', l.alvo?.linha ?? '', l.alvo?.coluna ?? '', l.alvo?.id ?? '', l.motivo])
const pasta = join(raiz, 'docs/paridade')
mkdirSync(pasta, { recursive: true })
const csv = campo => '"' + String(campo).replaceAll('"', '""') + '"'
writeFileSync(join(pasta, 'inventario.csv'), [colunas, ...dados].map(l => l.map(csv).join(',')).join('\r\n') + '\r\n')
const modelo = readFileSync(new URL('modelo.html', import.meta.url), 'utf8')
writeFileSync(join(pasta, 'index.html'), modelo.replace('/*DADOS*/', () => JSON.stringify(dados).replaceAll('<', '\\u003c')))

function contagem(nome, filtro) {
  const grupo = linhas.filter(filtro)
  return '| ' + [nome, ...['O', 'P'].map(s => grupo.filter(l => l.origem === s).length), grupo.length].join(' | ') + ' |'
}
const texto = [
  '# Inventário de paridade',
  '', '[Painel local](paridade/index.html) · [CSV em UTF-8](paridade/inventario.csv)', '',
  ...Object.entries(doadores).map(([s, [, hash]]) => '- ' + s + ' em ' + hash),
  '', '| Classificação | O | P | Total |', '|---|---:|---:|---:|',
  ...[...classes, pendente].map(c => contagem(c, l => l.estado === c)), contagem('Total', () => true),
  '', '| Tipo | O | P | Total |', '|---|---:|---:|---:|',
  ...[...new Set(linhas.map(l => l.tipo))].sort().map(t => contagem(t, l => l.tipo === t)),
  '', 'Cada ocorrência conta separadamente, inclusive controles, ações e rótulos do mesmo elemento. Igual indica coincidência estática do trecho, sem garantia de execução ou de acesso à tela. Movido exige trecho único e escopo nomeado. Adaptado reconhece troca de prefixo ou revisão manual.',
  '', 'A leitura cobre código de src, nucleo, planejador, public e index.html, sem testes, amostras ou bibliotecas minificadas. Expressões dinâmicas, componentes indiretos e HTML podem escapar à análise. Textos fora do vocabulário de interface aparecem como identificadores.',
  '', 'Execute \u0060node scripts/paridade/conferir.mjs\u0060 para atualizar. Pendências retornam código 1. Em \u0060scripts/paridade/revisoes.json\u0060 use o ID de origem como chave e os campos \u0060estado\u0060 e \u0060destino\u0060 (ID D) após verificar a implementação. Apenas ausência confirmada dispensa destino. Mecanismo sem conteúdo exige revisão.',
  '', 'Para localizar IDs do destino por arquivo, use \u0060node scripts/paridade/conferir.mjs --destino src/App.tsx\u0060.',
  '',
].join('\n')
writeFileSync(join(raiz, 'docs/paridade.md'), texto)
console.log(texto)
process.exitCode = codigoSaida(linhas)
