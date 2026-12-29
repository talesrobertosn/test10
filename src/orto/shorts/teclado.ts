type Tecla=Pick<KeyboardEvent,'key'|'ctrlKey'|'metaKey'|'altKey'|'defaultPrevented'|'isComposing'|'target'>
/** O que não é atalho dos Shorts: combinações do sistema, texto em composição e Espaço sobre um controle em foco. */
export function atalhoIgnorado(e:Tecla){
  if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return true
  return e.key===' '&&!!(e.target as Element|null)?.closest?.('button:not(:disabled),a[href],summary,select,[role="button"]')
}
