import {enderecoDe,linkDaPessoa} from "../rotas";
import type {IdFonte,Leitura} from "./fontes";
import type {Pendencia} from "./sinais";

const nomes={
  relatos:"erros relatados",notas:"avaliações",avisosPagamento:"avisos do Mercado Pago",
  assinantes:"assinaturas",emailsHoje:"e-mails",decisoes:"decisões sobre avisos",
  pessoas:"pessoas",sinais:"sinais de acesso",agora:"estudo",cobrancas:"cobranças"
} satisfies Partial<Record<IdFonte,string>>;

export function situacaoDasFontes(fontes:Partial<Record<keyof typeof nomes,{estado:Leitura<unknown>["estado"]|"carregando"}>>){
  const sem:string[]=[];
  let lendo=false;
  for(const id of Object.keys(fontes) as (keyof typeof nomes)[]){
    const estado=fontes[id]?.estado;
    if(estado==="carregando")lendo=true;
    else if(estado!=="pronto")sem.push(nomes[id]);
  }
  return {sem,lendo};
}

export function destino(i:Pendencia){
  if(i.conta)return linkDaPessoa(i.conta)+"?parte=assinatura";
  if(i.parte==="notas")return enderecoDe("notas")+"?vista="+(i.id==="relatos"?"relatos":"notas");
  return enderecoDe(i.parte!)+(i.consulta?"?filtro="+encodeURIComponent(i.consulta):"");
}

export function selecionarFila(itens:Pendencia[],peso:string,todos:boolean){
  const lista=peso===""?itens:itens.filter(i=>String(i.peso)===peso);
  return {visiveis:todos?lista:lista.slice(0,8),total:lista.length};
}
