import {lazy,Suspense,useEffect} from "react";
import {usarFerramenta,lerLista,salvarLista} from "../calculadoras/sobDemanda";
import {calculadoraDeConta,usarAcesso} from "../treino/niveis";
import {AntesDeUsar,usarAceite} from "../calculadoras/Responsabilidade";
import {BotoesConta} from "../componentes/ConviteConta";
import {SoParaVer} from "../componentes/Exemplo";
import "../calculadoras.css";

const Formulario=lazy(()=>import("../componentes/FormularioFerramenta").then(m=>({default:m.FormularioFerramenta})));
const espera=<p role="status">Carregando calculadora...</p>;

export function Calculadora({id}:{id:string}){
  const carga=usarFerramenta(id), f=carga?.valor;
  const conta=usarAcesso("calculadoras"),plano=usarAcesso("demaisCalculadoras");
  const acesso=f?.exemplo?"livre":calculadoraDeConta(id)?conta:plano;
  const {aceito,aceitar}=usarAceite();
  useEffect(()=>{
    if(f) salvarLista("recentes",[f.id,...lerLista("recentes").filter(i=>i!==f.id)].slice(0,4));
  },[f]);
  const painel=f&&<Suspense fallback={espera}><Formulario key={id} ferramenta={f}/></Suspense>;
  return <div className="pagina calc-detalhe">
    <div className="calc-voltar"><a href="#/calculadoras">Voltar às calculadoras</a>
      {f&&aceito&&acesso==="livre"&&<button className="botao" onClick={()=>window.print()}>Imprimir</button>}</div>
    {!carga?espera:carga.erro?<div role="alert"><h1>Falha ao carregar a calculadora</h1>
      <button className="botao" onClick={()=>location.reload()}>Tentar novamente</button></div>:
      !f?<><h1>Calculadora indisponível</h1><p>Esta ferramenta não está publicada.</p></>:<>
        {f.exemplo&&<strong className="calc-exemplo">Exemplo de laboratório</strong>}
        <h1>{f.nome}</h1><p>{f.descricao}</p>
        {acesso==="conferindo"?espera:acesso==="fechado"?<>
          {conta==="livre"?<a className="botao" href="#/planos">Ver planos para usar esta ferramenta</a>:<BotoesConta/>}
          <SoParaVer motivo={conta==="livre"?"calculadoraPlano":"calculadora"}>{painel}</SoParaVer>
        </>:aceito?painel:<AntesDeUsar aceitar={aceitar}/>}
        <div className="detalhes"><h2>Método e fonte</h2><p>{f.metodo}</p>
          {f.fonteExterna?<a href={f.fonteExterna.url}>{f.fonteExterna.texto}</a>:f.origem.projeto}
          {f.origem.licenca&&<p>{f.origem.licenca} · {f.origem.idOriginal}</p>}
        </div>
      </>}
  </div>;
}
