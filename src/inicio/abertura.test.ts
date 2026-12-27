import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {expect,it,vi} from "vitest";
import {conversaDaSala} from "../componentes/conversa";
import {salaQuatro} from "../componentes/falas";
import {ChamadaTitulo} from "./ChamadaTitulo";
import {Amostra} from "./Amostra";
import {Ilustracao} from "./Ilustracao";
import {amostraDoDia} from "./dados";
import {permiteAmostraDeProva} from "./amostras";

it("a vitrine pública recusa provas antes de consultar o acervo",async()=>{
  expect(permiteAmostraDeProva).toBe(false);
  expect(renderToStaticMarkup(createElement(Amostra,{}))).toBe("");
  const buscar=vi.spyOn(globalThis,"fetch").mockRejectedValue(new Error("acesso indevido"));
  try{
    expect(await amostraDoDia()).toBeNull();
    expect(buscar).not.toHaveBeenCalled();
  }finally{buscar.mockRestore()}
});

it("a abertura destaca o treino e mantém o Banco sem cenário gerado",()=>{
  const html=renderToStaticMarkup(createElement(ChamadaTitulo));
  expect(html).toContain("Puxe um banco.");
  expect(html).toContain("Banco de questões de anestesiologia para ME1, ME2, ME3, TEA e\u00a0TSA.");
  expect(html).toContain("Treinar questões");
  expect(html).not.toContain("<picture");
  const banco=renderToStaticMarkup(createElement(Ilustracao,{cena:"abertura"}));
  expect(banco).toContain("heroi-parado");
  expect(banco).toContain('fetchpriority="high"');
  expect(banco).toContain("Pode tocar. Ele finge que não gosta.");
});

it("a cada toque muda de pose e esgota as trinta falas antes de repetir",()=>{
  const falar=conversaDaSala(salaQuatro,()=>.25);
  const respostas=Array.from({length:60},()=>falar());
  for(const inicio of [0,30]){
    const rodada=respostas.slice(inicio,inicio+30);
    expect(new Set(rodada.map(f=>f.texto)).size).toBe(30);
    expect(new Set(rodada.slice(0,5).map(f=>f.gesto)).size).toBe(5);
  }
  respostas.slice(1).forEach((f,i)=>{
    expect(f.gesto).not.toBe(respostas[i].gesto);
    expect(f.texto).not.toBe(respostas[i].texto);
  });
});
