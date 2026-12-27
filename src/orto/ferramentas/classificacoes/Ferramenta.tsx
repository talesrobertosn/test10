import {useEffect,useRef,useState} from "react";
import {MARCA} from "../../../marca";
import {Bancada} from "../planejador/Bancada";
import {Cortes} from "../ultrassom/Cortes";
import {alternar,filtrar,normalizar,type Ficha} from "./modelo";
import {listaTexto,useMemoria} from "./memoria";
import "./ferramentas.css";

interface Props {
  base:string; titulo:string; rota:string[]; catalogo:Ficha[];
  laboratorio? : ()=>Promise<{exemplos:Ficha[]}>;
}

export function Ferramenta({base,titulo,rota,catalogo,laboratorio}:Props){
  const [dados,definir]=useState<Ficha[]>();
  const [erro,avisar]=useState(false);
  const lab=rota[1]==="laboratorio" && !!laboratorio;
  useEffect(()=>{
    let ativo=true;
    if(lab)laboratorio().then(m=>{if(ativo)definir(m.exemplos);}).catch(()=>{if(ativo)avisar(true);});
    return ()=>{ativo=false;};
  },[lab,laboratorio]);
  const lista=lab?dados:catalogo;
  const raiz=base+(lab?"/laboratorio":"");
  return <section className="ft-oficina">
    <header>
      <small>{MARCA.nome} · Uso educacional</small>
      <h1>{titulo}</h1>
      {lab && <strong>Laboratório com dados de exemplo</strong>}
      {!lab && laboratorio && <a href={"#/"+base+"/laboratorio"}>Abrir laboratório</a>}
    </header>
    {!lista?<p role="status">{erro?"Laboratório indisponível.":"Carregando exemplos..."}</p>:
      !lista.length?<p>Nenhuma ficha publicada.</p>:
      <Acervo key={raiz} raiz={raiz} lista={lista} id={rota[lab?2:1]}/>}
  </section>;
}

function Acervo({raiz,lista,id}:{raiz:string;lista:Ficha[];id?:string}){
  const [favoritos,favoritar,erroFav]=useMemoria(raiz+":favoritos",[],listaTexto);
  const [feitos,concluir,erroProgresso]=useMemoria(raiz+":progresso",[],listaTexto);
  const [busca,buscar]=useState("");
  const [grupo,filtrarGrupo]=useState("");
  const [soFav,limitar]=useState(false);
  const [pares,comparar]=useState<string[]>([]);
  const [treino,iniciar]=useState(false);
  const campo=useRef<HTMLInputElement>(null);
  const visiveis=filtrar(lista,busca,grupo).filter(f=>!soFav||favoritos.includes(f.id));
  const ficha=lista.find(f=>f.id===id);
  const link="#/"+raiz;
  const caminho=(f:Ficha)=>link+"/"+encodeURIComponent(f.id);
  const botaoFav=(f:Ficha)=><button aria-pressed={favoritos.includes(f.id)} onClick={()=>favoritar(alternar(favoritos,f.id))}>
    {favoritos.includes(f.id)?"Remover dos favoritos":"Favoritar"}</button>;
  useEffect(()=>{
    function tecla(e:KeyboardEvent){
      if(e.key==="/" && !e.ctrlKey&&!e.metaKey&&!e.altKey && e.target instanceof HTMLElement &&
        !e.target.closest("input,textarea,select")&&!e.target.isContentEditable && campo.current){
        e.preventDefault();campo.current.focus();
      }
    }
    window.addEventListener("keydown",tecla);
    return ()=>window.removeEventListener("keydown",tecla);
  },[]);
  const selecao=lista.filter(f=>pares.includes(f.id));
  const indice=lista.findIndex(f=>f.id===id);
  return <>
    {(erroFav||erroProgresso)&&<p role="alert">Alterações disponíveis apenas nesta sessão.</p>}
    <nav className="ft-barra">
      {id && <a href={link}>Voltar ao catálogo</a>}
      {ficha && <>
        {indice>0 && <a href={caminho(lista[indice-1])}>Ficha anterior</a>}
        {indice<lista.length-1 && <a href={caminho(lista[indice+1])}>Próxima ficha</a>}
        {botaoFav(ficha)}
      </>}
      <button onClick={()=>window.print()}>Imprimir</button>
    </nav>
    {id ? ficha ? <article key={id}>
      <small>{ficha.grupo}</small><h2>{ficha.titulo}</h2>
      <Vistas ficha={ficha} raiz={raiz}/>
      <Campos ficha={ficha}/>
      {!!ficha.guia?.length && <details><summary>Guia de uso</summary><ol>{ficha.guia.map((p,i)=><li key={i}>{p}</li>)}</ol></details>}
      {ficha.licoes?.map((l,i)=>{
        const chave=id+"/licao/"+i;
        const total=l.passos.filter((_,j)=>feitos.includes(chave+"/"+j)).length;
        return <details key={i}><summary>{l.nome} ({total}/{l.passos.length})</summary>
          {l.passos.map((p,j)=><label key={j}><input type="checkbox" checked={feitos.includes(chave+"/"+j)}
            onChange={()=>concluir(alternar(feitos,chave+"/"+j))}/>{p}</label>)}
        </details>;
      })}
      <button aria-pressed={feitos.includes(id)} onClick={()=>concluir(alternar(feitos,id))}>
        {feitos.includes(id)?"Reabrir ficha":"Marcar como concluída"}</button>
    </article>:<p>Ficha não encontrada.</p>:<>
      <div className="ft-barra">
        <label>Busca (/) <input type="search" ref={campo} value={busca} onChange={e=>buscar(e.target.value)}/></label>
        <label>Grupo <select value={grupo} onChange={e=>filtrarGrupo(e.target.value)}>
          <option value="">Todos</option>{[...new Set(lista.map(f=>f.grupo))].map(g=><option key={g}>{g}</option>)}
        </select></label>
        <button aria-pressed={soFav} onClick={()=>limitar(!soFav)}>Só favoritos</button>
        <button onClick={()=>{buscar("");filtrarGrupo("");limitar(false);}}>Limpar filtros</button>
        <button disabled={!visiveis.length&&!treino} aria-pressed={treino} onClick={()=>iniciar(!treino)}>{treino?"Sair do treino":"Treinar seleção"}</button>
      </div>
      {!visiveis.length?<p role="status">Nenhuma ficha com esses filtros.</p>:treino?
        <Treino key={JSON.stringify(visiveis.map(f=>f.id))} lista={visiveis} raiz={raiz}/>:<>
        {!!pares.length && <section>
          <h2>Comparação</h2>
          <button onClick={()=>comparar([])}>Limpar comparação</button>
          {pares.length===1?<p>Selecione outra ficha para comparar.</p>:
            <div className="ft-rolar"><table><thead><tr><th>Campo</th>{selecao.map(f=><th key={f.id}><a href={caminho(f)}>{f.titulo}</a></th>)}</tr></thead>
              <tbody><tr><th>Imagem</th>{selecao.map(f=><td key={f.id}><Miniatura ficha={f}/></td>)}</tr>
              {[...new Set(selecao.flatMap(f=>f.campos.map(c=>c.nome)))].map(nome=><tr key={nome}>
                <th>{nome}</th>{selecao.map(f=><td key={f.id}>{f.campos.filter(c=>c.nome===nome).map(c=>c.texto).join(" · ")||"Sem registro"}</td>)}
              </tr>)}</tbody></table></div>}
        </section>}
        <p role="status">Fichas encontradas: {visiveis.length}</p>
        <div className="ft-grade">{visiveis.map(f=><article key={f.id}>
          <small>{f.grupo}{feitos.includes(f.id)?" · Concluída":""}</small>
          <h2><a href={caminho(f)}>{f.titulo}</a></h2>
          <Miniatura ficha={f}/>
          <div className="ft-barra">{botaoFav(f)}
          <button aria-pressed={pares.includes(f.id)} onClick={()=>comparar(alternar(pares,f.id))}>Comparar</button></div>
        </article>)}</div>
      </>}
    </>}
    <Glossario lista={ficha?[ficha]:lista}/>
  </>;
}

function Glossario({lista}:{lista:Ficha[]}){
  const [texto,definir]=useState("");
  const [area,selecionar]=useState("");
  const termos=lista.flatMap(f=>f.termos?.map(t=>({...t,grupo:f.grupo}))??[]);
  const filtrados=termos.filter(t=>(!area||area===t.grupo)&&normalizar(t.nome+" "+t.texto).includes(normalizar(texto)));
  return <details><summary>Glossário</summary>
    <div className="ft-barra"><label>Buscar termo <input type="search" value={texto} onChange={e=>definir(e.target.value)}/></label>
    <label>Área <select value={area} onChange={e=>selecionar(e.target.value)}>
      <option value="">Todas</option>{[...new Set(termos.map(t=>t.grupo))].map(g=><option key={g}>{g}</option>)}
    </select></label></div>
    {!filtrados.length && <p>Nenhum termo encontrado.</p>}
    <dl>{filtrados.map((t,i)=><div key={i}><dt>{t.nome}</dt><dd>{t.texto}</dd></div>)}</dl>
  </details>;
}

function Miniatura({ficha}:{ficha:Ficha}){
  const v=ficha.imagens?.[0];
  return v?<img width={800} height={600} decoding="async" loading="lazy" className="ft-mini" src={v.src} alt={v.alt}/>:null;
}

function Campos({ficha}:{ficha:Ficha}){
  return <>
    <dl>{ficha.campos.map((c,i)=><div key={i}><dt>{c.nome}</dt><dd>{c.texto}</dd></div>)}</dl>
    {!!ficha.fontes?.length && <p>Fontes: {ficha.fontes.join(" · ")}</p>}
  </>;
}

function Vistas({ficha,raiz}:{ficha:Ficha;raiz:string}){
  const [indice,escolher]=useState(0);
  const vista=ficha.imagens?.[indice];
  if(!vista)return <p>Sem imagem nesta ficha.</p>;
  const chave=raiz+":"+ficha.id+":"+indice+":"+vista.src;
  return <>
    {raiz.split("/")[0]==="ultrassom" && ficha.imagens && ficha.imagens.length>1?
      <Cortes vistas={ficha.imagens} indice={indice} escolher={escolher}/>:
      <div className="ft-barra">{ficha.imagens?.map((v,i)=>
        <button key={i} aria-pressed={indice===i} onClick={()=>escolher(i)}>{v.nome}</button>)}</div>}
    <h3>{vista.nome}</h3>
    <Bancada key={chave} chave={chave} titulo={ficha.titulo} vista={vista}/>
  </>;
}

function Treino({lista,raiz}:{lista:Ficha[];raiz:string}){
  const [indice,ir]=useState(0);
  const [aberto,revelar]=useState(false);
  const [rever,registrar]=useState<Ficha[]>([]);
  const [fila,definir]=useState(lista);
  const [historico,salvar,erro]=useMemoria(raiz+":treino",[],listaTexto);
  const f=fila[indice];
  function avaliar(repetir:boolean){
    if(repetir)registrar([...rever,f]);
    salvar([...historico,f.id+(repetir?":rever":":ok")].slice(-30));
    revelar(false);ir(indice+1);
  }
  return <article>
    <h2>Treino por autoavaliação</h2>
    <p>Marcações para rever nas últimas {historico.length} avaliações: {historico.filter(v=>v.endsWith(":rever")).length}</p>
    {erro && <p>Não foi possível salvar o histórico.</p>}
    {f?<>
      <p>{indice+1} de {fila.length} · {f.grupo}</p>
      <Miniatura ficha={f}/>
      {!f.imagens?.length && <p>{f.campos[0]?.texto}</p>}
      {!aberto?<button onClick={()=>revelar(true)}>Revelar ficha</button>:<>
        <h3>{f.titulo}</h3><Campos ficha={f}/>
        <div className="ft-barra"><button onClick={()=>avaliar(true)}>Rever</button><button onClick={()=>avaliar(false)}>Lembrei</button></div>
      </>}
    </>:<>
      <p>Rodada concluída. Para rever: {rever.length}</p>
      <button onClick={()=>{definir(rever.length?rever:lista);registrar([]);ir(0);}}>{rever.length?"Rever seleção":"Recomeçar"}</button>
    </>}
  </article>;
}
