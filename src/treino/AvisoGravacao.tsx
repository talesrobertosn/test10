import {useState} from "react";
import {APLICATIVO_DADOS} from "../marca";
import {contaDoEstudo,vigiarConta} from "./historico";
import {saldoHistorico} from "./sincronia";
import type {Dados} from "./tipos";

export function copiaDeEmergencia(dados:Dados){
  return JSON.stringify({aplicativo:APLICATIVO_DADOS,versao:1,exportadoEm:new Date().toISOString(),
    historico:dados.historico,notas:dados.notas,favoritas:dados.favoritas});
}

export function AvisoGravacao({dados}:{dados:Dados}){
  const [vigente]=useState(()=>vigiarConta());
  const [erro,falhar]=useState(false);
  const conta=contaDoEstudo();
  const em=conta&&saldoHistorico(conta,dados.historico).em;
  function baixar(){
    if(!vigente())return;
    try{
      const arquivo=new Blob([copiaDeEmergencia(dados)],{type:"application/json"});
      const url=URL.createObjectURL(arquivo);
      const a=document.createElement("a");
      a.href=url;
      a.download="anestesio-estudo-"+new Date().toISOString().slice(0,10)+".json";
      a.click();
      setTimeout(()=>URL.revokeObjectURL(url),2000);
      falhar(false);
    }catch{falhar(true)}
  }
  return <aside className="institucional-bloco">
    <p role="alert">O navegador não salvou as últimas alterações. Antes de fechar esta aba, baixe uma cópia das respostas, notas e favoritas.</p>
    {em&&<p>Última confirmação do histórico na conta em {new Date(em).toLocaleString("pt-BR")}.</p>}
    <button type="button" className="botao principal" onClick={baixar}>Baixar cópia do estudo</button>
    {erro&&<p role="alert">O download falhou. Mantenha esta aba aberta e libere espaço no aparelho.</p>}
  </aside>;
}
