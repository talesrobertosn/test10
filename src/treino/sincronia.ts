import {APLICATIVO_DADOS} from "../marca";
import type {SupabaseClient} from "@supabase/supabase-js";
import {chaveDados,gravar,ler,lerDados} from "./historico";
import type {Dados,Tentativa} from "./tipos";
import {aoMudarFlashcards,compararComConta,gravarProgresso} from "../flashcards/progresso";

import {compararRetomada} from "./retomada";
const tabela="ped_progresso";
type Recibo={em:number;ids:string[]};
export const reciboDe=(usuario:string)=>"anestesio:confirmacao:v1:"+usuario;
const identificador=(t:Tentativa)=>t.id+"/"+t.data;

export function confirmarHistorico(usuario:string,historico:Tentativa[]){
  // Só após resposta do servidor. O recibo não guarda texto, notas ou alternativas.
  const recibo:Recibo={em:Date.now(),ids:historico.map(identificador)};
  if(gravar(reciboDe(usuario),recibo) && typeof window!=="undefined")
    window.dispatchEvent(new Event("anestesio:confirmacao"));
}

export function saldoHistorico(usuario:string,historico:Tentativa[]){
  const recibo=ler<Recibo|null>(reciboDe(usuario),null);
  const valido=recibo && Number.isSafeInteger(recibo.em) && recibo.em>0 &&
    recibo.em<=8640000000000000 && Array.isArray(recibo.ids);
  const salvas=new Set(valido?recibo.ids:[]);
  const pendentes=new Set(historico.map(identificador).filter(id=>!salvas.has(id)));
  return {em:valido?recibo.em:null,pendentes:pendentes.size};
}

const vazio:Dados={historico:[],notas:{},favoritas:[]};

/** As linhas de um bloco V/F viajam dentro da tentativa. Cópias antigas não as têm. */
function itensValidos(itens:unknown){
  const marca=(m:unknown)=>m===null||m==="V"||m==="F",tri=(c:unknown)=>c===null||typeof c==="boolean";
  return itens===undefined||Array.isArray(itens)&&itens.length>0&&itens.length<=26&&itens.every(i=>i&&typeof i==="object"&&
    marca(i.m)&&tri(i.c)&&(i.s===undefined||Number.isFinite(i.s)&&i.s>=0)&&(i.k===undefined||["seguro","duvida","chute"].includes(i.k)));
}
function conferir(t:Tentativa){
  if(!t || typeof t.id!=="string" || !t.id || !Number.isSafeInteger(t.data) || t.data<1 ||
    !["treino","simulado"].includes(t.modo) || typeof t.resposta!=="string" || !t.resposta.trim() ||
    !(t.certa===null||typeof t.certa==="boolean") || !itensValidos(t.itens) || !Number.isFinite(t.segundos) || t.segundos<0 ||
    (t.confianca!==undefined && !["seguro","duvida","chute"].includes(t.confianca)))throw Error("Resposta inválida");
  const {id,data,modo,resposta,certa,segundos,confianca}=t;
  return {id,data,modo,resposta,certa,segundos,confianca,
    ...(t.itens?{itens:t.itens.map(({m,c,s,k})=>({m,c,...(s!==undefined?{s}:{}),...(k?{k}:{})}))}:{})};
}

class Divergencia extends Error {}

// O identificador já comparou a questão e a data. Evita serializar o histórico a cada envio.
function mesmaResposta(a:Tentativa,b:Tentativa){
  return a.resposta===b.resposta&&a.certa===b.certa&&a.modo===b.modo&&
    a.segundos===b.segundos&&a.confianca===b.confianca;
}

// Um mesmo id e instante podem identificar versões incompatíveis após importar uma cópia.
// Só a interseção exata pode receber um recibo, sem gravar respostas no recibo.
export function confirmarCoincidentes(usuario:string,conta:Tentativa[],local:Tentativa[]){
  const versoes=new Map<string,Tentativa|null>();
  for(const item of conta){
    const id=identificador(item),anterior=versoes.get(id);
    versoes.set(id,anterior===undefined||(anterior&&mesmaResposta(anterior,item))?item:null);
  }
  for(const item of local){
    const id=identificador(item),remota=versoes.get(id);
    if(remota&&!mesmaResposta(remota,item))versoes.delete(id);
  }
  confirmarHistorico(usuario,local.filter(t=>versoes.get(identificador(t))));
}

export function unirHistorico(conta:Tentativa[],local:Tentativa[]){
  const unicas=new Map<string,Tentativa>();
  for(const item of [...conta,...local]){
    const t=conferir(item);
    const chave=identificador(t);
    const anterior=unicas.get(chave);
    if(anterior && !mesmaResposta(anterior,t))throw new Divergencia("Respostas divergentes");
    unicas.set(chave,t);
  }
  return [...unicas.values()].sort((a,b)=>a.data-b.data || a.id.localeCompare(b.id));
}

// Uma duplicata pode ocupar o lugar de outra resposta sem mudar a contagem.
// unirHistorico já conferiu os demais campos e rejeitou divergências.
function mesmaSequencia(itens:Tentativa[],unidos:Tentativa[]){
  return itens.length===unidos.length && itens.every((t,i)=>t.id===unidos[i].id&&t.data===unidos[i].data);
}

// A versão impede sobrescrever uma cópia manual ou uma atualização de outra aba.
export async function sincronizar(cliente:SupabaseClient,usuario:string,ativa:()=>boolean,sinal=new AbortController().signal){
  const chave=chaveDados;
  for(let tentativa=0;tentativa<3 && ativa() && chaveDados===chave;tentativa++){
    const {data,error}=await cliente.from(tabela).select("versao,dados").eq("usuario",usuario).abortSignal(sinal).maybeSingle();
    if(sinal.aborted||error)throw error??Error("Conexão interrompida");
    if(!ativa() || chaveDados!==chave)return;
    const remoto=data?.dados ?? {...vazio,aplicativo:APLICATIVO_DADOS,versao:1};
    if(remoto.aplicativo!==APLICATIVO_DADOS || remoto.versao!==1 || !Array.isArray(remoto.historico))
      throw Error("Versão incompatível");
    const local=lerDados();
    let historico:Tentativa[];
    try{
      historico=unirHistorico(remoto.historico,local.historico);
    }catch(erro){
      if(erro instanceof Divergencia)confirmarCoincidentes(usuario,remoto.historico,local.historico);
      throw erro;
    }
    if(!mesmaSequencia(local.historico,historico)){
      if(!gravar(chave,{...local,historico}))throw Error("Sem espaço");
      window.dispatchEvent(new StorageEvent("storage",{key:chave}));
    }
    // Os flashcards vão junto, na mesma cópia. Uma versão que este site não entende fica como está na conta.
    const cartoes=compararComConta(remoto.flashcards);
    if(cartoes?.mudaLocal&&!gravarProgresso(cartoes.unido,"conta"))throw Error("Sem espaço");
    const retomada=compararRetomada(usuario,remoto.retomada);
    if(!retomada&&mesmaSequencia(remoto.historico,historico)&&!cartoes?.mudaConta){
      if(data)confirmarHistorico(usuario,historico);
      return data?.versao??null;
    }
    const valores={versao:crypto.randomUUID(),dados:{...remoto,historico,...(retomada?{retomada}:{}),...(cartoes?.mudaConta?{flashcards:cartoes.unido}:{}),exportadoEm:new Date().toISOString()}};
    const operacao=data
      ?cliente.from(tabela).update(valores).eq("usuario",usuario).eq("versao",data.versao)
      :cliente.from(tabela).insert({usuario,...valores});
    const retorno=await operacao.select("versao").abortSignal(sinal).maybeSingle();
    if(sinal.aborted)throw Error("Confirmação pendente");
    if(retorno.error && retorno.error.code!=="23505")throw retorno.error;
    if(retorno.data?.versao===valores.versao){
      if(ativa() && chaveDados===chave)confirmarCoincidentes(usuario,historico,lerDados().historico);
      return valores.versao;
    }
  }
  if(ativa())throw Error("O histórico mudou");
}

export function acompanharDesempenho(cliente:SupabaseClient, usuario:string, completa:()=>boolean,
  status:(texto:string)=>void, expirar:()=>void){
  let ativo=true, ocupado=false, pendente=true, registrar=true;
  let temporizador=0, alterouDurante=false, proximoSinal=0;
  let pedido:AbortController|undefined;
  let versaoRecebida:string|null|undefined;
  const ativa=()=>ativo && !completa();
  const aviso="Sincronização pendente. Mantenha o histórico neste aparelho até reconectar.";
  function desconectar(){
    pendente=true;
    window.clearTimeout(temporizador);
    pedido?.abort();
    if(ativo)status(aviso);
  }
  async function verificar(){
    if(!ativo || ocupado)return;
    if(navigator.onLine===false){desconectar();return}
    ocupado=true;
    // Se a resposta do servidor se perder, a próxima consulta confere a versão
    // gravada antes de decidir se ainda precisa enviar alguma tentativa.
    const controle=pedido=new AbortController();
    const prazo=window.setTimeout(()=>controle.abort(),18000);
    alterouDurante=false;
    try {
      const {data,error}=await cliente.rpc("ped_sessao_atual",{registrar}).abortSignal(controle.signal);
      if(!ativo)return;
      if(controle.signal.aborted||error || typeof data!=="boolean")throw Error();
      if(!data){expirar();return}
      registrar=false;
      // Falhas de presença não devem interromper o salvamento do treino.
      if(!document.hidden&&Date.now()>=proximoSinal){
        proximoSinal=Date.now()+60000;
        void Promise.resolve().then(()=>cliente.rpc("ped_presenca",{listar:false})).catch(()=>{});
      }
      // A outra tela pode ter salvo mesmo sem nenhum evento local.
      // Consultar apenas a versão evita baixar todo o histórico a cada ciclo.
      if(!pendente&&ativa()&&!document.hidden){
        const remoto=await cliente.from(tabela).select("versao").eq("usuario",usuario).abortSignal(controle.signal).maybeSingle();
        if(!ativa())return;
        if(remoto.error||controle.signal.aborted)throw Error("Falha ao verificar a versão");
        if((remoto.data?.versao??null)!==versaoRecebida)pendente=true;
      }
      if(pendente && ativa()){
        pendente=false;
        versaoRecebida=await sincronizar(cliente,usuario,ativa,controle.signal);
        if(ativa() && !pendente)status("Desempenho sincronizado com a conta.");
      }
    }catch(erro){
      const conflito=erro instanceof Divergencia;
      pendente=!conflito||alterouDurante;
      if(ativo)status(conflito
        ?"Há versões diferentes da mesma tentativa. Abra Progresso na nuvem e consulte sua cópia para comparar as respostas."
        :aviso);
    }finally{
      window.clearTimeout(prazo);
      pedido=undefined;
      ocupado=false;
      if(ativo&&navigator.onLine){
        window.clearTimeout(temporizador);
        temporizador=window.setTimeout(verificar,alterouDurante?100:pendente&&!registrar&&!completa()?5000:20000);
      }
    }
  }
  function alteracao(e:Event){
    const {antes,dados}=(e as CustomEvent<{antes:Dados;dados:Dados}>).detail;
    if(antes.historico===dados.historico)return;
    pendente=true;
    alterouDurante=ocupado;
    if(!completa())status("Salvando desempenho…");
    void verificar();
  }
  // Nos cartões as respostas saem a cada poucos segundos: um envio só leva as que se juntarem na espera.
  let esperando=false;
  const pararFlashcards=aoMudarFlashcards(()=>{
    pendente=true;
    alterouDurante=ocupado;
    if(esperando||completa())return;
    esperando=true;
    window.setTimeout(()=>{
      esperando=false;
      if(ativa()&&pendente){window.clearTimeout(temporizador);void verificar()}
    },4000);
  });
  function retomar(){
    if(!document.hidden){
      pendente=true;
      alterouDurante=ocupado;
      void verificar();
    }
  }
  let atraso=0;
  function mudouSessao(){
    pendente=true;
    alterouDurante=ocupado;
    window.clearTimeout(atraso);
    atraso=window.setTimeout(()=>{if(ativa()&&pendente)void verificar()},350);
  }
  function aoOcultar(e:Event){
    if((document.hidden||e.type==="pagehide")&&pendente&&ativa())void verificar();
  }
  document.addEventListener("visibilitychange",aoOcultar);
  window.addEventListener("anestesio:retomada",mudouSessao);
  window.addEventListener("anestesio:alteracao",alteracao);
  window.addEventListener("anestesio:conferir-conta",retomar);
  window.addEventListener("offline",desconectar);
  window.addEventListener("online",retomar);
  window.addEventListener("focus",retomar);
  window.addEventListener("pageshow",retomar);
  window.addEventListener("pagehide",aoOcultar);
  document.addEventListener("visibilitychange",retomar);
  temporizador=window.setTimeout(verificar,0);
  return ()=>{
    ativo=false;
    pararFlashcards();
    window.clearTimeout(atraso);
    window.removeEventListener("anestesio:retomada",mudouSessao);
    document.removeEventListener("visibilitychange",aoOcultar);
    pedido?.abort();
    window.clearTimeout(temporizador);
    window.removeEventListener("anestesio:alteracao",alteracao);
    window.removeEventListener("anestesio:conferir-conta",retomar);
    window.removeEventListener("offline",desconectar);
    window.removeEventListener("online",retomar);
    window.removeEventListener("focus",retomar);
    window.removeEventListener("pageshow",retomar);
    window.removeEventListener("pagehide",aoOcultar);
    document.removeEventListener("visibilitychange",retomar);
  };
}
