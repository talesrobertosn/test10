import {readFileSync} from "node:fs";
import {describe,expect,it} from "vitest";

const ler=(c:string)=>readFileSync(c,"utf8");
describe("figuras protegidas nos Shorts",()=>{
  it("nenhuma tela dos Shorts abre a figura pelo endereço público sem passar pelo carregador",()=>{
    for(const arquivo of ["Shorts.tsx","Vitrine.tsx","Galeria.tsx"]){
      const texto=ler("src/orto/shorts/"+arquivo);
      expect(texto).toContain("usarFigura(");
      expect(texto).not.toMatch(/src=\{[^}]*\.arquivo/);
    }
  });
});
