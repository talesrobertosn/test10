import {expect,it} from "vitest";
import {menuFerramentas,paginaFerramenta} from "../classificacoes/rotas";

it("oculta ferramentas sem publicações e preserva outras rotas",()=>{
  expect(menuFerramentas).toEqual([]);
  expect(paginaFerramenta(["inicio"])).toBeNull();
});

it("carrega apenas exemplos com imagens locais nos laboratórios",async()=>{
  if(!import.meta.env.DEV)throw new Error("Laboratório restrito ao desenvolvimento");
  const laboratorios=await Promise.all([import("../classificacoes/laboratorio"),import("./laboratorio"),
    import("../ultrassom/laboratorio"),import("../planejador/laboratorio")]);
  for(const {exemplos} of laboratorios){
    expect(new Set(exemplos.map(f=>f.id)).size).toBe(exemplos.length);
    for(const f of exemplos){
      expect(f.titulo).toContain("exemplo");
      expect(f.imagens?.length).toBeGreaterThan(1);
      for(const v of f.imagens??[])expect(v.src).toContain("arte/banco/");
    }
  }
});
