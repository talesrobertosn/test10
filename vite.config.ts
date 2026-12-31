import {aliviarFiguras} from "./scripts/figuras-leves.mjs";
import {duracao,larguras,larguraViagem,marco,tamanhos,tamanhosViagem} from "./src/componentes/cenarioInicio";
import {ciclo} from "./src/componentes/viagens";
import {equivalencias} from "./src/treino/equivalencias.ts";
import type {Questao} from "./src/treino/tipos.ts";
import {leituras} from "./scripts/leituras.ts";
import {SAIDA_PRIVADA,fonteDoConteudo,modoDoConteudo,type Fonte} from "./scripts/conteudo.ts";
import {idDaQuestao} from "./src/treino/identidade.ts";
import {MARCA} from "./src/marca.ts";
import { ferramentas } from "./nucleo/registro.ts";
import {temasMaisCobrados} from "./src/inicio/contagem.ts";
import {blog} from "./scripts/blog/index.ts";
import {bibliotecaLocal} from "./scripts/biblioteca-local.ts";
import react from "@vitejs/plugin-react";
import { configurarConta } from "./src/treino/configConta.ts";
import { defineConfig, loadEnv, type Plugin } from "vite";
import { createHash } from "node:crypto";
import { DOSES_LIBERADAS } from "./src/calculadoras/liberacao.ts";
import { createReadStream, unlinkSync, readFileSync, existsSync, writeFileSync } from "node:fs";

// O motor filtra por texto e por tema. Um único pedido evita baixar dezenas de cadernos em sequência.
function acervo(conteudo:Fonte):Plugin {
  const ler = (nome:string,padrao?:unknown) => conteudo.ler("provas/"+nome+".json",padrao);
  // Na publicação a questão aponta para a cópia em WebP (scripts/figuras-leves.mjs). No desenvolvimento, para o PNG.
  const figuras=new Set<string>();
  function montar(publicar=false) {
    const provas = ler("catalogo");
    const temas = ler("temas",{});
    const itens=provas.map(({id}:{id:string})=>{
      const comentarios=ler("comentarios/"+id,{});
      return ler(id).map((bruta:Pick<import("./src/treino/tipos").Questao,"numero"|"imagem"|"gabarito">)=>{
      const comentario=comentarios[bruta.numero];
      const q=comentario?{...bruta,comentada:true,...(!bruta.gabarito&&comentario.provavel?{provavel:comentario.provavel}:{})}:bruta;
      if(!q.imagem||!/^figuras\/[a-zA-Z0-9_-]+\.png$/.test(q.imagem))return q;
      // O IHDR do PNG informa largura e altura antes de o navegador baixar a figura.
      const png=readFileSync(conteudo.caminho("provas/"+q.imagem));
      if(png.toString("hex",0,8)!=="89504e470d0a1a0a"||png.toString("ascii",12,16)!=="IHDR")
        throw Error("Figura PNG inválida em "+id);
      const largura=png.readUInt32BE(16),altura=png.readUInt32BE(20);
      if(!largura||!altura)throw Error("Figura sem dimensões em "+id);
      if(!publicar)return {...q,tamanhoImagem:[largura,altura]};
      figuras.add(q.imagem);
      return {...q,imagem:q.imagem.replace(/png$/,"webp"),tamanhoImagem:[largura,altura]};
      });
    });
    return JSON.stringify({provas,temas,itens});
  }
  // Um arquivo por prova, com os mesmos itens do acervo completo. A sessão baixa só os cadernos dela.
  function cadernos(fonte:string){
    const {provas,itens}=JSON.parse(fonte);
    return new Map<string,{versao:string;texto:string}>(provas.map(({id}:{id:string},i:number)=>{
      const texto=JSON.stringify(itens[i]);
      return [id,{versao:createHash("sha256").update(texto).digest("hex").slice(0,20),texto}];
    }));
  }
  // As telas usam a mesma classificação e o mesmo gabarito, sem baixar o texto das provas.
  function indicadores(fonte:string){
    const {provas,temas,itens}=JSON.parse(fonte);
    const textos=cadernos(fonte);
    const grupos=equivalencias(itens.flatMap((lista:Questao[],i:number)=>
      lista.map(q=>({...q,prova:provas[i],id:idDaQuestao(provas[i].id,q.numero)}))));
    // A classificação se repete em muitas questões: cada combinação vai uma vez só, e a questão guarda a posição dela.
    const classes:string[][]=[],posicoes=new Map<string,number>();
    const classe=(id:string)=>{
      const c=temas[id];
      if(!c)return;
      const chave=JSON.stringify([c.area,c.tema,c.subtema]);
      if(!posicoes.has(chave)){posicoes.set(chave,classes.length);classes.push([c.area,c.tema,c.subtema])}
      return posicoes.get(chave);
    };
    return JSON.stringify({provas:provas.map((p:{id:string})=>({...p,texto:textos.get(p.id)!.versao})),temas:{},classes,
      itens:itens.map((lista:Questao[],i:number)=>
      lista.map(({numero,gabarito,provavel,comentada,letras,alternativas,enunciado,imagem,figuras,formato,estado,anulada,itens:linhas,nivel,secao,fora})=>({
        numero,gabarito,provavel,comentada,imagem,figuras,equivalente:grupos.get(idDaQuestao(provas[i].id,numero)),
        // A sessão, os painéis e o ranking precisam do formato e do estado da chave antes de o texto chegar.
        formato:formato==="unica"?undefined:formato,estado:estado==="publicada"?undefined:estado,anulada,itens:linhas,nivel,secao,fora,
        classe:classe(idDaQuestao(provas[i].id,numero)),
        temEnunciado:enunciado?.trim()?true:undefined,
        caracteres:enunciado&&alternativas?[enunciado.length,alternativas.join("").length]:undefined,
        letras:letras??"ABCDEFGHIJKLMNOPQRSTUVWXYZ".slice(0,alternativas?.length??0)
      })))});
  }
  let banco:string;
  let indice:string;
  return {
    name:"acervo",
    config(_,ambiente){
      let versao="",versaoIndice="";
      if(ambiente.command==="build"){
        banco=montar(true);
        indice=indicadores(banco);
        versaoIndice=createHash("sha256").update(indice).digest("hex").slice(0,20);
        versaoDoIndice=versaoIndice;
        versao=createHash("sha256").update(banco).digest("hex").slice(0,20);
      }
      return {define:{__VERSAO_ACERVO__:JSON.stringify(versao),__VERSAO_INDICADORES__:JSON.stringify(versaoIndice)}};
    },
    configureServer(server){
      // No modo privado os arquivos do acervo saem direto da pasta local, só para este computador.
      if(conteudo.modo==="privado")server.middlewares.use((req,res,next)=>{
        const nome=decodeURIComponent((req.url??"").split("?")[0]).slice(1);
        const arquivo=/^(?:provas|flashcards|resumos|figuras)\/[\w./-]+\.(?:json|png)$/.test(nome)?conteudo.privado(nome):null;
        if(!arquivo)return next();
        res.setHeader("Content-Type",nome.endsWith("png")?"image/png":"application/json");
        res.setHeader("Cache-Control","no-cache");
        createReadStream(arquivo).pipe(res);
      });
      server.middlewares.use("/provas/textos/",(req,res,next)=>{
        const id=req.url?.match(/^\/([\w-]+)\.json/)?.[1],caderno=id&&cadernos(montar()).get(id);
        if(!caderno)return next();
        res.setHeader("Content-Type","application/json");res.end(caderno.texto);
      });
      for(const [nome,gerar] of Object.entries({"treino.json":montar,"provas/indicadores.json":()=>indicadores(montar())})){
        server.middlewares.use("/"+nome,(_req,res,next)=>{
          try {res.setHeader("Content-Type","application/json");res.end(gerar())}
          catch(e){next(e)}
        });
      }
    },
    async generateBundle(){
      const deOnde=new Map([...figuras].map(f=>[conteudo.caminho("provas/"+f),"provas/"+f]));
      const leves=await aliviarFiguras([...deOnde.keys()]);
      for(const [caminho,source] of leves)this.emitFile({type:"asset",fileName:deOnde.get(caminho)!.replace(/png$/,"webp"),source});
      if(conteudo.modo==="privado")for(const nome of ["catalogo","temas"])
        this.emitFile({type:"asset",fileName:"provas/"+nome+".json",source:JSON.stringify(ler(nome))});
      for(const [id,{texto}] of cadernos(banco))this.emitFile({type:"asset",fileName:"provas/textos/"+id+".json",source:texto});
      this.emitFile({type:"asset",fileName:"treino.json",source:banco});
      this.emitFile({type:"asset",fileName:"provas/indicadores.json",source:indice});
    }
  };
}

// Do Orto (preCargaPorRota): o navegador só descobria o código da página depois de baixar e rodar o principal.
// Um script mínimo olha o endereço e pede, junto com o resto, os arquivos da página certa.
const PAGINAS:Record<string,string[]>={
  "":["paginas/Inicio.tsx"],planos:["paginas/Planos.tsx"],conta:["treino/Login.tsx"],
  resumos:["biblioteca/Biblioteca.tsx"],flashcards:["flashcards/Pagina.tsx"],vacinas:["biblioteca/vacinas/Pagina.tsx"],
  exantemas:["exantemas/Pagina.tsx"],investiga:["investiga/Pagina.tsx"],ranking:["treino/ranking/Pagina.tsx"],
  calculadoras:["paginas/Calculadoras.tsx"],"calculadoras/":["paginas/Calculadora.tsx"],
  treinar:["paginas/Treinar.tsx","treino/Filtros.tsx"],provas:["paginas/Treinar.tsx"],"treinar/":["paginas/Treinar.tsx","treino/Sessao.tsx"],
  sessao:["paginas/Treinar.tsx","treino/Sessao.tsx"],questao:["paginas/Treinar.tsx","treino/Sessao.tsx"],
  demoCronograma:["treino/modelo/Demonstracao.tsx","treino/Cronograma.tsx"],
  demoDesempenho:["treino/modelo/Demonstracao.tsx","treino/desempenho/Pagina.tsx"],
  cronograma:["paginas/Treinar.tsx","treino/Cronograma.tsx"],"minha-pagina":["paginas/Treinar.tsx","treino/MinhaPagina.tsx"],
  conquistas:["paginas/Treinar.tsx","treino/Conquistas.tsx"],
  ...Object.fromEntries(["desempenho","temas","favoritas","erros","revisao"].map(r=>[r,["paginas/Treinar.tsx","treino/Desempenho.tsx"]])),
};
let versaoDoIndice="";
function precargaPorRota(base:string,servidor?:string):Plugin{
  return {
    name:"precarga",apply:"build",
    transformIndexHtml:{order:"post",handler(html,{bundle}){
      if(!bundle)return html;
      const pedacos=Object.values(bundle).filter(p=>p.type==="chunk");
      const porNome=new Map(pedacos.map(p=>[p.fileName,p]));
      const juntar=(nome:string,vistos:Set<string>)=>{
        if(vistos.has(nome))return vistos;
        vistos.add(nome);
        porNome.get(nome)?.imports.forEach(n=>juntar(n,vistos));
        return vistos;
      };
      const entrada=juntar(pedacos.find(p=>p.isEntry)!.fileName,new Set());
      const css=(nomes:Iterable<string>)=>[...nomes].flatMap(n=>[...porNome.get(n)?.viteMetadata?.importedCss??[]]);
      const cssDaEntrada=new Set(css(entrada));
      const mapa=Object.fromEntries(Object.entries(PAGINAS).map(([rota,modulos])=>{
        const nomes=new Set<string>();
        for(const m of modulos){
          const pedaco=pedacos.find(p=>p.facadeModuleId?.replace(/\\/g,"/").endsWith("/src/"+m));
          if(!pedaco)throw Error("Precarga sem página: "+m);
          juntar(pedaco.fileName,nomes);
        }
        const js=[...nomes].filter(n=>!entrada.has(n));
        return [rota,[...js,...new Set(css(js).filter(n=>!cssDaEntrada.has(n)))]];
      }));
      // Cada arquivo aparece uma vez; as rotas guardam as posições.
      const lista=[...new Set(Object.values(mapa).flat())];
      const rotas=Object.fromEntries(Object.entries(mapa).map(([r,a])=>[r,a.map(n=>lista.indexOf(n))]));
      // A capa da inicial é a maior imagem da página: só a cena desta hora, deste tema e deste tamanho desce na frente.
      const arte=(nome:string)=>{
        const a=Object.values(bundle).find(p=>p.type==="asset"&&p.originalFileNames.some(o=>o.replace(/\\/g,"/").endsWith("arte/cenarios/"+nome+".webp")));
        if(!a)throw Error("Precarga sem arte: "+nome);
        return base+a.fileName;
      };
      const viagem=(nome:string)=>arte(nome+"-cel")+" "+larguraViagem+"w, "+arte(nome)+" 1664w";
      const capas=Object.fromEntries(["dia","noite"].map(luz=>[luz==="dia"?"claro":"escuro",{
        rio:viagem("rio-"+luz),aquario:viagem("aquario-"+luz),quarto:arte("quarto-"+luz),c:arte("celular-"+luz),o:larguras.map(l=>arte("observatorio-"+luz+(l===2172?"":"-"+l))+" "+l+"w").join(", ")
      }]));
      const capa=`if(r===""){var t=${JSON.stringify(capas)}[document.documentElement.dataset.tema],v=/[?&]cenario=(${ciclo.join("|")})(?:&|$)/.exec(location.search),n=v?v[1]:${JSON.stringify(ciclo)}[Math.floor((Date.now()-${marco})/${duracao})%${ciclo.length}],p=document.createElement("link");p.rel="preload";p.as="image";p.fetchPriority="high";if(n==="observatorio"){p.imageSizes=${JSON.stringify(tamanhos)};p.imageSrcset=t.o}else if(n!=="quarto"){p.imageSizes=${JSON.stringify(tamanhosViagem)};p.imageSrcset=t[n]}else p.href=matchMedia("(max-width:600px)").matches?t.c:t.quarto;document.head.appendChild(p)}`;
      // O índice das questões desce junto com o código das telas de estudo, e não depois dele.
      const estudo=["treinar","provas","sessao","questao","cronograma","minha-pagina","conquistas","desempenho","temas","favoritas","erros","revisao"];
      const demo=servidor?`if(r==="cronograma"||r==="desempenho"){try{if(!localStorage.getItem("anestesio:auth:"+${JSON.stringify(new URL(servidor).hostname)}))r=r==="cronograma"?"demoCronograma":"demoDesempenho"}catch(e){}}`:"";
      const dados=servidor?"":`if(${JSON.stringify(estudo)}.indexOf(s[0])>=0){var d=document.createElement("link");d.rel="preload";d.as="fetch";d.crossOrigin="anonymous";d.href=b+"provas/indicadores.json?v=${versaoDoIndice}";document.head.appendChild(d)}`;
      const script=`<script>(function(){try{var b=${JSON.stringify(base)},l=${JSON.stringify(lista)},m=${JSON.stringify(rotas)};var h=location.hash?location.hash.replace(/^#\\/?/,""):location.pathname.slice(b.length).replace(/(index\\.html|\\/)$/,"");var s=h.split("?")[0].split("/"),r=s[0]||"";if(s[1]&&(r==="calculadoras"||r==="treinar"&&s[1]!=="provas"&&s[1]!=="historico"))r+="/";${demo}(m[r]||[]).forEach(function(i){var e=document.createElement("link"),c=/css$/.test(l[i]);e.rel=c?"preload":"modulepreload";if(c)e.as="style";e.crossOrigin="";e.href=b+l[i];document.head.appendChild(e)});${capa}${dados}}catch(e){}})()</script>`;
      const fontes=Object.values(bundle).filter(p=>p.type==="asset"&&/archivo-latin-wdth-normal-.*\.woff2$/.test(p.fileName))
        .map(p=>`<link rel="preload" as="font" type="font/woff2" crossorigin href="${base+p.fileName}">`);
      // A conta é consultada logo na abertura: a conexão segura começa junto com o código.
      const conexao=servidor?`<link rel="preconnect" href="${new URL(servidor).origin}" crossorigin>`:"";
      return html.replace('<script type="module"',[script,...fontes,conexao,'<script type="module"'].filter(Boolean).join("\n    "));
    }}
  };
}

// Incluir só a entrada e a página inicial com suas importações estáticas.
// As outras telas, artes e leituras são guardadas conforme o uso.
function aplicativo(questoesComConta:boolean):Plugin {
  return {
    name:"aplicativo",apply:"build",enforce:"post",
    writeBundle(opcoes,bundle){
      // O Vite copia public inteiro, inclusive material ainda em conferência.
      if(!DOSES_LIBERADAS) for(const id of ["doses","eletrolitos"]){
        const caminho=opcoes.dir+"/calculadoras/"+id+".json";
        if(existsSync(caminho))unlinkSync(caminho);
      }
      const arquivos=new Set(["index.html","manifest.webmanifest","icone-192.png","icone-512.png",...(existsSync(opcoes.dir+"/vacinas/calendario.json")?["vacinas/calendario.json"]:[])]);
      function incluir(nome:string){
        const parte=bundle[nome];
        if(!parte||parte.type!=="chunk"||arquivos.has(nome))return;
        arquivos.add(nome);
        for(const css of parte.viteMetadata?.importedCss??[])arquivos.add(css);
        parte.imports.forEach(incluir);
      }
      for(const parte of Object.values(bundle)){
        if(parte.type==="chunk"&&(parte.isEntry||parte.name==="Inicio"))incluir(parte.fileName);
      }
      const codigo=readFileSync("public/anestesio-offline.js","utf8");
      const hash=createHash("sha256").update(codigo);
      for(const nome of arquivos)hash.update(readFileSync(opcoes.dir+"/"+nome));
      const dados={questoesComConta,versao:hash.digest("hex").slice(0,16),arquivos:[...arquivos]};
      writeFileSync(opcoes.dir+"/anestesio-offline.js","self.inicialAnestesio="+JSON.stringify(dados)+";\n"+codigo);
    }
  };
}

export default defineConfig(({mode,command}) => {
  const teste=!!process.env.VITEST;
  const conteudo=fonteDoConteudo(teste?"publico":modoDoConteudo(command));
  const ler=(nome:string,padrao?:any)=>conteudo.ler(nome+".json",padrao);
  const temas=ler("provas/temas",{});
  const catalogo:import("./src/treino/tipos.ts").Prova[]=ler("provas/catalogo");
  const resumo=temasMaisCobrados(catalogo.filter(p=>p.tipo==="objetiva")
    .flatMap(prova=>ler("provas/"+prova.id).map(q=>({prova,tema:temas[idDaQuestao(prova.id,q.numero)]?.tema,gabarito:q.gabarito}))));
  resumo.lista=resumo.lista.slice(0,6);
  const livros=ler("biblioteca").map(({id,titulo,area,texto})=>({id,titulo,area,minutos:Math.ceil(texto.split(/\s+/).length/200)}));
  const site=process.env.ANESTESIO_URL_PUBLICA??(conteudo.modo==="privado"?"http://localhost/":MARCA.dominio);
  const env = loadEnv(mode, process.cwd(), "VITE_SUPABASE_");
  const conta = configurarConta(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_PUBLISHABLE_KEY, command === "serve" && mode === "servidor-local");
  return {
  define: {
    __CONTEUDO_PRIVADO__:JSON.stringify(conteudo.modo==="privado"),
    __TOTAL_QUESTOES__:JSON.stringify(catalogo.reduce((n,p)=>n+p.total,0)),
    __TEM_ACERTOS__:JSON.stringify(Object.keys(ler("provas/acertos",{})).length>0),
    "import.meta.env.FICHAS_ATLAS":JSON.stringify(existsSync("public/atlas3d/v1/anatomia.json")),
    "import.meta.env.ATLAS_INCLUIDO":JSON.stringify(existsSync("public/atlas3d/v1/estruturas.json")),
    __INVESTIGA_PED__: JSON.stringify(["achados","doencas","casos"].every(nome=>existsSync("public/investiga/"+nome+".json"))),
    __DOSES_LIBERADAS__:JSON.stringify(DOSES_LIBERADAS),
    __SITE_PED__: JSON.stringify(site),
    __CONTA_PED__: JSON.stringify(conta),
    __FERRAMENTAS_PED__: JSON.stringify(ferramentas.map(({id,nome,grupo,descricao,publico})=>({id,nome,grupo,descricao,publico}))),
    __TEMAS_PED__: JSON.stringify(resumo),
    __LIVROS_PED__: JSON.stringify(livros)
  },
  base: new URL(site).pathname,
  plugins: [react(),leituras(conteudo),acervo(conteudo),precargaPorRota(new URL(site).pathname,conta?.url),blog(conteudo,site,livros),aplicativo(!!conta||env.VITE_SUPABASE_SOMENTE_LOGIN==="true"),bibliotecaLocal()],
  build: { outDir: conteudo.modo==="privado"?SAIDA_PRIVADA:"dist", emptyOutDir:true, sourcemap: false,
    // Do Orto: bibliotecas mudam pouco. Em arquivo próprio, continuam no cache a cada publicação do site.
    rollupOptions:{output:{manualChunks(id:string){
      if(id.includes("/node_modules/lucide-react/"))return "icones";
      if(/node_modules[\\/](react|react-dom|scheduler)[\\/]/.test(id))return "react";
      if(/node_modules[\\/]@supabase[\\/]/.test(id))return "supabase";
    }}} }
  };
});
