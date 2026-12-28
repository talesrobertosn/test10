import {afterEach,beforeEach,expect,it,vi} from "vitest";
import {gzipSync} from "node:zlib";
const config={url:"https://abcdefghijklmnopqrst.supabase.co",chave:"sb_publishable_teste"};
const sessao=vi.hoisted(()=>({valor:null as null|{access_token:string}}));
vi.mock("./configConta",()=>({somenteLogin:true}));
vi.mock("./imagens",()=>({autenticacao:()=>config,contaPed:()=>null}));
vi.mock("./PainelConta",()=>({iniciar:()=>({auth:{getSession:async()=>({data:{session:sessao.valor}})}})}));
const linha=(n:string,d="[]")=>JSON.stringify({n,t:"json",d});
const pacote=()=>gzipSync([JSON.stringify({formato:"anestesio-acervo",v:1,versao:"a",total:1,provas:1,arquivos:2}),
  linha("treino.json",'{"da":"conta"}'),linha("provas/indicadores.json")].join("\n"));
const apagar=vi.fn(async()=>true),guardado=new Map<string,string>();
const pedidos=vi.fn(async(endereco:string,_opcoes?:RequestInit)=>endereco.includes("/storage/")?new Response(pacote()):new Response('{"do":"site"}'));
beforeEach(()=>{
  vi.resetModules();guardado.clear();apagar.mockClear();pedidos.mockClear();sessao.valor=null;
  vi.stubGlobal("location",new URL("https://exemplo.test/"));
  vi.stubGlobal("window",globalThis);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>guardado.get(k)??null});
  vi.stubGlobal("caches",{delete:apagar,match:async()=>undefined});
  vi.stubGlobal("fetch",pedidos);
});
afterEach(()=>vi.unstubAllGlobals());
const abrir=async()=>(await import("./acervoPrivado")).buscarNoAcervo("https://exemplo.test"+import.meta.env.BASE_URL+"treino.json").then(r=>r.json());
const aoServidor=()=>pedidos.mock.calls.filter(([e])=>e.includes("/storage/"));

it("visitante não pede o pacote e perde a cópia aberta antiga",async()=>{
  expect(await abrir()).toEqual({do:"site"});
  expect(aoServidor()).toHaveLength(0);
  expect(apagar).toHaveBeenCalledWith(expect.stringContaining("anestesio-questoes-publicas:"));
});
it("sessão vencida vale como visitante",async()=>{
  guardado.set("anestesio:auth:abcdefghijklmnopqrst.supabase.co","{}");
  expect(await abrir()).toEqual({do:"site"});
  expect(aoServidor()).toHaveLength(0);
});
it("quem tem conta abre as provas com a própria sessão",async()=>{
  guardado.set("anestesio:auth:abcdefghijklmnopqrst.supabase.co","{}");
  sessao.valor={access_token:"token-da-pessoa"};
  expect(await abrir()).toEqual({da:"conta"});
  expect(new Headers(aoServidor()[0][1]?.headers).get("authorization")).toBe("Bearer token-da-pessoa");
});

it("nem a cópia importada libera o banco ao visitante ou após sair",async()=>{
  guardado.set("anestesio:acervo-privado:v1",JSON.stringify({total:1}));
  const local=vi.fn(async()=>Response.json({provas:[{id:"exemplo"}],itens:[[{numero:1}]],temas:{}}));
  vi.stubGlobal("caches",{delete:apagar,match:local});
  const {refletirConta}=await import("./situacaoConta");
  const {acervoOriginal,indicadores,comTexto}=await import("./acervo");
  const {figuraNoAparelho}=await import("./acervoPrivado");
  expect(await indicadores()).toEqual([]);
  expect(await comTexto(["exemplo:001"])).toEqual([]);
  expect(await figuraNoAparelho("provas/figuras/x.webp")).toBeNull();
  expect(local).not.toHaveBeenCalled();
  refletirConta(true);
  expect(await acervoOriginal()).toHaveLength(1);
  refletirConta(false);
  expect(await acervoOriginal()).toEqual([]);
  expect(local).toHaveBeenCalledTimes(1);
});
