import {idDaQuestao} from "../identidade";
import {test,expect} from "vitest";
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {join} from "node:path";
// @ts-ignore: módulo .mjs sem tipos, usado também pelo script de linha de comando
import {lerAjustes,aplicar,conferirMapa,contar} from "../../../scripts/temas/ajustes.mjs";
import {ehArea,indiceDeResumos} from "./areas";

type Classe={area:string;tema:string;subtema:string};
const ler=(caminho:string)=>JSON.parse(readFileSync(caminho,"utf8"));
const publicados=lerAjustes("scripts/temas/ajustes-temas.json");
const primeiro=idDaQuestao("tea-exemplo",1),segundo=idDaQuestao("tea-exemplo",2),outro=idDaQuestao("tsa-exemplo",1);
const ajustes={
  renomear:[{de:{tema:"Farmacologia",subtema:"Antigo"},para:{tema:"Farmacologia",subtema:"Novo"}}],
  porId:{[segundo]:{tema:"Fisiologia",subtema:"Exemplo",como:"lida"}},
  semClassificar:[{id:outro,motivo:"Exemplo sem tema"}]
};
const resumos=Array.from({length:45},(_,i)=>({id:"exemplo-"+i,titulo:"Assunto "+i}));
const temas:Record<string,Classe>=Object.fromEntries(resumos.map((r,i)=>[idDaQuestao("me1-exemplo",i+1),
  {area:"Anestesiologia",tema:"Fisiologia",subtema:r.titulo}]));
temas[outro]={area:"Anestesiologia",tema:"Sem classificação",subtema:"Sem subtema"};
const ids=Object.keys(temas);

test("Mapa ausente, em branco ou vazio preserva as questões e JSON inválido gera erro",()=>{
  const pasta=mkdtempSync(join(process.cwd(),"anestesio-temas-"));
  const caminho=join(pasta,"ajustes.json");
  try {
    for(const texto of [undefined,"","  ","{}"]){
      if(texto!==undefined) writeFileSync(caminho,texto,"utf8");
      const mapa=lerAjustes(caminho);
      expect(conferirMapa(mapa)).toEqual([]);
      expect(aplicar(temas,mapa)).toEqual(temas);
    }
    writeFileSync(caminho,"{","utf8");
    expect(()=>lerAjustes(caminho)).toThrow(SyntaxError);
  } finally {rmSync(pasta,{recursive:true,force:true})}
});

test("O mapa de correções é coerente e aplicar duas vezes não muda nada",()=>{
  expect(conferirMapa(ajustes)).toEqual([]);
  const base={
    [primeiro]:{area:"Anestesiologia",tema:"Farmacologia",subtema:"Antigo"},
    [segundo]:temas[outro],[outro]:temas[outro]
  };
  const uma=aplicar(base,ajustes);
  expect(uma[primeiro]).toEqual({area:"Anestesiologia",tema:"Farmacologia",subtema:"Novo"});
  expect(uma[segundo]).toEqual({area:"Anestesiologia",tema:"Fisiologia",subtema:"Exemplo"});
  expect(uma[outro]).toEqual(base[outro]);
  expect(aplicar(uma,ajustes)).toEqual(uma);
});

test("O temas.json publicado já está com as correções; se foi gerado de novo, rode node scripts/temas/aplicar-ajustes.mjs",()=>{
  const classes=ler("public/provas/temas.json");
  expect(conferirMapa(publicados)).toEqual([]);
  expect(aplicar(classes,publicados)).toEqual(classes);
});

test("Toda objetiva de exemplo tem tema, salvo as listadas com motivo, e nenhum assunto fica em duas áreas",()=>{
  const c=contar(temas,ids);
  expect(c.total).toBe(46);
  expect(c.sem).toBe(1);
  const deFora=new Set(ajustes.semClassificar.map((s:{id:string})=>s.id));
  const semTema=ids.filter(id=>!temas[id]||temas[id].tema==="Sem classificação");
  expect(semTema.filter(id=>!deFora.has(id))).toEqual([]);
  expect(c.sem).toBe(semTema.length);
  expect(c.emDuasAreas).toEqual([]);
  for(const area of c.areas.keys()) expect(ehArea(area)||area==="Outros temas",area).toBe(true);
  const nomes=[...new Set(ids.map(id=>temas[id].subtema))];
  const semAcentoNemCaixa=new Set(nomes.map(n=>n.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")));
  expect(semAcentoNemCaixa.size).toBe(nomes.length);
});

test("Os resumos de exemplo continuam achados a partir de um assunto do acervo",()=>{
  expect(resumos.length).toBeGreaterThanOrEqual(45);
  const achar=indiceDeResumos(resumos);
  const achados=new Set([...new Set(ids.map(id=>temas[id].subtema))].map(a=>achar(a)?.id).filter(Boolean));
  expect(resumos.filter(r=>!achados.has(r.id)).map(r=>r.titulo)).toEqual([]);
});
