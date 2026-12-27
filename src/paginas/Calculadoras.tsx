import {useState} from "react";
import {catalogo,lerLista,salvarLista,usarCarga} from "../calculadoras/sobDemanda";
import "../calculadoras.css";

const normalizar=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().trim();

export function Calculadoras(){
  const carga=usarCarga(catalogo);
  const [busca,buscar]=useState(""),[grupo,filtrar]=useState("");
  const [favoritas,fixar]=useState(()=>lerLista("favoritas"));
  const [recentes]=useState(()=>lerLista("recentes"));
  const [aviso,avisar]=useState(false),[compacta,alternar]=useState(()=>lerLista("vista")[0]==="compacta");
  const itens=carga?.valor??[];
  const ordem=(id:string)=>favoritas.includes(id)?-1:recentes.includes(id)?recentes.indexOf(id):10;
  const lista=itens.filter(f=>(!grupo||grupo===f.grupo)&&
    normalizar([f.nome,f.grupo,f.descricao,f.publico].join(" ")).includes(normalizar(busca)))
    .sort((a,b)=>ordem(a.id)-ordem(b.id));
  function favorita(id:string){
    const nova=favoritas.includes(id)?favoritas.filter(i=>i!==id):[id,...favoritas];
    fixar(nova);
    avisar(!salvarLista("favoritas",nova));
  }
  return <div className="pagina calc-inicio">
    <h1>Calculadoras</h1>
    <section className="calc-nuvem">
      {!carga?<p role="status">Carregando calculadoras...</p>:carga.erro?
        <p role="alert">Não foi possível abrir a lista. <button onClick={()=>location.reload()}>Tentar novamente</button></p>:
        !itens.length?<><h2>Nenhuma calculadora publicada</h2>
          <p>Você pode continuar seus estudos pelo banco de questões.</p><a className="botao" href="#/">Voltar ao início</a></>:<>
        <label className="calc-busca">Buscar
          <input type="search" value={busca} onChange={e=>buscar(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&lista.length===1) location.hash="#/calculadoras/"+lista[0].id}}/>
        </label>
        <div className="calc-escolhas">
          {["",...new Set(itens.map(f=>f.grupo))].map(g=><button key={g} aria-pressed={grupo===g} onClick={()=>filtrar(g)}>{g||"Todos"}</button>)}
          <button aria-pressed={compacta} onClick={()=>{alternar(!compacta);salvarLista("vista",compacta?[]:["compacta"])}}>Lista compacta</button>
        </div>
        <p role="status">{lista.length?lista.length+" de "+itens.length:"Nenhum resultado. Altere a busca ou o grupo."}</p>
        {aviso&&<p role="alert">Não foi possível salvar as favoritas neste navegador.</p>}
        <div className="calc-listagem">{lista.map(f=><article key={f.id}>
          {f.exemplo&&<strong className="calc-exemplo">Exemplo de laboratório</strong>}
          <a href={"#/calculadoras/"+f.id}>{f.nome}</a>
          {!compacta&&<p>{f.descricao}</p>}
          <small>{f.grupo}{recentes.includes(f.id)?" · Recente":""}</small>
          <button aria-pressed={favoritas.includes(f.id)} aria-label={"Favorita: "+f.nome} onClick={()=>favorita(f.id)}>
            {favoritas.includes(f.id)?"Remover das favoritas":"Favoritar"}</button>
        </article>)}</div>
      </>}
    </section>
  </div>;
}
