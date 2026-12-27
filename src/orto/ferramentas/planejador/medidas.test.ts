import {expect,it} from "vitest";
import {angulo,historicoValido,registrar,resultados,vazio,type Medida} from "./medidas";

const a={x:0,y:0}, b={x:3,y:4};
const regua:Medida={modo:"Régua",pontos:[a,b]};
const cal:Medida={modo:"Calibração",pontos:[a,b],mm:10};

it("mede no vértice intermediário",()=>{
  expect(angulo({x:1,y:0},a,{x:0,y:3})).toBe(90);
  expect(angulo({x:1,y:0},a,{x:-1,y:0})).toBe(180);
});
it("recalibra as réguas com a última referência ativa",()=>{
  expect(resultados([regua])[0]).toBe("5 px");
  expect(resultados([regua,cal])[0]).toBe("10 mm (5 px)");
  expect(resultados([regua,cal,{...cal,mm:20}])[0]).toBe("20 mm (5 px)");
});
it("substitui o futuro após desfazer",()=>{
  const h=registrar(registrar(vazio,regua),cal);
  expect(registrar({...h,posicao:1},regua)).toEqual({lista:[regua,regua],posicao:2});
  expect(historicoValido(h)).toBe(true);
});
it("rejeita referências inválidas e memória corrompida",()=>{
  for(const m of [{...cal,mm:0},{...cal,mm:Infinity},{...regua,pontos:[a,a]}]){
    expect(registrar(vazio,m)).toBe(vazio);
  }
  for(const v of [null,{lista:[null],posicao:0},{lista:[],posicao:1}])expect(historicoValido(v)).toBe(false);
});
