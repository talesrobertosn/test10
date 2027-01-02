import {MARCA} from "../marca";
import {linkPublico} from "../rota";
import {Retrato} from "../componentes/Retrato";
import {usarFocoModal} from "../componentes/usarFocoModal";
import azulCaderno from "../arte/turma/caderno-azul.webp";
import ambarLivros from "../arte/turma/biblioteca-vazia-ambar.webp";
import {useEffect,useMemo,useState,type CSSProperties} from "react";
import {ChevronLeft,ChevronRight,Download,NotebookPen,Search,Star,Trash2} from "lucide-react";
import {gravar,ler} from "../treino/historico";
import {cores,type Marca} from "./leitor/texto";
import {idDeLeitura,urlLongo,AREAS,chaveMarcas,estadoDe,leituraDe,lerMarcas,normal,parouEm,pctDe,linkResumo,urlResumo,usarEstante,type FichaLivro as Livro} from "./dados";
import {Capa} from "./Estante";
import "./biblioteca.css";

/** Meu caderno de estudo (#/resumos/caderno): os grifos e notas de todos os resumos, como no caderno do Orto. */
type Item={livro:Livro;marca:Marca;texto:string;secao:string};
const NOME_COR:Record<string,string>={amarelo:"Amarelo",verde:"Verde",azul:"Azul",rosa:"Rosa",lilas:"Lilás"};

export function montarCaderno(livros:Livro[],marcasDe:(id:string)=>Marca[]):Item[]{
  return livros.flatMap(livro=>marcasDe(idDeLeitura(livro)).filter(m=>!m.marcador).map(marca=>{
    const n=Number(marca.ancora.trechos[0].bloco.slice(1));
    let secao="Abertura";
    for(const s of livro.secoes)if(s.nivel===2&&Number(s.id.slice(1))<=n)secao=s.titulo;
    return {livro,marca,secao,texto:marca.ancora.trechos.map(t=>t.exato).join(" ").replace(/\s+/g," ").trim()};
  }));
}
/** O caderno em Markdown, para guardar ou imprimir. */
export function exportarCaderno(itens:Item[]){
  const linhas=[`# Meu caderno de estudo · ${MARCA.nome}`,""];
  let ultimo="";
  for(const i of itens){
    if(i.livro.id!==ultimo){ultimo=i.livro.id;linhas.push(`## ${i.livro.titulo} (${i.livro.area})`,"")}
    linhas.push(`> ${i.texto}`,"");
    if(i.marca.nota.trim())linhas.push(`Nota: ${i.marca.nota.trim()}`,"");
    linhas.push(`_${i.secao} · ${NOME_COR[i.marca.cor]??i.marca.cor}${i.marca.favorita?" · favorito":""}_`,"");
  }
  return linhas.join("\n");
}

type Remocao={id:string;marca:Marca;posicao:number};
const identidade=(i:Item)=>JSON.stringify([idDeLeitura(i.livro),i.marca.id]);
const conflito="O destaque mudou em outra aba. Confira a versão atual antes de editar.";
const falha="Não foi possível salvar no navegador. Tente novamente.";
function listaAtual(id:string){
  const lista=ler<Marca[]|null>(chaveMarcas(id),null);
  return Array.isArray(lista)&&lista.every(m=>m?.ancora?.trechos?.length&&cores.includes(m.cor))?lista:null;
}

export function alterarDestaque(id:string,base:Marca,m:Pick<Partial<Marca>,"nota"|"favorita">|null):{erro:string;remocao?:Remocao}{
  const lista=listaAtual(id);
  if(!lista)return {erro:falha};
  const posicao=lista.findIndex(x=>x.id===base.id),atual=lista[posicao];
  if(!atual||JSON.stringify(atual.ancora)!==JSON.stringify(base.ancora))return {erro:conflito};
  if(m===null){
    if(JSON.stringify(atual)!==JSON.stringify(base))return {erro:conflito};
    lista.splice(posicao,1);
  }else{
    if(("nota" in m&&atual.nota!==base.nota)||("favorita" in m&&atual.favorita!==base.favorita))return {erro:conflito};
    lista[posicao]={...atual,...m};
  }
  if(!gravar(chaveMarcas(id),lista))return {erro:falha};
  return {erro:"",remocao:m===null?{id,marca:atual,posicao}:undefined};
}

export function restaurarDestaque({id,marca,posicao}:Remocao){
  const lista=listaAtual(id);
  if(!lista)return falha;
  if(lista.some(x=>x.id===marca.id))return conflito;
  lista.splice(posicao,0,marca);
  return gravar(chaveMarcas(id),lista)?"":falha;
}

// Apenas notas que o armazenamento principal recusou. Não copiar trechos do resumo.
type Rascunho={anterior:string;texto:string};
const chaveRascunhos="anestesio:caderno:pendentes:v1";
let emMemoria:Map<string,Rascunho>|undefined;
function recuperarRascunhos(){
  if(emMemoria)return emMemoria;
  const notas=new Map<string,Rascunho>();
  try{
    const pares=JSON.parse(sessionStorage.getItem(chaveRascunhos)??"[]");
    if(Array.isArray(pares))for(const par of pares){
      if(Array.isArray(par)&&typeof par[0]==="string"&&typeof par[1]?.anterior==="string"&&typeof par[1]?.texto==="string")notas.set(par[0],par[1]);
    }
  }catch{/* Sem acesso ao armazenamento da aba. */}
  return notas;
}
function preservarRascunhos(notas:Map<string,Rascunho>){
  try{
    if(notas.size)sessionStorage.setItem(chaveRascunhos,JSON.stringify([...notas]));
    else sessionStorage.removeItem(chaveRascunhos);
    emMemoria=undefined;
    return true;
  }catch{
    emMemoria=notas;
    return false;
  }
}

export function Caderno({livros}:{livros:Livro[]}){
  const est=usarEstante();
  const [versao,atualizar]=useState(0);
  const [busca,buscar]=useState("");
  const [area,escolher]=useState("");
  const [cor,colorir]=useState("");
  const [so,filtrar]=useState<""|"notas"|"favoritos">("");
  const [ordem,ordenar]=useState<"resumo"|"recentes">("resumo");
  const [selecionado,selecionar]=useState<string|null>(null);
  const [aviso,avisar]=useState("");
  const [pendentes,definirPendentes]=useState(recuperarRascunhos);
  const [volatil,marcarVolatil]=useState(()=>!!emMemoria);
  useEffect(()=>{
    if(!pendentes.size)return;
    const avisarAntesDeSair=(e:BeforeUnloadEvent)=>{e.preventDefault();e.returnValue=true};
    window.addEventListener("beforeunload",avisarAntesDeSair);
    return ()=>window.removeEventListener("beforeunload",avisarAntesDeSair);
  },[pendentes]);
  const pendencia=(chave:string,nota?:Rascunho)=>{
    const proximas=new Map(pendentes);
    if(nota)proximas.set(chave,nota);else proximas.delete(chave);
    marcarVolatil(!preservarRascunhos(proximas));
    definirPendentes(proximas);
  };
  const [desfazer,guardar]=useState<Remocao|null>(null);
  const versoes=useMemo(()=>livros.flatMap(l=>{
    const longo=l.aprofundamento;
    return longo?[l,longo]:[l];
  }),[livros]);
  const link=(l:Livro,b?:string)=>l.versao||!livros.some(x=>x.id===l.id&&x.aprofundamento)?urlResumo(l.id,b):urlLongo(l.id,b);
  useEffect(()=>{
    const chaves=new Set(versoes.map(l=>chaveMarcas(idDeLeitura(l))));
    const receber=(e:StorageEvent)=>{
      if(e.storageArea===localStorage&&(e.key===null||chaves.has(e.key)))atualizar(v=>v+1);
    };
    window.addEventListener("storage",receber);
    return ()=>window.removeEventListener("storage",receber);
  },[versoes]);
  const todos=useMemo(()=>montarCaderno(versoes,lerMarcas),[versoes,versao]);
  // A outra aba pode ter salvo exatamente o texto que ficou pendente aqui.
  useEffect(()=>{
    if(!pendentes.size)return;
    const restantes=new Map(pendentes);
    for(const i of todos){
      const chave=identidade(i);
      if(restantes.get(chave)?.texto===i.marca.nota)restantes.delete(chave);
    }
    if(restantes.size===pendentes.size)return;
    marcarVolatil(!preservarRascunhos(restantes));
    definirPendentes(restantes);
  },[todos,pendentes]);
  useEffect(()=>{
    if(cor&&!todos.some(i=>i.marca.cor===cor))colorir("");
    if(area&&!todos.some(i=>i.livro.area===area))escolher("");
  },[todos,cor,area]);
  const q=normal(busca);
  const itens=useMemo(()=>{
    const l=todos.filter(i=>(!area||i.livro.area===area)&&(!cor||i.marca.cor===cor)&&(so!=="notas"||i.marca.nota.trim())&&(so!=="favoritos"||i.marca.favorita)
      &&(!q||normal(i.texto+" "+i.marca.nota+" "+i.livro.titulo).includes(q)));
    return ordem==="recentes"?[...l].sort((a,b)=>(b.marca.criadaEm??0)-(a.marca.criadaEm??0)):l;
  },[todos,area,cor,so,q,ordem]);
  const mudar=(i:Item,m:Pick<Partial<Marca>,"nota"|"favorita">|null)=>{
    const r=alterarDestaque(idDeLeitura(i.livro),i.marca,m);
    if(r.remocao)guardar(r.remocao);
    avisar(r.erro);
    atualizar(v=>v+1);
  };
  const editar=(i:Item,texto:string)=>{
    const chave=identidade(i),rascunho=pendentes.get(chave);
    const anterior=rascunho?.anterior??i.marca.nota;
    // Mesmo após um evento storage, a comparação parte do texto no início da falha.
    const r=texto===i.marca.nota?{erro:""}:alterarDestaque(idDeLeitura(i.livro),{...i.marca,nota:anterior},{nota:texto});
    if(r.erro||rascunho)pendencia(chave,r.erro?{anterior,texto}:undefined);
    avisar("");
    atualizar(v=>v+1);
  };
  const restaurar=()=>{
    if(!desfazer)return;
    const erro=restaurarDestaque(desfazer);
    if(erro!==falha)guardar(null);
    avisar(erro);
    atualizar(v=>v+1);
  };
  const baixar=()=>{
    const url=URL.createObjectURL(new Blob([exportarCaderno(itens)],{type:"text/markdown;charset=utf-8"}));
    const a=document.createElement("a");
    a.href=url;a.download="caderno-anestesio.md";a.click();
    window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const andamento=livros.map(l=>({l,r:leituraDe(l,est.leituras,est.lidos)})).filter(x=>estadoDe(x.r)==="andamento").sort((a,b)=>b.r!.em-a.r!.em).slice(0,6);
  const areas=Object.keys(AREAS).filter(a=>todos.some(i=>i.livro.area===a));
  const revisao=selecionado===null?-1:itens.findIndex(i=>identidade(i)===selecionado);
  const revisar=(n:number)=>selecionar(itens[n]?identidade(itens[n]):null);
  const atual=itens[revisao];
  useEffect(()=>{
    if(selecionado!==null&&!atual)selecionar(null);
  },[selecionado,atual]);
  const modal=usarFocoModal(!!atual);

  return <section className="bb-caderno">
    <p className="bb-caderno__trilha"><a href={linkPublico("resumos")}><ChevronLeft size={16}/> Biblioteca</a></p>
    <header className="bb-caderno__topo">
      <div style={{flex:"1 1 0",minWidth:0}}>
        <Retrato cena="leitura" src={azulCaderno} alt="" width={150} height={150} style={{float:"right",width:"clamp(96px,14vw,150px)",height:"auto"}} decoding="async" loading="lazy"/>
        <p className="bb-placa__selo">Biblioteca de anestesiologia</p>
        <h1>Meu caderno de estudo</h1>
        <p className="bb-caderno__apoio">{todos.length?`${todos.length} ${todos.length===1?"destaque":"destaques"} em ${new Set(todos.map(i=>i.livro.id)).size} ${new Set(todos.map(i=>i.livro.id)).size===1?"resumo":"resumos"}, ${todos.filter(i=>i.marca.nota.trim()).length} com nota. Tudo guardado neste navegador.`:"Seus grifos e notas de todos os resumos aparecem aqui, guardados neste navegador."}</p>
      </div>
      {todos.length>0&&<div className="bb-caderno__acoes">
        <button type="button" className="bb-botao-ler" disabled={!itens.length} onClick={()=>revisar(0)}><NotebookPen size={17}/> Revisar em sequência</button>
        <button type="button" className="bb-botao-linha" disabled={!itens.length} onClick={baixar}><Download size={16}/> Exportar minhas notas</button>
      </div>}
    </header>

    {andamento.length>0&&<section className="bb-caderno__andamento" aria-label="Resumos em andamento">
      <h2>Resumos em andamento</h2>
      <div className="bb-caderno__trilho">{andamento.map(({l,r})=><a key={l.id} className="bbc-continuar" href={linkResumo(l.id)}>
        <Capa livro={l} leitura={r} mini/>
        <span className="bbc-continuar__texto"><small>{l.area}</small><b>{l.titulo}</b><span>{parouEm(l,r)?`Parou em: ${parouEm(l,r)}`:"Continue de onde parou"}</span>
          <span className="bbc-continuar__pe"><span className="bbc-barra"><i style={{width:pctDe(r)+"%"}}/></span><b>{pctDe(r)}%</b></span></span>
      </a>)}</div>
    </section>}

    {pendentes.size>0&&<p role="alert">A revisão e a exportação usam apenas as notas salvas. {volatil?"Copie seu texto antes de sair. O navegador também recusou o rascunho.":"Os rascunhos ficam nesta aba até você salvar ou descartar."}</p>}
    {[...pendentes].filter(([k])=>!itens.some(i=>identidade(i)===k)).map(([k,r])=>
      <div className="bb-nota-item" key={k}>
        <p>O destaque está fora da lista. Copie o texto antes de descartar ou reveja os filtros.</p>
        <textarea aria-label="Rascunho fora da lista" value={r.texto} readOnly/>
        <button className="bb-botao-linha" type="button" onClick={()=>pendencia(k)}>Descartar rascunho</button>
      </div>)}
    {aviso&&<p role="alert">{aviso}</p>}
    {desfazer&&<p className="bb-achados" role="status"><button type="button" className="bb-botao-linha" onClick={restaurar}>Desfazer a remoção</button></p>}
    {todos.length===0?<div className="bb-vazio">
      <Retrato cena="descanso" src={ambarLivros} alt="" width={140} height={105} decoding="async" loading="lazy"/>
      <strong>Seu caderno ainda está em branco.</strong>
      <p>Abra um resumo, selecione um trecho e escolha uma cor. Para anotar, toque em Nota.</p>
      <a className="bb-botao-ler" href={linkPublico("resumos")}>Escolher um resumo</a>
    </div>:<>
      <div className="bb-caderno__filtros">
        <label className="bb-caderno__busca"><Search size={18}/><input type="search" aria-label="Buscar nos destaques e notas" placeholder="Buscar nos destaques e notas" value={busca} onChange={e=>buscar(e.target.value)}/></label>
        <label className="bb-campo"><span>Área</span><select value={area} onChange={e=>escolher(e.target.value)}><option value="">Todas</option>{areas.map(a=><option key={a}>{a}</option>)}</select></label>
        <label className="bb-campo"><span>Ordem</span><select value={ordem} onChange={e=>ordenar(e.target.value as typeof ordem)}><option value="resumo">Por resumo</option><option value="recentes">Mais recentes</option></select></label>
        <div className="bb-progresso" role="group" aria-label="Filtrar destaques">
          <button type="button" aria-pressed={!so} onClick={()=>filtrar("")}>Todos</button>
          <button type="button" aria-pressed={so==="notas"} onClick={()=>filtrar(so==="notas"?"":"notas")}>Com nota</button>
          <button type="button" aria-pressed={so==="favoritos"} onClick={()=>filtrar(so==="favoritos"?"":"favoritos")}>Favoritos</button>
          {cores.filter(c=>todos.some(i=>i.marca.cor===c)).map(c=><button key={c} type="button" className="bb-cor" data-cor={c} aria-pressed={cor===c} aria-label={NOME_COR[c]} title={NOME_COR[c]} onClick={()=>colorir(cor===c?"":c)}/>)}
        </div>
      </div>
      <p className="bb-achados" role="status"><b>{itens.length}</b> de {todos.length} </p>
      {!itens.length&&<p className="bb-caderno__nada">Nenhum destaque com esses filtros.</p>}
      <ul className="bb-notas">{itens.map(i=><li key={identidade(i)} className="bb-nota-item" data-cor={i.marca.cor} style={{"--capa":i.livro.cor} as CSSProperties}>
        <p className="bb-nota-item__onde"><a href={link(i.livro,i.marca.ancora.trechos[0].bloco)}>{i.livro.titulo}</a><span>{i.secao}</span></p>
        <blockquote><span>{i.texto}</span></blockquote>
        <textarea rows={i.marca.nota?2:1} aria-label="Nota" placeholder="Escrever uma nota" value={pendentes.get(identidade(i))?.texto??i.marca.nota} onChange={e=>editar(i,e.target.value)}/>
        {pendentes.has(identidade(i))&&<div className="bb-nota-item__acoes">
          <span>Rascunho não salvo</span>
          {pendentes.get(identidade(i))!.anterior!==i.marca.nota
            ?<p role="alert">A nota mudou em outra aba. Copie o rascunho antes de descartá-lo para ver a versão salva.</p>
            :<button type="button" onClick={()=>editar(i,pendentes.get(identidade(i))!.texto)}>Tentar salvar novamente</button>}
          <button type="button" onClick={()=>pendencia(identidade(i))}>Descartar rascunho</button>
        </div>}
        <p className="bb-nota-item__acoes">
          <button type="button" aria-pressed={!!i.marca.favorita} onClick={()=>mudar(i,{favorita:!i.marca.favorita})}><Star size={15} fill={i.marca.favorita?"currentColor":"none"}/> {i.marca.favorita?"Favorito":"Favoritar"}</button>
          <a href={link(i.livro,i.marca.ancora.trechos[0].bloco)}>Abrir no resumo <ChevronRight size={14}/></a>
          <button type="button" disabled={pendentes.has(identidade(i))} onClick={()=>mudar(i,null)} aria-label="Remover o destaque"><Trash2 size={15}/> Remover</button>
        </p>
      </li>)}</ul>
    </>}

    {atual&&<div className="bb-fundo bb-fundo--meio" onClick={e=>{if(e.target===e.currentTarget)revisar(-1)}}>
      <div className="bb-revisao" ref={modal} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Revisar em sequência" data-cor={atual.marca.cor}
        onKeyDown={e=>{if(e.key==="Escape")revisar(-1);else if(e.key==="ArrowRight")revisar(Math.min(itens.length-1,revisao+1));else if(e.key==="ArrowLeft")revisar(Math.max(0,revisao-1))}}>
        <p className="bb-revisao__conta">{Math.min(revisao,itens.length-1)+1} de {itens.length} · {atual.livro.titulo} · {atual.secao}</p>
        <blockquote><span>{atual.texto}</span></blockquote>
        {atual.marca.nota.trim()&&<p className="bb-revisao__nota">{atual.marca.nota}</p>}
        <div className="bb-revisao__acoes">
          <button type="button" className="bb-botao-linha" disabled={revisao<=0} onClick={()=>revisar(revisao-1)}><ChevronLeft size={16}/> Anterior</button>
          <a className="bb-botao-texto" href={link(atual.livro,atual.marca.ancora.trechos[0].bloco)}>Abrir no resumo</a>
          {revisao<itens.length-1?<button type="button" className="bb-botao-ler" onClick={()=>revisar(revisao+1)}>Próximo <ChevronRight size={16}/></button>
            :<button type="button" className="bb-botao-ler" onClick={()=>revisar(-1)}>Concluir</button>}
        </div>
      </div>
    </div>}
  </section>;
}
