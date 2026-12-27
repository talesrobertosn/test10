import {mkdir} from "node:fs/promises";
import {resolve} from "node:path";
import {jornadas,preparar} from "./jornadas.mjs";

export function selecionar(filtro=""){
  const nomes=filtro.toLowerCase().split(",").map(s=>s.trim());
  const fila=Object.entries(jornadas).filter(([nome])=>nomes.length===1
    ?nome.toLowerCase().includes(nomes[0])
    :nomes.includes(nome.toLowerCase()));
  if(!fila.length)throw Error("Filtro sem jornadas. Opções: "+Object.keys(jornadas).join(", "));
  return fila;
}

export async function executar(fila,rodar){
  async function proxima(){
    while(fila.length)await rodar(...fila.shift());
  }
  await Promise.all(Array.from({length:Math.min(3,fila.length)},proxima));
}

export async function jornada(browser,base,nome,teste){
  const contexto=await browser.createBrowserContext();
  const erros=new Set();
  let p;
  try{
    p=await contexto.newPage();
    p.setDefaultTimeout(10000);
    await p.setViewport({width:1440,height:900});
    await p.emulateMediaFeatures([{name:"prefers-color-scheme",value:"light"},{name:"prefers-reduced-motion",value:"reduce"}]);
    p.on("pageerror",e=>erros.add(p.url()+" "+e.message));
    p.on("console",m=>{if(m.type()==="error")erros.add(p.url()+" "+m.location().url+" "+m.text())});
    await p.setRequestInterception(true);
    p.on("request",r=>{
      const local=r.url().startsWith(base)||/^(data:|blob:|about:)/.test(r.url());
      void (local?r.continue():r.abort()).catch(()=>{});
    });
    await teste(await preparar(p,base));
    await p.waitForNetworkIdle({idleTime:350});
    if(erros.size)throw Error("Erro de console");
    console.log("OK",nome);
  }catch(e){
    process.exitCode=1;
    console.error("FALHA",nome,p?.url(),e.stack,...erros);
    if(p&&!p.isClosed()){
      const pasta=resolve("e2e/e2e-saida");
      try{
        await mkdir(pasta,{recursive:true});
        await p.screenshot({path:resolve(pasta,nome+".png"),fullPage:true});
      }catch(erro){console.error("Falha na captura",erro.message)}
    }
  }finally{await contexto.close()}
}
