import {useEffect,useState,type ReactNode} from "react";
import {cliente} from "../../admin/questoes/administrador";
import {Barras} from "../../admin/ui/graficos";
import {Faixa,Numeros,Vazio} from "../../admin/ui/kit";
export {data,dataHora,haQuanto} from "../../admin/dados/tempo";
export {Quadro as Painel,Busca,Selo,Faixa,Carregando} from "../../admin/ui/kit";
export const inteiro=(n:number|null)=>n===null?"Sem registro":n.toLocaleString("pt-BR");
export const normalizar=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
export const combina=(campos:(string|null|undefined)[],termo:string)=>normalizar(campos.join(" ")).includes(termo);

export async function chamarRpc<T>(nome:string,args:Record<string,unknown>={}):Promise<T>{
  const {data,error}=await (await cliente()).rpc(nome,args);
  if(error)throw error;
  return data as T;
}

export function usarRpc<T>(nome:string,intervalo?:number){
  const [vista,mostrar]=useState<{dados?:T;erro?:boolean}>({});
  const [versao,mudar]=useState(0);
  useEffect(()=>{
    let saiu=false,timer:number|undefined;
    async function carregar(){
      try{
        const dados=await chamarRpc<T>(nome);
        if(dados==null)throw Error();
        if(!saiu)mostrar({dados});
      }catch{if(!saiu)mostrar({erro:true})}
      if(!saiu&&intervalo)timer=window.setTimeout(carregar,intervalo);
    }
    void carregar();
    return ()=>{saiu=true;window.clearTimeout(timer)};
  },[nome,versao,intervalo]);
  return {...vista,recarregar:()=>mudar(v=>v+1)};
}

export const Indisponivel=({tentar}:{tentar:()=>void})=>
  <Faixa tom="aviso" titulo="Dados indisponíveis">Não foi possível consultar o servidor. <button className="pn-botao contorno" onClick={tentar}>Tentar novamente</button></Faixa>;
export const Estado=({titulo,texto}:{titulo:string;texto?:string})=><Vazio titulo={titulo}>{texto}</Vazio>;
export const Metrica=({rotulo,valor,nota}:{rotulo:string;valor:ReactNode;nota?:ReactNode})=>
  <Numeros itens={[{nome:rotulo,valor,nota}]}/>;
export const Ranking=({itens}:{itens:{nome:string;valor:number;detalhe?:string}[]})=>
  <Barras itens={itens.map(x=>({...x,nota:x.detalhe}))}/>;
export const Filtro=({ativo,aoClicar,contagem,children}:{ativo:boolean;aoClicar:()=>void;contagem:number;children:ReactNode})=>
  <button type="button" className={"pn-botao"+(ativo?"":" contorno")} aria-pressed={ativo} onClick={aoClicar}>{children} ({contagem})</button>;
