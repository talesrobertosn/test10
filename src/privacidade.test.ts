import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {afterAll,expect,test} from "vitest";
// @ts-expect-error Script de Node, sem tipos.
import {conferir,digitais,saidas} from "../scripts/privacidade.mjs";

const base=mkdtempSync(join(tmpdir(),"anestesio-privacidade-"));
afterAll(()=>rmSync(base,{recursive:true,force:true}));
const frase="Texto inventado para o teste com palavras bastantes para formar uma sequência que não existe em outro lugar";
mkdirSync(join(base,"provas/textos"),{recursive:true});mkdirSync(join(base,"provas/figuras"),{recursive:true});
writeFileSync(join(base,"provas/textos/a.json"),JSON.stringify([{e:frase}]));
writeFileSync(join(base,"provas/figuras/a.webp"),"figura de mentira");
const plantar=(nome:string,dados:string)=>{const a=join(base,nome);writeFileSync(a,dados);return a};

test("a trava pega enunciado, figura, pacote e livro plantados, e não acusa o que é público",()=>{
  const d=digitais(base);
  expect(conferir([plantar("vazou.js","x='"+frase.toUpperCase()+"'")],d)[0]).toContain("trechos de prova");
  expect(conferir([plantar("copia.webp","figura de mentira")],d)[0]).toContain("figura de prova");
  expect(conferir([plantar("x.anestesio",""),plantar("livro.pdf","")],d)).toHaveLength(2);
  expect(conferir([plantar("limpo.md","Banco de questões de anestesiologia para a prova de título, com treino e revisão")],d)).toEqual([]);
});
test("nada do acervo privado está no Git, em public nem em dist",()=>{
  expect(conferir(saidas(),digitais(process.env.ANESTESIO_SAIDA_PRIVADA||"../app-local"))).toEqual([]);
},60000);
