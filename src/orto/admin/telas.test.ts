import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import {it,expect,vi} from "vitest";
import Classificacoes from "./ClassificacoesAdmin";
import Opinioes from "./Opinioes";
import Presente from "./PresenteNatalAdmin";
import Seguranca from "./Seguranca";
import Shorts from "./ShortsAdmin";
import Videos from "./VideosAdmin";

vi.mock("../videoaulas/catalogo",()=>({AREAS:[],liberado:()=>false}));
vi.mock("../../admin/questoes/administrador",()=>({cliente:vi.fn()}));
vi.mock("./apoio",async importar=>({
  ...await importar<typeof import("./apoio")>(),
  usarRpc:()=>({erro:true,recarregar:vi.fn()})
}));

for(const tela of [Classificacoes,Opinioes,Presente,Seguranca,Shorts,Videos]){
  it(tela.name+" distingue indisponibilidade de uma lista vazia",()=>{
    const html=renderToStaticMarkup(createElement(tela));
    expect(html).toContain("Dados indisponíveis");
    expect(html).toContain("Tentar novamente");
  });
}
