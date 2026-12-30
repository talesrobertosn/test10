import {expect,test,vi,afterEach} from "vitest";
import {createClient} from "@supabase/supabase-js";
import {acompanharDesempenho,unirHistorico,sincronizar,confirmarHistorico,saldoHistorico} from "./sincronia";
import {chaveDados,gravar,lerDados,selecionarEstudo,vigiarConta} from "./historico";
import type {Tentativa} from "./tipos";

const t:Tentativa={id:"tea-1",data:100,modo:"treino",certa:true,resposta:"A",segundos:2};
afterEach(()=>vi.unstubAllGlobals());
test("une os dois aparelhos por questão e instante sem repetir tentativas",()=>{
  const b={...t,data:200};
  expect(unirHistorico([b],[t,b])).toEqual([t,b]);
  for(const patch of [{resposta:"B"},{modo:"simulado" as const},{segundos:3},{certa:false},{confianca:"duvida" as const}]){
    expect(()=>unirHistorico([t],[{...t,...patch}])).toThrow("Respostas divergentes");
  }
  expect(()=>unirHistorico([],[{...t,data:NaN}])).toThrow();
});
test("isola visitantes e contas e conserva o histórico legado depois de sair",()=>{
  const itens=new Map();
  vi.stubGlobal("window",new EventTarget());
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k),setItem:(k:string,v:string)=>itens.set(k,v)});
  gravar(chaveDados,{...lerDados(),historico:[t]});
  selecionarEstudo("ana",true);
  expect(lerDados().historico).toEqual([t]);
  selecionarEstudo(null);
  expect(lerDados().historico).toEqual([]);
  selecionarEstudo("bia",true);
  expect(lerDados().historico).toEqual([]);
  selecionarEstudo("ana");
  expect(lerDados().historico).toEqual([t]);
});
test("um login novo não absorve o treino do visitante ao recarregar",()=>{
  const itens=new Map();
  vi.stubGlobal("window",new EventTarget());
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k),setItem:(k:string,v:string)=>itens.set(k,v)});
  selecionarEstudo(null);
  gravar(chaveDados,{...lerDados(),historico:[t]});
  selecionarEstudo("nova");
  selecionarEstudo("nova",true);
  expect(lerDados().historico).toEqual([]);
  selecionarEstudo(null);
  expect(lerDados().historico).toEqual([t]);
});
test("refaz a união após conflito sem publicar notas locais ou apagar a cópia remota",async()=>{
  const itens=new Map();
  vi.stubGlobal("window",new EventTarget());
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k),setItem:(k:string,v:string)=>itens.set(k,v)});
  gravar(chaveDados,{...lerDados(),historico:[t],notas:{a:"local"}});
  let envios=0;
  const cliente=createClient("https://exemplo.invalid","teste",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:async(_,init)=>{
      if(init?.method==="PATCH"){
        const corpo=JSON.parse(String(init.body));
        expect(corpo.dados.notas).toEqual({b:"remota"});
        expect(corpo.dados.historico).toHaveLength(2+envios);
        return Response.json(envios++ ? [{versao:corpo.versao}] : []);
      }
      const historico=[{...t,data:200},...(envios?[{...t,data:300}]:[])];
      return Response.json([{versao:crypto.randomUUID(),dados:{aplicativo:"AnestesioQuestões",versao:1,historico,notas:{b:"remota"}}}]);
    }}});
  await sincronizar(cliente,"ana",()=>true);
  expect(envios).toBe(2);
  expect(saldoHistorico("ana",lerDados().historico).pendentes).toBe(0);
  expect(lerDados().historico).toHaveLength(3);
  expect(lerDados().notas).toEqual({a:"local"});
});
test("recibo distingue tentativas offline, duplicatas e troca de usuário",()=>{
  const itens=new Map();
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k),setItem:(k:string,v:string)=>itens.set(k,v)});
  const segundo={...t,data:200};
  const fila=[t,segundo,segundo,{...t,data:300},{...t,data:400}];
  confirmarHistorico("ana",[t]);
  expect(saldoHistorico("ana",fila)).toEqual({em:expect.any(Number),pendentes:3});
  expect(saldoHistorico("bia",fila)).toEqual({em:null,pendentes:4});
  confirmarHistorico("ana",fila);
  expect(saldoHistorico("ana",fila).pendentes).toBe(0);
});

test("prévia da conta vence ao trocar de pessoa ou sair e voltar",()=>{
  const itens=new Map();
  vi.stubGlobal("window",new EventTarget());
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k),setItem:(k:string,v:string)=>itens.set(k,v)});
  selecionarEstudo("ana");
  const vigente=vigiarConta("ana");
  expect(vigiarConta("bia")()).toBe(false);
  selecionarEstudo("ana");
  expect(vigente()).toBe(true);
  selecionarEstudo(null);
  selecionarEstudo("ana");
  expect(vigente()).toBe(false);
  const nova=vigiarConta("ana");
  selecionarEstudo("bia");
  expect(nova()).toBe(false);
  selecionarEstudo(null);
});

test("contagens iguais com duplicatas não confirmam histórico incompleto",async()=>{
  const itens=new Map();
  vi.stubGlobal("window",new EventTarget());
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k),setItem:(k:string,v:string)=>itens.set(k,v)});
  const outra={...t,data:200};
  gravar(chaveDados,{...lerDados(),historico:[t,t]});
  let remoto=[outra,outra];
  let envios=0;
  const cliente=createClient("https://exemplo.invalid","teste",{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:async(_,init)=>{
      if(init?.method==="PATCH"){
        const corpo=JSON.parse(String(init.body));
        remoto=corpo.dados.historico;
        envios++;
        return Response.json([{versao:corpo.versao}]);
      }
      return Response.json([{versao:crypto.randomUUID(),dados:{aplicativo:"AnestesioQuestões",versao:1,historico:remoto}}]);
    }}
  });
  await sincronizar(cliente,"ana",()=>true);
  expect(remoto).toEqual([t,outra]);
  expect(lerDados().historico).toEqual(remoto);
  expect(saldoHistorico("ana",remoto).pendentes).toBe(0);
  await sincronizar(cliente,"ana",()=>true);
  expect(envios).toBe(1);
});

test("confirma envio perdido após reconectar sem repetir a gravação",async()=>{
  const itens=new Map<string,string>();
  vi.stubGlobal("window",new EventTarget());
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k)??null,setItem:(k:string,v:string)=>itens.set(k,v)});
  gravar(chaveDados,{...lerDados(),historico:[t]});
  let gravacoes=0,copia:unknown;
  const sinal=new AbortController();
  const cliente=createClient("https://exemplo.invalid","teste",{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:async(_,init)=>{
      if(init?.method==="GET")return Response.json(copia?[copia]:[]);
      copia=JSON.parse(String(init?.body));
      gravacoes++;
      sinal.abort();
      return Response.json([copia]);
    }}
  });
  await expect(sincronizar(cliente,"ana",()=>true,sinal.signal)).rejects.toThrow();
  expect(saldoHistorico("ana",[t]).pendentes).toBe(1);
  await sincronizar(cliente,"ana",()=>true);
  expect(gravacoes).toBe(1);
  expect(saldoHistorico("ana",[t]).pendentes).toBe(0);
});

test("interrompe a espera travada e suspende consultas sem conexão",async()=>{
  vi.useFakeTimers();
  const rede={onLine:true};
  vi.stubGlobal("navigator",rede);
  vi.stubGlobal("document",new EventTarget());
  vi.stubGlobal("window",Object.assign(new EventTarget(),{setTimeout,clearTimeout}));
  const sinais:AbortSignal[]=[];
  const cliente={rpc:()=>({abortSignal:(s:AbortSignal)=>new Promise(resolve=>{
    sinais.push(s);
    s.addEventListener("abort",()=>resolve({error:true}));
  })})} as unknown as Parameters<typeof acompanharDesempenho>[0];
  const status=vi.fn(),expirar=vi.fn();
  const parar=acompanharDesempenho(cliente,"ana",()=>false,status,expirar);
  try{
    await vi.advanceTimersByTimeAsync(18001);
    expect(sinais[0].aborted).toBe(true);
    expect(status).toHaveBeenLastCalledWith(expect.stringContaining("pendente"));
    rede.onLine=false;window.dispatchEvent(new Event("offline"));
    await vi.advanceTimersByTimeAsync(60000);
    expect(sinais).toHaveLength(1);
    rede.onLine=true;window.dispatchEvent(new Event("online"));
    expect(sinais).toHaveLength(2);
    expect(expirar).not.toHaveBeenCalled();
  }finally{parar();vi.useRealTimers()}
  expect(sinais[1].aborted).toBe(true);
});

test("um conflito revoga o recibo antigo apenas das tentativas sem confirmação",async()=>{
  const itens=new Map<string,string>();
  vi.stubGlobal("window",new EventTarget());
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k),setItem:(k:string,v:string)=>itens.set(k,v)});
  const outra={...t,data:200},nova={...t,data:300};
  const local=[t,outra,nova];
  gravar(chaveDados,{...lerDados(),historico:local});
  confirmarHistorico("ana",local);
  confirmarHistorico("bia",local);
  let remoto=[{...t,resposta:"B"},outra];
  const chamadas=vi.fn(async()=>Response.json([{versao:crypto.randomUUID(),dados:{aplicativo:"AnestesioQuestões",versao:1,historico:remoto}}]));
  const cliente=createClient("https://exemplo.invalid","teste",{
    auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},global:{fetch:chamadas}
  });
  await expect(sincronizar(cliente,"ana",()=>true)).rejects.toThrow("Respostas divergentes");
  expect(chamadas).toHaveBeenCalledTimes(1);
  expect(lerDados().historico).toEqual(local);
  expect(saldoHistorico("ana",local).pendentes).toBe(2);
  expect(saldoHistorico("ana",[outra]).pendentes).toBe(0);
  expect(saldoHistorico("bia",local).pendentes).toBe(0);
  remoto=local;
  await sincronizar(cliente,"ana",()=>true);
  expect(saldoHistorico("ana",local).pendentes).toBe(0);
});

test("recebe respostas de outro aparelho sem trocar de aba e evita baixar a mesma cópia",async()=>{
  vi.useFakeTimers();
  const itens=new Map<string,string>();
  vi.stubGlobal("window",Object.assign(new EventTarget(),{setTimeout,clearTimeout}));
  vi.stubGlobal("document",Object.assign(new EventTarget(),{hidden:false}));
  vi.stubGlobal("StorageEvent",Event);
  vi.stubGlobal("navigator",{onLine:true});
  vi.stubGlobal("localStorage",{getItem:(k:string)=>itens.get(k)??null,setItem:(k:string,v:string)=>itens.set(k,v)});
  let versao="a",leituras=0,consultas=0;
  const cliente=createClient("https://exemplo.invalid","teste",{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false},
    global:{fetch:async(url,init)=>{
      if(String(url).includes("/rpc/"))return Response.json(true);
      expect(init?.method).toBe("GET");
      if(new URL(String(url)).searchParams.get("select")==="versao"){consultas++;return Response.json([{versao}])}
      leituras++;
      return Response.json([{versao,dados:{aplicativo:"AnestesioQuestões",versao:1,historico:versao==="a"?[]:[t],notas:{},favoritas:[]}}]);
    }}});
  const parar=acompanharDesempenho(cliente,"ana",()=>false,()=>{},()=>{});
  try{
    await vi.advanceTimersByTimeAsync(20001);
    expect([leituras,consultas]).toEqual([1,1]);
    versao="b";
    await vi.advanceTimersByTimeAsync(20000);
    expect(lerDados().historico).toEqual([t]);
    await vi.advanceTimersByTimeAsync(20000);
    expect([leituras,consultas]).toEqual([2,3]);
    parar();
    window.dispatchEvent(new Event("pageshow"));
    await vi.advanceTimersByTimeAsync(30000);
    expect(leituras).toBe(2);
  }finally{parar();vi.useRealTimers()}
});
