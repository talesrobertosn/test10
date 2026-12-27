import {test,expect} from "vitest";
import {spawnSync} from "node:child_process";
import {openSync,closeSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {join,resolve} from "node:path";

const SCRIPT=resolve("scripts/comentarios/publicar.mjs");
const comentario={conceito:"X",correta:"Y",incorretas:{A:"Z"},referencias:["R"],conferido:false};

/** Um site de mentira com uma prova do TEA e uma de outra banca já comentadas; roda o publicador de verdade sobre ele. */
function publicar(origem:Record<string,unknown>) {
  const raiz=mkdtempSync(join(process.cwd(),"src/treino","anestesio-publicar-")), provas=join(raiz,"public/provas"), site=join(provas,"comentarios"), fonte=join(raiz,"origem");
  try {
    mkdirSync(site,{recursive:true}); mkdirSync(fonte);
    const gravar=(caminho:string,dados:unknown)=>writeFileSync(caminho,JSON.stringify(dados));
    const questoes=[1,2].map(numero=>({numero,alternativas:["a","b","c","d"],gabarito:"B"}));
    gravar(join(provas,"catalogo.json"),[{id:"tea-2001"},{id:"outra-banca-2026"}]);
    gravar(join(provas,"tea-2001.json"),questoes);
    gravar(join(site,"tea-2001.json"),{1:comentario,2:comentario});
    gravar(join(site,"outra-banca-2026.json"),{1:comentario});
    gravar(join(site,"indice.json"),{"outra-banca-2026":1,"tea-2001":2});
    gravar(join(fonte,"tea-2001.json"),origem);
    const caminho=join(raiz,"saida.log"),fd=openSync(caminho,"w");
    try {
      const r=spawnSync(process.execPath,[SCRIPT,fonte],{cwd:raiz,stdio:["ignore",fd,fd]});
      if(r.error) throw r.error;
    } finally {closeSync(fd)}
    const saida=readFileSync(caminho,"utf8");
    const ler=(nome:string)=>JSON.parse(readFileSync(join(site,nome),"utf8"));
    return {saida,prova:ler("tea-2001.json"),indice:ler("indice.json")};
  } finally { rmSync(raiz,{recursive:true,force:true}); }
}

test("Origem parcial não apaga comentário que já está no site",()=>{
  const {saida,prova,indice}=publicar({"2001-1":{...comentario,conceito:"Novo"}});
  expect(Object.keys(prova)).toEqual(["1","2"]);
  expect(prova[1].conceito).toBe("X");
  expect(saida).toContain("já estão no site");
  expect(indice["tea-2001"]).toBe(2);
});

test("Origem completa atualiza a prova e mantém as outras bancas no índice, na mesma ordem",()=>{
  const {prova,indice}=publicar({"2001-1":{...comentario,conceito:"Novo"},"2001-2":comentario});
  expect(prova[1].conceito).toBe("Novo");
  expect(Object.entries(indice)).toEqual([["outra-banca-2026",1],["tea-2001",2]]);
});
