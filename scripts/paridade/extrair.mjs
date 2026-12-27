import ts from 'typescript'
import { createHash } from 'node:crypto'

const resumo = texto => createHash('sha256').update(texto).digest('hex').slice(0, 20)
const normalizar = texto => texto.replace(/\r\n/g, '\n')
const adaptar = texto => texto.replace(/\b(?:pedquestoes|ped|ortoquestoes|orto):/gi, 'anestesio:')
const segmento = /^(?:primeiro|segundo|terceiro|rota|parte|pagina|aba|caminho|segmentos|secao|tela)(?:\??\.?(\[\d\]))?$/
const acessivel = /^(?:aria-(?:label|labelledby|description|describedby|valuetext|roledescription)|alt|title|placeholder)$/i
const seguro = /^(?:abrir|fechar|voltar|avançar|próxim[ao]|anterior|buscar|busca|pesquisar|filtrar|filtros|salvar|cancelar|limpar|menu|início|ajuda|continuar|editar|excluir|remover|adicionar|compartilhar|copiar|link|mais|menos|opções|pausar|retomar|enviar|confirmar|ver|todos|todas|detalhes|mostrar|ocultar|sair|entrar|conta|página|tema|escuro|claro|a|o|de|da|do|para|navegação|principal|conteúdo|selecionar|expandir|recolher|janela|diálogo|preferências|configurações|painel|treino|sessão|revisão|favoritos|favoritas|progresso|resultado|resultados|provas|cronograma|dados|hoje|lista|texto|tela|imagem|ampliar|reduzir|tamanho|fonte|mapa|tempo|atalhos|teclado|áudio|som|vídeo|título|senha|e-mail|nome)$/i

function rotulo(texto = '') {
  const valor = texto.trim().replace(/\s+/g, ' ')
  if (!valor) return 'dinâmico ou vazio'
  return valor.split(' ').every(p => seguro.test(p)) ? valor : 'texto protegido ' + resumo(valor)
}

function tecnico(valor) {
  return /^(?:#\/admin\?aba=)?[a-z0-9_/#:.-]{1,85}$/i.test(valor) && !/\/\/|[a-z0-9]{24}/i.test(valor)
    ? valor : 'dinâmico ou protegido ' + resumo(valor)
}

function interacao(nome) {
  if (/^key(?:up|down|press)|^beforeinput/.test(nome)) return 'atalho'
  if (/^(touch|pointer|mouse|wheel|swipe|drag|drop|dblclick|doubleclick|contextmenu|longpress)/.test(nome)) return 'gesto'
  if (/^(click|press|submit|change|input|toggle|select|reset)$/.test(nome)) return 'ação'
}

export function extrair(origem, arquivo, fonte) {
  const eventos = []
  const repeticoes = new Map()
  let escopo = ''
  const html = arquivo.endsWith('.html')
  function emitir(tipo, detalhe, pos, trecho, alvo = '') {
    const exato = normalizar(trecho)
    const assinatura = [tipo, alvo, escopo, exato].join('\0')
    const chave = resumo(assinatura)
    const n = (repeticoes.get(chave) ?? 0) + 1
    repeticoes.set(chave, n)
    const { line, character } = ts.getLineAndCharacterOfPosition(ast, pos)
    eventos.push({
      id: origem + '-' + resumo([arquivo, chave, n].join('\0')),
      origem, arquivo, linha: line + 1, coluna: character + 1, tipo, detalhe,
      chave, adaptada: tipo === 'armazenamento' ? resumo(adaptar(assinatura)) : chave, escopo, n,
    })
  }

  function analisar(texto, deslocamento, nome) {
    const arvore = ts.createSourceFile(nome, texto, ts.ScriptTarget.Latest, true)
    if (!html) ast = arvore
    const constantes = new Map()
    const literal = no => no && ts.isStringLiteralLike(no) ? no.text : undefined
    const valor = no => literal(no) ?? (no && ts.isIdentifier(no) ? constantes.get(no.text) : undefined)
    const bruto = no => no?.getText(arvore) ?? ''
    const pos = no => deslocamento + no.getStart(arvore)
    const registro = (tipo, detalhe, no, contexto = no, alvo) =>
      emitir(tipo, detalhe, pos(no), bruto(contexto), alvo)
    const rota = (no, caminho, contexto, classe = 'segmento') =>
      registro('rota', classe + ' ' + tecnico(caminho), no, contexto, classe)
    const admin = arquivo.endsWith('/admin/rotas.ts')
    const armazenamento = new Set(['usarArmazenado'])
    for (const no of arvore.statements) {
      if (ts.isVariableStatement(no)) {
        for (const d of no.declarationList.declarations)
          if (literal(d.initializer) != null) constantes.set(bruto(d.name), literal(d.initializer))
      }
      if (ts.isImportDeclaration(no) && /armazenamento$/.test(literal(no.moduleSpecifier))) {
        for (const item of no.importClause?.namedBindings?.elements ?? [])
          if (/^(ler|gravar|remover|apagar)/.test(item.name.text)) armazenamento.add(item.name.text)
      }
    }

    function visitar(no) {
      const anterior = escopo
      if (ts.isFunctionLike(no)) escopo = bruto(no.name) || (ts.isVariableDeclaration(no.parent) && bruto(no.parent.name)) || anterior
      if (ts.isJsxOpeningElement(no) || ts.isJsxSelfClosingElement(no)) {
        const tag = bruto(no.tagName)
        const attrs = new Map(no.attributes.properties.filter(ts.isJsxAttribute).map(a => [bruto(a.name), a]))
        const dado = a => a && (ts.isJsxExpression(a) ? a.expression : a)
        const attr = nome => valor(dado(attrs.get(nome)?.initializer))
        const elemento = ts.isJsxOpeningElement(no) ? no.parent : no
        const filhos = elemento.children ?? []
        const nome = attr('aria-label') ?? filhos.filter(ts.isJsxText).map(f => f.text).join(' ')
        const papel = attr('role') ?? ''
        let tipo
        if (/^(button|summary|Botao\w*|Button)$/.test(tag) || /^(button|tab|menuitem|switch)$/.test(papel)
            || tag === 'input' && /^(submit|button|reset|image)$/.test(attr('type'))) tipo = 'botão'
        else if (/^(a|area|Link|NavLink|LinkInterno)$/.test(tag) || papel === 'link' || attrs.has('href')) tipo = 'link'
        else if (/^(input|textarea|select|Campo\w*)$/.test(tag) || attrs.has('contentEditable') || /^(textbox|checkbox|radio|slider|combobox)$/.test(papel)) tipo = 'campo'
        if (tipo) registro(tipo, tag + ' · ' + rotulo(nome || attr('placeholder') || attr('title')), no, elemento, attr('href'))
        if (tag === 'label') registro('texto acessível', 'label · ' + rotulo(nome), no, elemento)
        for (const [nomeAttr, a] of attrs) {
          const v = attr(nomeAttr)
          if (acessivel.test(nomeAttr)) registro('texto acessível', nomeAttr + ' · ' + rotulo(v), a, no, nomeAttr + ':' + (v ?? ''))
          const evento = /^on[A-Z]/.test(nomeAttr) && interacao(nomeAttr.slice(2).toLowerCase())
          if (evento) registro(evento, nomeAttr, a, no, nomeAttr)
          if (nomeAttr === 'accessKey') registro('atalho', 'accessKey', a, no)
          if (nomeAttr === 'path' && tag.endsWith('Route')) rota(a, v ?? ':variavel', no, 'declaração')
        }
      }
      if (ts.isCaseClause(no)) {
        const seletor = bruto(no.parent.parent.expression)
        if (segmento.test(seletor)) rota(no, literal(no.expression) ?? (bruto(no.expression) === 'undefined' ? '/' : ':variavel'), no, seletor)
        if (/\.(key|code)$/.test(seletor)) registro('atalho', 'tecla ' + tecnico(literal(no.expression) ?? ':variavel'), no)
      }
      if (ts.isBinaryExpression(no) && /^(===?|!==?)$/.test(bruto(no.operatorToken))) {
        const [lado, v] = literal(no.left) != null ? [no.right, literal(no.left)] : [no.left, literal(no.right)]
        const nome = bruto(lado)
        const contexto = ts.isIfStatement(no.parent) || ts.isConditionalExpression(no.parent) ? no.parent : no
        if (v != null && segmento.test(nome)) rota(no, v, contexto, nome)
        if (v != null && /\.(key|code)$/.test(nome)) registro('atalho', 'tecla ' + tecnico(v), no)
      }
      if (ts.isPrefixUnaryExpression(no) && bruto(no) === '!primeiro' && arquivo.endsWith('/App.tsx')) rota(no, '/', no, 'primeiro')
      if (ts.isVariableDeclaration(no)) {
        const nome = bruto(no.name)
        if (nome === 'paginasDeEstudo' && no.initializer && ts.isArrayLiteralExpression(no.initializer))
          for (const item of no.initializer.elements) rota(item, literal(item) ?? ':variavel', item, nome)
        if (/^(CHAVE(_|$)|PREFIXO(_|$)|STORAGE_KEY|chaveLocal|chaveStorage)/.test(nome) && no.initializer && ts.isStringLiteralLike(no.initializer))
          registro('armazenamento', nome + ' · ' + tecnico(no.initializer.text), no)
      }
      if (admin && ts.isPropertyAssignment(no) && bruto(no.name) === 'id' && literal(no.initializer)
          && no.parent.properties.some(p => bruto(p.name) === 'pergunta'))
        rota(no, (origem === 'O' ? '#/admin?aba=' : '#/admin/') + literal(no.initializer), no, origem === 'O' ? 'aba' : 'admin')
      if (ts.isStringLiteralLike(no) || ts.isTemplateExpression(no)) {
        const v = ts.isTemplateExpression(no) ? no.head.text + ':variavel' : no.text
        if (v.startsWith('#/')) rota(no, v.split('?')[0], no.parent, 'referência')
      }
      if (ts.isElementAccessExpression(no) && /(?:local|session)Storage$/.test(bruto(no.expression))) {
        const nome = valor(no.argumentExpression) ?? bruto(no.argumentExpression)
        registro('armazenamento', 'índice · ' + tecnico(nome), no, no, nome)
      }
      if (ts.isCallExpression(no) || ts.isNewExpression(no)) {
        const fn = bruto(no.expression)
        const metodo = fn.split('.').pop()
        const [arg] = no.arguments ?? []
        const v = valor(arg)
        const alvo = v ?? bruto(arg)
        const chave = v != null ? tecnico(v) : 'expressão ' + tecnico(bruto(arg) || ':variavel')
        if (metodo === 'includes' && ts.isPropertyAccessExpression(no.expression)
            && ts.isArrayLiteralExpression(no.expression.expression)) {
          for (const item of no.expression.expression.elements) {
            const valorItem = literal(item)
            if (valorItem == null) continue
            if (segmento.test(bruto(arg))) registro('rota', bruto(arg) + ' ' + tecnico(valorItem), item, no, valorItem)
            if (/\.(key|code)$/.test(bruto(arg))) registro('atalho', 'tecla ' + tecnico(valorItem), item, no, valorItem)
          }
        }
        if (/^(navegar|irPara|navigate|linkPublico|rotaDe)$/.test(fn) && arg && !v?.startsWith('#/'))
          rota(no, v ?? ':variavel', no, fn)
        if (/^(getItem|setItem|removeItem)$/.test(metodo) || /(?:Storage|indexedDB)\.(_?clear|open|deleteDatabase)$/.test(fn) || armazenamento.has(fn))
          registro('armazenamento', metodo + ' · ' + chave, no, no, alvo)
        const wrapper = /^(chamarRpc(Publica|Conteudo)?|chamarFuncao(Publica)?|lerTabela|enviarImagemQuestao)$/.test(metodo)
          || metodo === 'publica' && arquivo.endsWith('/apiSimuladoNacional.ts')
          || metodo === 'chamar' && /\/(nacional\/|vendas\/|cota\.ts)/.test(arquivo)
        if (wrapper || /^(fetch|rpc|invoke|sendBeacon|WebSocket|EventSource|XMLHttpRequest|axios)$/.test(metodo)
            || /^(axios|api)\.(get|post|put|delete|patch)$/.test(fn)
            || /\.auth\.\w+$/.test(fn) || metodo === 'from' && fn !== 'Array.from' && (v || /supabase|cliente/.test(fn)))
          registro('servidor', metodo + ' · ' + (/\.auth\./.test(fn) || metodo === 'enviarImagemQuestao' ? 'alvo ' + resumo(alvo) : chave), no, no, alvo)
        if (metodo === 'addEventListener' && v && interacao(v)) registro(interacao(v), v, no)
        if (metodo === 'setAttribute' && v && acessivel.test(v)) registro('texto acessível', v + ' · ' + rotulo(valor(no.arguments[1])), no)
      }
      ts.forEachChild(no, visitar)
      escopo = anterior
    }
    visitar(arvore)
  }

  let ast
  if (!html) analisar(fonte, 0, arquivo)
  else {
    ast = ts.createSourceFile(arquivo, fonte, ts.ScriptTarget.Latest)
    for (const m of fonte.matchAll(/<!--[\s\S]*?-->|<script\b[^>]*>([\s\S]*?)<\/script>|<[a-z][\w-]*(?:"[^"]*"|'[^']*'|[^'">])*>/gi)) {
      if (m[0].startsWith('<!--')) continue
      if (m[1] !== undefined) {
        analisar(m[1], m.index + m[0].indexOf('>') + 1, 'interno.js')
        continue
      }
      const tag = m[0].match(/^<([\w-]+)/)[1].toLowerCase()
      const tipo = /^(input|select|textarea)$/.test(tag) ? 'campo' : tag === 'a' ? 'link' : /^(button|summary)$/.test(tag) ? 'botão' : null
      if (tipo) emitir(tipo, tag, m.index, m[0])
      for (const a of m[0].matchAll(/([\w-]+)\s*=\s*["']([^"']*)["']/g)) {
        const [, nome, v] = a
        if (acessivel.test(nome)) emitir('texto acessível', nome + ' · ' + rotulo(v), m.index + a.index, m[0], nome)
        if (v.startsWith('#/')) emitir('rota', 'referência ' + tecnico(v), m.index + a.index, m[0])
        if (nome.startsWith('on') && interacao(nome.slice(2))) emitir(interacao(nome.slice(2)), nome, m.index + a.index, m[0])
      }
    }
  }
  return eventos
}
