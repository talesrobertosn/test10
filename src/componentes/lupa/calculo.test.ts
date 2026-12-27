import {expect,it} from "vitest";
import {aproximar,conter,INICIAL,MAXIMO,medir} from "./calculo";

it("mantém parado o ponto sob o cursor ao aproximar",()=>{
  const alvo={x:80,y:-40},antes={s:2,x:10,y:6},depois=aproximar(antes,3,alvo);
  const naFigura=(v:typeof antes)=>[(alvo.x-v.x)/v.s,(alvo.y-v.y)/v.s];
  naFigura(depois).forEach((n,i)=>expect(n).toBeCloseTo(naFigura(antes)[i]));
});
it("respeita o menor e o maior tamanho",()=>{
  expect(aproximar(INICIAL,99).s).toBe(MAXIMO);
  expect(aproximar({s:2,x:0,y:0},.2).s).toBe(1);
});
it("não deixa a figura fugir do quadro e recentra no tamanho inicial",()=>{
  expect(conter({s:2,x:900,y:-900},400,300)).toEqual({s:2,x:200,y:-150});
  expect(conter({s:1,x:50,y:50},400,300)).toEqual(INICIAL);
});
it("mede o centro e a abertura da pinça",()=>{
  expect(medir([{x:0,y:0},{x:30,y:40}])).toEqual({x:15,y:20,distancia:50});
  expect(medir([{x:7,y:9}])).toEqual({x:7,y:9,distancia:0});
});
