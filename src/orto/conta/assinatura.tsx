import {useEffect,useState,type ReactNode} from "react";
import {dia,hora,type Meio} from "../../vendas/cobranca";
import {plano,planos,porMes,reais,type Plano} from "../../vendas/planos";
import {condicoes} from "../../vendas/termos";
import {Atualizar,gravar,ler,semServidor,usarAcao,usarAgora,usarServidor,type PedidoPlano,type ServidorConta} from "./contexto";
import {ampliacoes,hoje,JANELA_RENOVACAO_PIX,janelaPix,somarMeses,vigente} from "./regras";

export function motivoPagamento(s:ServidorConta|null,producao=import.meta.env.PROD){
  if(producao) return "Pagamento indisponível em produção. Apenas o ambiente de testes é permitido.";
  if(!s) return semServidor;
  if(!s.usuario) return "Entre na conta para continuar.";
  if(!s.sandbox?.habilitado) return "Pagamento indisponível. O servidor não habilitou o sandbox.";
  if(!s.assinatura) return "Aguarde a confirmação do plano atual.";
  return "";
}
function Confirmar({pedido,rotulo,children}:{pedido:PedidoPlano;rotulo:string;children?:ReactNode}){
  const s=usarServidor(),motivo=motivoPagamento(s);
  const [aberto,abrir]=useState(false),[aceito,aceitar]=useState(false);
  const {executar,ocupado,mensagem}=usarAcao();
  const compra="plano" in pedido;
  function confirmar(){
    if(motivoPagamento(s)||!s?.sandbox||compra&&!aceito) return;
    const sandbox=s.sandbox;
    void executar(async()=>{
      await sandbox.executar(pedido);
      abrir(false);aceitar(false);
    },"Operação confirmada no sandbox.");
  }
  return <div>
    {!aberto||motivo?<button type="button" disabled={!!motivo||ocupado} onClick={()=>abrir(true)}>{rotulo}</button>:<>
      <p>{rotulo} no sandbox. {children}</p>
      {compra&&<label><input type="checkbox" checked={aceito} onChange={e=>aceitar(e.target.checked)}/>
        Li e aceito as <a href="#/condicoes-assinatura" target="_blank" rel="noreferrer">condições da assinatura</a>.</label>}
      <div className="aq-acoes"><button disabled={ocupado||compra&&!aceito} onClick={confirmar}>Confirmar no sandbox</button>
        <button disabled={ocupado} onClick={()=>{abrir(false);aceitar(false)}}>Voltar</button></div></>}
    {mensagem}
  </div>;
}
function Opcoes({lista,acao,inicio}:{lista:Plano[];acao:"assinar"|"renovar"|"ampliar";inicio?:number}){
  const s=usarServidor(),motivo=motivoPagamento(s);
  const [meio,mudar]=useState<Meio>("pix");
  return <div><label>Meio de pagamento <select disabled={!!motivo} value={meio} onChange={e=>mudar(e.target.value==="pix"?"pix":"cartao")}>
    <option value="pix">Pix</option><option value="cartao">Cartão</option></select></label>
    <p>{motivo||"Ambiente de testes. Nenhuma cobrança real."}</p>
    <div className="aq-grade">{lista.map(p=><section className="aq-conta" key={p.id}>
      <h3>{p.nome}</h3><p><strong>{reais(p.centavos)}</strong> por {p.tamanho}. Equivale a {reais(porMes(p))} por mês.</p>
      {inicio&&<p>Período de {dia(new Date(inicio).toISOString())} a {dia(new Date(somarMeses(inicio,p.meses)).toISOString())}.</p>}
      <Confirmar key={meio+acao} rotulo={({assinar:"Assinar",renovar:"Renovar",ampliar:"Ampliar"})[acao]+" plano "+p.nome}
        pedido={{acao,plano:p.id,meio,versao:condicoes.versao}}>{reais(p.centavos)} por {meio==="pix"?"Pix":"cartão"}.</Confirmar>
    </section>)}</div></div>;
}
export function RenovacaoPix(){
  const s=usarServidor(),a=s?.assinatura,agora=usarAgora(a?.meio==="pix"?1000:0);
  const pix=a&&janelaPix(a,agora);
  if(!pix) return null;
  return <section className="aq-conta"><h2>Renovação por Pix</h2>
    <p>O período pago termina em {hora(new Date(pix.fim).toISOString())}. O próximo começa nessa data.</p>
    {pix.aberta?<Opcoes lista={planos} acao="renovar" inicio={pix.fim}/>:<>
      <p>{agora<pix.abre?"A renovação abre em "+hora(new Date(pix.abre).toISOString())+".":"Renovação ainda não liberada pelo servidor."}</p>
      <button disabled>Renovar plano</button></>}</section>;
}
export function AmpliarPlano(){
  const a=usarServidor()?.assinatura,agora=usarAgora(a?.ativa?1000:0);
  const lista=a&&ampliacoes(a,agora);
  if(!lista?.length||!a?.ate) return null;
  return <section className="aq-conta" id="ampliar"><h2>Ampliar plano</h2>
    <p>O período já pago fica preservado.</p><Opcoes lista={lista} acao="ampliar" inicio={Date.parse(a.ate)}/></section>;
}
export function AvisoVencimento(){
  const s=usarServidor(),a=s?.assinatura,agora=usarAgora(a?.meio==="pix"?1000:0),pix=a&&janelaPix(a,agora);
  const [fechado,fechar]=useState(""),[visto,ver]=useState("");
  if(!s?.usuario||!pix||pix.fim-agora>JANELA_RENOVACAO_PIX) return null;
  const chave="vencimento:"+s.usuario+":"+hoje(agora),janela=chave+":hoje";
  const fim=hora(new Date(pix.fim).toISOString());
  return <>
    {hoje(pix.fim)===hoje(agora)&&visto!==janela&&!ler(janela)&&<aside className="aq-conta" role="alert">
      <strong>Seu acesso termina hoje.</strong> <a href="#/detalhes-assinatura">Ver renovação</a>
      <button onClick={()=>{gravar(janela,"1");ver(janela)}}>Entendi</button></aside>}
    {fechado!==chave&&!ler(chave)&&<aside className="aq-conta">Seu acesso pago por Pix termina em {fim}. <a href="#/detalhes-assinatura">Consultar plano</a>
      <button onClick={()=>{gravar(chave,"1");fechar(chave)}}>Ocultar hoje</button></aside>}
  </>;
}
export function Recibos(){
  const s=usarServidor(),lista=s?.usuario?s.pagamentos:null;
  return <section className="aq-conta"><h2>Pagamentos e recibos</h2>
    {!lista?.length?<p>{!s?semServidor:lista?"Nenhum pagamento registrado.":"Histórico indisponível."}</p>:lista.map(p=>{
      const valido=p.situacao==="paga"&&Number.isSafeInteger(p.centavos)&&p.centavos>0&&Number.isFinite(Date.parse(p.em));
      return <details key={p.numero}><summary>{plano(p.plano).nome}, {p.situacao}</summary>
        <p>{p.numero} · {dia(p.em)} · {p.meio==="pix"?"Pix":"Cartão"} · {reais(p.centavos)}</p>
        {valido&&s?.emitente?<><h3>Recibo de pagamento</h3><p>Recebido por {s.emitente}</p>
          {s.pagador&&<p>Pago por {s.pagador}</p>}<button onClick={e=>{
          const recibo=e.currentTarget.closest("details");
          recibo?.classList.add("aq-imprimir");
          try{window.print()}finally{recibo?.classList.remove("aq-imprimir")}
        }}>Imprimir ou salvar recibo</button></>:<p>Recibo indisponível.</p>}</details>;
    })}</section>;
}
export function ResumoAssinatura(){
  const s=usarServidor(),a=s?.assinatura,agora=usarAgora(a?.ativa?1000:0);
  return <section className="aq-conta"><h2>Minha assinatura</h2>
    {!s?<p>{semServidor}</p>:!s.usuario?<a href="#/conta">Entrar na conta</a>:<>
      <p>{!a?"Dados do plano indisponíveis.":vigente(a,agora)?
        (a.plano?plano(a.plano).nome:"Plano ativo")+" até "+hora(a.ate!)+".":"Sem plano pago vigente."}</p>
      {a&&vigente(a,agora)&&<p>{a.meio==="pix"?"Pix, sem renovação automática.":a.meio==="cartao"?
        "Cartão, renovação "+(a.renova?"ativada.":"desativada."):"Meio de pagamento não informado."}</p>}
      {s.cortesiaAte&&Date.parse(s.cortesiaAte)>agora&&<p>Cortesia até {hora(s.cortesiaAte)}.</p>}
      <a href="#/detalhes-assinatura">Ver detalhes e recibos</a></>}
    <Atualizar/></section>;
}
export function Assinatura(){
  const s=usarServidor(),a=s?.assinatura,agora=usarAgora(a?.ativa?1000:0);
  return <article className="aq-conta"><h1>Assinatura</h1><ResumoAssinatura/>
    {vigente(a,agora)?<><RenovacaoPix/><AmpliarPlano/></>:<Opcoes lista={planos} acao="assinar"/>}
    <a href="#/condicoes-assinatura">Condições da assinatura</a></article>;
}
export function DetalhesAssinatura(){
  const s=usarServidor(),a=s?.assinatura,agora=usarAgora(a?.ativa?1000:0);
  useEffect(()=>{
    if(window.location.hash.includes("secao=ampliar")) document.getElementById("ampliar")?.scrollIntoView({block:"start"});
  },[a]);
  return <article className="aq-conta"><h1>Detalhes da assinatura</h1><ResumoAssinatura/>
    <RenovacaoPix/><AmpliarPlano/>
    {a&&vigente(a,agora)&&<section className="aq-conta"><h2>Gerenciar assinatura</h2>
      <p>{motivoPagamento(s)}</p>
      {a.meio==="cartao"&&a.renova&&<Confirmar pedido={{acao:"cancelar"}} rotulo="Desativar renovação">O acesso continua até {hora(a.ate!)}.</Confirmar>}
      {a.desistirAte&&Date.parse(a.desistirAte)>agora?<><p>Prazo para desistir até {hora(a.desistirAte)}.</p>
        <Confirmar pedido={{acao:"desistir"}} rotulo="Pedir reembolso">
          {a.desistirCentavos!=null&&"Valor de "+reais(a.desistirCentavos)+". "}
          {a.desistirResta?"Acesso restante até "+hora(a.desistirResta)+".":"O período reembolsado será encerrado."}</Confirmar></>:
        <p>Reembolso indisponível para este período.</p>}</section>}
    <Recibos/><a href="#/assinatura">Consultar planos</a> <a href="#/contato?motivo=assinatura">Falar com o suporte</a></article>;
}
export function CaixasAssinante({cronograma,temas,jornada}:{cronograma?:ReactNode;temas?:ReactNode;jornada?:ReactNode}={}){
  const s=usarServidor(),agora=usarAgora(s?.usuario?30000:0);
  if(!s?.usuario||!(vigente(s.assinatura,agora)||Date.parse(s.cortesiaAte??"")>agora)) return null;
  return <section className="aq-conta"><h2>Continuar estudando</h2><div className="aq-grade">
    {cronograma??<a href="#/cronograma">Cronograma de hoje</a>}{temas??<a href="#/treinar">Treinar por tema</a>}
    {jornada??<a href="#/minha-pagina">Meu progresso</a>}</div></section>;
}
