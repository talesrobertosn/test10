import {arteDaArea} from "./modelo";

/** Objetos de cada área. O primeiro atende os resumos novos; os seguintes ficam ligados ao id do resumo. */
const pinturas:Record<string,Record<string,string[]>>={
  "farmacologia":{ampola:[],seringa:[],frasco:[]},
  "anestesia-por-especialidade":{mascara:[],coracao:[],cerebro:[]},
  "perioperatorio":{coracao:[],soro:[],prancheta:[]},
  "fisiologia":{pulmao:[],coracao:[],grafico:[]},
  "equipamentos":{monitor:[],relogio:[]},
  "via-aerea":{tubo:[],laringo:[],mascara:[]},
  "anestesia-regional":{bloqueio:[],seringa:[]},
  "etica":{balanca:[],prancheta:[]},
  "dor":{cerebro:[],ampola:[]},
  "avaliacao-e-risco":{prancheta:[],grafico:[]},
  "outros-temas":{livros:[],lupa:[],caneta:[]},
};
export function pinturaDaCapa(area:string,id:string,noite=false){
  const nome=arteDaArea(area),opcoes=pinturas[nome],nomes=Object.keys(opcoes);
  // O mesmo resumo tem sempre o mesmo objeto, mesmo quando a ordem da estante muda.
  let soma=0;for(const c of id)soma=(soma*31+c.charCodeAt(0))>>>0;
  return {tecido:nome+(noite?"-noite":"-dia"),objeto:nomes.find(n=>opcoes[n].includes(id))??nomes[soma%nomes.length]};
}
