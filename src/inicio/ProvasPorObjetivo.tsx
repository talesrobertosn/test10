import {useState} from "react";
import {ArrowRight} from "lucide-react";
import {categoria,categorias,listaCategorias} from "../treino/categorias";
import {linkTreinar} from "../treino/filtros/consulta";
import type {Prova} from "../treino/tipos";
import {Cabeca} from "./Comuns";
import {usarCatalogo} from "./dados";
const periodo=(provas:Prova[])=>{
  if(!provas.length) return "";
  const anos=provas.map(p=>p.ano), de=Math.min(...anos), ate=Math.max(...anos);
  return de===ate?String(ate):de+" a "+ate;
};
/** As instituições com mais cadernos na categoria, para a pessoa reconhecer a prova dela. */
function instituicoes(provas:Prova[]){
  const n=new Map<string,number>();
  for(const p of provas){const nome=p.nome.replace(/^Concurso /,"").replace(/ \d{4}$/,"");n.set(nome,(n.get(nome)??0)+1)}
  return [...n].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],"pt-BR")).slice(0,3).map(([nome])=>nome);
}

// O endereço diz a prova: sem parâmetro, o Treinar restaura o último filtro da aba.
export const DESTINO_SBA="#/treinar?prova=objetiva";

/** A divisão do acervo por quem faz a prova. Cada cartão abre o treino já filtrado. */
export function ProvasPorObjetivo(){
  const provas=usarCatalogo();
  const cartoes=listaCategorias.map(c=>{
      const lista=provas?.filter(p=>categoria(p)===c)??[];
      return {id:c,nome:categorias[c].nome,publico:categorias[c].descricao,lista,nomes:c==="concurso"?instituicoes(lista):[...new Set(lista.map(p=>p.colecao??""))].filter(n=>n!==categorias[c].nome),
        destino:linkTreinar({tipo:c==="concurso"?"externa":"objetiva",categoria:c})};
    });
  const [foco,focar]=useState<string>("tea");
  const mostrada=cartoes.find(c=>c.id===foco)??cartoes[0];
  const anos=(provas??[]).map(p=>p.ano), de=Math.min(...anos), ate=Math.max(...anos);
  const escala=anos.length?Array.from({length:ate-de+1},(_,i)=>de+i):[];
  return <section className="ini-nivel ini-escolha" aria-labelledby="ini-objetivo-titulo">
    <Cabeca id="ini-objetivo-titulo" titulo="Qual prova você vai fazer?" texto={provas?.length?"Escolha a etapa para filtrar as questões. Só entram na nota as que têm gabarito.":"Escolha uma prova para abrir o treino. Para responder, carregue o acervo."}/>
    <div className="ini-ficha" data-catalogo={!!escala.length}>
      <div className="ini-ficha__grade">
        {escala.length>0&&<div className="ini-ficha__eixo" aria-hidden="true" style={{gridTemplateColumns:`repeat(${escala.length},1fr)`}}>
          {escala.map((a,i)=><span key={a}>{(escala.length-1-i)%4===0?a:""}</span>)}</div>}
        <ul aria-busy={!provas}>
          {cartoes.map(c=>{
            const com=new Map<number,number>();
            for(const p of c.lista)com.set(p.ano,(com.get(p.ano)??0)+1);
            return <li key={c.id} data-prova={c.id} data-foco={mostrada?.id===c.id}><a href={c.destino} onPointerEnter={()=>focar(c.id)} onFocus={()=>focar(c.id)}>
              <h3>{c.id==="concurso"?"Concursos":c.nome}</h3>
              <span className="ini-ficha__texto"><b>{c.publico.split(":")[0].replace(/\.$/,"")}</b>{c.lista.length>0&&<small>{periodo(c.lista)}{c.nomes.filter(Boolean).length>0&&" · "+c.nomes.filter(Boolean).join(" · ")}</small>}</span>
              <span className="ini-ficha__anos" aria-hidden="true" style={{gridTemplateColumns:`repeat(${escala.length||1},1fr)`}}>{escala.map(a=><i key={a} data-n={Math.min(3,com.get(a)??0)}/>)}</span>
              <span className="ini-ir">Treinar <ArrowRight size={16} aria-hidden="true"/></span>
            </a></li>;
          })}
        </ul>
      </div>
    </div>
  </section>;
}
