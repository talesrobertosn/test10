import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from "react";
import type {Assinatura,Meio} from "../../vendas/cobranca";
import type {IdPlano} from "../../vendas/planos";
import {comPeriodos,type Periodo} from "./regras";
import "./conta.css";

export type Indicacao={
  codigo:string;convidados:number;confirmados:number;dias_ganhos:number;limite:number;
  cortesia_ate?:string|null;fui_convidado?:boolean;minha_confirmada?:boolean;
  amigos?:{nome:string;entrou_em:string;respondidas:number;confirmada_em:string|null;dias:number}[];
};
export type Campanha={
  abre:number;fecha:number;dias:number;encerrado?:boolean;diferencaMs?:number;
  meu?:{codigo:string;dias:number;acesso_ate:string|null;resgatado_em:string};
};
export type Pagamento={numero:string;em:string;centavos:number;meio:Meio;plano:IdPlano;situacao:string};
export type ResultadoConvite="ok"|"codigo_invalido"|"proprio_codigo"|"ja_convidado"|"conta_antiga"|"erro";
export type PedidoPlano={acao:"assinar"|"ampliar"|"renovar";plano:IdPlano;meio:Meio;versao:string}
  |{acao:"cancelar"|"desistir"};
export type ServidorConta={
  usuario?:string;
  indicacao?:Indicacao;
  previa?:(codigo:string)=>Promise<string|null>;
  usarConvite?:(codigo:string)=>Promise<ResultadoConvite>;
  conferirIndicacao?:()=>Promise<void>;
  campanha?:Campanha;
  resgatar?:()=>Promise<void>;
  assinatura?:Assinatura;
  periodos?:Periodo[];
  pagador?:string;
  cortesiaAte?:string;
  pagamentos?:Pagamento[];
  emitente?:string;
  termosAceitos?:string;
  aceitarTermos?:(versao:string)=>Promise<void>;
  cookies?:(aceitos:boolean)=>void;
  atualizar?:()=>Promise<void>;
  // O adaptador publica o estado atualizado e só resolve após confirmação do servidor.
  sandbox?:{habilitado:boolean;executar:(pedido:PedidoPlano)=>Promise<void>};
};
const Contexto=createContext<ServidorConta|null>(null);
export const usarServidor=()=>useContext(Contexto);
export function ProvedorConta({servidor,children}:{servidor?:ServidorConta|null;children:ReactNode}){
  const valor=servidor?.usuario&&servidor.assinatura?
    {...servidor,assinatura:comPeriodos(servidor.assinatura,servidor.periodos)}:servidor;
  return <Contexto.Provider key={servidor?.usuario??"visitante"} value={valor??null}>{children}</Contexto.Provider>;
}
export const semServidor="Recurso indisponível. O servidor da conta não está configurado.";
export function ler(chave:string,aba=false){
  try{return (aba?sessionStorage:localStorage).getItem("anestesio:"+chave)}catch{return null}
}
export function gravar(chave:string,valor:string,aba=false){
  try{(aba?sessionStorage:localStorage).setItem("anestesio:"+chave,valor)}catch{ /* armazenamento indisponível */ }
}
export function usarAgora(intervalo=1000){
  const [agora,definir]=useState(Date.now);
  useEffect(()=>{
    if(!intervalo) return;
    const t=window.setInterval(()=>definir(Date.now()),intervalo);
    return ()=>window.clearInterval(t);
  },[intervalo]);
  return agora;
}
export function usarAcao(){
  const [ocupado,ocupar]=useState(false),[aviso,avisar]=useState("");
  const emCurso=useRef(false);
  async function executar(acao:()=>Promise<void>,sucesso:string){
    if(emCurso.current) return;
    emCurso.current=true;ocupar(true);avisar("");
    try{await acao();avisar(sucesso)}
    catch{avisar("Não foi possível confirmar. Atualize os dados antes de tentar de novo.")}
    finally{ocupar(false);emCurso.current=false}
  }
  return {ocupado,executar,mensagem:<span role="status">{ocupado?"Aguarde…":aviso}</span>};
}
export function Atualizar(){
  const s=usarServidor(),{executar,mensagem,ocupado}=usarAcao();
  return s?.atualizar?<div><button type="button" disabled={ocupado} onClick={()=>executar(s.atualizar!,"Dados atualizados.")}>Atualizar dados</button>{mensagem}</div>:null;
}
export function Copiar({texto,rotulo}:{texto:string;rotulo:string}){
  const [aviso,avisar]=useState("");
  async function copiar(){
    try{await navigator.clipboard.writeText(texto);avisar("Copiado.")}
    catch{avisar("Selecione o texto para copiar.");window.prompt("Copie o texto",texto)}
  }
  return <span><button type="button" onClick={copiar}>{rotulo}</button> <span role="status">{aviso}</span></span>;
}
