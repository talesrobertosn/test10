import {expect,test} from "vitest";
import {interesse,reembolsavel} from "./interesse";
const agora=Date.parse("2026-12-30T18:00Z");
const iso=(ms:number)=>new Date(agora+ms).toISOString();
const visita={conta:"a",ultima:iso(-60000),aberturas:2};
const compra={compra:iso(-120000),compra_estado:"pending",compra_expira:iso(60000),compra_meio:"pix" as const,plano:null};
test("destaque de planos dura 24 horas e ignora datas inválidas",()=>{
  expect(interesse(visita,undefined,agora)?.texto).toBe("Viu planos há 1 min");
  for(const ultima of [iso(-86400000),iso(1),""])expect(interesse({...visita,ultima},undefined,agora)).toBeNull();
});
test("compra pendente prevalece sem confundir visita com pagamento",()=>{
  expect(interesse(visita,compra,agora)?.texto).toBe("Pix pendente");
  expect(interesse(undefined,{...compra,compra_meio:"cartao"},agora)?.texto).toBe("Cartão pendente");
  for(const troca of [{compra_estado:"refunded"},{compra_expira:iso(0)},{plano:"mensal" as const}]){
    expect(interesse(visita,{...compra,...troca},agora)?.classe).toBe("viu-planos");
  }
});
test("somente cobrança aprovada, identificada e sem devolução admite reembolso integral",()=>{
  const paga={conta:"a",id:"1",situacao:"aprovada" as const,centavos:100,devolvidos:0};
  expect(reembolsavel(paga)).toBe(true);
  for(const troca of [{situacao:"estornada" as const},{situacao:"pendente" as const},{devolvidos:1},{conta:null},{id:""},{centavos:0}])expect(reembolsavel({...paga,...troca})).toBe(false);
});
