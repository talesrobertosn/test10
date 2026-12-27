import {afterEach,expect,test,vi} from "vitest";
import {createElement} from "react";
import {renderToStaticMarkup} from "react-dom/server";
import type {Assinatura as PlanoAtual} from "../../vendas/cobranca";
import {ampliacoes,contagem,conviteValido,cota,DIA,faseEm,hoje,janelaPix,passo,periodoPix,rotaLivre,somarMeses} from "./regras";
import {Assinatura,DetalhesAssinatura,motivoPagamento} from "./assinatura";
import {aplicarConviteRecebido,conviteRecebido,guardarConviteRecebido,Indicar,linkIndicacao,Presente} from "./convites";
import {Conta} from "./avisos";
import {paginaConta} from "./integracao";
import {comPeriodos} from "./regras";
import {ProvedorConta,type ServidorConta} from "./contexto";

const agora=Date.parse("2028-01-24T12:00:00Z"),iso=(n:number)=>new Date(n).toISOString();
const fim=agora+7*DIA;
const a:PlanoAtual={ativa:true,plano:"mensal",meio:"pix",ate:iso(fim)};
afterEach(()=>vi.unstubAllGlobals());
test("soma períodos pelo maior fim vigente e descarta os encerrados",()=>{
  const pix={status:"ativa",id_externo:"pix:1",fim_periodo:iso(fim)};
  expect(comPeriodos({...a,meio:undefined},[pix],agora).meio).toBe("pix");
  expect(comPeriodos(a,[pix,{...pix,id_externo:"cartao"}],agora).meio).toBeUndefined();
  expect(periodoPix([pix,{...pix,fim_periodo:iso(fim+DIA)},{...pix,id_externo:null,fim_periodo:iso(agora)}],agora)).toEqual({pix:true,fim:fim+DIA});
  for(const linhas of [[],[pix,{...pix,id_externo:"cartao"}],[{...pix,status:"cancelada"}],[{...pix,fim_periodo:"inválido"}]]){
    expect(periodoPix(linhas,agora)).toEqual({pix:false,fim:null});
  }
});
test("o roteador preserva as rotas atuais e registra as novas",()=>{
  for(const nome of ["conta","planos","minha-pagina","contato","condicoes-assinatura"]) expect(paginaConta([nome])).toBeNull();
  for(const nome of ["indicar","convite","presente","assinatura","detalhes-assinatura","painel-conta","apoio"]) expect(paginaConta([nome])).toBeTruthy();
});
test("Pix abre no instante dos sete dias, respeita recusa e a data do servidor",()=>{
  expect(janelaPix(a,agora-1)?.aberta).toBe(false);
  expect(janelaPix(a,agora)?.aberta).toBe(true);
  expect(janelaPix({...a,renovar:false},agora)?.aberta).toBe(false);
  expect(janelaPix({...a,renovarDesde:iso(agora+1)},agora)?.aberta).toBe(false);
  expect(janelaPix({...a,meio:"cartao",renova:false},agora)).toBeNull();
  expect(janelaPix(a,fim)).toBeNull();
});
test("ampliação preserva o período e não concorre com a renovação",()=>{
  expect(ampliacoes(a,agora-1).map(p=>p.id)).toEqual(["semestral","anual"]);
  expect(ampliacoes(a,agora)).toEqual([]);
  expect(ampliacoes({...a,meio:"cartao",renova:false},agora)).toEqual([]);
  expect(ampliacoes({...a,meio:"cartao",renova:true,plano:"anual"},agora)).toEqual([]);
  expect(iso(somarMeses(fim,1))).toBe("2028-02-29T12:00:00.000Z");
});
const acesso={limite:true,assinante:false,ate:null,questao:{limite:5,usadas:6,libera:iso(agora+DIA)},flashcard:{limite:3,usadas:1,libera:null}};
test("cotas independentes, sem saldo negativo e com liberação exata",()=>{
  expect(cota(acesso,"questao",agora)).toEqual({livres:0,limite:5,bloqueio:iso(agora+DIA)});
  expect(cota(acesso,"flashcard",agora)?.livres).toBe(2);
  expect(cota(acesso,"questao",agora+DIA)).toEqual({livres:5,limite:5,bloqueio:null});
  expect(cota(acesso,"questao",agora-DIA)?.bloqueio).toBeNull();
  expect(cota({...acesso,assinante:true},"questao")).toBeNull();
  expect(cota({...acesso,limite:false},"questao")).toBeNull();
  expect(cota(null,"questao")).toBeNull();
});
test("campanha usa intervalo fechado na abertura e aberto no fim",()=>{
  expect(faseEm(agora,fim,agora-1)).toBe("antes");
  expect(faseEm(agora,fim,agora)).toBe("aberto");
  expect(faseEm(agora,fim,fim)).toBe("encerrado");
  expect(faseEm(agora,fim,agora,true)).toBe("encerrado");
  expect(contagem(61001)).toBe("00:01:02");
});
test("convite dura 30 dias e não propaga consulta nem fragmento",()=>{
  const salvo=JSON.stringify({codigo:"ABC",em:agora});
  expect(conviteValido(salvo,agora+30*DIA-1)).toBe("ABC");
  expect(conviteValido(salvo,agora+30*DIA)).toBeNull();
  expect(conviteValido("{",agora)).toBeNull();
  expect(linkIndicacao("ABC","https://teste.example/app/?x=1#/outra")).toBe("https://teste.example/app/#/convite/ABC");
});
test("falha mantém convite e aplicação simultânea é única",async()=>{
  const dados=new Map<string,string>();
  vi.stubGlobal("localStorage",{getItem:(k:string)=>dados.get(k),setItem:(k:string,v:string)=>dados.set(k,v)});
  guardarConviteRecebido("ABC");
  expect(await aplicarConviteRecebido("teste",async()=>{throw Error()})).toBe("erro");
  expect(conviteRecebido()).toBe("ABC");
  const usar=vi.fn(async()=>"ok" as const);
  await Promise.all([aplicarConviteRecebido("teste",usar),aplicarConviteRecebido("teste",usar)]);
  expect(usar).toHaveBeenCalledTimes(1);
  expect(conviteRecebido()).toBeNull();
  expect([...dados.keys()].every(k=>k.startsWith("anestesio:"))).toBe(true);
});
test("convite diário respeita tempo, pausa, dia e rotas",()=>{
  const salvo={dia:hoje(agora),segundos:290,mostrado:false};
  expect(passo(salvo,0,agora).abrir).toBe(true);
  expect(passo({...salvo,mostrado:true},3590,agora).abrir).toBe(true);
  expect(passo({...salvo,pausaAte:fim},3590,agora).abrir).toBe(false);
  expect(passo(salvo,0,agora+DIA).estado.segundos).toBe(10);
  for(const rota of ["#/treinar","/planos?teste","sessao/1","/conta","/flashcards"]) expect(rotaLivre(rota)).toBe(false);
  expect(rotaLivre("/")).toBe(true);
});
test("produção e ausência de sandbox bloqueiam mesmo com conta",()=>{
  const s:ServidorConta={usuario:"teste",assinatura:a,sandbox:{habilitado:true,executar:vi.fn()}};
  expect(motivoPagamento(s,true)).toContain("produção");
  expect(motivoPagamento(s,false)).toBe("");
  expect(motivoPagamento({...s,sandbox:undefined},false)).toContain("sandbox");
  expect(motivoPagamento(null,false)).toContain("servidor");
});
test("páginas sem servidor explicam indisponibilidade",()=>{
  for(const pagina of [Indicar,Presente,Conta,Assinatura,DetalhesAssinatura]){
    const html=renderToStaticMarkup(createElement(pagina));
    expect(html).toContain("servidor");
    if(pagina===Assinatura||pagina===Presente) expect(html).toContain("disabled");
  }
});
test("recibos só são impressos com pagamento válido e emitente",()=>{
  const servidor:ServidorConta={usuario:"teste",emitente:"Exemplo",pagamentos:[{numero:"1",em:iso(agora),centavos:1,meio:"pix",plano:"mensal",situacao:"pendente"}]};
  const html=()=>renderToStaticMarkup(createElement(ProvedorConta,{servidor,children:createElement(DetalhesAssinatura)}));
  expect(html()).not.toContain("Imprimir");
  servidor.pagamentos![0].situacao="paga";
  expect(html()).toContain("Imprimir");
  servidor.emitente=undefined;
  expect(html()).not.toContain("Imprimir");
});
