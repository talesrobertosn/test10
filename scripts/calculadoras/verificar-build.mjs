import assert from "node:assert/strict";
import {build} from "vite";

// Compila as entradas das calculadoras sem ler a configuração do site nem gravar o pacote.
const resultado=await build({
  configFile:false,envDir:false,publicDir:false,mode:"production",
  define:{__FERRAMENTAS_PED__:"[]"},
  build:{
    write:false,minify:false,
    rolldownOptions:{
      input:["src/paginas/Calculadora.tsx","src/paginas/Calculadoras.tsx"],
      preserveEntrySignatures:"strict",
      external: /^(react|react-dom)(\/|$)|^\.\.\/(treino|estado)\/|^\.\.\/componentes\/(Exemplo|ConviteConta)$/
    }
  }
});
const arquivos=[resultado].flat().flatMap(r=>r.output).filter(a=>a.type==="chunk");
assert.ok(arquivos.length);
for(const arquivo of arquivos){
  assert.ok(Object.keys(arquivo.modules).every(id=>!id.endsWith("/nucleo/laboratorio.ts")));
  assert.doesNotMatch(arquivo.code,/lab-comprimento|lab-pontos|lab-reta|lab-volume|lab-instrumento/);
}
console.log("Produção sem o laboratório.");
