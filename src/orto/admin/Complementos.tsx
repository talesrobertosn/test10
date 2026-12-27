import {useState} from "react";
import {cliente} from "../../admin/questoes/administrador";
import {usarAcoes} from "../../admin/dados/usarFonte";
import {Busca,Carregando,Faixa,Quadro} from "../../admin/ui/kit";
import {andar} from "../../admin/dados/tempo";
import {usarRpc,chamarRpc,Indisponivel,normalizar} from "./apoio";

export function ExcluirConta({id,email}:{id:string;email:string|null}){
  const [aberta,abrir]=useState(false),[texto,escrever]=useState("");
  const [ocupada,ocupar]=useState(false),[erro,avisar]=useState(false);
  const confere=!!email&&texto.trim()===email;
  async function excluir(){
    if(!confere||ocupada||!window.confirm("Excluir definitivamente esta conta e seus dados?"))return;
    ocupar(true);avisar(false);
    try{
      const {data,error}=await (await cliente()).functions.invoke("excluir-conta",{
        body:{email,id_usuario:id,solicitacao_confirmada:true}
      });
      if(error||data?.ok!==true||data.excluida!==true)throw Error();
      location.replace("#/admin/usuarios");
      location.reload();
    }catch{avisar(true);ocupar(false)}
  }
  return <Quadro titulo="Excluir conta">
    {!email?<Faixa>Esta conta não tem e-mail para confirmar a exclusão.</Faixa>:!aberta?
      <button type="button" className="pn-botao contorno" onClick={()=>abrir(true)}>Revisar exclusão</button>:<>
        <Faixa tom="aviso">A exclusão da conta e de seus dados é permanente.</Faixa>
        <label className="pn-campo">Digite o e-mail da conta<input type="email" autoComplete="off" value={texto} disabled={ocupada} onChange={e=>escrever(e.target.value)}/></label>
        <button type="button" className="pn-botao contorno" disabled={ocupada} onClick={()=>{abrir(false);escrever("");avisar(false)}}>Cancelar</button>
        <button type="button" className="pn-botao" disabled={!confere||ocupada} onClick={()=>void excluir()}>Excluir definitivamente</button>
        {erro&&<Faixa tom="erro">Exclusão não confirmada. Atualize a ficha antes de tentar novamente.</Faixa>}
      </>}
  </Quadro>;
}

export function ReprocessarAviso({id,feito}:{id:string;feito:()=>void}){
  const acoes=usarAcoes(),[ocupado,ocupar]=useState(false),[recado,dizer]=useState("");
  async function processar(){
    if(!window.confirm("Consultar o Mercado Pago novamente e atualizar o acesso desta conta?"))return;
    ocupar(true);
    try{
      const r=await acoes.servidor({acao:"reprocessar",aviso:id});
      dizer(!r.certo?r.recado:r.dados.situacao==="erro"?"O aviso falhou de novo.":"Consulta concluída.");
      if(r.certo)feito();
    }catch{dizer("Serviço indisponível.")}finally{ocupar(false)}
  }
  return <><button type="button" className="pn-botao contorno" disabled={ocupado} onClick={()=>void processar()}>Processar de novo</button>
    <span role="status">{recado}</span></>;
}

export function Exclusividade(){
  const q=usarRpc<{recursos_exclusivos:boolean}[]>("obter_config_premium_admin");
  const [salvando,ocupar]=useState(false),[erro,avisar]=useState(false);
  const ativo=q.dados?.[0]?.recursos_exclusivos;
  async function alterar(){
    if(typeof ativo!=="boolean"||!window.confirm(ativo?"Liberar os recursos pagos para todas as contas?":"Restringir os recursos pagos aos assinantes?"))return;
    ocupar(true);avisar(false);
    try{
      await chamarRpc("definir_config_premium_admin",{p_exclusivos:!ativo});
      q.recarregar();
    }catch{avisar(true)}finally{ocupar(false)}
  }
  return <Quadro titulo="Recursos pagos">
    {q.erro||q.dados&&typeof ativo!=="boolean"?<Indisponivel tentar={q.recarregar}/>:!q.dados?<Carregando/>:
      <button type="button" className="pn-botao contorno" role="switch" aria-checked={ativo} disabled={salvando} onClick={()=>void alterar()}>Só para assinantes · {ativo?"Sim":"Não"}</button>}
    {erro&&<Faixa tom="erro">Não foi possível confirmar a alteração.</Faixa>}
  </Quadro>;
}

export function DiasCortesia({base,escolher}:{base:string;escolher:(dia:string)=>void}){
  const [dias,mudar]=useState("");
  return <label className="pn-campo">Dias de cortesia
    <input type="number" min={1} max={1830} value={dias} onChange={e=>{
      const n=e.target.valueAsNumber;
      mudar(e.target.value);
      if(e.target.validity.valid&&Number.isInteger(n))escolher(andar(base,n));
    }}/>
  </label>;
}

export function usarSelecaoCartas(rever:()=>void,atualizar:()=>void){
  const [busca,buscar]=useState(""),[todos,mostrar]=useState(false);
  const termo=normalizar(busca.trim());
  return {todos,combina:(p:{nome:string|null;email:string|null})=>normalizar([p.nome,p.email].join(" ")).includes(termo),
    controles:<div className="pn-filtros">
      <Busca rotulo="Buscar por nome ou e-mail" valor={busca} mudar={v=>{buscar(v);rever()}}/>
      <button className="pn-botao contorno" type="button" aria-pressed={todos} onClick={()=>mostrar(!todos)}>Mostrar cenários vazios</button>
      <button className="pn-botao contorno" type="button" onClick={()=>{rever();atualizar()}}>Atualizar seleção</button>
    </div>};
}
