import {Assinatura,AvisoVencimento,DetalhesAssinatura} from "./assinatura";
import {Apoio,AvisoBloqueioDiario,AvisoCookies,AvisoTermos,Conta,ConviteLimiteDoDia} from "./avisos";
import {AplicarConvite,ConviteCompartilhar,ConviteDiario,ConviteRecebido,Indicar,Presente} from "./convites";
import {rotaLivre} from "./regras";

/** As rotas de login, planos, condições, perfil e suporte continuam no aplicativo. */
export function paginaConta([pagina,codigo]:string[]){
  switch(pagina){
    case "indicar":return <Indicar/>;
    case "convite":return <ConviteRecebido key={codigo} codigo={codigo??""}/>;
    case "presente":return <Presente/>;
    case "assinatura":return <Assinatura/>;
    case "detalhes-assinatura":return <DetalhesAssinatura/>;
    case "painel-conta":return <Conta/>;
    case "apoio":return <Apoio/>;
    default:return null;
  }
}
export function AvisosConta({rota,respondidas}:{rota:string[];respondidas?:number}){
  const caminho="/"+rota.join("/"),livre=rotaLivre(caminho);
  return <>
    <AplicarConvite respondidas={respondidas}/>
    <ConviteDiario caminho={caminho}/>
    <ConviteCompartilhar ativo={!rota.length}/>
    {livre&&<>
      <AvisoCookies/><AvisoTermos/><AvisoVencimento/>
      <AvisoBloqueioDiario caminho={caminho}/><AvisoBloqueioDiario variante="chip" caminho={caminho}/>
      <ConviteLimiteDoDia/>
    </>}
  </>;
}
