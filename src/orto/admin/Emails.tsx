import {useEffect,useState} from "react";
import {cliente} from "../../admin/questoes/administrador";
import {lerConsulta,trocarConsulta} from "../../rota";

const categorias={conquistas:"E-mails de conquistas",relatorio:"Relatórios de estudo",lembretes:"Lembretes de estudo",cartas:"Mensagens pessoais"};
export function linkAntigoDeEmails(q:URLSearchParams){
  return !q.has("c")&&(q.has("u")||q.has("t"));
}

// Os links antigos têm uma assinatura própria e usam a função original.
export default function Emails(){
  const [q]=useState(lerConsulta);
  const u=q.get("u"),t=q.get("t"),tipo=q.get("tipo")??"conquistas";
  const valido=Object.hasOwn(categorias,tipo);
  const [estado,mudar]=useState("enviando");
  useEffect(()=>{
    if(!u||!t||!valido){mudar("invalido");return}
    let saiu=false;
    async function cancelar(){
      try{
        const {error,data}=await (await cliente()).functions.invoke("enviar-email",{body:{
          acao:"descadastrar",u,t,...(tipo==="conquistas"?{}:{tipo})
        }});
        if(error||data?.erro||data?.ok===false)throw Error();
        if(!saiu){mudar("ok");trocarConsulta("")}
      }catch{if(!saiu)mudar("erro")}
    }
    void cancelar();
    return ()=>{saiu=true};
  },[u,t,tipo,valido]);
  return <article className="pagina estreita institucional">
    <h1>{valido?categorias[tipo as keyof typeof categorias]:"E-mails"}</h1>
    <p role="status">{estado==="ok"?"O envio deste tipo de e-mail foi desligado.":estado==="enviando"?"Atualizando sua preferência…":estado==="invalido"?"Link inválido.":"Serviço indisponível. Não foi possível confirmar a alteração."}</p>
    <a href="#/minha-pagina/preferencias">Preferências de e-mail</a>
  </article>;
}
