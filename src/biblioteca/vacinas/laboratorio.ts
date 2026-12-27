import type { Calendario } from "./modelo";

const idades = ["1 mês","2 meses","3 meses","4 meses","5 meses","6 meses"];
export const calendario: Calendario = {
  atualizadoEm:"2026-01-01", aviso:"Exemplo fictício de manutenção.",
  fontes:[{id:"a",nome:"Plano A (exemplo)"},{id:"b",nome:"Plano B (exemplo)"}],
  idades,
  tarefas:["Bancada","Estante"].map((nome,i) => ({
    nome,id:String(i),objetivo:"Conferir as peças.",
    etapas:idades.map((idade,n) => ({
      idade,rotulo:"Revisão "+(n+1),diverge:n%2 === 0,
      porFonte:{a:"Conferir as peças",b:n%2 === 0 ? "Conferir os parafusos" : "Conferir as peças"},
      paginas:{a:"Seção "+(n+1),b:"Item "+(n+1)},
    })),
  })),
};
