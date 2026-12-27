import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {FormularioFerramenta} from "../src/componentes/FormularioFerramenta";
import {expect,it} from "vitest";
import {laboratorio} from "./laboratorio";
import {semEscondidos,validar} from "./validar";
import {carregar,catalogo} from "../src/calculadoras/sobDemanda";

const ferramenta=(id:string)=>laboratorio.find(f=>f.id==="lab-"+id)!;

it("carrega os exemplos sob demanda, separados do registro",async()=>{
  const lista=await catalogo();
  expect(lista).toHaveLength(5);
  for(const f of lista){
    expect(f.exemplo).toBe(true);
    expect(f).not.toHaveProperty("calcular");
    expect(await carregar(f.id)).toBe(laboratorio.find(item=>item.id===f.id));
  }
  expect(await carregar("ausente")).toBeNull();
});

it("todos os exercícios têm fonte, interpretação e resolução",()=>{
  for(const f of laboratorio){
    expect(f.origem.projeto).toContain("fictícios");
    expect(f.calcular({}).ok).toBe(false);
    expect(f.treino?.length).toBeGreaterThan(0);
    for(const t of f.treino!){
      const r=f.calcular(t.valores);
      expect(r.ok).toBe(true);
      expect(r.interpretacao).toBeTruthy();
      expect(r.passos?.length).toBeGreaterThan(0);
    }
  }
});

it("remove parcelas ocultas e confere limites e unidades",()=>{
  const f=ferramenta("comprimento"),v={metros:1.5,somar:false,extra:100};
  expect(semEscondidos(f.entradas,v)).toEqual({metros:1.5,somar:false});
  expect(f.calcular(v).linhas[0]).toMatchObject({valor:"150",unidade:"cm"});
  expect(f.calcular({...v,somar:true}).erros.extra).toContain("cm");
  expect(f.calcular({...v,somar:true,extra:4}).linhas[0].valor).toBe("154");
  for(const metros of [Infinity,NaN,-1,1001,"1"]) expect(validar(f.entradas,{...v,metros}).metros).toBeTruthy();
});

it("soma opções, classifica extremos e rejeita opção desconhecida",()=>{
  const f=ferramenta("pontos");
  expect(f.calcular({A:"2",B:"2",C:"2"}).faixa?.indice).toBe(3);
  expect(f.calcular({A:"0",B:"0",C:"0"}).faixa?.indice).toBe(0);
  expect(f.calcular({A:"3"}).erros.A).toBeTruthy();
  expect(ferramenta("instrumento").calcular({posicao:2}).linhas[0].valor).toBe("Disco B");
});

it("calcula o ponto, as paralelas e a diferença",()=>{
  const r=ferramenta("reta").calcular({a:2,b:10,x:10,y:32});
  expect(r.grafico?.ler(10)).toEqual([25,30,35]);
  expect(r.linhas[1].valor).toBe("2");
});

it("compara fluxos sem aceitar fração de parte",()=>{
  const f=ferramenta("volume"),v={volume:24,partes:4,tempo:3};
  expect(f.calcular(v).secoes?.[0].itens?.map(i=>i.valor)).toEqual(["2 mL/min","1 mL/min"]);
  expect(f.calcular({...v,partes:1.5}).ok).toBe(false);
});

it("renderiza os controles de treino, pontuação e sorteio",()=>{
  const tela=(id:string)=>renderToStaticMarkup(createElement(FormularioFerramenta,{ferramenta:ferramenta(id)}));
  expect(tela("pontos").match(/aria-pressed="false"/g)?.length).toBeGreaterThanOrEqual(9);
  expect(tela("reta")).toContain('type="range"');
  expect(tela("comprimento")).not.toContain("Parcela adicional");
  expect(tela("volume")).toContain("Treino 2");
  expect(tela("instrumento")).toContain("Sortear instrumento");
  const f=ferramenta("instrumento");
  expect(f.calcular(f.sortear!()).ok).toBe(true);
});
