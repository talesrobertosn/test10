import {existsSync,readFileSync} from "node:fs";
import {join,resolve} from "node:path";

/**
 * De onde vem o acervo. No modo público só valem os catálogos vazios e tipados de public/. No modo privado, que é uma
 * escolha explícita (ANESTESIO_CONTEUDO=privado) ou o padrão de `npm run dev`, os cadernos importados são lidos da pasta
 * conteudo-local, ao lado do repositório. Ela nunca é copiada para public/, para dist/ nem para o Git.
 */
export const RAIZ_PRIVADA=resolve(process.env.ANESTESIO_CONTEUDO_LOCAL||join(process.cwd(),"..","conteudo-local"));
/** O build privado sai para fora do repositório, onde nenhum comando de publicação o alcança. */
export const SAIDA_PRIVADA=resolve(process.env.ANESTESIO_SAIDA_PRIVADA||join(process.cwd(),"..","app-local"));

export type ModoConteudo="privado"|"publico";
export function modoDoConteudo(comando:"serve"|"build",pedido=process.env.ANESTESIO_CONTEUDO,existe=existsSync(join(RAIZ_PRIVADA,"provas","catalogo.json"))):ModoConteudo{
  if(pedido&&pedido!=="privado"&&pedido!=="publico")throw Error("ANESTESIO_CONTEUDO aceita privado ou publico.");
  if(pedido==="privado"){
    if(!existe)throw Error("Sem conteúdo local em "+RAIZ_PRIVADA+". Rode python scripts/importador/importar.py.");
    return "privado";
  }
  return !pedido&&comando==="serve"&&existe?"privado":"publico";
}

export type Fonte={modo:ModoConteudo;caminho(nome:string):string;ler<T=any>(nome:string,padrao?:T):T;privado(nome:string):string|null};
export function fonteDoConteudo(modo:ModoConteudo,raiz=RAIZ_PRIVADA):Fonte{
  const privado=(nome:string)=>{
    if(modo!=="privado"||nome.includes(".."))return null;
    const arquivo=join(raiz,nome);
    return existsSync(arquivo)?arquivo:null;
  };
  const caminho=(nome:string)=>privado(nome)??join("public",nome);
  return {modo,privado,caminho,ler(nome,padrao){
    const arquivo=caminho(nome);
    if(!existsSync(arquivo)&&padrao!==undefined)return padrao;
    return JSON.parse(readFileSync(arquivo,"utf8"));
  }};
}
