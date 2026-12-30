import {useEffect,useState} from "react";
import {usarContaAtiva} from "../../componentes/AcessoConta";
import {autenticacao,contaPed} from "../../treino/imagens";

export async function cliente(){
  const conta=contaPed();
  if(!conta) throw Error("Este ambiente está sem o servidor de contas.");
  // O cliente do Supabase só é baixado quando há conta: quem estuda sem entrar não carrega nada disso.
  return (await import("../../treino/PainelConta")).iniciar(conta.url,conta.chave);
}

let conhecido:{usuario:string;admin:Promise<boolean>}|undefined;
/** Os atalhos de edição dentro das questões. Pedem as tabelas de edição, que o site só com login não usa. */
export function usarAdministrador():boolean{
  return usarContaAdministradora()&&contaPed()!==null;
}
/** A conta é de administrador? Quem responde é o servidor (ped_sou_admin). Abre o caminho para o painel em Minha página. */
export function usarContaAdministradora():boolean{
  const ativa=usarContaAtiva();
  const [admin,definir]=useState(false);
  useEffect(()=>{
    definir(false);
    const conta=autenticacao();
    if(!ativa||!conta) return;
    let vivo=true;
    (async()=>{
      const c=(await import("../../treino/PainelConta")).iniciar(conta.url,conta.chave);
      const usuario=(await c.auth.getSession()).data.session?.user.id;
      if(!usuario) return false;
      if(conhecido?.usuario!==usuario) conhecido={usuario,admin:(async()=>{
        const {data,error}=await c.rpc("ped_sou_admin");
        if(error) throw error;
        return data===true;
      })()};
      return conhecido.admin;
    })().then(r=>{if(vivo) definir(r)}).catch(()=>{conhecido=undefined});
    return ()=>{vivo=false};
  },[ativa]);
  return admin;
}
