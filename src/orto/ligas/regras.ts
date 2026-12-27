export const codigoValido=(s:string)=>/^[A-F0-9]{12}$/.test(s)
export const nomeValido=(s:string)=>s.trim().length>=3&&s.trim().length<=60&&!/[<>@]/.test(s)
export function mensagem(erro:unknown){
  const erros:Record<string,string>={
    acesso_negado:"Você não faz parte desta liga ou não pode fazer essa alteração.",
    limite_ligas:"Você já criou o máximo de cinco ligas.",
    limite_membros:"Você já participa do máximo de 20 ligas.",
    liga_cheia:"Esta liga atingiu o limite de 300 membros.",
    convite_invalido:"Convite inválido ou liga encerrada.",
    premium_necessario:"Esta liga requer uma assinatura ativa.",
    apelido_em_uso:"Este apelido já está em uso na liga. Escolha outro."
  }
  const chave=erro instanceof Error?erro.message:""
  return Object.hasOwn(erros,chave)?erros[chave]:"Não foi possível concluir a solicitação. Tente novamente."
}
export type Linha={posicao:number;apelido:string;total:number;voce:boolean;dono:boolean;ficha:string|null}
export function meta(linhas:Linha[]){
  const eu=linhas.find(l=>l.voce)
  if(!eu)return ""
  if(eu.posicao===1)return "Você lidera a liga."
  const acima=linhas.find(l=>l.posicao===eu.posicao-1)
  const faltam=acima?Math.max(1,acima.total-eu.total+1):0
  return "Você está em "+eu.posicao+"º lugar."+(acima?" Para passar "+acima.apelido+", responda mais "+faltam+(faltam===1?" questão.":" questões."):"")
}
