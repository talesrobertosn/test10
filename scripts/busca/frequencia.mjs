/**
 * Conta as questões do acervo privado por ponto do programa da SBA e grava só os números em frequencia.json.
 * Nenhum texto, figura ou gabarito de prova sai daqui. Uso: node scripts/busca/frequencia.mjs <conteudo-local>
 */
import {readFileSync,writeFileSync} from "node:fs";
import {join} from "node:path";
const raiz=process.argv[2];
if(!raiz)throw Error("Informe a pasta conteudo-local.");
const ler=n=>JSON.parse(readFileSync(join(raiz,n),"utf8"));
const provas=ler("provas/catalogo.json").filter(p=>p.modalidade);
const pontos=ler("classificacao/pontos.json");
const grupos={me1:{},me2:{},me3:{},tea:{},tsa:{},concurso:{}};
const provasPor={},anos=[];
for(const p of provas){
  provasPor[p.modalidade]=(provasPor[p.modalidade]??0)+1;
  if(p.modalidade!=="concurso")anos.push(p.ano);
  for(const q of ler("provas/"+p.id+".json")){
    const c=pontos[p.id+":"+String(q.numero).padStart(3,"0")];
    const g=grupos[p.modalidade==="me"?q.nivel?.toLowerCase():p.modalidade];
    if(!c||!g)throw Error("Sem ponto ou grupo: "+p.id+" "+q.numero);
    g[c.ponto]=(g[c.ponto]??0)+1;
  }
}
const saida={contadoEm:new Date().toISOString().slice(0,10),anosSBA:[Math.min(...anos),Math.max(...anos)],
  anosConcurso:[Math.min(...provas.filter(p=>p.modalidade==="concurso").map(p=>p.ano)),Math.max(...provas.filter(p=>p.modalidade==="concurso").map(p=>p.ano))],provas:provasPor,pontos:grupos};
writeFileSync(new URL("frequencia.json",import.meta.url),JSON.stringify(saida,null,1)+"\n");
console.log(Object.entries(grupos).map(([k,g])=>k+" "+Object.values(g).reduce((a,b)=>a+b,0)).join(" · "));
