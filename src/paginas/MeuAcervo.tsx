import {EsperaDaRota} from "../componentes/EsperaTurma";
import {guardarVoltar,rotaAtual} from "../treino/passagem";
import {questoesComConta,usarSituacao} from "../treino/situacaoConta";
import {GRATIS,LIMITES} from "../treino/cota";
import {ARQUIVO_ACERVO} from "../marca";
import {useRef,useState} from "react";
import {ArrowRight,FolderOpen,LockKeyhole,Trash2} from "lucide-react";
import {acervoPrivado,instalarAcervo,removerAcervo} from "../treino/acervoPrivado";
import {Animado} from "../componentes/Animado";
import "./MeuAcervo.css";

const n=(x:number)=>x.toLocaleString("pt-BR");
/** Onde a pessoa abre o arquivo das provas. Serve à página própria e ao Treinar quando o site está sem questões. */
export function MeuAcervo({embutido=false}:{embutido?:boolean}){
  const [atual,definir]=useState(acervoPrivado),[feito,andar]=useState<[number,number]|null>(null),[erro,avisar]=useState("");
  const entrada=useRef<HTMLInputElement>(null);
  const situacao=usarSituacao();
  const Titulo=embutido?"h2":"h1";
  async function abrir(arquivo?:File){
    if(!arquivo)return;
    avisar("");andar([0,1]);
    try{definir(await instalarAcervo(arquivo,(a,b)=>andar([a,b])));if(embutido)location.reload()}
    catch(e){avisar((e as Error).message);definir(acervoPrivado())}
    finally{andar(null);if(entrada.current)entrada.current.value=""}
  }
  async function remover(){
    if(!confirm("Tirar as provas deste navegador? Suas respostas e anotações continuam guardadas."))return;
    await removerAcervo();definir(null);
  }
  if(situacao==="conferindo")return <EsperaDaRota rota={["treinar"]}/>;
  if(questoesComConta()&&situacao==="visitante")return <section className="meu-acervo">
    <div className="meu-acervo__texto">
      <Titulo>Crie sua conta para abrir as questões</Titulo>
      <p>{LIMITES?`A conta grátis responde ${GRATIS.questao} questões a cada 24 horas. As provas inteiras fazem parte do plano.`:"As provas da SBA e de concursos ficam disponíveis para quem tem cadastro."}</p>
      <div className="meu-acervo__acoes">
        <a className="mesa-botao" href="#/conta/criar" onClick={()=>guardarVoltar({rota:rotaAtual()})}>Criar conta<ArrowRight size={16} aria-hidden="true"/></a>
        <a className="mesa-link" href="#/conta" onClick={()=>guardarVoltar({rota:rotaAtual()})}>Já tenho conta</a>
      </div>
    </div>
    <div className="meu-acervo__banco" aria-hidden="true"><Animado personagem="azul" acao="aceno" tamanho={150}/></div>
  </section>;
  return <section className="meu-acervo">
    <div className="meu-acervo__texto">
      <Titulo>{atual?"Seu acervo está neste aparelho":"Abra o seu acervo de provas"}</Titulo>
      {atual?<p>{n(atual.total)} questões de {n(atual.provas)} provas, abertas em {new Date(atual.quando).toLocaleDateString("pt-BR")}. Funcionam também sem internet.</p>
        :<p>O site não publica as provas. Escolha o arquivo <b>{ARQUIVO_ACERVO}</b> uma vez em cada aparelho para treinar com elas.</p>}
      <p className="meu-acervo__privado"><LockKeyhole aria-hidden="true"/>O arquivo é lido aqui no navegador e não é enviado para nenhum servidor.</p>
      <div className="meu-acervo__acoes">
        {atual&&<a className="mesa-botao" href="#/treinar" onClick={()=>setTimeout(()=>location.reload())}>Treinar agora<ArrowRight size={16} aria-hidden="true"/></a>}
        <button type="button" className={atual?"mesa-link":"mesa-botao"} disabled={!!feito} onClick={()=>entrada.current?.click()}><FolderOpen size={18} aria-hidden="true"/>{atual?"Trocar por outro arquivo":"Escolher o arquivo"}</button>
        {atual&&<button type="button" className="mesa-link" disabled={!!feito} onClick={()=>void remover()}><Trash2 size={16} aria-hidden="true"/>Tirar deste aparelho</button>}
      </div>
      <input ref={entrada} type="file" accept=".anestesio" hidden aria-label="Arquivo do acervo" onChange={e=>void abrir(e.target.files?.[0])}/>
      {feito&&<p role="status">Guardando as provas <progress max={feito[1]} value={feito[0]}/> {Math.round(100*feito[0]/feito[1])}%</p>}
      {erro&&<p role="alert" className="meu-acervo__erro">{erro}</p>}
    </div>
    <div className="meu-acervo__banco" aria-hidden="true"><Animado personagem="azul" acao={atual?"comemora":"aceno"} tamanho={150}/></div>
  </section>;
}
export default function PaginaAcervo(){return <MeuAcervo/>}
