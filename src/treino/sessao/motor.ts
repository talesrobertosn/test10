import type { Modo, Questao, Tentativa, TentativaItem } from "../tipos";
import { corrigirBloco, ehBloco, marcaDe, respondidos } from "../blocos";
import type { Grifo } from "./Leitura";

export const confiancas = {seguro:"Tenho certeza", duvida:"Tenho dúvida", chute:"Foi um chute"};
export type Confianca = keyof typeof confiancas;
/** Como no Orto: uma das três está sempre marcada, começa em certeza, e nenhuma resposta do treino vai sem ela. */
export const CONFIANCA_PADRAO:Confianca = "seguro";
/** Na discursiva quem corrige é a própria pessoa, comparando com a resposta esperada. */
export type Avaliacao = "certa"|"parcial"|"errada";
export const SEM_TEXTO = "Sem resposta escrita";
export const motivos = {
  conteudo:["Não sabia o assunto","Antes de rever o comentário, explique o conceito em uma frase."],
  confusao:["Confundi duas hipóteses","Compare as duas hipóteses. Qual pista muda a escolha?"],
  leitura:["Interpretei mal o enunciado","Releia o pedido da questão e grife a palavra que mudou o sentido."],
  criterio:["Esqueci um critério","Tente listar os critérios de memória e confira o que faltou."],
  calculo:["Errei a conta","Refaça a conta anotando as unidades em cada etapa."],
  troca:["Troquei a alternativa","Que evidência fez você mudar de ideia?"],
  tempo:["Faltou tempo","Resolva sem relógio e identifique a etapa mais demorada."],
  imagem:["Não reconheci a imagem","Descreva o que vê antes de olhar as alternativas."]
} as const;
export type Item = {
  motivo?: keyof typeof motivos;
  valor?: string;
  riscos?: string[];
  grifos?: Grifo[];
  revisar?: boolean;
  confianca?: Confianca;
  enviada?: boolean;
  tempo?: number;
  avaliacao?: Avaliacao;
  notasItens?: Record<number,Avaliacao>;
  /** No bloco V/F, o tempo (ms) e a confiança de cada linha. A soma dos tempos nunca passa do tempo da questão. */
  tempos?: Record<number,number>;
  certezas?: Record<number,Confianca>;
};
export type Estado = {
  ordens?:Record<string,string>;
  pos:number;
  fim:boolean;
  itens: Record<string,Item>;
  limite:number;
  decorrido:number;
  inicio:number;
  pausada:boolean;
  /** Conta as transições mesmo quando uma aba suspensa perde a pausa e a retomada. */
  revisaoPausa?:number;
  assinatura:string;
  /** Quando a sessão começou. Sessões guardadas antes deste campo não o têm. */
  criada?:number;
};

export const formatar = (ms:number) => {
  const s = Math.max(0,Math.floor(ms/1000));
  const partes = [Math.floor(s/60)%60,s%60];
  if (s>=3600) partes.unshift(Math.floor(s/3600));
  return partes.map(p=>String(p).padStart(2,"0")).join(":");
};

export function abrir(chave:string, questoes:Questao[], modo:Modo, minutos=0):Estado {
  const assinatura = modo + ":" + questoes.map(q=>q.id).join("|");
  try {
    const v = JSON.parse(localStorage.getItem(chave) || "null") as Estado | null;
    if (v?.assinatura===assinatura && v.itens && questoes[v.pos]) {
      // Uma classificação antiga ou inválida não deve impedir a retomada da resposta.
      for(const item of Object.values(v.itens)){
        if(item && typeof item==="object" && item.motivo!==undefined &&
          (typeof item.motivo!=="string"||!Object.prototype.hasOwnProperty.call(motivos,item.motivo))) delete item.motivo;
      }
      return v;
    }
  } catch { /* Uma gravação interrompida não deve impedir o acesso ao caderno. */ }
  return {pos:0, fim:false, itens:{}, limite:modo==="simulado"?minutos*60000:0, decorrido:0, inicio:Date.now(), pausada:false, assinatura, criada:Date.now()};
}

export const AVISO_PROVAVEL="Resposta provável, pela bibliografia. A banca não publicou gabarito.";
export const chaveDeCorrecao=(q:Questao)=>q.gabarito||q.provavel;

export function juntarNotas(notas:Record<number,Avaliacao>,total:number):Avaliacao|undefined {
  const lista=Array.from({length:total},(_,i)=>notas[i]);
  if(!total||!lista.every(Boolean)) return undefined;
  return lista.every(n=>n===lista[0])?lista[0]:"parcial";
}

/** Sem chave, ou anulada, não há acerto nem erro. No bloco V/F só vale como acerto com todas as linhas corrigíveis certas. */
export function pontuar(q:Questao, resposta?:string):boolean|null {
  if(!resposta||discursiva(q)||q.anulada||q.estado==="anulada") return null;
  if(ehBloco(q)) return respondidos(resposta)?corrigirBloco(q,resposta).certa:null;
  const chave=chaveDeCorrecao(q);
  return chave ? resposta===chave : null;
}
export type Pontos={certas:number;total:number};
/** O que a resposta vale: um item na questão comum, uma linha por item corrigível no bloco. */
export function pontosDe(q:Questao, resposta?:string):Pontos|null {
  const certa=pontuar(q,resposta);
  if(certa===null) return null;
  if(!ehBloco(q)) return {certas:certa?1:0,total:1};
  const b=corrigirBloco(q,resposta);
  return {certas:b.certas,total:b.corrigiveis};
}

export const discursiva = (q:Questao) => q.formato ? q.formato==="discursiva" : q.prova.tipo==="discursiva";
/** Discursiva com a resposta esperada publicada: dá para comparar e se avaliar. */
export const autoavaliavel = (q:Questao) => discursiva(q) && !!q.comentada;
export function certaDoItem(q:Questao, item?:Item):boolean|null {
  if (discursiva(q)) return item?.avaliacao ? item.avaliacao!=="errada" : null;
  return pontuar(q,item?.valor);
}

/** No simulado a confiança não é perguntada, então não é gravada; no treino ela vai sempre. */
export function confirmar(q:Questao, item:Item, modo:Modo, data:number):Tentativa {
  const resposta = item.valor?.trim() || SEM_TEXTO;
  const confianca = item.avaliacao ? item.avaliacao==="parcial" ? "duvida" : "seguro"
    : item.confianca ?? (modo==="treino" ? CONFIANCA_PADRAO : undefined);
  if(ehBloco(q)&&item.valor){
    const itens=corrigirBloco(q,item.valor).itens.map((l,i):TentativaItem=>{
      const k=item.certezas?.[i]??(l.marcada&&modo==="treino"?confianca:undefined),s=item.tempos?.[i];
      return {m:l.marcada,c:l.chave&&l.marcada?l.situacao==="certa":null,...(s?{s:Math.round(s/1000)}:{}),...(k?{k}:{})};
    });
    // A tentativa leva a menor confiança entre as linhas: um chute no meio já pede para rever o bloco antes.
    const ks=itens.map(i=>i.k),geral=ks.includes("chute")?"chute":ks.includes("duvida")?"duvida":confianca;
    return {id:q.id,resposta,certa:certaDoItem(q,item),modo,data,segundos:Math.round((item.tempo??0)/1000),...(geral?{confianca:geral}:{}),itens};
  }
  return {
    id:q.id, resposta, certa:certaDoItem(q,item), modo, data, segundos:Math.round((item.tempo ?? 0)/1000),
    ...(confianca ? {confianca} : {})
  };
}

/** Marca (ou limpa) uma linha do bloco. O tempo desde a última marca vai para esta linha. */
export function marcarLinha(q:Questao,item:Item,indice:number,marca:"V"|"F"|null,valor:string):Item {
  const gasto=Object.values(item.tempos??{}).reduce((s,t)=>s+t,0),novo=Math.max(0,(item.tempo??0)-gasto);
  const certezas={...item.certezas};
  if(!marca) delete certezas[indice];
  return {...item,valor:respondidos(valor)?valor:"",certezas,
    tempos:marca&&marcaDe(item.valor,indice)!==marca?{...item.tempos,[indice]:(item.tempos?.[indice]??0)+novo}:item.tempos??{}};
}

export function duracaoSessao(estado:Estado,agora:number){
  return estado.decorrido+(estado.fim||estado.pausada?0:Math.max(0,agora-estado.inicio));
}

/** Intervalos ocultos em ordem cronológica. Só descontamos a parte anterior ao prazo. */
export function cronometrar(estado:Estado, q:Questao, agora:number, ausencias:readonly [number,number][]=[]):Estado {
  if (estado.fim || estado.pausada) return estado;
  const restante = estado.limite ? estado.limite - estado.decorrido : Infinity;
  const intervalo = Math.max(0, Math.min(agora - estado.inicio, restante));
  const fim=estado.inicio+intervalo;
  let oculto=0, cursor=estado.inicio;
  for(const [de,ate] of ausencias){
    oculto+=Math.max(0,Math.min(ate,fim)-Math.max(de,cursor));
    cursor=Math.max(cursor,ate);
  }
  const item = estado.itens[q.id] ?? {};
  return {...estado, inicio:agora, decorrido:estado.decorrido + intervalo,
    itens:{...estado.itens,[q.id]:{...item,tempo:(item.tempo ?? 0)+Math.max(0,intervalo-oculto)}}};
}

export function estadoItem(q:Questao,item:Item|undefined,simulado:boolean,fim:boolean) {
  if (item?.avaliacao) return item.avaliacao==="errada" ? "Erro" : "Acerto";
  if (!item?.valor?.trim() && !(item?.enviada && discursiva(q))) return "Em branco";
  if (!item.enviada && !fim) return simulado ? "Respondida" : "Rascunho";
  const ok = pontuar(q,item.valor);
  if(ok===false && (pontosDe(q,item.valor)?.certas??0)>0) return "Parcial";
  return ok===null ? "Sem nota" : ok ? "Acerto" : "Erro";
}
