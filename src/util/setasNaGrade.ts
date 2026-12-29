/** Grade com uma só parada de Tab: as setas andam pelos itens, na largura de colunas que está na tela. */
export function vizinhoNaGrade(tecla:string,de:number,colunas:number,livres:boolean[]){
  const passo=tecla==="ArrowRight"?1:tecla==="ArrowLeft"?-1:tecla==="ArrowDown"?colunas:tecla==="ArrowUp"?-colunas:0;
  if(!passo)return -1;
  for(let i=de+passo;i>=0&&i<livres.length;i+=passo)if(livres[i])return i;
  return -1;
}

/** Para o onKeyDown da grade: leva o foco e devolve o botão escolhido. */
export function moverNaGrade(e:{key:string;target:EventTarget;currentTarget:HTMLElement;preventDefault():void}){
  if(!e.key.startsWith("Arrow"))return null;
  // As casas vazias do começo do mês contam como posição, para cima e baixo caírem na mesma coluna.
  const casas=[...e.currentTarget.children].map(c=>c.querySelector("button"));
  const de=casas.indexOf(e.target as HTMLButtonElement);
  if(de<0)return null;
  e.preventDefault();
  const colunas=getComputedStyle(e.currentTarget).gridTemplateColumns.split(" ").length;
  const alvo=casas[vizinhoNaGrade(e.key,de,colunas,casas.map(b=>!!b&&!b.disabled))];
  alvo?.focus();
  return alvo??null;
}
