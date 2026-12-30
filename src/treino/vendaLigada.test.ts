import {afterEach,expect,it,vi} from "vitest";
afterEach(()=>{vi.unstubAllEnvs();vi.unstubAllGlobals();vi.resetModules()});
const conta={url:"https://abcdefghijklmnopqrst.supabase.co",chave:"sb_publishable_teste"};
async function abrir(chaves:Record<string,string>){
  vi.resetModules();
  vi.stubEnv("VITE_SUPABASE_SOMENTE_LOGIN","true");
  for(const [k,v] of Object.entries(chaves)) vi.stubEnv(k,v);
  vi.stubGlobal("__CONTA_PED__",conta);
  return import("./imagens");
}
it("o site só com login não consulta venda nem limite",async()=>{
  expect((await abrir({VITE_LIMITES_HABILITADOS:"",VITE_PAGAMENTOS_HABILITADOS:""})).contaDeVendas()).toBeNull();
});
it("ligar os limites ou o pagamento basta para as regras do plano valerem",async()=>{
  expect((await abrir({VITE_LIMITES_HABILITADOS:"true"})).contaDeVendas()).toEqual(conta);
  expect((await abrir({VITE_LIMITES_HABILITADOS:"",VITE_PAGAMENTOS_HABILITADOS:"true"})).contaDeVendas()).toEqual(conta);
});
