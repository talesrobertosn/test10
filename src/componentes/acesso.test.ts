import {readFileSync,readdirSync} from "node:fs";
import ts from "typescript";
import {expect,test} from "vitest";

test("imagens com espaço reservado, controles nomeados e tabulação natural",()=>{
  const falhas:string[]=[];
  for(const arquivo of readdirSync("src",{recursive:true}).map(String).filter(a=>a.endsWith(".tsx"))){
    const fonte=ts.createSourceFile(arquivo,readFileSync("src/"+arquivo,"utf8"),ts.ScriptTarget.Latest,true);
    function visitar(no:ts.Node){
      if(ts.isJsxElement(no)||ts.isJsxSelfClosingElement(no)){
        const tag=ts.isJsxElement(no)?no.openingElement:no;
        const nome=tag.tagName.getText();
        const atributos=tag.attributes.getText();
        const falha=(motivo:string)=>falhas.push(arquivo+":"+(fonte.getLineAndCharacterOfPosition(tag.getStart()).line+1)+" "+motivo);
        if(nome==="img"){
          for(const prop of ["alt=","width=","height=",'decoding="async"'])if(!atributos.includes(prop))falha(prop);
          if(!/loading="lazy"|fetchpriority/i.test(atributos))falha("prioridade");
        }
        if(/tabIndex=\{?[1-9]/.test(atributos))falha("ordem");
        if(nome==="button"&&!/aria-label(ledby)?=/.test(atributos)){
          const texto=ts.isJsxElement(no)&&no.children.some(c=>ts.isJsxText(c)?c.text.trim():ts.isJsxExpression(c)||ts.isJsxElement(c));
          if(!texto)falha(tag.getText().slice(0,120));
        }
      }
      ts.forEachChild(no,visitar);
    }
    visitar(fonte);
  }
  expect(falhas).toEqual([]);
});

import {vi} from "vitest";
import {tabularDialogo} from "./usarFocoModal";
import {corDaNota,tintaDaNota} from "../treino/notasComentario";

test("Tab e Shift+Tab dão a volta e pulam controles invisíveis ou desabilitados",()=>{
  const controle=(visivel=true,desabilitado=false)=>({
    tabIndex:0,focus:vi.fn(),matches:()=>desabilitado,closest:()=>null,getClientRects:()=>visivel?[{}]:[]
  });
  const a=controle(),b=controle(),oculto=controle(false),inativo=controle(true,true);
  const evento={currentTarget:{querySelectorAll:()=>[oculto,a,b,inativo]},key:"Tab",preventDefault:vi.fn(),shiftKey:false};
  const doc={activeElement:b};
  vi.stubGlobal("document",doc);
  vi.stubGlobal("getComputedStyle",()=>({visibility:"visible"}));
  try{
    const tab=()=>tabularDialogo(evento as unknown as React.KeyboardEvent<HTMLDialogElement>);
    tab();
    expect(a.focus).toHaveBeenCalledOnce();
    doc.activeElement=a;
    tab();
    expect(evento.preventDefault).toHaveBeenCalledOnce();
    evento.shiftKey=true;
    tab();
    expect(b.focus).toHaveBeenCalledOnce();
  }finally{vi.unstubAllGlobals()}
});

test("o texto das notas mantém contraste AA inclusive nas médias",()=>{
  for(let i=100;i<=1000;i++){
    const n=i/100;
    const [,h,s,l]=corDaNota(n).match(/hsl\((\d+) (\d+)% (\d+)%\)/)!.map(Number);
    const rgb=[0,8,4].map(offset=>{
      const k=(offset+h/30)%12;
      const x=l/100-s/100*Math.min(l,100-l)/100*Math.max(-1,Math.min(k-3,9-k,1));
      return x<=.04045?x/12.92:((x+.055)/1.055)**2.4;
    });
    const luz=.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2];
    expect(tintaDaNota(n)==="#fff"?1.05/(luz+.05):(luz+.05)/.05).toBeGreaterThanOrEqual(4.5);
  }
});

test("pares sólidos do CSS nos dois temas",async()=>{
  const log=vi.spyOn(console,"log").mockImplementation(()=>{});
  let saida:string;
  try{
    const caminho="../../scripts/contraste.mjs";
    await import(/* @vite-ignore */ caminho);
    saida=log.mock.calls.map(l=>l.join(" ")).join("\n");
  }finally{log.mockRestore()}
  expect(saida.trim().split("\n")).toEqual([
    expect.stringMatching(/^claro \d+ pares, 0 para conferir$/),
    expect.stringMatching(/^escuro \d+ pares, 0 para conferir$/)
  ]);
});
