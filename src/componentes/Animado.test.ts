import {expect,test} from "vitest";
import {movimento,pontas,type Quadro} from "../arte/animada/movimentos";
import {bancoDe,corpo,type Acao} from "./Animado";
import {existsSync,readdirSync,statSync} from "node:fs";

const acoes:Acao[]=["parado","aceno","comemora","pensa","pagina","ambulancia","fareja","lupa","aponta","vitoria","escuta","concorda","surpresa"];
const medidas=["altura","inclina","rola"] as const;

for(const quem of ["azul","verde","ambar"] as const)test("o Banco "+quem+" parte do repouso, não salta e não sai do quadro",()=>{
  for(const acao of acoes){
    let antes:Quadro=movimento(acao,quem,0);
    for(const m of medidas)expect(Math.abs(antes[m]),acao+" "+m).toBeLessThan(.001);
    for(let i=1;i<=30*30;i++){
      const q=movimento(acao,quem,i/30);
      for(const m of medidas){expect(Number.isFinite(q[m])).toBe(true);expect(Math.abs(q[m]-antes[m]),acao+" "+m+" em "+i/30).toBeLessThan(2)}
      // A volta completa recomeça em zero: as cinco pontas caem no mesmo lugar.
      const giro=Math.abs(q.giro-antes.giro)%72;
      expect(Math.min(giro,72-giro),acao+" giro").toBeLessThan(18);
      expect(Math.abs(q.rola)).toBeLessThan(15);
      antes=q;
    }
  }
});
test("o rodízio só trava com o Banco parado",()=>{
  for(let i=0;i<900;i++){
    const a=movimento("ambulancia","azul",i/30),b=movimento("ambulancia","azul",i/30+.01);
    if(a.freio&&b.freio)expect(Math.abs(a.rola-b.rola)).toBeLessThan(.001);
  }
});
test("a base tem sempre cinco pontas dentro do desenho",()=>{
  for(let g=0;g<360;g+=7){
    const p=pontas(g);
    expect(p).toHaveLength(5);
    expect(p.every(({x,y})=>x>=42&&x<=158&&y>=150&&y<=176)).toBe(true);
  }
});
test("as pinturas das salas cabem no orçamento de uma página",()=>{
  const pasta="src/arte/cenarios/";
  const bytes=readdirSync(pasta).filter(n=>/^(quarto|celular|quintal|patio)-/.test(n)).reduce((s,n)=>s+statSync(pasta+n).size,0);
  expect(bytes).toBeGreaterThan(0);
  expect(bytes).toBeLessThanOrEqual(600_000);
});
test("cada cena tem o seu desenho em imagem, nos três tecidos, e nenhuma arte é vetor",()=>{
  for(const quem of ["azul","verde","ambar"] as const)for(const acao of acoes)expect(bancoDe(quem,acao),quem+" "+acao).toMatch(/\.webp/);
  expect(readdirSync("src/arte",{recursive:true}).filter(n=>/\.svg$|desenhos/.test(String(n)))).toEqual([]);
  expect(existsSync("public/icone.svg")).toBe(false);
});
test("parado, o corpo fica no lugar; na volta, o desenho espelha",()=>{
  expect(corpo(movimento("parado","azul",0))).toBe("translateX(0%) rotate(0deg) scale(1,1)");
  expect(corpo({altura:0,giro:40,inclina:0,rola:0,freio:false})).toContain("scale(-1,1)");
});
