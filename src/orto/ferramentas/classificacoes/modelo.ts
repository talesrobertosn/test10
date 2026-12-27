export interface Campo {nome:string; texto:string}
export interface Vista {
  nome:string; src:string; alt:string;
  camadas?: {nome:string; src:string}[];
}
export interface Ficha {
  id:string; titulo:string; grupo:string; campos:Campo[];
  imagens?:Vista[]; guia?:string[]; termos?:Campo[];
  licoes?:{nome:string; passos:string[]}[];
  fontes?:string[];
}

export const normalizar = (texto:string)=>texto.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
export function filtrar(lista:Ficha[], busca:string, grupo:string) {
  const termos=normalizar(busca).split(/\s+/);
  return lista.filter(f=>{
    if(grupo && grupo!==f.grupo)return false;
    const texto=normalizar([f.titulo,f.grupo,...f.campos.flatMap(c=>[c.nome,c.texto]),
      ...f.imagens?.map(i=>i.nome)??[],...f.fontes??[]].join(" "));
    return termos.every(t=>texto.includes(t));
  });
}

export function alternar(lista:string[],id:string) {
  return lista.includes(id)?lista.filter(x=>x!==id):[...lista,id];
}
