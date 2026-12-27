import {existsSync,readFileSync} from "node:fs";
import {describe,expect,test} from "vitest";
import {despertares,dicas,duetos,falasDaHora,falasDaMeta,falasDaVolta,falasProprias,insistencia,roncos} from "./falas";
import {revisaoDicas} from "./dicasBanco";

type Cartao={id:string;frente:string;verso:string;fonte:{livro:string;edicao:string;pagina:number|string};resumo?:string};
const publico=(arquivo:string)=>new URL("../../public/"+arquivo,import.meta.url);
const ler=(arquivo:string)=>JSON.parse(readFileSync(publico(arquivo),"utf8"));
const resumos=new Set((Object.values(ler("biblioteca.json")) as {id:string}[]).map(r=>r.id));
const cartaoDe=(d:(typeof dicas)[number])=>existsSync(publico(`flashcards/${d.baralho}.json`))
  ?(ler(`flashcards/${d.baralho}.json`).cartoes as Cartao[]).find(c=>c.id===d.id):undefined;

const porExtenso=/\b(dois|duas|três|quatro|cinco|seis|sete|oito|nove|dez|onze|doze|quinze|vinte|trinta|metade|dobro|triplo|terços?|quartos?)\b/gi;
const numeros=(t:string)=>[...t.match(/\d+(?:[.,]\d+)*/g)??[],...(t.match(porExtenso)??[]).map(n=>n.toLowerCase())];

/** Os números da dica precisam estar no cartão, fora da etiqueta de fonte (página e capítulo não contam). */
export function numerosSemOrigem(texto:string,cartao:Pick<Cartao,"frente"|"verso">){
  const origem=new Set(numeros(cartao.frente+" "+cartao.verso.replace(/\[\[.*?\]\]/g,"")));
  return numeros(texto).filter(n=>!origem.has(n));
}

describe("dicas com fonte",()=>{
  test("só entram com cartão publicado, fonte igual e nenhum número de fora",()=>{
    expect(new Set(dicas.map(d=>d.id)).size).toBe(dicas.length);
    for(const dica of dicas){
      const cartao=cartaoDe(dica);
      expect(cartao,dica.id).toBeDefined();
      const {livro,edicao,pagina}=cartao!.fonte;
      expect(dica.fonte).toEqual({livro,edicao,pagina});
      expect(resumos.has(dica.resumo),"resumo publicado").toBe(true);
      expect(dica.texto.length).toBeLessThanOrEqual(160);
      expect(numerosSemOrigem(dica.texto,cartao!)).toEqual([]);
    }
    if(!dicas.length)expect(revisaoDicas.conferido).toBe(false);
  });
  test("a conferência de números pega o que não está na origem",()=>{
    const cartao={frente:"Até quando?",verso:"==Até 2 horas, em dois casos.== [[Livro, cap. 6, p. 1128]]"};
    expect(numerosSemOrigem("Até 2 horas, em dois casos.",cartao)).toEqual([]);
    expect(numerosSemOrigem("Até 6 horas, em três casos.",cartao)).toEqual(["6","três"]);
  });
});

test("cada estofado tem repertório, sem fala repetida nem comprida",()=>{
  const todas=Object.values(falasProprias).flat();
  expect(new Set(todas).size).toBe(todas.length);
  for(const lista of Object.values(falasProprias)){
    expect(lista.length).toBeGreaterThanOrEqual(20);
    expect(lista.filter(f=>f.length>130)).toEqual([]);
  }
});

test("o Banco não ensina conduta: nada de dose, unidade ou número clínico",()=>{
  const todas=[...Object.values(falasProprias).flat(),...roncos,...despertares];
  expect(todas.filter(f=>/\d|\b(mg|mcg|mL|dose|paciente|sevoflurano|propofol|fentanil)\b/i.test(f))).toEqual([]);
});

test("nenhuma fala tem travessão, emoji, itálico ou promessa de quantidade de questões",()=>{
  const soltas=[falasDaHora,falasDaVolta,falasDaMeta,insistencia,duetos].flatMap(function textos(v:unknown):string[]{
    return typeof v==="string"?[v]:v&&typeof v==="object"?Object.values(v).flatMap(textos):[];
  });
  const todas=[...dicas.map(d=>d.texto),...falasProprias.azul,...falasProprias.verde,...falasProprias.ambar,...roncos,...despertares,...soltas];
  expect(todas.filter(f=>/[—–*_]|\p{Extended_Pictographic}/u.test(f)||/\d{3,} questões/.test(f)||f!==f.trim()||!f)).toEqual([]);
});

test("as aberturas do Banco petróleo chamam a dica",()=>{
  const aberturas=[...Object.values(falasDaHora).flatMap(h=>h.azul),...falasDaVolta.azul,...falasDaMeta.azul];
  expect(aberturas.filter(a=>!a.endsWith(":"))).toEqual([]);
});
