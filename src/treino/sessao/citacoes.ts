/**
 * As fontes do comentário no jeito do Orto Questões: texto corrido, entre parênteses e antes do ponto final, em vez de
 * uma etiqueta colorida a cada frase. "Texto. [[Miller, 10ª ed., cap. 21, p. 514]]" vira
 * "Texto (Miller, 10ª ed., cap. 21, p. 514)." O livro e a página nunca somem: da segunda vez em diante no mesmo
 * texto, o mesmo capítulo aparece curto, "(Miller, p. 514)", com a edição quando o texto cita mais de uma.
 */
const FONTE=/^(.+?), (\d+ª ed\.), (cap\. \d+), (p\. .+)$/;
const paginas=(p:string)=>p.replace(/, (\d+)$/," e $1");

export function citarNoTexto(texto:string):string{
  if(!texto.includes("[["))return texto;
  const edicoes=new Map<string,Set<string>>(),vistas=new Set<string>();
  for(const [,fonte] of texto.matchAll(/\[\[([^\[\]]+)\]\]/g)){
    const m=FONTE.exec(fonte);
    if(m)edicoes.set(m[1],(edicoes.get(m[1])??new Set()).add(m[2]));
  }
  const curta=(fonte:string)=>{
    const m=FONTE.exec(fonte);
    if(!m)return fonte;
    const [,livro,edicao,capitulo,p]=m,chave=livro+edicao+capitulo;
    if(!vistas.has(chave)){vistas.add(chave);return [livro,edicao,capitulo,paginas(p)].join(", ")}
    return [livro,...(edicoes.get(livro)!.size>1?[edicao]:[]),paginas(p)].join(", ");
  };
  // O ponto (ou ponto e vírgula, ou dois-pontos) da frase (e o fecho do grifo ou do negrito antes dele) passa para depois da fonte.
  return texto.replace(/([.;:])?(==|\*\*)?[ \t]*((?:\[\[[^\[\]]+\]\][ \t]*)+)([.,;:!?)])?/g,(_,ponto="",fecho="",grupo:string,depois="",inicio:number)=>{
    const fontes=[...grupo.matchAll(/\[\[([^\[\]]+)\]\]/g)].map(m=>curta(m[1]));
    const fim=depois||ponto;
    const antes=inicio===0||texto[inicio-1]==="\n"?"":" ";
    return fecho+antes+"[[("+fontes.join("; ")+")]]"+fim+(/[ \t]$/.test(grupo)&&!depois?" ":"");
  });
}
