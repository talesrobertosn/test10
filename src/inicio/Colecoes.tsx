import {useState} from "react";
import {ArrowRight,ChevronDown,ChevronLeft,ChevronRight,Shuffle} from "lucide-react";
import {usarCatalogo} from "./dados";
import {cartao} from "../componentes/pinturas";
import {colecoes,colecoesDe,listaColecoes,ehColecao,urlColecao,catalogoDaColecao,type Colecao} from "../treino/colecoes";
import {comColecao,categoria} from "../treino/categorias";
import azul from "../arte/turma/leitura-azul-1.webp";

const ilustracoes=import.meta.glob<string>("../arte/colecoes/*.webp",{eager:true,import:"default"});

/** Uma coleção de provas da SBA por vez, com os anos e as etapas que ela cobre. */
export function Colecoes(){
  const provas=usarCatalogo();
  const [escolhida,mudar]=useState<Colecao>("trimestral");
  const daSba=provas?.filter(p=>comColecao(categoria(p))||p.modalidade==="me")??[];
  const disponiveis=new Set(daSba.flatMap(p=>colecoesDe(p)));
  const areas=listaColecoes.filter(id=>id!=="geral"&&(!provas||disponiveis.has(id)));
  if(!areas.length) return null;
  const area=areas.includes(escolhida)?escolhida:areas[0];
  const indice=areas.indexOf(area);
  const ir=(passo:number)=>mudar(areas[(indice+passo+areas.length)%areas.length]);
  const arte=cartao(ilustracoes,`../arte/colecoes/${area}.webp`,1050);
  const lista=daSba.filter(p=>colecoesDe(p).includes(area));
  const anos=lista.map(p=>p.ano);
  const comuns=lista.filter(p=>p.modalidade==="me").length;
  const etapas=[...new Set(lista.map(p=>p.nivel||"ME1, ME2 e ME3"))].sort((a,b)=>a.localeCompare(b,"pt-BR"));
  return <section className="ini-nivel vitrine-colecoes" aria-labelledby="colecoes-titulo">
    <header className="ini-cabeca">
      <div>
        <span className="ini-selo">Especialização · {areas.length} {areas.length===1?"coleção":"coleções"}</span>
        <h2 id="colecoes-titulo">Treine por coleção de provas</h2>
      </div>
    </header>
    <div className="colecoes-painel">
      <div className="colecoes-chamada">
        <img key={area} {...arte} src={arte.src??azul} alt="" loading="lazy" decoding="async" width="900" height="600"
          onError={e=>{const img=e.currentTarget;if(img.getAttribute("src")!==azul){img.removeAttribute("srcset");img.src=azul}}}/>
      </div>
      <div className="colecoes-escolha">
        <div className="colecoes-controles">
          <label>
            Escolher coleção <ChevronDown size={17} aria-hidden="true"/>
            <select aria-label="Escolher coleção de provas" value={area} onChange={e=>{if(ehColecao(e.target.value))mudar(e.target.value)}}>
              {areas.map(id=><option key={id} value={id}>{colecoes[id]}</option>)}
            </select>
          </label>
          <button type="button" aria-label="Coleção anterior" onClick={()=>ir(-1)}><ChevronLeft size={20} aria-hidden="true"/></button>
          <span aria-hidden="true">{indice+1} / {areas.length}</span>
          <button type="button" aria-label="Próxima coleção" onClick={()=>ir(1)}><ChevronRight size={20} aria-hidden="true"/></button>
        </div>
        <div aria-live="polite" aria-atomic="true">
          <h3>{colecoes[area]}</h3>
          {!!lista.length&&<>
            <strong>{lista.length} {lista.length===1?"prova":"provas"} · {Math.min(...anos)}{Math.min(...anos)!==Math.max(...anos)&&" a "+Math.max(...anos)}</strong>
            <p>{etapas.join(" · ")}</p>
            {!!comuns&&<small>Inclui {comuns} {comuns===1?"prova conjunta":"provas conjuntas"} dos três anos.</small>}
          </>}
        </div>
        <div className="colecoes-links"><a className="botao principal" href={urlColecao(undefined,area)}>Treinar esta coleção <ArrowRight size={16}/></a>
          <a href={catalogoDaColecao(undefined,area)}>Ver cadernos</a></div>
      </div>
    </div>
    <div className="colecoes-mais">
      <a className="colecoes-misturar" href="#/provas">Ver todos os cadernos</a>
      <a className="colecoes-misturar" href="#/treinar?prova=todas"><Shuffle size={18}/>Misturar ME, TEA, TSA e concursos <ArrowRight size={16}/></a>
    </div>
  </section>;
}
