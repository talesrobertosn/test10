import type {Assinatura} from "../../vendas/cobranca";
import {planos} from "../../vendas/planos";
import {restantes,semLimite,type MeuAcesso,type Tipo} from "../../treino/cota";

export const DIA=86400000,JANELA_RENOVACAO_PIX=7*DIA;
export type Periodo={status:string;id_externo:string|null;fim_periodo:string|null};
export function periodoPix(linhas:Periodo[],agora=Date.now()){
  const vigentes=linhas.filter(l=>l.status==="ativa"&&(!l.fim_periodo||!(Date.parse(l.fim_periodo)<=agora)));
  const pix=vigentes.length>0&&vigentes.every(l=>l.id_externo?.startsWith("pix:")&&l.fim_periodo&&Number.isFinite(Date.parse(l.fim_periodo)));
  return {pix,fim:pix?Math.max(...vigentes.map(l=>Date.parse(l.fim_periodo!))):null};
}
/** Um cartão sem renovação não basta para inferir Pix. A consulta deve ser da própria conta. */
export function comPeriodos(a:Assinatura,linhas:Periodo[]|undefined,agora=Date.now()):Assinatura{
  if(!linhas||!a.ativa) return a;
  const {pix,fim}=periodoPix(linhas,agora);
  if(!pix||!fim) return a.meio==="pix"?{...a,meio:undefined}:a;
  if(a.meio==="cartao"||a.renova) return a;
  return {...a,meio:"pix",ate:new Date(fim).toISOString()};
}
export function vigente(a?:Assinatura,agora=Date.now()){
  return !!a?.ativa&&!!a.ate&&Date.parse(a.ate)>agora;
}
export function janelaPix(a:Assinatura,agora=Date.now()){
  if(!vigente(a,agora)||a.meio!=="pix"||a.renova) return null;
  const fim=Date.parse(a.ate!),inicio=fim-JANELA_RENOVACAO_PIX;
  const abre=a.renovarDesde?Math.max(inicio,Date.parse(a.renovarDesde)):inicio;
  if(!Number.isFinite(abre)) return null;
  return {fim,abre,aberta:agora>=abre&&a.renovar!==false};
}
export function ampliacoes(a:Assinatura,agora=Date.now()){
  const atual=planos.find(p=>p.id===a.plano);
  const pix=janelaPix(a,agora);
  if(!atual||!vigente(a,agora)||!(pix?agora<pix.fim-JANELA_RENOVACAO_PIX:a.meio==="cartao"&&a.renova)) return [];
  return planos.filter(p=>p.meses>atual.meses);
}
export const hoje=(ms=Date.now())=>new Date(ms).toLocaleDateString("sv-SE",{timeZone:"America/Sao_Paulo"});
// O dia 31 vai para o último dia do mês de destino.
export function somarMeses(ms:number,meses:number){
  const d=new Date(ms-3*3600000),dia=d.getUTCDate();
  d.setUTCMonth(d.getUTCMonth()+meses,1);
  const fim=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+1,0));
  return d.setUTCDate(Math.min(dia,fim.getUTCDate()))+3*3600000;
}
export function cota(a:MeuAcesso|null,tipo:Tipo,agora=Date.now()){
  if(!a||semLimite(a)) return null;
  const saldo=a[tipo],livres=restantes(saldo,agora),em=Date.parse(saldo.libera??"");
  const bloqueio=!livres&&em>agora&&em-agora<=26*3600000?saldo.libera:null;
  return {livres,limite:saldo.limite,bloqueio};
}
export function contagem(ms:number){
  const s=Math.max(0,Math.ceil(ms/1000));
  return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,"0")).join(":");
}
export function faseEm(abre:number,fecha:number,agora:number,encerrado=false){
  if(encerrado||!(abre<fecha)||agora>=fecha) return "encerrado";
  return agora>=abre?"aberto":"antes";
}
export const codigoValido=(codigo:string)=>/^[a-zA-Z0-9_-]{1,100}$/.test(codigo);
export function conviteValido(salvo:string|null,agora=Date.now()){
  try{
    const v:unknown=JSON.parse(salvo??"null");
    if(v&&typeof v==="object"&&"codigo" in v&&typeof v.codigo==="string"&&codigoValido(v.codigo)
      &&"em" in v&&typeof v.em==="number"&&v.em<=agora&&agora-v.em<30*DIA) return v.codigo;
  }catch{ /* armazenamento incompleto */ }
  return null;
}
export function rotaLivre(caminho:string){
  return !/^(?:#?\/)?(?:sessao|questao|treinar|treino|simulado-nacional|entrar|conta|minha-pagina|planos|assinatura|detalhes-assinatura|condicoes-assinatura|admin|emails|flashcards|dev|presente|convite|indicar)(?:[/?]|$)/.test(caminho);
}
export type EstadoDiario={dia:string;segundos:number;mostrado:boolean;pausaAte?:number};
export function passo(salvo:EstadoDiario|null,continuo:number,agora:number){
  const dia=hoje(agora);
  const estado=salvo?.dia===dia?{...salvo}:{dia,segundos:0,mostrado:false,pausaAte:salvo?.pausaAte};
  if((estado.pausaAte??0)>agora) return {estado,continuo,abrir:false};
  if(!estado.mostrado) estado.segundos+=10;
  continuo+=10;
  return {estado,continuo,abrir:(!estado.mostrado&&estado.segundos>=300)||continuo>=3600};
}
