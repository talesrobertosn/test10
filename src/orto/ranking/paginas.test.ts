import {createElement} from "react"
import {renderToStaticMarkup} from "react-dom/server"
import {afterEach,beforeEach,expect,test,vi} from "vitest"
import {Ranking} from "./index"
import {Ligas} from "../ligas"
import {Banquinhos} from "../bichos"

beforeEach(()=>{
  vi.stubGlobal("location",{hash:"#/ranking"})
  vi.stubGlobal("localStorage",{getItem:()=>null})
})
afterEach(()=>vi.unstubAllGlobals())

test("sem configuração, só resultados próprios e nenhum convite público",()=>{
  for(const rota of [["ranking"],["ranking","cripta"],["ranking","torre"],["ligas"]]){
    const html=renderToStaticMarkup(createElement(rota[0]==="ligas"?Ligas:Ranking,{rota}))
    expect(html).toContain("O serviço de contas não está configurado")
    expect(html).not.toMatch(/wa\.me|Criar liga|Pódio|NaN/)
  }
})
test("álbum sem descobertas e com retratos disponíveis",()=>{
  const html=renderToStaticMarkup(createElement(Banquinhos,{rota:["banquinhos"]}))
  expect(html).toContain("0 de 16")
  expect(html.match(/Ainda não encontrada/g)).toHaveLength(16)
  expect(html).toContain("parado-azul.webp")
  expect(html).toContain("parado-verde.webp")
  expect(html).toContain("parado-ambar.webp")
})
