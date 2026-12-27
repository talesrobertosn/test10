const arquivos=import.meta.glob<string>('../../../arte/cripta/*.webp',{eager:true,import:'default'})
const url=(nome:string)=>arquivos['../../../arte/cripta/'+nome+'.webp']
export function preparar(nome:string){const src=url(nome);if(src)new Image().src=src}
export function nomeAtor(quem:string,variante?:string){
  if(quem==='heroi')return 'banco-'+(Number(variante?.at(-1))>=5?'ambar':Number(variante?.at(-1))>=3?'verde':'azul')
  return quem==='sabio'?'prancheta':quem==='caixeira'?'estoque':'desafio'
}
export function Peca({nome,className}:{nome:string;className?:string}){
  const src=url(nome), texto=nome.replaceAll('-',' ')
  return src?<img width={256} height={256} decoding="async" loading="lazy" className={className} src={src} alt={texto}/>:<span className={className}>{texto}</span>
}
export function Sprite({nome,className}:{nome:string;className?:string}){
  return <Peca nome={nome} className={'fc-sprite '+(className??'')}/>
}
