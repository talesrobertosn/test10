import {MARCA} from "../marca";
import {useEffect,useMemo,useState} from "react";
import {RefreshCw,ArrowUpRight} from "lucide-react";
import {buscarNoAcervo,acervoPrivado} from "../treino/acervoPrivado";
import {idDaQuestao} from "../treino/identidade";
import type {Prova,Questao} from "../treino/tipos";
import {numero,texto,type Indicadores} from "./indicadores";
import "./equipe.css";

type Edicao={provas:Prova[];itens:Questao[][]};
const filtros=["Todas","Sem gabarito","Anuladas","V ou F","Discursivas"] as const;
type Filtro=typeof filtros[number];
function linhas(edicao:Edicao){
  return edicao.itens.flatMap((itens,i)=>itens.map(q=>{
    const prova=edicao.provas[i];
    const nome=prova.nome+" · Questão "+q.numero;
    return {id:idDaQuestao(prova.id,q.numero),nome,ano:String(prova.ano),q,
      busca:texto([nome,prova.ano,q.secao,q.enunciado].join(" "))};
  }));
}
export function PainelEquipe({dados,atualizar}:{dados:Indicadores;atualizar:()=>void}){
  const [lista,definir]=useState<ReturnType<typeof linhas>>();
  const [erro,falhar]=useState(false);
  const [busca,buscar]=useState(""),[ano,selecionar]=useState("");
  const [filtro,filtrar]=useState<Filtro>("Todas"),[limite,ver]=useState(20);
  useEffect(()=>{
    let ativo=true;
    buscarNoAcervo(import.meta.env.BASE_URL+"treino.json").then(async r=>{
      if(!r.ok)throw Error();
      const edicao:Edicao=await r.json();
      if(!edicao.itens?.length||edicao.itens.length!==edicao.provas.length)throw Error();
      if(ativo)definir(linhas(edicao));
    }).catch(()=>{if(ativo)falhar(true)});
    return ()=>{ativo=false};
  },[]);
  const anos=useMemo(()=>Array.from(new Set(lista?.map(x=>x.ano))).sort().reverse(),[lista]);
  const resultados=useMemo(()=>{
    const termos=texto(busca).split(/\s+/);
    return lista?.filter(l=>(!ano||ano===l.ano)&&termos.every(t=>l.busca.includes(t))&&(
      filtro==="Todas"|| (filtro==="Sem gabarito"&&l.q.estado==="pendente")||
      (filtro==="Anuladas"&&l.q.estado==="anulada")||(filtro==="V ou F"&&l.q.formato==="vf")||
      (filtro==="Discursivas"&&l.q.formato==="discursiva")));
  },[lista,busca,filtro,ano]);
  return <main id="conteudo" tabIndex={-1} className="pn adm-equipe">
    <div className="adm-miolo">
      <div className="adm-faixa"><a href="#/">← {MARCA.nome}</a><button className="pn-botao" onClick={atualizar}><RefreshCw size={16}/> Atualizar</button></div>
      <h1>Painel administrativo</h1>
      <p>Atualizado em {new Date(dados.atualizado).toLocaleString("pt-BR")}</p>
      <dl>{[["Contas cadastradas",dados.cadastros],["Contas ativas em 7 dias",dados.recentes],["Questões",lista?.length],["Sem gabarito",lista?.filter(l=>l.q.estado==="pendente").length]].map(([nome,n])=>
        <div key={nome}><dt>{nome}</dt><dd>{typeof n==="number"?numero(n):"—"}</dd></div>)}</dl>
      <h2>Conferir questões</h2>
      {acervoPrivado()&&<p>Você está consultando a cópia importada neste navegador.</p>}
      {erro?<p role="alert">Não foi possível carregar as questões. <button onClick={atualizar}>Tentar novamente</button></p>:!lista?<p role="status">Carregando questões…</p>:<>
      <div className="adm-filtros">
        <label>Buscar<input type="search" placeholder="Prova ou trecho da questão" value={busca} onChange={e=>{buscar(e.target.value);ver(20)}}/></label>
        <label>Ano<select value={ano} onChange={e=>{selecionar(e.target.value);ver(20)}}><option value="">Todos</option>{anos.map(a=><option key={a}>{a}</option>)}</select></label>
        <label>Mostrar<select value={filtro} onChange={e=>{filtrar(e.target.value as Filtro);ver(20)}}>{filtros.map(f=><option key={f}>{f}</option>)}</select></label>
      </div>
      <div className="adm-faixa"><p role="status">{numero(resultados?.length??0)} de {numero(lista.length)}</p><button onClick={()=>{buscar("");filtrar("Todas");selecionar("");ver(20)}}>Limpar filtros</button></div>
      <ul>{resultados?.slice(0,limite).map(({id,nome,q})=><li key={id}><a href={"#/questao/"+encodeURIComponent(id)} target="_blank" rel="noopener">
        <strong>{nome} <ArrowUpRight size={15}/></strong>
        {q.estado==="anulada"?" · Anulada":q.estado==="pendente"?" · Sem gabarito":""}
        <span>{q.enunciado}</span></a></li>)}</ul>
      {resultados?.length===0&&<p>Nenhuma questão encontrada. Tente outro termo ou limpe os filtros.</p>}
      {(resultados?.length??0)>limite&&<button className="pn-botao" onClick={()=>ver(limite+20)}>Mostrar mais</button>}
      </>}
    </div>
  </main>;
}
