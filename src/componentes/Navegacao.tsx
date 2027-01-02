import {rotaDoEndereco} from "../rota";
import { Fragment, useEffect, useRef, useState } from "react";
import { Award, BookOpen, CalendarCheck, CalendarDays, ChartColumn, ChevronDown, CirclePlay, FileText, Heart, House, Layers, Pencil, Search, Target, TrendingUp, Trophy, type LucideIcon } from "lucide-react";
import rostoBanco from "../arte/turma/retrato-verde.webp";
import {lazy,Suspense} from "react";
import {registrarVisita} from "./portal/recentes";
import {RecuperarPagina} from "./RecuperarPagina";
import { LINKS, LINKS_CELULAR, TRILHO, TRILHO_MAIS, estaEm, href } from "./portal/rotas";
import { Personagem } from "./Personagem";
import { useTurma } from "./Turma";
import "./navegacao.css";
import "./menuLateral.css";

const ICONE_TRILHO:Record<string,LucideIcon>={"/":House,"/treinar":Pencil,"/temas":TrendingUp,"/provas":FileText,"/revisao":CalendarCheck,"/erros":Target,"/resumos":BookOpen,
  "/cronograma":CalendarDays,"/desempenho":ChartColumn,"/ranking":Trophy,"/simulado-nacional":Award,"/shorts":CirclePlay,"/favoritas":Heart,"/flashcards":Layers};
const noTrilho=(destino:string)=>{const I=ICONE_TRILHO[destino];return I?<I size={18} strokeWidth={1.75} aria-hidden="true"/>:null};

const carregarMenu=()=>import("./portal/Portal");
const MenuModal=lazy(()=>carregarMenu().then(m=>({default:m.MenuModal})));
// Como no Orto, adiantar o menu quando o navegador estiver livre.
if(typeof window!=="undefined"){
  const adiantar=()=>{void carregarMenu().catch(()=>undefined)};
  if(window.requestIdleCallback) window.requestIdleCallback(adiantar,{timeout:6000});
  else window.setTimeout(adiantar,4000);
}

function MenuIndisponivel({fechar}:{fechar:()=>void}){
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const caixa=ref.current!;
    caixa.showModal();
    return ()=>caixa.close();
  },[]);
  return <dialog ref={ref} aria-labelledby="menu-falhou" onCancel={fechar} style={{maxWidth:"min(90vw,26rem)",border:0,borderRadius:20,padding:24}}>
    <h2 id="menu-falhou">O menu não carregou</h2>
    <p>Você pode continuar nesta página. Para tentar de novo, salve o que estiver fazendo e recarregue o site.</p>
    <button type="button" className="botao" onClick={fechar}>Continuar aqui</button>{" "}
    <button type="button" className="botao principal" onClick={()=>window.location.reload()}>Recarregar</button>
  </dialog>;
}

/**
 * Os destinos de cima (computador) e de baixo (celular, até 640 px), na ordem do projeto original: os principais ficam
 * sempre; os secundários saem quando a barra de cima aperta e continuam no Menu. O botão Menu abre o portal
 * (Ctrl + K abre já na busca). No item atual, quem acompanha o estudo aparece: em cima do link, no computador, e no
 * lugar do ícone, no celular.
 */
// Ordem da folha icones-barra.webp, da esquerda para a direita.
const casas = ["/","/treinar","/resumos","/ranking","/cronograma","/desempenho","/menu"];
function IconeBarra({destino}:{destino:string}){
  // A folha não tem o desenho dos temas nem o do ranking: entram ícones da mesma família usada nos botões do site.
  if(destino==="/temas") return <TrendingUp size={23} strokeWidth={2.4}/>;
  if(destino==="/ranking") return <Trophy size={22} strokeWidth={2.3}/>;
  const posicao=casas.indexOf(destino)*100/6+"% center";
  return <i className="navegacao-mobile__arte" style={{maskPosition:posicao,WebkitMaskPosition:posicao}}/>;
}

const lerCaminho = () => "/" + rotaDoEndereco().replace(/^#\/?/, "").replace(/\?.*$/, "").replace(/\/+$/, "");

const chaveMais = () => "anestesio:trilho-mais:" + (window.innerHeight >= 860 ? "alto" : "baixo");
/** "Mais" começa aberto quando a janela tem altura para tudo; depois vale a escolha da pessoa. */
function lerMais() {
  if (typeof window === "undefined") return false;
  try { const v = localStorage.getItem(chaveMais()); if (v) return v === "sim"; } catch { /* Segue pela altura. */ }
  return window.innerHeight >= 860;
}

export function Navegacao({ celular = false }: { atual?: string; celular?: boolean }) {
  const nav = useRef<HTMLElement>(null);
  const [menu, abrir] = useState<"busca" | "menu" | null>(null);
  const [mais, abrirMais] = useState(lerMais);
  useEffect(() => {
    if (celular) return;
    const altura = window.matchMedia("(min-height: 860px)");
    const ajustar = () => abrirMais(lerMais());
    altura.addEventListener("change", ajustar);
    return () => altura.removeEventListener("change", ajustar);
  }, [celular]);
  const { guia, pausa } = useTurma();
  const caminho = lerCaminho();
  // A altura da barra também posiciona as ações fixas de Treinar e Revisão.
  useEffect(() => {
    const barra = nav.current;
    if (!celular || !barra || typeof ResizeObserver === "undefined") return;
    const raiz = document.documentElement;
    const medir = () => {
      const altura = barra.clientHeight - parseFloat(getComputedStyle(barra).paddingBottom);
      if (altura > 0) raiz.style.setProperty("--altura-nav-mobile", Math.ceil(altura) + "px");
      else raiz.style.removeProperty("--altura-nav-mobile");
    };
    const observador = new ResizeObserver(medir);
    observador.observe(barra);
    return () => {
      observador.disconnect();
      raiz.style.removeProperty("--altura-nav-mobile");
    };
  }, [celular]);
  useEffect(() => {
    if (celular) return;
    registrarVisita();
    window.addEventListener("hashchange", registrarVisita);
    return () => window.removeEventListener("hashchange", registrarVisita);
  }, [celular]);
  // Ctrl+K / Cmd+K abre o menu já na busca, de qualquer página. Só a barra que está à vista responde.
  useEffect(() => {
    function atalho(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey) || e.altKey || e.key.toLowerCase() !== "k" || !nav.current?.offsetWidth || document.querySelector('dialog[open],[aria-modal="true"]')) return;
      e.preventDefault();
      abrir("busca");
    }
    window.addEventListener("keydown", atalho);
    return () => window.removeEventListener("keydown", atalho);
  }, []);
  const atual = (destino: string) => (estaEm(caminho, destino) ? "page" as const : undefined);
  const maisAberto = mais || TRILHO_MAIS.some(([destino]) => !!atual(destino));
  const alternarMais = (valor: boolean) => { abrirMais(valor); try { localStorage.setItem(chaveMais(), valor ? "sim" : "nao"); } catch { /* Sem armazenamento vale só nesta visita. */ } };
  const janela = menu && <RecuperarPagina alternativa={<MenuIndisponivel fechar={()=>abrir(null)}/>}><Suspense fallback={<span role="status">Abrindo menu…</span>}><MenuModal buscar={menu === "busca"} encerrar={() => abrir(null)} caminho={caminho} /></Suspense></RecuperarPagina>;

  if (celular) return <>
    <nav ref={nav} className="navegacao-mobile" aria-label="Navegação móvel">
      {LINKS_CELULAR.map((link) => {
        const aqui = atual(link.destino);
        return <a key={link.destino} href={href(link.destino)} aria-current={aqui}>
          <span className="navegacao-mobile__icone" aria-hidden="true">
            {aqui ? <Personagem quem={guia} tamanho={28} quieto={pausa} movimento="retrato" /> : <IconeBarra destino={link.destino}/>}
            {link.selo && !aqui && <i className="selo-beta selo-beta--ponto" />}
          </span>
          <span className="navegacao-mobile__rotulo">{link.curto ?? link.rotulo}</span>
          {link.selo && <span className="so-leitor">, {link.selo.toLowerCase()}</span>}
        </a>;
      })}
      <button type="button" className="navegacao-mobile__menu" onClick={() => abrir("menu")} aria-haspopup="dialog" aria-expanded={!!menu}>
        <span className="navegacao-mobile__icone" aria-hidden="true"><IconeBarra destino="/menu"/></span>
        <span className="navegacao-mobile__rotulo">Menu</span>
      </button>
    </nav>
    {janela}
  </>;

  return <>
    <nav ref={nav} className="cabecalho__nav cabecalho__nav-principal" aria-label="Principal">
      {LINKS.map((link) => {
        const aqui = atual(link.destino);
        return <a key={link.destino} className={"nav-link" + (link.secundario ? " nav-link--secundario" : "")} href={href(link.destino)} aria-current={aqui}>
          {aqui && <span className="nav-link__guia" data-rosto={guia} aria-hidden="true"><Personagem quem={guia} tamanho={27} quieto={pausa} movimento="retrato" /></span>}
          {link.curto ? <><span className="nav-link__longo">{link.rotulo}</span><span className="nav-link__curto" aria-hidden="true">{link.curto}</span></> : link.rotulo}
          {link.selo && <span className="selo-beta">{link.selo}</span>}
        </a>;
      })}
      <div className="trilho">
        {TRILHO.map(([destino, rotulo]) => <Fragment key={destino}>
          {destino === "/treinar" && <span className="trilho__grupo">Estudar</span>}
          {destino === "/cronograma" && <span className="trilho__grupo">Acompanhar</span>}
          <a className="nav-link" href={href(destino)} aria-current={atual(destino)}>{noTrilho(destino)}{rotulo}</a>
        </Fragment>)}
        <button type="button" className="nav-link trilho__mais" aria-expanded={maisAberto} aria-controls="trilho-mais" onClick={() => alternarMais(!maisAberto)}>Mais<ChevronDown size={17} aria-hidden="true"/></button>
        {maisAberto && <div id="trilho-mais" className="trilho__resto">
          {TRILHO_MAIS.map(([destino, rotulo]) => <a key={destino} className="nav-link" href={href(destino)} aria-current={atual(destino)}>{noTrilho(destino)}{rotulo}</a>)}
        </div>}
      </div>
      <button type="button" className="nav-link nav-link--menu" onClick={() => abrir("menu")} aria-haspopup="dialog" aria-expanded={!!menu} aria-keyshortcuts="Control+K" title="Menu (Ctrl + K)">
        <span className="nav-link--menu__disco" aria-hidden="true" style={{ backgroundImage: "url(" + rostoBanco + ")" }} /><Search className="nav-link--menu__lupa" size={17} aria-hidden="true"/><span className="nav-link--menu__curto">Menu</span><span className="nav-link--menu__longo">Buscar no menu</span><kbd aria-hidden="true">Ctrl K</kbd>
      </button>
    </nav>
    {janela}
  </>;
}
