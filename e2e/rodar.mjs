import puppeteer from "puppeteer-core";
import {existsSync} from "node:fs";
import {mkdtemp,rm} from "node:fs/promises";
import {resolve} from "node:path";
import {servir} from "./servidor.mjs";
import {executar,jornada,selecionar} from "./executor.mjs";

const fila=selecionar(process.argv[2]);
const executablePath=["C:/Program Files","C:/Program Files (x86)",process.env.LOCALAPPDATA]
  .filter(Boolean).map(dir=>resolve(dir,"Google/Chrome/Application/chrome.exe")).find(p=>existsSync(p));
if(!executablePath||!existsSync(resolve(process.env.SAIDA||"dist","index.html")))throw Error("Confira o Chrome e o build em dist.");
const perfil=await mkdtemp(resolve("e2e/perfil-"));
let browser,servidor;
try{
  servidor=await servir();
  browser=await puppeteer.launch({executablePath,headless:true,userDataDir:perfil,
    args:["--disable-background-networking","--no-proxy-server","--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1"]});
  await executar(fila,(nome,teste)=>jornada(browser,servidor.base,nome,teste));
}finally{
  servidor?.fechar();
  await browser?.close();
  await rm(perfil,{recursive:true,force:true,maxRetries:3});
}
