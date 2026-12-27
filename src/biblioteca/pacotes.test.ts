import { expect, test } from "vitest";
import { closeSync, openSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { dirname, join, resolve } from "node:path";

test("pacote só grava após validação completa e guarda o longo uma única vez", () => {
  const cwd = mkdtempSync(join(process.cwd(),"src/biblioteca","anestesio-pacote-"));
  const gravar = (nome: string, valor: unknown) => {
    mkdirSync(dirname(join(cwd, nome)), { recursive: true });
    writeFileSync(join(cwd, nome), JSON.stringify(valor));
  };
  const ler = (nome: string) => JSON.parse(readFileSync(join(cwd, nome), "utf8"));
  // Arquivo local evita pipes bloqueados pelo ambiente de testes.
  const publicar = (...args:string[])=>{
    const saida=join(cwd,"saida.log"),erros=join(cwd,"erros.log");
    const out=openSync(saida,"w"),err=openSync(erros,"w");
    try{
      const r=spawnSync(process.execPath,[resolve("scripts/pacotes/publicar.mjs"),"exemplo",...args],
        {cwd,stdio:["ignore",out,err],env:{...process.env,PED_PACOTES:join(cwd,"origem")}});
      if(r.error)throw r.error;
      return {status:r.status,stdout:readFileSync(saida,"utf8"),stderr:readFileSync(erros,"utf8")};
    }finally{closeSync(out);closeSync(err)}
  };
  try {
    const bib = "public/biblioteca.json";
    const longo = {id:"exemplo", titulo:"Exemplo", area:"Teste", texto:"Original"};
    gravar(bib, [longo]);
    gravar("public/provas/catalogo.json", [{id:"tea-2018",tipo:"objetiva"}]);
    gravar("public/provas/tea-2018.json", [{numero:3,enunciado:"Original",alternativas:[]}]);
    gravar("public/provas/temas.json", {"tea-2018:003":{area:"Anestesiologia",tema:"Teste",subtema:"Exemplo"}});
    gravar("public/provas/comentarios/indice.json", {});
    gravar("public/flashcards/indice.json", {versao:1,baralhos:[]});
    gravar("public/figuras/teste/arquivo.jpeg", "");
    gravar("origem/exemplo/resumo-publicavel.json", {...longo,subtemas:["Exemplo"],
      texto:"# Teste\n## Parte\n\n[[Fonte]]\n\n"+"Exemplo ".repeat(1100)+
        "\n\n![Fonte: Exemplo](figuras/teste/arquivo.jpeg)\n\n**Questões desta seção:** TEA tea-2018:003; simulados sim-exemplo-01.",
      geradoEm:"2026-12-22",referencias:["Exemplo"]});
    const fonte = {livro:"Teste",capitulo:"1",pagina:2};
    gravar("origem/exemplo/simulados.json", Array.from({length:20},(_,i)=>({
      id:"sim-exemplo-"+String(i+1).padStart(2,"0"), enunciado:"Teste "+i, origem:["tea-2018:003"],
      justificativa:"Teste", alternativas:{A:"a",B:"b",C:"c",D:"d"}, gabarito:"A", secaoDoResumo:"parte",
      comentario:{conceito:"Teste",correta:"A",incorretas:{B:"B",C:"C",D:"D"},referencias:[fonte]}
    })));
    const carta = {id:"exemplo-1",frente:"Frente",verso:"Verso",resumo:"parte",fonte};
    const cartas = "origem/exemplo/flashcards.json";
    gravar(cartas, [{...carta,resumo:undefined}]);
    expect(publicar("--com-aprofundamento").stderr).toContain("sem questão de origem");
    expect(ler("public/provas/catalogo.json")).toHaveLength(1);
    gravar(cartas, [carta,{...carta,id:"exemplo-2",resumo:undefined,questoes:["tea-2018-003"]}]);
    const resultado = publicar("--conferir");
    expect(resultado.status, resultado.stderr).toBe(0);
    expect(publicar().status).toBe(1);
    expect(ler(bib)).toEqual([longo]);
    expect(publicar("--com-aprofundamento").status).toBe(0);
    expect(publicar("--com-aprofundamento").stdout).toContain("0 arquivos atualizados");
    const [item] = ler(bib);
    expect(item.aprofundamento).toEqual(longo);
    expect(item.versao).toBe("compacto");
    expect(item.texto).not.toContain("![");
    expect(item.ligacoes[0].questoes).toHaveLength(21);
    expect(publicar("--descartar-antigo").status).toBe(0);
    expect(ler(bib)[0].aprofundamento).toBeUndefined();
    expect(ler("public/flashcards/teste/exemplo.json").cartoes[0].resumo).toBe("exemplo#parte");
  } finally {
    rmSync(cwd, {recursive:true,force:true});
  }
});
