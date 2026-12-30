import {createElement} from "react"
import {renderToStaticMarkup} from "react-dom/server"
import {afterEach,beforeEach,expect,test,vi} from "vitest"
import Ranking from "../../treino/ranking/Pagina"
import {Banquinhos} from "../bichos"

// O desenho depende do tema da página inteira; aqui só interessa o texto.
vi.mock("../../componentes/CenaViva",()=>({CenaViva:()=>null}))

beforeEach(()=>{
  vi.stubGlobal("location",{hash:"#/ranking"})
  vi.stubGlobal("localStorage",{getItem:()=>null})
})
afterEach(()=>vi.unstubAllGlobals())

test("há um ranking só, de questões, sem posição inventada",()=>{
  const html=renderToStaticMarkup(createElement(Ranking))
  expect(html).toContain("Cada questão diferente com resposta corrigida conta uma vez")
  expect(html).not.toMatch(/Cripta|Torre|Ligas|NaN/)
})
test("álbum sem descobertas e com retratos disponíveis",()=>{
  const html=renderToStaticMarkup(createElement(Banquinhos,{rota:["banquinhos"]}))
  expect(html).toContain("0 de 16")
  expect(html.match(/Ainda não encontrada/g)).toHaveLength(16)
  expect(html).toContain("parado-azul.webp")
  expect(html).toContain("parado-verde.webp")
  expect(html).toContain("parado-ambar.webp")
})
