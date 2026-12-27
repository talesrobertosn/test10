type Ponto={x:number;y:number}
export const pixelVfx=()=>1
export function centro(el: Element | null): Ponto {
  if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 }
  const r = el.getBoundingClientRect()
  return { x: r.left + r.width / 2, y: r.top + r.height / 2 }
}
/** O tempo dos golpes continua coordenado pela Arena. */
export class Palco {
  reduzido=false
  private mostrar=(...args:unknown[])=>{
    if(this.reduzido)return
    const ponto=args.find(a=>a && typeof a==='object' && 'x' in a) as Ponto|undefined
    if(ponto)window.dispatchEvent(new CustomEvent('ox-impacto',{detail:ponto}))
  }
  limpar(){window.dispatchEvent(new CustomEvent('ox-impacto'))}
  redimensionar(){this.limpar()}
  carga=this.mostrar
  clarao=this.mostrar
  efeito=this.mostrar
  fragmentos=this.mostrar
  linhas=this.mostrar
  raio=this.mostrar
  cacos=this.mostrar
  confete=this.mostrar
  corte=this.mostrar
  dissolver=this.mostrar
  explosao=this.mostrar
  moedas=this.mostrar
  onda=this.mostrar
  subir=this.mostrar
  async voar(...args:unknown[]){
    this.mostrar(...args)
    const op=args.find(a=>a && typeof a==='object' && 'duracao' in a) as {duracao:number}|undefined
    if(!this.reduzido)await new Promise(r=>setTimeout(r,(op?.duracao??0.32)*1000))
  }
  espadaGigante=this.voar
  projetil=this.voar
}
