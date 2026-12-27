import {useEffect,useRef,useState} from "react"
import {createPortal} from "react-dom"
import {chaveDados,chaveSessao,gravar,ler,lerDados} from "../../treino/historico"
import {chaveConquistas,lerGuardado,usarAlbum,NIVEIS,type Item} from "../../treino/conquistas/album"
import {Medalha} from "../../treino/conquistas/Medalha"
import type {Dados,Questao} from "../../treino/tipos"
import {chaveDoDia} from "../../util/dia"
import {aoMudarFlashcards} from "../../flashcards/progresso"
import {contexto,DURACAO,limites,lote,proxima,registrar,VALIDADE} from "./avisos"
import expectativa from "../../arte/banco/pensa-verde.webp"
import "./estilo.css"

type Aviso={item:Item;ganha:boolean;texto:string}
type Espera={antes:Item[];id:number;em:number;ctx:string}
const contextoAtual=()=>contexto(location.hash,chaveDoDia())
const chave=()=>chaveDados+":metas:v1"
const chaveOpcao=()=>chaveDados+":avisar-metas:v1"
const metasLigadas=()=>ler(chaveOpcao(),true)
const memoria=()=>limites(ler(chave(),null))
const fila=()=>lerGuardado(ler(chaveConquistas,null))
function livre(){
  if(document.visibilityState!=="visible"||document.activeElement?.matches("input,textarea,select,[contenteditable=true]")||
    document.querySelector('dialog[open],[role=dialog][aria-modal=true],.aviso-cookies,.ped-simulado'))return false
  const [pagina,id]=location.hash.replace(/^#\/?/,"").split("?")[0].split("/")
  if(["admin","conta","planos","emails","termos","contato","simulado-nacional","cripta","condicoes-assinatura"].includes(pagina)||pagina==="flashcards"&&id)return false
  if(pagina==="questao")return !!document.querySelector(".ped-resultado")
  if(id&&(pagina==="sessao"||pagina==="treinar"&&!["provas","historico"].includes(id))){
    const s=ler<{fim:boolean;limite:number;assinatura:string}|null>(chaveSessao(pagina==="sessao"?id:"prova-"+id),null)
    return !!s&&(s.fim||(!s.limite&&!s.assinatura?.startsWith("simulado:")&&!!document.querySelector(".ped-resultado")))
  }
  return true
}

export function AvisosConquistas({dados,questoes}:{dados:Dados;questoes:Questao[]}){
  const {emblemas,avisos}=usarAlbum(dados,questoes)
  const [aviso,mostrar]=useState<Aviso>(),[saindo,sair]=useState(false)
  const atuais=useRef(emblemas),anterior=useRef(emblemas),espera=useRef<Espera>()
  const acoes=useRef(memoria().acoes),dispensar=useRef(()=>{})
  atuais.current=emblemas
  useEffect(()=>{
    const antes=anterior.current
    anterior.current=emblemas
    if(!avisos||!metasLigadas()){espera.current=undefined;return}
    if(!emblemas.some(e=>antes.some(a=>a.id===e.id&&a.valor!==e.valor)))return
    const ctx=contextoAtual(),agora=Date.now()
    const meta=proxima(antes,emblemas,memoria(),ctx,agora,++acoes.current)
    if(meta)espera.current={antes,id:meta.item.id,ctx,em:agora}
  },[emblemas,avisos])
  useEffect(()=>{
    if(!avisos){mostrar(undefined);return}
    let vivo=true,fim=0,ultimo=0,ocupado=false,pedindo=false
    const apagar=()=>{clearTimeout(fim);ocupado=false;mostrar(undefined);sair(false)}
    const fechar=()=>{
      clearTimeout(fim);sair(true)
      fim=window.setTimeout(apagar,window.matchMedia?.("(prefers-reduced-motion: reduce)").matches?0:250)
    }
    dispensar.current=fechar
    const exibir=(a:Aviso)=>{
      espera.current=undefined;ultimo=Date.now();ocupado=true;mostrar(a);sair(false)
      fim=window.setTimeout(fechar,DURACAO)
    }
    function escolher(){
      if(!vivo||ocupado||!livre())return
      const g=fila()
      if(!g?.avisos)return
      const ganhas=lote(atuais.current,g.pendentes)
      if(ganhas.length){
        const item=ganhas[0],n=ganhas.length-1
        gravar(chaveConquistas,{...g,pendentes:g.pendentes.filter(id=>!ganhas.some(e=>e.id===id))})
        exibir({item,ganha:true,texto:item.descricao+(n?" E mais "+n+(n===1?" conquista.":" conquistas."):"")})
        return
      }
      const m=espera.current
      if(!m||g.pendentes.length||!metasLigadas())return
      espera.current=undefined
      const agora=Date.now(),l=memoria()
      if(m.ctx!==contextoAtual()||agora-m.em>=VALIDADE)return
      const meta=proxima(m.antes,atuais.current,l,m.ctx,agora,acoes.current)
      if(!meta||meta.item.id!==m.id)return
      gravar(chave(),registrar(l,m.ctx,m.id,agora,acoes.current))
      exibir({...meta,ganha:false})
    }
    async function passo(){
      if(ocupado){if(!livre()||!fila()?.avisos)apagar();return}
      if(pedindo||Date.now()-ultimo<3500||!livre()||(!espera.current&&!fila()?.pendentes.length))return
      pedindo=true
      try{
        if(navigator.locks?.request)await navigator.locks.request(chave(),{ifAvailable:true},trava=>{if(trava)escolher()})
        else escolher()
      }catch{escolher()}finally{pedindo=false}
    }
    const mudar=()=>{espera.current=undefined;apagar()}
    const ocultar=()=>{if(document.hidden)apagar()}
    const t=window.setInterval(passo,900)
    window.addEventListener("hashchange",mudar);document.addEventListener("visibilitychange",ocultar)
    return ()=>{vivo=false;clearInterval(t);clearTimeout(fim);window.removeEventListener("hashchange",mudar);document.removeEventListener("visibilitychange",ocultar)}
  },[avisos])
  return createPortal(<div role="status" aria-live="polite" aria-atomic="true">
    {aviso&&<aside className="ox-aviso" data-saindo={saindo} data-ganha={aviso.ganha}>
      <button aria-label="Dispensar aviso de conquista" onClick={()=>dispensar.current()}>×</button>
      {aviso.ganha?<Medalha id={aviso.item.id} tamanho={72}/>:<img decoding="async" loading="lazy" src={expectativa} alt="" width="72" height="72"/>}
      <small>{aviso.ganha?"Conquista desbloqueada":"Próxima conquista"} · {NIVEIS[aviso.item.nivel]}</small>
      <p><strong>{aviso.item.nome}</strong></p><p>{aviso.texto}</p>
      {!aviso.ganha&&<><span>{aviso.item.valor} de {aviso.item.meta}</span><progress aria-label={aviso.item.nome} value={aviso.item.valor} max={aviso.item.meta}/></>}
      <a href={"#/conquistas/"+aviso.item.id} onClick={()=>dispensar.current()}>Ver conquista</a>
    </aside>}
  </div>,document.body)
}

// Fora do treino, observa apenas as duas fontes de avanço dessas páginas.
export function AvisosExtras(){
  const [questoes,listar]=useState<Questao[]>(),[dados,atualizar]=useState(lerDados)
  useEffect(()=>{
    let vivo=true
    void import("../../treino/acervo").then(m=>m.indicadores()).then(q=>{if(vivo)listar(q)}).catch(()=>{})
    const parar=aoMudarFlashcards(()=>atualizar(lerDados()))
    const livros="anestesio:livros:lidos"
    const assinatura=()=>JSON.stringify(ler(livros,[]))
    let lidos=assinatura()
    const t=window.setInterval(()=>{
      const atual=assinatura()
      if(lidos!==atual){lidos=atual;atualizar(lerDados())}
    },900)
    return ()=>{vivo=false;parar();clearInterval(t)}
  },[])
  return questoes?<AvisosConquistas dados={dados} questoes={questoes}/>:null
}

export function OpcaoMetas({avisos}:{avisos:boolean}){
  const [ligadas,definir]=useState(metasLigadas),[erro,falhar]=useState(false)
  return <div className="ox-sala">
    <button type="button" aria-pressed={avisos&&ligadas} disabled={!avisos} onClick={()=>{
      const ok=gravar(chaveOpcao(),!ligadas)
      falhar(!ok)
      if(ok)definir(!ligadas)
    }}>Avisos de metas próximas {avisos&&ligadas?"ativados":"desativados"}</button>
    {erro&&<p role="alert">Não foi possível salvar a preferência.</p>}
  </div>
}
