import {expect,it} from "vitest";
import {lerPacotePrivado,NOME_ACEITO} from "./acervoPrivado";
const linha=(n:string,t="json")=>JSON.stringify({n,t,d:"[]"});
const monta=(linhas:string[],mais={})=>[JSON.stringify({formato:"anestesio-acervo",v:1,versao:"a",total:2,provas:1,arquivos:linhas.length,...mais}),...linhas].join("\n");
const base=[linha("treino.json"),linha("provas/indicadores.json")];
it("abre o arquivo inteiro e recusa o truncado, o repetido e o de outra origem",()=>{
  expect(lerPacotePrivado(monta([...base,linha("provas/textos/me1-2099.json"),linha("provas/figuras/x_1.webp","webp")])).linhas).toHaveLength(4);
  expect(()=>lerPacotePrivado(monta(base,{arquivos:9}))).toThrow("incompleto");
  expect(()=>lerPacotePrivado(monta([...base,base[0]]))).toThrow("incompleto");
  expect(()=>lerPacotePrivado(monta([base[0]]))).toThrow("incompleto");
  expect(()=>lerPacotePrivado("PK\n")).toThrow("não é um acervo");
  expect(()=>lerPacotePrivado(monta(base,{v:2}))).toThrow("outra versão");
});
it("nada do arquivo pode virar página, código ou sair da pasta das provas",()=>{
  for(const n of ["index.html","assets/x.js","provas/../index.html","anestesio-offline.js","provas/textos/x.html","/treino.json"])expect(NOME_ACEITO.test(n)).toBe(false);
  expect(()=>lerPacotePrivado(monta([...base,linha("index.html")]))).toThrow("incompleto");
});

it("lê o pacote em blocos, inclusive no meio de um acento, e valida antes de entregar",async()=>{
  const {lerFluxoPrivado}=await import("./acervoPrivado");
  const fluxo=(s:string)=>new ReadableStream<Uint8Array>({start(c){
    for(const byte of new TextEncoder().encode(s))c.enqueue(Uint8Array.of(byte));
    c.close();
  }});
  const texto=monta(base).replace("[]","[á]")+"\n";
  expect([...(await lerFluxoPrivado(fluxo(texto))).values()]).toEqual(lerPacotePrivado(texto).linhas);
  for(const s of [monta(base,{arquivos:3}),monta([...base,base[0]]),monta([...base,linha("index.html")])])
    await expect(lerFluxoPrivado(fluxo(s))).rejects.toThrow("incompleto");
});
