import {somenteLogin} from "./configConta";
import {autenticacao} from "./imagens";
import {MARCA} from "../marca";
/**
 * O acervo que a pessoa traz no próprio arquivo. O site publicado não leva prova nenhuma: quem tem o arquivo gerado por
 * `npm run acervo:privado` abre-o aqui, e o conteúdo fica só no armazenamento deste navegador. Nada é enviado.
 */
export type AcervoPrivado={versao:string;total:number;provas:number;quando:number};
type Cabecalho={formato:string;v:number;versao:string;total:number;provas:number;arquivos:number};
type Linha={n:string;t:"json"|"webp";d:string};
const CHAVE="anestesio:acervo-privado:v1";
const raiz=()=>new URL(import.meta.env.BASE_URL,location.href).href;
export const nomeDoCache=()=>"anestesio-acervo-privado:"+raiz();
/** Só estes endereços podem vir do arquivo, sempre com o tipo decidido aqui: nada dele vira página ou código. */
export const NOME_ACEITO=/^(?:treino\.json|provas\/(?:indicadores|catalogo|temas)\.json|provas\/textos\/[a-z0-9-]+\.json|provas\/figuras\/[\w-]+\.webp)$/;

export function acervoPrivado():AcervoPrivado|null{
  try{
    const a=JSON.parse(localStorage.getItem(CHAVE)??"null") as AcervoPrivado|null;
    return a&&Number.isSafeInteger(a.total)&&a.total>0?a:null;
  }catch{return null}
}

export function lerPacotePrivado(texto:string){
  const fim=texto.indexOf("\n");
  let cabeca:Cabecalho;
  try{cabeca=JSON.parse(texto.slice(0,fim))}catch{throw Error("Este arquivo não é um acervo do "+MARCA.nome+".")}
  if(cabeca?.formato!=="anestesio-acervo")throw Error("Este arquivo não é um acervo do "+MARCA.nome+".");
  if(cabeca.v!==1)throw Error("Este acervo é de outra versão do aplicativo. Gere o arquivo de novo.");
  const linhas=texto.slice(fim+1).split("\n").filter(Boolean).map(l=>JSON.parse(l) as Linha);
  const nomes=new Set(linhas.map(l=>l.n));
  if(linhas.length!==cabeca.arquivos||nomes.size!==linhas.length||!nomes.has("provas/indicadores.json")||!nomes.has("treino.json")||
    linhas.some(l=>typeof l.n!=="string"||typeof l.d!=="string"||!NOME_ACEITO.test(l.n)||l.n.endsWith("webp")!==(l.t==="webp")))
    throw Error("O arquivo do acervo está incompleto ou foi alterado.");
  return {cabeca,linhas};
}
const bytes=(base64:string)=>Uint8Array.from(atob(base64),c=>c.charCodeAt(0));

export async function instalarAcervo(arquivo:Blob,progresso:(feito:number,total:number)=>void):Promise<AcervoPrivado>{
  if(!("caches" in window)||typeof DecompressionStream==="undefined")throw Error("Este navegador não consegue guardar o acervo. Use uma versão atual do Chrome, Edge, Safari ou Firefox.");
  let texto:string;
  try{texto=await new Response(arquivo.stream().pipeThrough(new DecompressionStream("gzip"))).text()}
  catch{throw Error("Não foi possível abrir este arquivo. Escolha o arquivo terminado em .anestesio.")}
  const {cabeca,linhas}=lerPacotePrivado(texto);
  // O novo só entra no lugar do antigo depois de conferido por inteiro.
  await caches.delete(nomeDoCache());
  const cache=await caches.open(nomeDoCache());
  try{
    for(let i=0;i<linhas.length;i++){
      const {n,t,d}=linhas[i];
      await cache.put(raiz()+n,new Response(t==="webp"?bytes(d):d,{headers:{"Content-Type":t==="webp"?"image/webp":"application/json"}}));
      if(i%10===0||i===linhas.length-1)progresso(i+1,linhas.length);
    }
    const dados:AcervoPrivado={versao:cabeca.versao,total:cabeca.total,provas:cabeca.provas,quando:Date.now()};
    localStorage.setItem(CHAVE,JSON.stringify(dados));
    // Sem isto o navegador pode apagar o acervo quando faltar espaço no aparelho.
    await navigator.storage?.persist?.().catch(()=>false);
    return dados;
  }catch{
    await caches.delete(nomeDoCache());
    localStorage.removeItem(CHAVE);
    throw Error("Não há espaço livre neste navegador para guardar o acervo.");
  }
}
export async function removerAcervo(){
  localStorage.removeItem(CHAVE);
  await caches.delete(nomeDoCache());
}


// O pacote público é versionado e separado dos arquivos importados pelo aluno.
let pedido:Promise<Map<string,Linha>>|undefined;
async function equipe(){
  const config=autenticacao();
  if(!somenteLogin||!config||acervoPrivado())return;
  if(!pedido)pedido=(async()=>{
    const url=config.url+"/storage/v1/object/authenticated/provas-equipe/equipe-27.anestesio";
    const abrir=async(resposta:Response)=>{
      if(!resposta.ok||!resposta.body)throw Error("Não foi possível abrir as provas. Confira a conexão e tente novamente.");
      const texto=await new Response(resposta.body.pipeThrough(new DecompressionStream("gzip"))).text();
      const {linhas}=lerPacotePrivado(texto);
      return new Map(linhas.map(l=>[l.n,l] as const));
    };
    // A chave de cache contém apenas a URL da edição, sem cabeçalhos de autenticação.
    let cache:Cache|undefined;
    try{
      cache=await caches.open("anestesio-questoes-publicas:"+raiz());
      const salva=await cache.match(url);
      if(salva)return await abrir(salva);
    }catch{
      // Armazenamento bloqueado ou cópia corrompida. Buscar a edição original.
    }
    const resposta=await fetch(url,{
      headers:{apikey:config.chave},credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer"
    });
    const copia=cache&&resposta.ok?resposta.clone():undefined;
    const mapa=await abrir(resposta);
    if(cache&&copia)await cache.put(url,copia).catch(()=>{});
    return mapa;
  })().catch(e=>{pedido=undefined;throw e});
  return pedido;
}

export function figuraDaEquipe(endereco:string){
  return Boolean(pedido)&&nomeLocal(endereco).startsWith("provas/figuras/");
}

function nomeLocal(endereco:string){
  const url=new URL(endereco,location.href);
  url.search="";
  return url.href.startsWith(raiz())?url.href.slice(raiz().length):"";
}

/** Figura guardada neste aparelho, como endereço temporário. */
export async function figuraNoAparelho(endereco:string){
  const figura=(await equipe())?.get(nomeLocal(endereco));
  if(figura?.t==="webp")return URL.createObjectURL(new Blob([bytes(figura.d)],{type:"image/webp"}));
  if(!acervoPrivado()||!("caches" in window))return null;
  const salva=await caches.match(new URL(endereco,location.href).href,{cacheName:nomeDoCache()});
  return salva?URL.createObjectURL(await salva.blob()):null;
}

/** Os arquivos do acervo: primeiro os do aparelho, depois os do site. As figuras passam pelo serviço do aplicativo. */
export async function buscarNoAcervo(endereco:string,opcoes?:RequestInit):Promise<Response>{
  if(acervoPrivado()&&"caches" in window){
    const salvo=await caches.match(new URL(endereco,location.href).href.split("?")[0],{cacheName:nomeDoCache()}).catch(()=>undefined);
    if(salvo)return salvo;
  }
  const linha=(await equipe())?.get(nomeLocal(endereco));
  if(linha?.t==="json")return new Response(linha.d,{headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
  return fetch(endereco,opcoes);
}
