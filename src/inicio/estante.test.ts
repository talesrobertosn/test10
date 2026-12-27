import {expect,it} from "vitest";
import {escolher} from "./Estante";
import type {ResumoBiblioteca} from "./dados";

const r=(id:string,area:string):ResumoBiblioteca=>({id,area,titulo:id,minutos:5});
const lista=[r("um","Fisiologia"),r("dois","Fisiologia"),r("tres","Farmacologia"),r("quatro","Farmacologia"),r("cinco","Dor")];
it("abre com o que está sendo lido e varia as áreas",()=>{
  expect(escolher(lista,"quatro",new Set(),3).map(x=>x.id)).toEqual(["quatro","um","cinco"]);
  expect(escolher(lista,undefined,new Set(["um"]),3).map(x=>x.id)).toEqual(["dois","tres","cinco"]);
});
it("completa a fileira quando as áreas acabam, sem repetir",()=>{
  const ids=escolher(lista,"tres",new Set(["tres"]),5).map(x=>x.id);
  expect(new Set(ids).size).toBe(5);
});
