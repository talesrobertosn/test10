import {idDaQuestao} from "../../treino/identidade";
import {resumosDeExemplo} from "../resumosDeExemplo";
import {expect,test} from "vitest";
import {montar,type Resumo} from "../dados";
import {cortarLivro} from "../porta";
import {questoesDaSecao} from "../ligacoes";
import {citacoes,organizarSecoes} from "./citacoes";

const resumos:Resumo[]=resumosDeExemplo;
const livros=montar(resumos.flatMap(r=>r.aprofundamento?[r,r.aprofundamento]:[r]));
const banco=new Set<string>();
for(const ano of [2008,2011,2017,2019])for(let i=1;i<=25;i++)banco.add(idDaQuestao("tea-"+ano,i));
banco.add(idDaQuestao("ped-simulado-exemplo",1));
const ids=(s:string)=>citacoes(s,banco).flatMap(c=>c.ids);

test("converte as grafias da prova e dos simulados apenas quando o destino existe",()=>{
  for(const texto of ["TEA 2019, questão 12","TEA 2019-12","2019-12","2019:12","tea-2019:012",
    "2019, questão 12","questão 12 de 2019","TEA 2019 (questão 12)","2019 (12)"]){
    expect(ids(texto)).toEqual(["tea-2019:012"]);
  }
  expect(ids("questões 14 e 15 de 2017")).toEqual(["tea-2017:014","tea-2017:015"]);
  expect(ids("questões 4 de 2008 e 23 de 2011")).toEqual(["tea-2008:004","tea-2011:023"]);
  expect(citacoes("questão 14 do mesmo ano",banco,[],"2019")[0].ids).toEqual(["tea-2019:014"]);
  expect(ids("sim-exemplo-01")).toEqual(["ped-simulado-exemplo:001"]);
  expect(ids("ped-simulado-exemplo:001")).toEqual(["ped-simulado-exemplo:001"]);
  expect(ids("2019-2021, tea-2019:999, TEA 2019, questão 999, sim-exemplo-999")).toEqual([]);
  expect(citacoes("Em 2019",banco,["tea-2019:012","tea-2019:013"])).toEqual([]);
  expect(citacoes("Em 2019",banco,["tea-2019:012"])[0].ids).toEqual(["tea-2019:012"]);
});

test("confere os códigos publicados, os links de cada seção e a prévia contra os cadernos de exemplo",()=>{
  let encontradas=0;
  for(const livro of livros){
    const secoes=organizarSecoes(livro,banco);
    for(const bloco of livro.blocos){
      const resolver=secoes.porBloco.get(bloco.id)!;
      const links=resolver(bloco.texto);
      for(const m of links){
        encontradas+=1;
        expect(m.ids.every(id=>banco.has(id))).toBe(true);
      }
      for(const [codigo] of bloco.texto.matchAll(/\btep-\d{4}:\d+\b/g)){
        expect(links.some(m=>m.ids.includes(codigo))).toBe(banco.has(codigo));
      }
      if(bloco.nivel){
        const publicados=questoesDaSecao(livro,bloco.texto).filter(id=>banco.has(id));
        expect(secoes.inicio.get(bloco.id)).toEqual(expect.arrayContaining(publicados));
      }
    }
    const aberto=cortarLivro(livro);
    const antigos=new Set(aberto.blocos.flatMap(b=>[
      ...b.nivel?questoesDaSecao(aberto,b.texto):[],
      ...b.extra?.tipo==="questoes"?Object.values(b.extra.ids).flat():[],
      ...b.texto.match(/\btep-\d{4}:\d+\b/g)??[],
    ]));
    const previa=organizarSecoes(aberto,banco);
    for(const grupo of previa.fim.values())expect(grupo.every(id=>antigos.has(id))).toBe(true);
    expect([...organizarSecoes(livro,new Set()).fim.values()].flat()).toEqual([]);
  }
  expect(encontradas).toBeGreaterThan(0);
});

test.each(resumos.map(r=>r.id))("%s tem convite, citação e lista sem duplicatas",id=>{
  const livro=livros.find(l=>l.id===id)!;
  const secoes=organizarSecoes(livro,banco);
  expect(livro.blocos.some(b=>secoes.porBloco.get(b.id)!(b.texto).length)).toBe(true);
  expect([...secoes.inicio.values()].flat().length).toBeGreaterThan(0);
  expect([...secoes.fim.values()]).toEqual([...secoes.inicio.values()]);
  for(const lista of secoes.indice.values())expect(new Set(lista).size).toBe(lista.length);
});
