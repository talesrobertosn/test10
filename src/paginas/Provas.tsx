import {FileText,ListChecks,BookOpenCheck} from "lucide-react";
import {Topo,Placa,milhar} from "../treino/cadernos/Comuns";
import {MARCA} from "../marca";
import {lerConsulta} from "../rota";
import {colecoesDe,colecoes,ehColecao,documentoDaProva,urlColecao,listaColecoes} from "../treino/colecoes";
import {useEffect,useMemo,useState,useRef} from "react";
import {registros,ler,gravar,chaveSessao,versaoConta} from "../treino/historico";
import {semEnunciado,type PainelProps,type Prova,type Questao} from "../treino/tipos";
import {categoria,categorias,comColecao,ehCategoria,listaCategorias} from "../treino/categorias";
import {formatos} from "../treino/filtros/motor";

function banca(p:Prova){
  if(p.tipo==="simulado") return MARCA.simulados;
  return p.banca||p.nome.split(" · ")[0];
}

export function catalogar(questoes:Questao[],dados:PainelProps["dados"]){
  const historico=registros(dados);
  const grupos=new Map<string,Questao[]>();
  for(const q of questoes){
    const lista=grupos.get(q.prova.id)??[];
    lista.push(q);
    grupos.set(q.prova.id,lista);
  }
  return [...grupos.values()].map(lista=>{
    const p=lista[0].prova;
    const comentarios=lista.filter(q=>q.comentada||q.comentario||q.conceito).length;
    const estados=[
      p.tipo==="discursiva"?"Autoavaliação":p.tipo==="simulado"?`Gabarito do ${MARCA.nome}`:
      !p.corrigidas?"Sem gabarito publicado":p.preliminar?"Gabarito preliminar da banca":p.corrigidas<p.total?"Gabarito parcial":"Com gabarito",
      p.anuladas&&(p.anuladas===1?"Uma questão anulada":p.anuladas+" questões anuladas"),
      lista.some(q=>!q.gabarito&&q.provavel)&&"Resposta provável",
      comentarios===lista.length?"Comentada":comentarios?"Parcialmente comentada":"",
      p.tipo==="externa"&&lista.some(semEnunciado)&&"Tenha a prova em mãos"
    ].filter(Boolean);
    const ids=lista.map(q=>q.id);
    return {p,banca:banca(p),grupo:grupoDe(p),areas:comColecao(categoria(p))||p.modalidade==="me"?colecoesDe(p).map((id):string=>colecoes[id]):[],estados,ids,respondidas:ids.filter(id=>historico[id]).length,erros:ids.filter(id=>historico[id]?.c===false)};
  }).sort((a,b)=>b.p.ano-a.p.ano||a.p.nome.localeCompare(b.p.nome,"pt-BR",{numeric:true}));
}

// A paginação limita os cartões, não a sessão do ano.
export function agruparPorAno(resultado:ReturnType<typeof catalogar>,limite:number){
  const anos=new Map<number,typeof resultado>();
  for(const prova of resultado){
    const ano=prova.p.ano;
    const grupo=anos.get(ano)??[];
    grupo.push(prova);
    anos.set(ano,grupo);
  }
  const gruposVisiveis=[];
  for(const [ano,cadernos] of anos){
    if(limite<=0)break;
    gruposVisiveis.push({ano,cadernos,cartoes:cadernos.slice(0,limite)});
    limite-=cadernos.length;
  }
  return gruposVisiveis;
}

const grupoDe=(p:Prova)=>categoria(p)??p.tipo;
// "objetiva" sobra só para a prova conjunta dos três anos, que não é de uma etapa só.
const grupos:Record<string,string>={
  ...Object.fromEntries(listaCategorias.map(c=>[c,categorias[c].nome])),objetiva:"Provas conjuntas",discursiva:"Discursivas",simulado:MARCA.simulados};
const porPagina=12;
const chaveTipo="anestesio:provas:tipo:v1";
const normalizar=(texto:string)=>texto.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();

export function buscarProvas(provas:ReturnType<typeof catalogar>,busca:string){
  const termos=normalizar(busca).trim().split(/\s+/);
  return provas.filter(({p,banca,grupo,areas})=>{
    const texto=normalizar([p.nome,p.ano,banca,grupos[grupo],...areas].join(" "));
    return termos.every(t=>texto.includes(t));
  });
}

// A busca só acompanha a navegação nesta aba, durante a mesma sessão da conta.
type Retorno={conta:number;tipo:string;filtro:string;area:string;ano:string;busca:string;limite:number;edicao:string};
let retorno:Retorno|undefined;

export function Provas({questoes,dados,iniciar}:PainelProps){
  const provas=useMemo(()=>catalogar(questoes,dados),[questoes,dados]);
  const [volta]=useState(()=>retorno?.conta===versaoConta&&provas.some(({p})=>p.id===retorno?.edicao)?retorno:undefined);
  const alvo=useRef<HTMLAnchorElement>(null);
  useEffect(()=>{
    retorno=undefined;
    if(!volta)return;
    const id=requestAnimationFrame(()=>{
      alvo.current?.focus({preventScroll:true});
      alvo.current?.scrollIntoView({block:"center"});
    });
    return ()=>cancelAnimationFrame(id);
  },[volta]);
  const entrada=lerConsulta();
  const inicial=entrada.get("colecao"), pedida=entrada.get("categoria");
  const [tipo,mudarTipo]=useState(()=>{
    const t=volta?.tipo??(ehCategoria(pedida)?pedida:inicial?"":ler<string>(chaveTipo,""));
    return provas.some(({grupo})=>grupo===t)?t:"";
  });
  const [filtro,filtrar]=useState(volta?.filtro??"");
  const [area,especificar]=useState<string>(volta?.area??(ehColecao(inicial)?colecoes[inicial]:""));
  const [ano,escolher]=useState(volta?.ano??"");
  const [busca,buscar]=useState(volta?.busca??"");
  const [mais,abrirMais]=useState(!!(filtro||area||ano));
  const [limite,mostrar]=useState(volta?.limite??porPagina);
  const disponiveis=provas.filter(({grupo})=>!tipo||grupo===tipo);
  const areas=[...new Set(disponiveis.flatMap(p=>p.areas))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  const bancas=[...new Set(disponiveis.filter(p=>!area||p.areas.includes(area)).map(p=>p.banca))].sort((a,b)=>a==="SBA"?-1:b==="SBA"?1:a.localeCompare(b,"pt-BR"));
  const lista=disponiveis.filter(p=>(!filtro||p.banca===filtro)&&(!area||p.areas.includes(area)));
  const resultado=buscarProvas(lista.filter(({p})=>!ano||p.ano===+ano),busca);
  if(!tipo&&!filtro&&!area&&!busca.trim()) resultado.sort((a,b)=>b.p.ano-a.p.ano||Number(b.banca==="SBA")-Number(a.banca==="SBA"));
  const anos=agruparPorAno(resultado,limite);
  const visiveis=Math.min(resultado.length,limite);
  const primeiro=provas[provas.length-1]?.p.ano,ultimo=provas[0]?.p.ano;
  function selecionar(t:string){
    mudarTipo(t);gravar(chaveTipo,t);filtrar("");especificar("");escolher("");mostrar(porPagina);
  }
  return <section className="mesa-pagina provas-acervo">
    <Topo id="provas-titulo" selo="Provas" icone={FileText} cena="biblioteca" titulo="As provas que já caíram" placas={<>
      <Placa icone={FileText} nome="Cadernos" valor={milhar(provas.length)} apoio={!provas.length?"sem edições":primeiro===ultimo?"de "+ultimo:"de "+primeiro+" a "+ultimo}/>
      <Placa icone={ListChecks} nome="Iniciados" valor={milhar(provas.filter(p=>p.respondidas>0).length)} apoio="com alguma resposta"/>
      <Placa icone={BookOpenCheck} nome="Respondidas" valor={milhar(provas.reduce((n,p)=>n+p.respondidas,0))} apoio="neste aparelho"/></>}>
      <p>Elas costumam voltar. <span className="provas-detalhe">As trimestrais da SBA têm 5 questões e as quadrimestrais de 2026 têm 15; dá para juntar o ano inteiro.</span></p>
      <p className="provas-atalhos">{!tipo&&<a className="mesa-botao" href="#/treinar?prova=todas">Treinar todas juntas</a>}<a className="mesa-link" href="#/treinar/historico">Histórico de sessões</a></p>
    </Topo>
    <div className="provas-caixa">
    <label className="provas-categoria">Tipo de prova
      <select value={tipo} onChange={e=>selecionar(e.target.value)}>
        <option value="">Todas</option>
        {Object.entries(grupos).filter(([t])=>provas.some(({grupo})=>grupo===t)).map(([t,n])=><option key={t} value={t}>{n}</option>)}
      </select>
    </label>
    <div className="provas-grupos" role="group" aria-label="Tipo de prova">
      <button type="button" aria-pressed={!tipo} onClick={()=>selecionar("")}>Todas</button>
      {Object.entries(grupos).filter(([t])=>provas.some(({grupo})=>grupo===t)).map(([t,n])=>
        <button key={t} type="button" aria-pressed={tipo===t} onClick={()=>selecionar(t)}>{n}</button>)}
    </div>
    <div className="provas-filtros" data-mais={mais}>
      <label>Buscar prova<input type="search" placeholder="Ex. ME2 2024 ou EBSERH" value={busca}
        onChange={e=>{buscar(e.target.value);mostrar(porPagina)}}/></label>
      <button type="button" className="mesa-link provas-mais" aria-expanded={mais} onClick={()=>abrirMais(!mais)}>{mais?"Ocultar filtros":"Mais filtros"}</button>
      {areas.length>1&&<label className="provas-colecao">Coleção<select value={area} onChange={e=>{especificar(e.target.value);filtrar("");escolher("");mostrar(porPagina)}}>
        <option value="">Todas</option>
        {areas.map(a=><option key={a}>{a}</option>)}
      </select></label>}
      <label>Banca<select value={filtro} onChange={e=>{filtrar(e.target.value);escolher("");mostrar(porPagina)}}>
        <option value="">Todas</option>
        {bancas.map(b=><option key={b}>{b}</option>)}
      </select></label>
      <label>Ano<select value={ano} onChange={e=>{escolher(e.target.value);mostrar(porPagina)}}>
        <option value="">Todos os anos</option>
        {[...new Set(lista.map(({p})=>p.ano))].map(a=><option key={a}>{a}</option>)}
      </select></label>
      {(busca||tipo||filtro||area||ano)&&<button type="button" className="mesa-link" onClick={()=>{buscar("");selecionar("")}}>Limpar filtros</button>}
    </div>
    </div>
    {ehCategoria(tipo)&&comColecao(tipo)&&<p className="mesa-nota"><a className="mesa-link" href={urlColecao(tipo,listaColecoes.find(id=>colecoes[id]===area))}>Treinar {categorias[tipo].nome}{area?", "+area.toLowerCase():""}, com todos os anos juntos</a></p>}
    <p role="status" className="mesa-nota">{!visiveis?"Nenhuma prova encontrada. Tente outro nome ou limpe os filtros.":resultado.length===1?"Uma prova encontrada.":visiveis+" de "+resultado.length+" cadernos em exibição."}</p>
    {anos.map(({ano:edicao,cadernos,cartoes})=><section key={edicao} className="provas-ano" aria-labelledby={"ano-"+edicao}>
      <header>
        <h2 id={"ano-"+edicao}>{edicao}</h2>
        {cadernos.length>1&&<button type="button" className="mesa-botao"
          onClick={()=>iniciar(cadernos.flatMap(c=>c.ids),"treino")}>
          Juntar as {cadernos.length} numa sessão
        </button>}
      </header>
      <ul className="mesa-grade provas-ficha">{cartoes.map(({p,ids,estados,erros,respondidas})=>{
        const salva=ler<{pos:number;fim:boolean;assinatura:string}|null>(chaveSessao("prova-"+p.id),null);
        const andamento=salva?.assinatura==="treino:"+ids.join("|")?salva:null;
        return <li key={p.id}><article className="provas-edicao">
          <h3>{p.nome}{!p.nome.includes(String(p.ano))&&" · "+p.ano}{p.tipo==="discursiva"?" · Discursiva":""}</h3>
          <p><strong>{p.total} {p.total===1?"questão":"questões"}</strong>{!!p.formatos?.length&&" · "+p.formatos.map(f=>formatos[f]).join(" e ").toLowerCase().replace("v ou f","V ou F")}
            {documentoDaProva(p)&&<><br/><a className="mesa-link" href={documentoDaProva(p)!} target="_blank" rel="noreferrer">Fonte da banca</a></>}</p>
          <p>{estados.join(" · ")}</p>
          <p className="provas-progresso">Respondidas · {respondidas} de {ids.length}
            <span className="mesa-barra" aria-hidden="true"><i style={{width:100*respondidas/ids.length+"%"}}/></span>
          </p>
          <div>
            <a className="mesa-botao" href={"#/treinar/"+p.id} ref={volta?.edicao===p.id?alvo:undefined}
              onClick={e=>{if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey)retorno={conta:versaoConta,tipo,filtro,area,ano,busca,limite,edicao:p.id}}}>{andamento?.fim?"Ver resultado":andamento?"Continuar na questão "+(andamento.pos+1):"Prova inteira"}</a>
            {andamento&&<button type="button" onClick={()=>iniciar(ids,"treino")}>Nova tentativa</button>}
            {!!erros.length&&<button type="button" onClick={()=>iniciar(erros,"treino",true)}>Só erradas ({erros.length})</button>}
          </div>
        </article></li>;
      })}</ul>
    </section>)}
    {limite<resultado.length&&<div><button type="button" className="mesa-botao" onClick={()=>mostrar(n=>n+porPagina)}>Mostrar mais provas</button></div>}
    <p className="mesa-nota">Provas históricas para estudo. As recomendações podem ter mudado.</p>
  </section>;
}
