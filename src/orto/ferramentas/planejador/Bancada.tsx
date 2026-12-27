import {useEffect,useState} from "react";
import {MARCA} from "../../../marca";
import type {Vista} from "../classificacoes/modelo";
import {useMemoria} from "../classificacoes/memoria";
import {coordenadas,historicoValido,registrar,resultados,vazio,type Modo,type Ponto} from "./medidas";

function baixar(texto:string) {
  const url=URL.createObjectURL(new Blob([texto],{type:"text/plain;charset=utf-8"}));
  const link=document.createElement("a");
  link.href=url;
  link.download="medicoes.txt";
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
}

export function Bancada({vista,chave,titulo}:{vista:Vista;chave:string;titulo:string}) {
  const [h,salvar,falha]=useMemoria(chave,vazio,historicoValido);
  const [modo,mudar]=useState<Modo>("Régua");
  const [pontos,marcar]=useState<Ponto[]>([]);
  const [mm,referencia]=useState("");
  const [zoom,ampliar]=useState(100);
  const [ganho,ajustar]=useState(100);
  const [camadas,opor]=useState<number[]>([]);
  const [erro,avisar]=useState("");
  const [imagem,carregar]=useState<"pendente"|"ok"|"erro">("pendente");
  const [tamanho,dimensionar]=useState({x:1,y:1});
  const [cursor,mover]=useState<Ponto>();
  const ativas=h.lista.slice(0,h.posicao);
  const valores=resultados(ativas);
  const linhas=ativas.map((m,i)=>m.modo+" "+(i+1)+": "+valores[i]+" "+m.pontos.map(coordenadas).join(" "));
  const relatorio=[MARCA.nome,titulo,vista.nome,"Uso educacional. Coordenadas em pixels a partir do canto superior esquerdo.",
    ...vista.camadas?.map((c,i)=>c.nome+" "+(camadas[i]??0)+"%")??[],...linhas].join("\n");

  function cancelar(){marcar([]);avisar("");}
  function ir(posicao:number){
    cancelar();
    if(posicao>=0 && posicao<=h.lista.length)salvar({...h,posicao});
  }
  function desfazer(){
    if(pontos.length){marcar(pontos.slice(0,-1));avisar("");}
    else ir(h.posicao-1);
  }
  useEffect(()=>{
    function tecla(e:KeyboardEvent){
      if(e.target instanceof HTMLElement && (e.target.closest("input,textarea,select")||e.target.isContentEditable))return;
      if(e.key==="Escape")cancelar();
      if(!(e.ctrlKey||e.metaKey))return;
      const k=e.key.toLowerCase();
      if(k!=="z" && k!=="y")return;
      e.preventDefault();
      if(k==="y"||e.shiftKey)ir(h.posicao+1);
      else desfazer();
    }
    window.addEventListener("keydown",tecla);
    return ()=>window.removeEventListener("keydown",tecla);
  });

  function adicionar(p:Ponto) {
    avisar("");
    if(modo==="Calibração" && !(Number(mm)>0 && Number.isFinite(Number(mm)))){
      avisar("Informe uma distância positiva em milímetros.");return;
    }
    const pts=[...pontos,p];
    const anterior=pontos.at(-1);
    if(anterior && anterior.x===p.x && anterior.y===p.y){avisar("Escolha um ponto diferente.");return;}
    if(pts.length<(modo==="Ângulo"?3:2)){marcar(pts);return;}
    salvar(registrar(h,{modo,pontos:pts,mm:modo==="Calibração"?Number(mm):undefined}));
    cancelar();
  }

  return <section aria-label="Medições">
    <div className="ft-barra">
      {(["Régua","Ângulo","Calibração"] as const).map(m=>
        <button key={m} aria-pressed={modo===m} onClick={()=>{cancelar();mudar(m);}}>{m}</button>)}
      {modo==="Calibração" && <label>Distância conhecida (mm) <input type="number" min="0" step="any" value={mm} onChange={e=>referencia(e.target.value)}/></label>}
    </div>
    <p role="status">{modo==="Ângulo"?"Marque três pontos. O segundo é o vértice.":"Marque dois pontos na imagem."} Próximo ponto {pontos.length+1}. {erro}</p>
    <div className="ft-barra">
      <label>Zoom {zoom}% <input type="range" min="50" max="400" step="10" value={zoom} onChange={e=>ampliar(+e.target.value)}/></label>
      <label>Brilho {ganho}% <input type="range" min="25" max="200" value={ganho} onChange={e=>ajustar(+e.target.value)}/></label>
      {vista.camadas?.map((c,i)=><label key={i}>{c.nome} {camadas[i]??0}%
        <input type="range" value={camadas[i]??0} onChange={e=>{const copia=camadas.slice();copia[i]=+e.target.value;opor(copia);}}/></label>)}
      <button onClick={()=>{ampliar(100);ajustar(100);opor([]);}}>Restaurar vista</button>
    </div>
    <div className="ft-rolar">
      <div className="ft-vista" style={{width:zoom+"%"}}>
        <img width={960} height={720} decoding="async" loading="lazy" src={vista.src} alt={vista.alt} draggable={false} tabIndex={0} role="button"
          aria-label={vista.alt+". Use as setas e Enter para marcar."}
          style={{filter:"brightness("+ganho+"%)"}}
          onLoad={e=>{dimensionar({x:e.currentTarget.naturalWidth,y:e.currentTarget.naturalHeight});carregar("ok");}} onError={()=>carregar("erro")}
          onClick={e=>{
            if(imagem!=="ok")return;
            const img=e.currentTarget,r=img.getBoundingClientRect();
            mover(undefined);
            adicionar({x:(e.clientX-r.left)*img.naturalWidth/r.width,y:(e.clientY-r.top)*img.naturalHeight/r.height});
          }}
          onKeyDown={e=>{
            if(imagem!=="ok"||!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Enter"," "].includes(e.key))return;
            e.preventDefault();
            const {naturalWidth:w,naturalHeight:h}=e.currentTarget;
            const p=cursor??{x:w/2,y:h/2}, passo=e.shiftKey?10:1;
            if(e.key==="Enter"||e.key===" "){adicionar(p);return;}
            mover({x:Math.max(0,Math.min(w,p.x+passo*(Number(e.key==="ArrowRight")-Number(e.key==="ArrowLeft")))),
              y:Math.max(0,Math.min(h,p.y+passo*(Number(e.key==="ArrowDown")-Number(e.key==="ArrowUp"))))});
          }}/>
        {vista.camadas?.map((c,i)=>(camadas[i]??0)>0 && <img width={960} height={720} decoding="async" loading="lazy" key={i} className="ft-sobre" src={c.src} alt={c.nome}
          style={{opacity:camadas[i]/100}} onError={()=>avisar("Camada indisponível.")}/>)}
        {imagem==="ok" && <Marcas grupos={[...ativas.map(m=>m.pontos),pontos]} cursor={cursor} tamanho={tamanho}/>}
      </div>
    </div>
    {imagem==="erro" && <p role="alert">Imagem indisponível.</p>}
    <p>Setas movem o cursor. Shift acelera. Enter marca. Esc cancela. Ctrl ou Cmd + Z desfaz. Shift + Ctrl ou Cmd + Z refaz. {cursor && coordenadas(cursor)}</p>
    <div className="ft-barra">
      <button disabled={!h.posicao&&!pontos.length} onClick={desfazer}>Desfazer</button>
      <button disabled={h.posicao===h.lista.length||!!pontos.length} onClick={()=>ir(h.posicao+1)}>Refazer</button>
      <button disabled={!pontos.length} onClick={cancelar}>Cancelar pontos</button>
      <button disabled={!h.posicao} onClick={()=>ir(0)}>Limpar medições</button>
      {imagem==="ok" && <a download href={vista.src}>Baixar imagem original</a>}
      <button disabled={!ativas.length} onClick={()=>baixar(relatorio)}>Exportar relatório</button>
    </div>
    <h3>Histórico de medições</h3>
    {falha && <p role="alert">Não foi possível salvar neste dispositivo.</p>}
    {!linhas.length && <p>Sem medições ativas. Calibre a imagem para usar milímetros.</p>}
    <ol aria-live="polite">{h.lista.map((m,i)=><li key={i}>{linhas[i]??m.modo+" (desfeita)"} <button onClick={()=>ir(i+1)}>Voltar à etapa {i+1}</button></li>)}</ol>
  </section>;
}

function Marcas({grupos,cursor,tamanho}:{grupos:Ponto[][];cursor?:Ponto;tamanho:Ponto}){
  return <>{[...grupos,cursor?[cursor]:[]].map((grupo,i)=>grupo.map((p,j)=>
    <mark key={i+"-"+j} style={{left:100*p.x/tamanho.x+"%",top:100*p.y/tamanho.y+"%"}}>
      {i===grupos.length?"+":(i+1)+String.fromCharCode(65+j)}
    </mark>))}</>;
}
