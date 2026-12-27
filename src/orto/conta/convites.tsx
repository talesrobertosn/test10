import {useEffect,useRef,useState} from "react";
import {MARCA} from "../../marca";
import {guardarVoltar} from "../../treino/passagem";
import {dia,hora} from "../../vendas/cobranca";
import {Atualizar,Copiar,gravar,ler,semServidor,usarAcao,usarAgora,usarServidor,type ResultadoConvite} from "./contexto";
import {DIA,codigoValido,contagem,conviteValido,faseEm,hoje,passo,rotaLivre,type EstadoDiario} from "./regras";

export const DIAS_POR_AMIGO=7,QUESTOES_PARA_CONFIRMAR=20,LIMITE_AMIGOS=12;
const recebido="convite-recebido";
export function guardarConviteRecebido(codigo:string){
  if(codigoValido(codigo)) gravar(recebido,JSON.stringify({codigo,em:Date.now()}));
}
export const conviteRecebido=()=>conviteValido(ler(recebido));
const mensagens:Record<ResultadoConvite,string>={
  ok:"Convite registrado.",codigo_invalido:"Convite inválido.",proprio_codigo:"Este é seu próprio convite.",
  ja_convidado:"Já existe um convite nesta conta.",conta_antiga:"O convite vale para contas novas.",
  erro:"Não foi possível registrar o convite."
};
const pedidos=new Map<string,Promise<ResultadoConvite>>();
export async function aplicarConviteRecebido(usuario:string,usar:(codigo:string)=>Promise<ResultadoConvite>){
  const codigo=conviteRecebido();
  if(!codigo) return null;
  const chave=usuario+":"+codigo;
  let pedido=pedidos.get(chave);
  if(!pedido){
    pedido=Promise.resolve().then(()=>usar(codigo)).catch(()=>"erro" as const).finally(()=>pedidos.delete(chave));
    pedidos.set(chave,pedido);
  }
  const resultado=await pedido;
  if(resultado!=="erro"&&conviteRecebido()===codigo) gravar(recebido,"");
  if(resultado==="ok") gravar("convite-usado:"+usuario,"1");
  return resultado;
}
export function AplicarConvite({respondidas=0}:{respondidas?:number}){
  const s=usarServidor(),usuario=s?.usuario,usar=s?.usarConvite,conferir=s?.conferirIndicacao;
  const [resultado,definir]=useState<ResultadoConvite|null>(null),[tentativa,tentar]=useState(0);
  useEffect(()=>{
    if(!usuario||!usar) return;
    let ativo=true;
    void aplicarConviteRecebido(usuario,usar).then(r=>{if(ativo&&r) definir(r)});
    return ()=>{ativo=false};
  },[usuario,usar,tentativa]);
  useEffect(()=>{
    if(!usuario||!conferir||respondidas<QUESTOES_PARA_CONFIRMAR||ler("convite-usado:"+usuario)!=="1") return;
    if(s.indicacao?.minha_confirmada||s.indicacao?.fui_convidado===false){gravar("convite-usado:"+usuario,"");return}
    void conferir().catch(()=>{ /* nova consulta após a próxima resposta */ });
  },[usuario,conferir,respondidas,resultado,s?.indicacao?.minha_confirmada,s?.indicacao?.fui_convidado]);
  return resultado?<aside className="aq-conta" role="status">{mensagens[resultado]}
    {resultado==="erro"&&<button onClick={()=>tentar(n=>n+1)}>Tentar de novo</button>}</aside>:null;
}
function Entrar({rota}:{rota:string}){
  return <a href="#/conta" onClick={()=>guardarVoltar({rota})}>Entrar ou criar conta</a>;
}
export function ConviteRecebido({codigo}:{codigo:string}){
  const s=usarServidor(),previa=s?.previa,[nome,definir]=useState<string|null>();
  useEffect(()=>{
    definir(undefined);
    if(!previa||!codigoValido(codigo)) return;
    let ativo=true;
    void previa(codigo).then(n=>{
      if(!ativo) return;
      definir(n);
      if(n&&!s?.usuario) guardarConviteRecebido(codigo);
    }).catch(()=>{if(ativo) definir(null)});
    return ()=>{ativo=false};
  },[codigo,previa,s?.usuario]);
  return <section className="aq-conta"><h1>Convite para o {MARCA.nome}</h1>
    {!s?semServidor:!codigoValido(codigo)||nome===null?"Não foi possível validar este convite.":!previa?"Consulta de convites indisponível.":
      nome===undefined?"Conferindo convite…":s.usuario?"O convite vale para contas novas.":<>
        <p>{nome} convidou você. Crie uma conta e responda {QUESTOES_PARA_CONFIRMAR} questões para confirmar a indicação.</p>
        <Entrar rota="/indicar"/></>}
    <Atualizar/></section>;
}
const endereco=()=>typeof window==="undefined"?MARCA.dominio:window.location.href;
export function linkIndicacao(codigo:string,base=endereco()){
  const url=new URL(base);
  url.search="";url.hash="/convite/"+encodeURIComponent(codigo);
  return url.href;
}
function Compartilhar({link,aoEnviar}:{link:string;aoEnviar?:()=>void}){
  const [aviso,avisar]=useState("");
  const texto="Convite para o "+MARCA.nome+"\n"+link;
  async function enviar(copiar:boolean){
    try{
      if(copiar) await navigator.clipboard.writeText(link);
      else await navigator.share({text:texto});
      avisar(copiar?"Link copiado.":"Compartilhado.");aoEnviar?.();
    }catch{avisar("O link continua disponível para copiar.")}
  }
  return <div className="aq-acoes"><input aria-label="Link para compartilhar" readOnly value={link} onFocus={e=>e.target.select()}/>
    <button type="button" onClick={()=>enviar(true)}>Copiar link</button>
    {typeof navigator!=="undefined"&&typeof navigator.share==="function"&&<button type="button" onClick={()=>enviar(false)}>Compartilhar</button>}
    <a target="_blank" rel="noreferrer" onClick={aoEnviar} href={"https://wa.me/?text="+encodeURIComponent(texto)}>WhatsApp</a>
    <span role="status">{aviso}</span></div>;
}
export function SecaoIndique({aoEnviar}:{aoEnviar?:()=>void}={}){
  const s=usarServidor(),d=s?.indicacao;
  return <section className="aq-conta"><h2>Indique a um colega</h2>
    <p>A indicação se confirma quando o colega cria a conta pelo link e responde {QUESTOES_PARA_CONFIRMAR} questões.
      Cada um recebe {DIAS_POR_AMIGO} dias de acesso. O limite de indicações com benefício é {d?.limite??LIMITE_AMIGOS}.</p>
    {!s?<><p>{semServidor}</p><button disabled>Copiar link</button></>:!s.usuario?<Entrar rota="/indicar"/>:
      !d||!codigoValido(d.codigo)?<p>Link pessoal indisponível.</p>:<>
        <p>{d.confirmados} de {d.limite} confirmações. {d.dias_ganhos} dias recebidos.</p>
        {d.confirmados>=d.limite&&<p>Limite de benefícios atingido.</p>}
        <Compartilhar link={linkIndicacao(d.codigo)} aoEnviar={aoEnviar}/></>}
  </section>;
}
export function Indicar(){
  const s=usarServidor(),d=s?.usuario?s.indicacao:null;
  return <article className="aq-conta"><h1>Indicações</h1><SecaoIndique/>
    {d&&<><p>{d.convidados} cadastros pelo link. {Math.max(0,d.convidados-d.confirmados)} aguardando confirmação.</p>
      {d.cortesia_ate&&<p>Cortesia até {hora(d.cortesia_ate)}.</p>}
      {d.fui_convidado&&<p>{d.minha_confirmada?"Seu convite foi confirmado.":"Seu convite aguarda confirmação."}</p>}
      <ul>{d.amigos?.map((a,i)=><li key={i}>{a.nome}, cadastro em {dia(a.entrou_em)}. {a.confirmada_em?
        "Confirmação em "+dia(a.confirmada_em)+". Dias recebidos: "+a.dias:a.respondidas+" de "+QUESTOES_PARA_CONFIRMAR+" questões."}</li>)}</ul></>}
    <Atualizar/></article>;
}
export function Presente(){
  const s=usarServidor(),c=s?.campanha,meu=s?.usuario?c?.meu:null;
  const agora=usarAgora(c&&!meu?1000:0)+(c?.diferencaMs??0);
  const {ocupado,mensagem,executar}=usarAcao();
  const fase=c?faseEm(c.abre,c.fecha,agora,c.encerrado):null;
  return <article className="aq-conta"><h1>Presente do {MARCA.nome}</h1>
    {meu?<><p>Resgate em {dia(meu.resgatado_em)}. {meu.dias} dias de acesso.</p>
      <p>{meu.acesso_ate?"Acesso até "+hora(meu.acesso_ate):"Acesso sem prazo."}</p>
      <code>{meu.codigo}</code> <Copiar texto={meu.codigo} rotulo="Copiar código"/></>:<>
      <p>{!s?semServidor:!c?"Nenhuma campanha disponível.":fase==="encerrado"?"Campanha encerrada.":
        (fase==="antes"?"Abre em ":"Termina em ")+contagem((fase==="antes"?c.abre:c.fecha)-agora)+". Benefício de "+c.dias+" dias."}</p>
      {s&&c&&fase!=="encerrado"&&!s.usuario?<Entrar rota="/presente"/>:<>
        {fase==="aberto"&&!s?.resgatar&&<p>Resgate indisponível.</p>}
        <button disabled={!s?.usuario||!s.resgatar||fase!=="aberto"||ocupado} onClick={()=>s?.resgatar&&executar(s.resgatar,"Resgate confirmado.")}>Abrir presente</button>{mensagem}</>}</>}
    <Atualizar/>{c&&fase!=="encerrado"&&<><h2>Convidar colegas</h2><Compartilhar link={new URL("#/presente",endereco().split("?")[0]).href}/>
      <details><summary>Como consultar o benefício?</summary>Entre com a conta usada no resgate para ver o código e a validade.</details></>}</article>;
}

const chave="convite-diario";
function diario():EstadoDiario|null{
  try{return JSON.parse(ler(chave)??"null")}catch{return null}
}
export function conviteDiarioMostradoHoje(){
  const d=diario();
  return d?.dia===hoje()&&d.mostrado;
}
export function ConviteDiario({caminho}:{caminho:string}){
  const s=usarServidor(),rota=useRef(caminho),[aberto,abrir]=useState(false);
  const [novos,mostrar]=useState(0);
  rota.current=caminho;
  useEffect(()=>{
    if(!aberto||!s?.usuario||!s.indicacao) return;
    const chaveVistos="indicacoes-vistas:"+s.usuario;
    const vistos=ler(chaveVistos),total=s.indicacao.confirmados;
    mostrar(vistos!==null&&Number(vistos)<total?total-Number(vistos):0);
    gravar(chaveVistos,String(total));
  },[aberto,s?.usuario,s?.indicacao?.confirmados]);
  useEffect(()=>{
    if(!s||aberto) return;
    let atividade=Date.now(),continuo=0;
    function mexeu(){
      if(Date.now()-atividade>600000) continuo=0;
      atividade=Date.now();
    }
    const eventos=["pointerdown","keydown","scroll","touchstart"];
    eventos.forEach(e=>window.addEventListener(e,mexeu,{passive:true}));
    const t=window.setInterval(()=>{
      const agora=Date.now();
      if(document.hidden||agora-atividade>90000) return;
      const r=passo(diario(),continuo,agora);
      continuo=r.continuo;
      if(r.abrir&&rotaLivre(rota.current)&&!document.querySelector('dialog[open],[role="dialog"],.aq-convite')){
        r.estado.mostrado=true;abrir(true);
      }
      gravar(chave,JSON.stringify(r.estado));
    },10000);
    return ()=>{window.clearInterval(t);eventos.forEach(e=>window.removeEventListener(e,mexeu))};
  },[!!s,aberto]);
  if(!aberto||!s||!rotaLivre(caminho)) return null;
  return <aside className="aq-conta aq-convite">
    {novos>0&&<p>Novas indicações confirmadas desde a última visita: {novos}.</p>}
    <SecaoIndique aoEnviar={()=>{
    gravar(chave,JSON.stringify({...diario(),dia:hoje(),segundos:0,mostrado:true,pausaAte:Date.now()+30*DIA}));abrir(false);
  }}/><button onClick={()=>abrir(false)}>Fechar convite</button></aside>;
}
export function ConviteCompartilhar({ativo=true}:{ativo?:boolean}){
  const s=usarServidor(),[aberto,abrir]=useState(false),toque=useRef<[number,number]>();
  useEffect(()=>{
    if(!ativo||!s||conviteDiarioMostradoHoje()||Number(ler("convite-compartilhar"))>Date.now()) return;
    const t=window.setTimeout(()=>{
      if(document.querySelector('.aq-convite,dialog[open],[role="dialog"]')) return;
      gravar("convite-compartilhar",String(Date.now()+7*DIA));abrir(true);
    },1500);
    return ()=>window.clearTimeout(t);
  },[ativo,!!s]);
  useEffect(()=>{
    if(!aberto||!window.matchMedia("(max-width:40rem)").matches) return;
    const t=window.setTimeout(()=>abrir(false),12000);
    return ()=>window.clearTimeout(t);
  },[aberto]);
  if(!ativo||!s||!aberto) return null;
  return <aside className="aq-conta aq-convite" onTouchStart={e=>{toque.current=[e.touches[0].clientX,e.touches[0].clientY]}}
    onTouchEnd={e=>{const p=toque.current,t=e.changedTouches[0];if(p&&(Math.abs(t.clientX-p[0])>80||t.clientY-p[1]>36)) abrir(false)}}>
    <h2>Compartilhar o {MARCA.nome}</h2><Compartilhar link={window.location.href.split(/[?#]/)[0]} aoEnviar={()=>{
      gravar("convite-compartilhar",String(Date.now()+90*DIA));abrir(false);
    }}/><button onClick={()=>abrir(false)}>Fechar</button></aside>;
}
