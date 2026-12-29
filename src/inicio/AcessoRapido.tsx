import {AudioLines,Layers,Box,Timer,ChartNoAxesColumn,NotebookPen,Calculator,Award} from "lucide-react";

const destinos=[
  ["shorts","Shorts",AudioLines],
  ["flashcards","Flashcards",Layers],
  ["atlas?m=corpo&c=osso,nervo","Atlas 3D",Box],
  ["treinar?modo=simulado&situacao=todas","Simulados",Timer],
  ["temas","Temas que mais caem",ChartNoAxesColumn],
  ["erros","Caderno de erros",NotebookPen],
  ["calculadoras","Calculadoras",Calculator],
  ["conquistas","Conquistas",Award],
] as const;

export function AcessoRapido(){
  return <nav aria-label="Ferramentas de estudo" className="ini-nivel atalhos-estudo">
    {destinos.map(([rota,titulo,Icone])=><a key={rota} href={"#/"+rota}>
      <Icone size={22} aria-hidden="true"/><span>{titulo}</span>
    </a>)}
  </nav>;
}
