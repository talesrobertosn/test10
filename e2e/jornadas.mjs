import {mkdir} from "node:fs/promises";
import assert from "node:assert/strict";
import {pacote,exemplo} from "./acervo.mjs";

const arquivo=pacote().toString("base64");
export function consulta(formato,extra=""){
  const prova=formato==="discursiva"?"tea-exemplo&prova=discursiva":exemplo;
  return "edicao="+prova+"&ordem=prova&formato="+formato+extra;
}
export async function preparar(p,base){
  const ver=seletor=>p.waitForSelector(seletor,{visible:true});
  const clicar=seletor=>p.locator(seletor).click();
  const ir=rota=>p.goto(base+"#/"+rota,{waitUntil:"domcontentloaded"});
  const tecla=nome=>p.keyboard.press(nome);
  await ir("acervo");
  const entrada='input[accept=".anestesio"]';
  await p.waitForSelector(entrada);
  await p.$eval(entrada,(el,base64)=>{
    const bytes=Uint8Array.from(atob(base64),c=>c.charCodeAt(0));
    const dados=new DataTransfer();
    dados.items.add(new File([bytes],"exemplo.anestesio",{type:"application/gzip"}));
    el.files=dados.files;
    el.dispatchEvent(new Event("change",{bubbles:true}));
  },arquivo);
  await ver('.meu-acervo a[href="#/treinar"]');
  await p.reload({waitUntil:"domcontentloaded"});
  await ver('.meu-acervo a[href="#/treinar"]');

  async function montar(formato="unica",extra=""){
    await ir("treinar?"+consulta(formato,extra));
    await ver("#tn-titulo");
    await clicar(".tn-resumo__comecar:enabled");
    await p.waitForSelector(".ped-sessao .ped-posicao");
  }
  async function errar(favoritar=false){
    await montar();
    await ver(".ped-opcao");
    if(favoritar)await tecla("f");
    await tecla("1");
    await ver('.ped-opcao[data-marcada="true"]');
    await tecla("Enter");
    await ver('.ped-opcao[data-estado="errada"]');
  }
  return {p,base,ir,ver,clicar,tecla,montar,errar};
}

export const jornadas={
  async acervo({p,ir,ver}){
    await ir("treinar");
    await ver("#tn-titulo");
    assert.equal(await p.evaluate(async()=>{
      const cache=await caches.open("anestesio-acervo-privado:"+new URL("/test10/",location.href));
      const banco=await (await cache.match(new URL("/test10/treino.json",location.href))).json();
      return banco.itens.flat().length;
    }),7);
  },
  async sessao({p,errar,clicar,ver,tecla}){
    await errar();
    await tecla("Enter");
    await p.waitForFunction(()=>document.querySelector(".ped-posicao")?.textContent==="2 de 2");
    await clicar('[aria-label="Sair da sessão"]');
    await clicar(".tn-sessao");
    await clicar("::-p-text(Retomar sessão)");
    await ver(".ped-opcao");
    assert.equal(await p.$eval(".ped-posicao",el=>el.textContent),"2 de 2");
    await tecla("ArrowLeft");
    await ver('.ped-opcao[data-estado="errada"]');
  },
  async bloco({p,montar,ver,tecla}){
    await montar("vf");
    await ver(".ped-linha-vf");
    for(let i=1;i<=5;i++){
      await tecla("v");
      await p.waitForFunction(n=>document.querySelectorAll('.ped-linha-vf[data-marcada="true"]').length===n,{},i);
    }
    await tecla("Enter");
    await ver('.ped-linha-vf[data-situacao="errada"], .ped-fim__fechar');
    if(await p.$(".ped-fim__fechar"))await p.locator(".ped-fim__fechar").click();
    await ver('.ped-linha-vf[data-situacao="errada"]');
    assert.deepEqual(await p.$$eval(".ped-linha-vf",ls=>ls.map(l=>l.dataset.situacao)),
      ["certa","errada","certa","anulada","sem-chave"]);
  },
  async afirmativa({montar,ver}){
    await montar("afirmativas");
    await ver(".ped-opcao");
  },
  async discursiva({montar,ver}){
    await montar("discursiva");
    await ver('.ped-sessao textarea[rows="7"]:not([readonly])');
  },
  async semNota({p,montar,tecla}){
    await montar("unica","&gabarito=0");
    const aviso=texto=>p.waitForFunction(t=>[...document.querySelectorAll(".ped-aviso")].some(el=>el.textContent.includes(t)),{},texto);
    await tecla("n");
    await p.waitForFunction(()=>document.querySelector(".ped-posicao")?.textContent==="2 de 4");
    await tecla("n");
    await aviso("A banca anulou");
    await tecla("n");
    await aviso("Sem gabarito confirmado");
  },
  async simulado({p,montar,tecla,ver,clicar}){
    await montar("unica","&modo=simulado&minutos=60");
    await ver(".ped-tempo");
    const tempo=()=>p.$eval(".ped-tempo",el=>el.textContent.split(":").reduce((s,v)=>60*s+Number(v),0));
    const inicio=await tempo();
    assert.ok(inicio>3500&&inicio<=3600);
    await tecla("1");
    await ver('.ped-opcao[data-marcada="true"]');
    await p.waitForFunction(s=>document.querySelector(".ped-tempo").textContent.split(":").reduce((t,v)=>60*t+Number(v),0)<s,{},inicio);
    assert.equal(await p.$(".ped-resultado"),null);
    await tecla("Enter");
    await p.waitForFunction(()=>document.querySelector(".ped-posicao")?.textContent==="2 de 2");
    await tecla("2");
    await clicar(".ped-fim__acoes .ped-principal");
    await ver(".rs-topo");
  },
  async favoritas({errar,ir,ver,clicar}){
    await errar(true);
    await ir("favoritas");
    await ver('#fv-titulo');
    await ver('.cd-estrela[aria-pressed="true"]');
    await clicar(".cd-item__corpo");
    await ver(".ped-opcao");
  },
  async erros({errar,ir,ver,clicar}){
    await errar();
    await ir("erros");
    await ver('#ce-titulo');
    await ver('.cd-item[data-situacao="errou"]');
    await clicar("button.cd-acao");
    await ver(".ped-opcao");
  },
  async revisao({p,errar,ir,clicar}){
    await errar();
    await ir("revisao");
    await clicar("#rv-topo button.cd-acao");
    await clicar(".rv-previa .ped-principal");
    await p.waitForSelector(".ped-sessao .ped-posicao");
  },
  async cronograma({p,ir,ver,clicar}){
    await ir("cronograma");
    await clicar(".cg-caixinha");
    await clicar(".cg-btn--grande:enabled");
    await ver("#cg-hoje-titulo");
    await p.reload();
    await ver("#cg-hoje-titulo");
  },
  async desempenho({p,errar,ir,ver,clicar}){
    await errar();
    await ir("desempenho");
    const acerto=".dpg .cd-placas > div:nth-child(2)";
    await ver(acerto+" dd strong");
    assert.equal(await p.$eval(acerto+" dt",el=>el.textContent),"Acerto geral");
    assert.equal(await p.$eval(acerto+" dd strong",el=>el.textContent),"0%");
    await clicar('.dp-periodo button[aria-pressed="false"]');
    await ver('.dp-periodo button:nth-child(2)[aria-pressed="true"]');
    await p.waitForFunction(s=>document.querySelector(s)?.textContent==="Acerto no período",{},acerto+" dt");
  },
  async flashcards({p,ir,clicar,ver}){
    await ir("flashcards");
    await clicar('.fl-atalhos a[href="#/flashcards/agenda"]');
    await ver(".fl-dias");
    assert.equal(await p.$$eval(".fl-dias li",ls=>ls.length),14);
    const campo=".fl-limites input";
    const valor=await p.$eval(campo,el=>el.value==="3"?"4":"3");
    await p.locator(campo).fill(valor);
    await clicar(".fl-limites button:enabled");
    await ver(".fl-limites button:disabled");
    await p.reload();
    await ver(campo);
    assert.equal(await p.$eval(campo,el=>el.value),valor);
    await clicar('main a.fl-link[href="#/flashcards"]');
    await ver(".fl-atalhos");
  },
  async escuro({p,clicar,ver}){
    await clicar('button[aria-label="Modo noite"]');
    await ver('html[data-tema="escuro"]');
    await p.reload();
    await ver('html[data-tema="escuro"] button[aria-label="Modo dia"]');
  },
  async offline({p,ir,ver,clicar}){
    await ir("treinar");
    await ver("#tn-titulo");
    await p.waitForFunction(()=>!!navigator.serviceWorker?.controller,{timeout:30000});
    await p.setOfflineMode(true);
    await p.reload({waitUntil:"domcontentloaded"});
    await ver(".tn-resumo__comecar:enabled");
    assert.equal(await p.evaluate(()=>navigator.onLine),false);
    await clicar(".tn-resumo__comecar");
    await p.waitForSelector(".ped-sessao .ped-posicao");
  },
  async foco({p,ir,ver,tecla}){
    await ir("menu");
    await ver(".pt--pagina");
    const vistos=new Set();
    for(let i=0;i<8;i++){
      await tecla("Tab");
      const {alvo,visivel}=await p.evaluate(()=>{
        const el=document.activeElement,s=getComputedStyle(el),r=el.getBoundingClientRect();
        const contorno=parseFloat(s.outlineWidth)>0&&s.outlineStyle!=="none"&&s.outlineColor!=="rgba(0, 0, 0, 0)";
        return {alvo:el.outerHTML.slice(0,120),visivel:el.matches(":focus-visible")&&r.width>0&&r.height>0&&
          r.bottom>0&&r.top<innerHeight&&r.left<innerWidth&&r.right>0&&s.opacity!=="0"&&(contorno||s.boxShadow!=="none")};
      });
      assert.ok(visivel,"Foco invisível no Tab "+(i+1)+" em "+alvo);
      vistos.add(alvo);
    }
    assert.ok(vistos.size>=3,"O foco não percorreu o menu");
  },
  async menu({p,base,ir,ver}){
    await ir("menu");
    await ver(".pt--pagina a.pt-item");
    const links=await p.$$eval(".pt--pagina a[href]",as=>[...new Set(as.map(a=>a.href))]);
    const internos=links.filter(url=>url.startsWith(base));
    assert.ok(internos.length>0);
    const falhas=[];
    for(const url of internos){
      try{
        const resposta=await p.goto(url,{waitUntil:"domcontentloaded"});
        if(resposta)assert.ok(resposta.ok(),"HTTP "+resposta.status());
        else assert.equal(new URL(p.url()).hash,new URL(url).hash);
        const rota=new URL(url).hash.slice(2).split(/[/?]/)[0];
        const alvos={shorts:'main [role="dialog"][aria-label="Shorts"]',apoio:'main nav[aria-label="Apoio"] a',atlas:'.atlas, .atlas-ausente a[href="#/treinar"]'};
        await ver(alvos[rota]??"main h1");
        if(rota==="atlas")await p.waitForFunction(()=>!document.querySelector(".atlas__carregando")||!!document.querySelector(".atlas__carregando button"));
        assert.equal(await p.$(".atlas__carregando button"),null,"Erro de carga no atlas");
        await p.waitForNetworkIdle({idleTime:250});
        assert.equal(await p.$("main .nao-encontrada"),null,"Página não encontrada");
        assert.doesNotMatch(await p.$eval("main",el=>el.innerText),/não foi possível (abrir|carregar)|página não encontrada/i);
      }catch(e){
        falhas.push(url+" "+e.message);
        await mkdir("e2e/e2e-saida",{recursive:true});
        await p.screenshot({path:"e2e/e2e-saida/menu-"+new URL(url).hash.replace(/[^a-z0-9]+/gi,"-")+".png"});
      }
    }
    assert.equal(falhas.length,0,falhas.join("\n"));
  }
};

for(const width of [360,390,768,1440]){
  jornadas["largura-"+width]=async({p,ir,ver})=>{
    await p.setViewport({width,height:844});
    const telas={acervo:".meu-acervo",menu:".pt--pagina",treinar:"#tn-titulo",flashcards:".fl-atalhos",
      cronograma:".cg-caixinha, #cg-titulo",desempenho:"#dp-titulo","":"#ini-titulo"};
    for(const [rota,seletor] of Object.entries(telas)){
      await ir(rota);
      await ver(seletor);
      await p.waitForNetworkIdle({idleTime:300});
      const sobra=await p.evaluate(async()=>{
        await document.fonts.ready;
        const raiz=document.documentElement;
        return raiz.scrollWidth-raiz.clientWidth;
      });
      assert.equal(sobra,0,"#/"+rota+" excedeu "+width+" px em "+sobra+" px");
    }
  };
}
