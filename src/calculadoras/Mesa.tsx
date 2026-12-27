import {useState} from "react";
import {numero,type Resultado,type Valores} from "../../nucleo/tipos";
import {Grafico} from "./Grafico";
import {Viagem,Seringa} from "./Instrumentos";

type Ponto={x:number;y:number};

export default function Mesa({resultado,ajustar}:{resultado:Resultado;ajustar:(dados:Valores)=>void}){
  const [pontos,guardar]=useState<Ponto[]>([]);
  const [percentual,mudar]=useState(50);
  const {grafico:g,fluxo}=resultado;
  const atual=g&&{x:g.x,y:g.y};
  return <section className="calc-mesa" aria-label="Mesa interativa">
    {g&&atual&&<>
      <Grafico titulo="Comparação" eixo="x" unidade="y" min={g.min} max={g.max} foco={g.x}
        pontos={[...pontos.filter(p=>p.x!==g.x),atual]} legendas={g.curvas} ler={g.ler} exportar
        ajustarMedida={y=>ajustar({y:Math.min(400,y)})}/>
      <button onClick={()=>guardar([...pontos.filter(p=>p.x!==g.x),atual].sort((a,b)=>a.x-b.x))}>Guardar ponto</button>
      {pontos.length>0&&<>
        <Viagem marcas={pontos.map(p=>numero(p.x)+", "+numero(p.y))} atual={pontos.findIndex(p=>p.x===g.x&&p.y===g.y)}
          selecionar={i=>ajustar({...pontos[i]})}/>
        {pontos.map(p=><div key={p.x}><button onClick={()=>ajustar({...p})}>Editar ({numero(p.x)}, {numero(p.y)})</button>
          <button onClick={()=>guardar(pontos.filter(item=>item!==p))}>Excluir ponto</button></div>)}
      </>}
    </>}
    {fluxo&&<>
      <h2>Fluxo ao longo do tempo</h2>
      <label>Tempo decorrido em minutos: {numero(fluxo.minutos*percentual/100)}
        <input type="range" min="0" max="100" value={percentual} onChange={e=>mudar(+e.target.value)}/>
      </label>
      <progress value={percentual} max="100" aria-label="Volume distribuído"/>
      <p>Distribuído: {numero(fluxo.volume*percentual/100,3)} mL</p>
      <Seringa volume={numero(fluxo.volume*percentual/100,3)+" mL"}/>
      <p>Restante: {numero(fluxo.volume*(100-percentual)/100,3)} mL</p>
    </>}
  </section>;
}
