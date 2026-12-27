import {useEffect,useState} from "react";
import {MARCA} from "../../marca";
import {dataDaVersao,versaoTermos} from "../../vendas/termos";
import {conferirAcesso,usarMeuAcesso,type Tipo} from "../../treino/cota";
import {contaDoEstudo} from "../../treino/historico";
import {contagem,cota,vigente} from "./regras";
import {Copiar,gravar,ler,semServidor,usarAcao,usarAgora,usarServidor} from "./contexto";
import {ResumoAssinatura} from "./assinatura";
import {SecaoIndique} from "./convites";

export function AcoesDeEmail({para=MARCA.email,assunto,corpo,rotuloCopiar="Copiar relato"}:{
  para?:string;assunto:string;corpo:string;rotuloCopiar?:string;
}){
  const pronto=/^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(para)&&!para.endsWith(".example");
  const destino=encodeURIComponent(para),titulo=encodeURIComponent(assunto),texto=encodeURIComponent(corpo);
  return <div className="aq-conta"><Copiar texto={corpo} rotulo={rotuloCopiar}/>
    {pronto?<div className="aq-acoes"><Copiar texto={para} rotulo={"Copiar "+para}/>
      <a href={"https://mail.google.com/mail/?view=cm&fs=1&to="+destino+"&su="+titulo+"&body="+texto} target="_blank" rel="noreferrer">Abrir no Gmail</a>
      <a href={"mailto:"+para+"?subject="+titulo+"&body="+texto}>Abrir no aplicativo de e-mail</a></div>:
      <p>O endereço de suporte ainda não foi configurado.</p>}</div>;
}
export function AvisoTermos({variante="faixa"}:{variante?:"faixa"|"cartao"}={}){
  const s=usarServidor(),{ocupado,mensagem,executar}=usarAcao();
  const chave="termos:"+versaoTermos+":"+s?.usuario;
  const [adiado,adiar]=useState(false);
  if(!s?.usuario||s.termosAceitos===versaoTermos||variante==="faixa"&&(adiado||ler(chave,true))) return null;
  return <aside className="aq-conta"><h2>Termos de uso</h2>
    <p>Consulte a versão de {dataDaVersao(versaoTermos)}.</p>
    <a href="#/termos">Ler termos</a> <a href="#/privacidade">Privacidade</a>
    <button disabled={!s.aceitarTermos||ocupado} onClick={()=>executar(()=>s.aceitarTermos!(versaoTermos),"Aceite registrado.")}>Li e concordo</button>
    {!s.aceitarTermos&&<p>Registro de aceite indisponível.</p>}
    {variante==="faixa"&&<button disabled={ocupado} onClick={()=>{gravar(chave,"1",true);adiar(true)}}>Agora não</button>}
    {mensagem}</aside>;
}
const evento="anestesio:preferencias-cookies",chaveCookies="cookies:v1";
export function abrirPreferenciasCookies(){window.dispatchEvent(new Event(evento))}
export function AvisoCookies(){
  const cookies=usarServidor()?.cookies;
  const [aberto,abrir]=useState(false);
  useEffect(()=>{
    if(!cookies) return;
    const salvo=ler(chaveCookies);
    if(salvo==="sim"||salvo==="nao") cookies(salvo==="sim");
    else abrir(true);
    const mostrar=()=>abrir(true);
    window.addEventListener(evento,mostrar);
    return ()=>window.removeEventListener(evento,mostrar);
  },[cookies]);
  if(!cookies||!aberto) return null;
  function escolher(sim:boolean){
    gravar(chaveCookies,sim?"sim":"nao");cookies?.(sim);abrir(false);
  }
  return <aside className="aq-conta"><h2>Cookies opcionais</h2>
    <p>Você permite o uso de cookies opcionais para medir visitas?</p><a href="#/privacidade">Privacidade</a>
    <button onClick={()=>escolher(false)}>Recusar</button> <button onClick={()=>escolher(true)}>Permitir</button></aside>;
}

function usarSaldo(tipo:Tipo){
  const acesso=usarMeuAcesso(),s=usarServidor(),agora=usarAgora(acesso?1000:0);
  const saldo=cota(acesso,tipo,agora);
  return {agora,saldo:vigente(s?.assinatura,agora)||Date.parse(s?.cortesiaAte??"")>agora?null:saldo};
}
export function LimiteRespostas({tipo="questao",falha=false,fechar}:{tipo?:Tipo;falha?:boolean;fechar?:()=>void}={}){
  const {saldo,agora}=usarSaldo(tipo);
  if(!falha&&(!saldo||saldo.livres>3)) return null;
  return <aside className="aq-conta">{falha?<p role="alert">Não foi possível confirmar a cota. Confira a conexão e tente novamente.</p>:
    saldo&&<><p>{tipo==="questao"?"Questões":"Flashcards"} disponíveis neste período: {saldo.livres} de {saldo.limite}.</p>
      {!saldo.livres&&<>{saldo.bloqueio&&<p>A cota volta em {contagem(Date.parse(saldo.bloqueio)-agora)}.</p>}
        <a href="#/assinatura">Ver planos</a> <a href="#/erros">Revisar erros</a></>}</>}
    {fechar&&<button onClick={fechar}>Voltar</button>}</aside>;
}
export function DiaCumprido({erradas=0}:{erradas?:number}={}){
  const {saldo,agora}=usarSaldo("questao");
  if(!saldo?.bloqueio) return null;
  return <section className="aq-conta"><h2>Cota de questões concluída</h2>
    <p>Nova cota em {contagem(Date.parse(saldo.bloqueio)-agora)}. Você pode rever os comentários e acompanhar seu desempenho.</p>
    {erradas>0&&<a href="#/erros">Rever erros ({erradas})</a>} <a href="#/minha-pagina">Ver desempenho</a></section>;
}
export function PainelLimite({aberto,aoFechar,tipo,falha}:{aberto:boolean;aoFechar:()=>void;tipo?:Tipo;falha?:boolean}){
  return aberto?<LimiteRespostas tipo={tipo} fechar={aoFechar} falha={falha}/>:null;
}
export function AvisoBloqueioDiario({tipo="questao",variante="faixa",caminho=""}:{tipo?:Tipo;variante?:"faixa"|"chip";caminho?:string}={}){
  const {saldo,agora}=usarSaldo(tipo),fim=saldo?.bloqueio,s=usarServidor();
  const chave="faixa-cota:"+tipo+":"+(s?.usuario??contaDoEstudo());
  const [recolhida,mudar]=useState(()=>ler(chave));
  useEffect(()=>{
    const atualizar=()=>mudar(ler(chave));
    window.addEventListener("anestesio:cota",atualizar);
    if(!fim||variante==="chip") return ()=>window.removeEventListener("anestesio:cota",atualizar);
    const t=window.setInterval(()=>void conferirAcesso(),60000);
    return ()=>{window.clearInterval(t);window.removeEventListener("anestesio:cota",atualizar)};
  },[chave,fim,variante]);
  if(!fim||caminho==="/resumo"||(recolhida===fim)!==(variante==="chip")) return null;
  function alternar(){
    const valor=variante==="chip"?"":fim!;
    gravar(chave,valor);mudar(valor);window.dispatchEvent(new Event("anestesio:cota"));
  }
  const tempo=contagem(Date.parse(fim)-agora);
  return <aside className="aq-conta">{variante==="chip"?<button onClick={alternar}>Cota em {tempo}</button>:<>
    {tipo==="questao"?"Questões":"Flashcards"} disponíveis em {tempo}. <a href="#/assinatura">Ver planos</a>
    <button onClick={alternar}>Recolher</button></>}</aside>;
}
export function ConviteLimiteDoDia({tipo="questao"}:{tipo?:Tipo}={}){
  const fim=usarSaldo(tipo).saldo?.bloqueio,chave="convite-limite:"+tipo+":"+(usarServidor()?.usuario??contaDoEstudo());
  const [aberto,abrir]=useState("");
  useEffect(()=>{
    if(!fim||ler(chave)===fim) return;
    const t=window.setTimeout(()=>{gravar(chave,fim);abrir(fim)},700);
    return ()=>window.clearTimeout(t);
  },[fim,chave]);
  return fim&&aberto===fim?<LimiteRespostas tipo={tipo} fechar={()=>abrir("")}/>:null;
}
export function Conta(){
  const s=usarServidor(),[busca,buscar]=useState("");
  const itens=[["perfil","Perfil"],["seguranca","Login e segurança"],["ranking","Ranking e privacidade"],["dados","Dados e backup"],
    ["aparelhos","Aparelhos e sincronização"],["assinatura","Assinatura"],["termos","Documentos"]];
  const normalizar=(v:string)=>v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
  const lista=itens.filter(([,nome])=>normalizar(nome).includes(normalizar(busca.trim())));
  return <article className="aq-conta"><h1>Minha conta</h1>
    {!s?<p>{semServidor}</p>:!s.usuario?<a href="#/conta">Entrar ou criar conta</a>:<>
      <label>Buscar na conta <input type="search" value={busca} onChange={e=>buscar(e.target.value)}/></label>
      <nav className="aq-grade">{lista.map(([id,nome])=><a href={"#/minha-pagina/"+id} key={id}>{nome}</a>)}
        {!lista.length&&<p>Nenhuma seção encontrada.</p>}</nav>
      <ResumoAssinatura/><SecaoIndique/><AvisoTermos variante="cartao"/></>}
    {s?.cookies&&<button onClick={abrirPreferenciasCookies}>Preferências de cookies</button>}
    <a href="#/contato">Suporte</a></article>;
}
export function Apoio(){
  return <nav className="aq-conta" aria-label="Apoio"><a href="#/sobre">Sobre o {MARCA.nome}</a>
    <a href="#/contato">Contato</a> <a href="#/minha-pagina/dados">Dados e backup</a></nav>;
}
