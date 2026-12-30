import {afterEach,expect,it,vi} from "vitest";
import type {SupabaseClient,User} from "@supabase/supabase-js";
import {iniciarRanking} from "./cadastro";
const usuario=(regra?:string)=>({id:"teste",created_at:new Date().toISOString(),app_metadata:{provider:"google"},
  user_metadata:{nome:"Ana Maria",ped_ranking_inicio:regra}} as User);
afterEach(()=>vi.unstubAllGlobals());
it("não inscreve de novo quem saiu ou desmarcou",async()=>{
  const rpc=vi.fn();
  for(const regra of ["fora","processado"])
    await iniciarRanking({rpc} as unknown as SupabaseClient,usuario(regra),()=>true);
  expect(rpc).not.toHaveBeenCalled();
});
it.each(["pendente",undefined])("toda conta entra uma vez, com o primeiro nome e sem repetir (%s)",async regra=>{
  vi.stubGlobal("window",new EventTarget());
  const u=usuario(regra);
  const rpc=vi.fn().mockResolvedValueOnce({data:{voce:{apelido:null}}}).mockResolvedValueOnce({error:{code:"23505"}}).mockResolvedValueOnce({});
  const c={rpc,auth:{updateUser:async({data}:any)=>{Object.assign(u.user_metadata,data);return {}}}} as unknown as SupabaseClient;
  await iniciarRanking(c,u,()=>true);
  await iniciarRanking(c,u,()=>true);
  expect(rpc).toHaveBeenCalledTimes(3);
  expect(rpc.mock.calls[1][1].apelido).toBe("Ana");
  expect(rpc.mock.calls[2][1].apelido).toMatch(/^Ana [0-9]{3}$/);
});
it("conta sem nome entra com um apelido neutro, sem usar o e-mail",async()=>{
  vi.stubGlobal("window",new EventTarget());
  const u={...usuario(),id:"sem-nome",email:"pessoa@exemplo.test",user_metadata:{}} as User;
  const rpc=vi.fn().mockResolvedValueOnce({data:{voce:{apelido:null}}}).mockResolvedValueOnce({});
  await iniciarRanking({rpc,auth:{updateUser:async()=>({})}} as unknown as SupabaseClient,u,()=>true);
  expect(rpc.mock.calls[1][1].apelido).toBe("Anestesista");
});
