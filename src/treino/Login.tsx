import {MARCA} from "../marca";
import {useEffect,useState} from "react";
import {usarContaAtiva} from "../componentes/AcessoConta";
import {seguirDepoisDeEntrar} from "./depoisDeEntrar";
import {retorno} from "./Conta";
import {mensagemRetorno} from "./retorno";
import {usarOpcaoGoogle} from "./opcaoGoogle";
import {Acesso} from "./Acesso";
import {iniciar} from "./PainelConta";
import {fraseGratis} from "./cota";
import {somenteLogin,vendaLigada,type configurarConta} from "./configConta";
import {EsperaTurma} from "../componentes/EsperaTurma";
import {Topo} from "./cadernos/Comuns";
import {LogIn} from "lucide-react";

declare const __CONTA_PED__: ReturnType<typeof configurarConta>;

// O Vite substitui a constante por um objeto. Fora do componente a referência
// não muda quando o formulário ou a disponibilidade do Google mudam.
const conf=__CONTA_PED__;

export default function Login(){
  const ativa=usarContaAtiva();
  const [jaEntrou]=useState(ativa);
  const confirmando=location.hash==="#/conta/confirmando"&&!!retorno;
  const mensagem=mensagemRetorno(location.hash);
  const [criando,mudarModo]=useState(location.hash==="#/conta/criar");
  const [cliente,usar]=useState<ReturnType<typeof iniciar>>();
  const google=usarOpcaoGoogle(conf);
  useEffect(()=>{
    if(conf)usar(iniciar(conf.url,conf.chave));
  },[conf]);
  useEffect(()=>{if(ativa&&!confirmando&&(!mensagem||!jaEntrou)){if(jaEntrou)location.replace("#/minha-pagina");else seguirDepoisDeEntrar()}},[ativa,confirmando,mensagem,jaEntrou]);
  return <div className="cd-coluna cd-login">
    <Topo id="entrada-titulo" selo={MARCA.nome} icone={LogIn} cena="entrar" titulo={criando?"Comece grátis hoje":"Entrar na sua conta"}>
        {mensagem&&<p role="alert">{mensagem}</p>}
        {criando&&somenteLogin&&!vendaLigada?<p>O cadastro está em teste. Apenas os e-mails da equipe podem ser confirmados.</p>:criando?
          <p>Crie a conta, responda e veja o gabarito na hora. {fraseGratis}</p>:
          <p>{conf?somenteLogin?"Use sua conta em até dois aparelhos ao mesmo tempo. Ao entrar em um terceiro, a sessão mais antiga é encerrada.":"Entre para salvar seu progresso. Você pode usar até dois aparelhos ao mesmo tempo. Ao entrar em um terceiro, a sessão mais antiga é encerrada.":somenteLogin?"O acesso às contas está indisponível agora.":"As contas ainda não estão abertas. Enquanto isso, use o banco inteiro sem conta: respostas, erros e revisões ficam neste navegador."}</p>}
        {!conf&&!somenteLogin&&!mensagem&&<a className="cd-acao" href="#/treinar"><strong>Continuar sem conta</strong></a>}
        <a href="#/">Voltar ao início</a>
    </Topo>
    {(conf||confirmando||mensagem)&&<div className="cd-login__form">
      {confirmando?<div className="ped-acesso"><EsperaTurma compacta>Confirmando o acesso…</EsperaTurma></div>:
        ativa&&mensagem?<section className="ped-acesso"><p>Já existe uma conta aberta neste navegador.</p>
          <a href="#/minha-pagina">Abrir Minha página</a>{" · "}<a href="#/minha-pagina/dados">Conferir conta e sair</a></section>:
        cliente?<Acesso cliente={cliente} google={google.estado==="ativo"} tentarGoogle={google.estado==="falha"?google.tentar:undefined} inicial={location.hash==="#/conta/criar"?"criar":"entrar"} aoMudarModo={mudarModo}/>:<div className="ped-acesso">{conf?<EsperaTurma compacta>Abrindo sua conta…</EsperaTurma>:<><p role="status">Acesso à conta fechado por enquanto.</p><a className="botao" href="#/">Voltar ao início</a></>}</div>}
    </div>}
  </div>;
}
