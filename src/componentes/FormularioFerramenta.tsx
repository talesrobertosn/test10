import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { Entrada, Ferramenta, Valores } from "../../nucleo/registro";
import type { Secao } from "../../nucleo/tipos";
import { semEscondidos, visiveis } from "../../nucleo/validar";
import { Etapas, Seringa, Mostrador } from "../calculadoras/Instrumentos";

import "../calculadoras/interativas.css";

const Mesa=lazy(()=>import("../calculadoras/Mesa"));

const lerNumero = (bruto: string): number | undefined => {
  const limpo = bruto.trim().replace(",", ".");
  if (limpo === "") return undefined;
  return /^-?\d+(\.\d+)?$/.test(limpo) ? Number(limpo) : Number.NaN;
};

const Campo = ({ entrada, valor, erro, mudar }: { entrada: Entrada; valor: Valores[string]; erro: string | undefined; mudar: (v: Valores[string]) => void }) => {
  const id = "campo-" + entrada.id;
  const rotulo = entrada.rotulo + (entrada.unidade ? ` (${entrada.unidade})` : "") + (entrada.opcional ? " (opcional)" : "");
  const [texto, setTexto] = useState(()=>String(valor??"").replace(".",","));
  const passo=entrada.inteiro?1:entrada.passo;
  const atualizar=(n:number)=>{
    const ajustado=Math.max(entrada.min??-Infinity,Math.min(entrada.max??Infinity,Number(n.toFixed(6))));
    setTexto(String(ajustado).replace(".",","));
    mudar(ajustado);
  };
  const [tocado, setTocado] = useState(false);
  const descricao = [entrada.ajuda ? id + "-ajuda" : "", erro && tocado ? id + "-erro" : ""].filter(Boolean).join(" ") || undefined;

  if (entrada.tipo !== "numero") {
    const opcoes = entrada.tipo === "simnao" ? [{id:false,rotulo:"Não"},{id:true,rotulo:"Sim"}] :
      (entrada.opcoes??[]).map(o=>({id:o.id,rotulo:o.rotulo}));
    return <fieldset className="campo calc-opcoes" data-binario={entrada.tipo==="simnao"} id={id}
      aria-describedby={erro?id+"-erro":entrada.ajuda?id+"-ajuda":undefined}>
      <legend>{rotulo}</legend>
      <div className="calc-escolhas">
        {opcoes.map((o,i)=>{
          const pontos=entrada.opcoes?.[i]?.pontos;
          return <button key={String(o.id)} type="button" aria-pressed={valor===o.id}
            onClick={()=>mudar(entrada.opcional && valor===o.id ? undefined : o.id)}>
            {pontos!==undefined && <b>{pontos}</b>}<span>{o.rotulo}</span>
          </button>
        })}
      </div>
      {entrada.ajuda && <p className="ajuda" id={id+"-ajuda"}>{entrada.ajuda}</p>}
      {erro && <p className="erro" id={id+"-erro"}>{erro}</p>}
    </fieldset>;
  }

  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        type="text"
        inputMode={entrada.inteiro ? "numeric" : "decimal"}
        enterKeyHint="next"
        onKeyDown={e=>{
          if(e.key!=="Enter") return;
          e.preventDefault();
          const atual=e.currentTarget;
          const campos=Array.from(atual.form?.querySelectorAll<HTMLElement>(".campo")??[]);
          const proximo=campos[campos.indexOf(atual.parentElement!)+1];
          if(erro){setTocado(true);return}
          if(proximo) proximo.querySelector<HTMLElement>("input,button")?.focus();
          else document.getElementById("saida-calc")?.focus();
        }}
        autoComplete="off"
        value={texto}
        aria-invalid={Boolean(erro && tocado)}
        aria-describedby={descricao}
        onChange={(e) => {
          setTexto(e.target.value);
          mudar(lerNumero(e.target.value));
        }}
        onBlur={() => setTocado(true)}
      />
      {passo&&entrada.min!==undefined&&entrada.max!==undefined&&<div className="calc-ajuste">
        <button type="button" aria-label={"Diminuir "+rotulo} onClick={()=>atualizar((Number(valor)||0)-passo)}>−</button>
        <input type="range" aria-label={"Ajustar "+rotulo} min={entrada.min} max={entrada.max}
          step={passo} value={Number.isFinite(valor)?Number(valor):entrada.min} onChange={e=>atualizar(+e.target.value)}/>
        <button type="button" aria-label={"Aumentar "+rotulo} onClick={()=>atualizar((Number(valor)||0)+passo)}>+</button>
      </div>}
      {entrada.min!==undefined&&entrada.max!==undefined&&<small>De {entrada.min} a {entrada.max} {entrada.unidade}</small>}
      {entrada.ajuda && <p className="ajuda" id={id + "-ajuda"}>{entrada.ajuda}</p>}
      {erro && tocado && <p className="erro" id={id + "-erro"}>{erro}</p>}
    </div>
  );
};

/** Conteúdo longo do resultado: etapas, itens e notas com a fonte. */
const Secoes = ({ secoes }: { secoes: Secao[] }) => {
  const raiz=useRef<HTMLElement>(null);
  useEffect(()=>{
    const observador=new IntersectionObserver(itens=>{
      for(const item of itens) if(item.isIntersecting) item.target.setAttribute("data-vista","true");
    },{rootMargin:"0px 0px -20%"});
    raiz.current?.querySelectorAll(".calc-secao").forEach(el=>observador.observe(el));
    return ()=>observador.disconnect();
  },[secoes]);
  return <section ref={raiz} className="calc-secoes" aria-label="Detalhes do resultado">
    {secoes.map((s) => (
      <div className="calc-secao" key={s.titulo}>
        <h2>{s.titulo}</h2>
        {s.texto && <p>{s.texto}</p>}
        {s.lista && <ul>{s.lista.map((t) => <li key={t}>{t}</li>)}</ul>}
        {s.itens?.map((i) => (
          <article className="calc-item" key={i.nome}>
            <h3>{i.nome}</h3>
            <p className="calc-valor">{i.valor ? <strong>{i.valor}</strong> : "Valor indisponível"}{i.volume && <span>{i.volume}</span>}</p>
            {i.volume && <Seringa volume={i.volume}/>}
            {i.notas.length > 0 && <ul>{i.notas.map((t) => <li key={t}>{t}</li>)}</ul>}
            {i.alertas.map((t) => <p className="calc-alerta" key={t}>{t}</p>)}
            <p className="calc-fonte">Fonte: {i.fonte}</p>
            {i.outras.length > 0 && <details><summary>Indicações e outras fontes</summary><ul>{i.outras.map((t) => <li key={t}>{t}</li>)}</ul></details>}
          </article>
        ))}
        {s.fonte && <p className="calc-fonte">Fonte: {s.fonte}</p>}
      </div>
    ))}
  </section>;
};

export const FormularioFerramenta = ({ ferramenta }: { ferramenta: Ferramenta }) => {
  const [valores, setValores] = useState<Valores>({});
  const [versao, reiniciar] = useState(0);
  const painel = useRef<HTMLElement>(null);
  const resultado = useMemo(() => ferramenta.calcular(valores), [ferramenta, valores]);
  const entradas = visiveis(ferramenta.entradas, valores);
  const faltam = entradas.filter((e) => !e.opcional && valores[e.id] === undefined).length;

  const proximo = entradas.find(e => valores[e.id]!==undefined && resultado.erros[e.id]) ??
    entradas.find(e=>!e.opcional && valores[e.id]===undefined);
  function localizar(){
    const campo = proximo && !resultado.ok ? document.getElementById("campo-"+proximo.id) : painel.current;
    const destino = campo===painel.current ? campo : campo?.querySelector<HTMLElement>("button,input") ?? campo;
    destino?.focus({preventScroll:true});
    campo?.scrollIntoView({block:campo===painel.current?"start":"center"});
  }
  function limpar(){
    setValores({});
    reiniciar(v=>v+1);
    requestAnimationFrame(()=>document.querySelector<HTMLElement>(".ferramenta form input,.ferramenta form button")?.focus());
  }
  const sortear=ferramenta.sortear;
  const [caso,treinar]=useState<number>();
  const treino=caso===undefined?undefined:ferramenta.treino?.[caso];
  function preencher(dados:Valores){
    setValores(semEscondidos(ferramenta.entradas,dados));
    reiniciar(v=>v+1);
  }
  const etapas:[string,string][]=[["Dados","form"]];
  for(const e of entradas.slice(1,6)) etapas.push([e.rotulo,"#campo-"+e.id]);
  etapas.push(["Resultado","#saida-calc"]);
  if(resultado.ok&&resultado.secoes?.length) etapas.push(["Detalhes",".calc-secoes"]);
  return (
    <div className="ferramenta" data-ferramenta={ferramenta.id}>
      <Etapas itens={etapas}/>
      <div className="calc-comandos">
        <button type="button" onClick={limpar}>Limpar</button>
        <button type="button" onClick={localizar}>{resultado.ok?"Ver resultado":proximo?"Próximo campo":"Ver aviso"}{!resultado.ok && faltam>0?" · "+faltam+" pendente"+(faltam>1?"s":""):""}</button>
      </div>
      <div className="calc-treinar">
        {ferramenta.treino?.map((t,i)=><button key={i} aria-pressed={caso===i} onClick={()=>{
          treinar(caso===i?undefined:i);preencher({});
        }}>Treino {i+1}</button>)}
        {treino&&<><p>{treino.enunciado}</p>
          <button onClick={()=>preencher(treino.valores)}>Ver exemplo resolvido</button>
          {resultado.ok&&<p role="status">{Object.entries(treino.valores).every(([k,v])=>valores[k]===v)?"Dados conferidos.":"Confira os dados do enunciado."}</p>}
        </>}
        {sortear&&<button onClick={()=>preencher(sortear())}>Sortear instrumento</button>}
      </div>
      <form key={versao} onSubmit={(e) => e.preventDefault()} noValidate>
        {entradas.map((e) => (
          <Campo
            key={e.id}
            entrada={e}
            valor={valores[e.id]}
            erro={valores[e.id] === undefined ? undefined : resultado.erros[e.id]}
            mudar={(v) => setValores((antes) => semEscondidos(ferramenta.entradas, { ...antes, [e.id]: v }))}
          />
        ))}
      </form>
      <section id="saida-calc" ref={painel} tabIndex={-1} className={"resultado" + (resultado.ok ? " pronto" : "")} aria-live="polite" aria-label="Resultado">
        {resultado.ok ? (
          <>
            <div className="resultado-topo"><div>
            {resultado.linhas.map((l) => (
              <div className="linha" key={l.rotulo}>
                <span>{l.rotulo}</span>
                <strong>{l.valor}{l.unidade ? <small> {l.unidade}</small> : null}</strong>
              </div>
            ))}
            </div></div>
            <div className="calc-selo"><strong>Fonte</strong>{ferramenta.fonteExterna?.texto??ferramenta.origem.projeto}</div>
            {resultado.faixa&&<Mostrador indice={resultado.faixa.indice} faixas={resultado.faixa.nomes}
              leitura={resultado.linhas[0].valor} valores={resultado.faixa.nomes}/>}
            {resultado.passos&&<details open={!!treino}><summary>Passo a passo</summary>
              <ol>{resultado.passos.map((p,i)=><li key={i}>{p}</li>)}</ol></details>}
            {resultado.alertas?.map((alerta) => <p className="calc-alerta" key={alerta}>{alerta}</p>)}
            {resultado.interpretacao && <p className="interpretacao">{resultado.interpretacao}</p>}
            <p className="calc-cuidado">{ferramenta.cuidado}</p>
            {resultado.avisos.filter((aviso) => aviso !== ferramenta.cuidado).map((aviso) => <p key={aviso}>{aviso}</p>)}
            {resultado.criterios && resultado.criterios.length > 0 && (
              <ul>{resultado.criterios.map((c) => <li key={c}>{c}</li>)}</ul>
            )}
          </>
        ) : resultado.erros.geral && faltam === 0 ? (
          <p className="erro">{resultado.erros.geral}</p>
        ) : faltam > 0 ? (
          <p>{faltam === 1 ? "Falta 1 campo." : `Faltam ${faltam} campos.`}</p>
        ) : (
          <p>Corrija os campos marcados.</p>
        )}
      </section>
      {resultado.ok&&(resultado.grafico||resultado.fluxo)&&<Suspense fallback={<p>Carregando mesa...</p>}>
        <Mesa resultado={resultado} ajustar={dados=>preencher({...valores,...dados})}/>
      </Suspense>}
      {resultado.ok && resultado.secoes && <Secoes secoes={resultado.secoes} />}
    </div>
  );
};
