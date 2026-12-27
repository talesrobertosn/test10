export const modulosOrto=[
  {id:"presente",area:"crescimento",nome:"Presente de Natal",pergunta:"Quem ativou o código e voltou a estudar?",busca:"resgates cortesia campanha"},
  {id:"opinioes",area:"conteudo",nome:"Opiniões dos flashcards",pergunta:"Como foi a experiência de estudo?",busca:"som visual aparelho desempenho"},
  {id:"shorts",area:"conteudo",nome:"Shorts",pergunta:"Quem usa os Shorts e como interage com eles?",busca:"limite revisões corações puladas"},
  {id:"videos",area:"conteudo",nome:"Vídeos",pergunta:"Quais vídeos receberam mais pedidos de aviso?",busca:"avise-me fila gravação"},
  {id:"classificacoes",area:"conteudo",nome:"Classificações",pergunta:"Quais classificações foram abertas e por quem?",busca:"vistas aberturas"},
  {id:"seguranca",area:"ajustes",nome:"Segurança",pergunta:"Como estão as entregas e os limites de conteúdo?",busca:"cofre bloqueio marca acesso"}
] as const;
export type IdOrto=typeof modulosOrto[number]["id"];

const equivalentes=new Map(Object.entries({
  geral:"comando",hoje:"comando",agora:"comando",pendencias:"comando",inicio:"comando",
  previsao:"financeiro",receita:"financeiro",retencao:"crescimento",perfis:"crescimento",
  pessoas:"usuarios",assinaturas:"assinantes",cobrancas:"extrato",avisos:"pagamentos",eventos:"pagamentos",
  avaliacoes:"notas",relatos:"notas",conteudo:"notas",estudo:"notas",configuracoes:"ajustes",
  operacoes:"emails",prontas:"emails",comunicacao:"emails",lembretes:"emails",cartas:"emails",
  mensal:"historico",relatorios:"historico",envios:"historico",todas:"modelos",catalogo:"modelos"
}));

export function traduzirAdmin(hash:string){
  const m=/^#\/admin(?:\/(assinaturas))?\/?(?:\?(.*))?$/.exec(hash);
  if(!m)return hash;
  const q=new URLSearchParams(m[2]);
  const aba=q.get("aba")||m[1];
  if(!aba)return hash;
  let parte=equivalentes.get(aba)??(/^[a-z]+$/.test(aba)?aba:"comando");
  q.delete("aba");
  if(parte==="ajustes"&&q.get("sub")==="aviso")parte="aviso";
  if((aba==="relatos"||aba==="avaliacoes")&&!q.has("vista"))q.set("vista",aba);
  if(parte==="usuarios"&&q.get("filtro")==="novos_parados")q.set("filtro","parados_novos");
  const id=q.get("id");
  if(parte==="questoes"&&id&&/^[a-zA-Z0-9][\w.-]{0,79}$/.test(id)){
    parte+="/"+encodeURIComponent(id);
    q.delete("id");
  }
  return "#/admin/"+parte+(q.size?"?"+q:"");
}

export function atualizarLinkAdmin(){
  const novo=traduzirAdmin(location.hash);
  if(novo!==location.hash)history.replaceState(history.state,"",novo);
}

export function filtrosAdmin(q=new URLSearchParams(typeof location==="undefined"?"":location.hash.split("?")[1])){
  const g=q.get("grupo"),v=q.get("vista"),p=q.get("periodo");
  const grupo=g==="pendente"||g==="pendentes"?"pendentes":g==="falha_pagamento"||g==="falhas"?"falhas":
    g==="encerradas"||g==="todas"?g:"vigentes";
  const fila=v==="avaliacoes"||v==="notas"?"notas":v==="faceis"||v==="suspeitas"||v==="temas"||v==="mensagens"?v:"relatos";
  const periodo=p==="7"||p==="30"||p==="90"||p==="0"?p:undefined;
  return {grupo,fila,periodo,planos:q.get("filtro")==="planos"} as const;
}
