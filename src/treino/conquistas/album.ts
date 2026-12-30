import {useEffect,useMemo,useState} from "react";
import {chaveDoDia,msAteAmanha} from "../../util/dia";
import {chaveSessao,chaveSessoes,ler,gravar,rodadas,type Rodada} from "../historico";
import {roteiro} from "../plano/roteiro";
import {chaveRitmo,lerPlano,planoMontado} from "../ritmo";
import type {Estado} from "../sessao/motor";
import {chaveFlashcards,lerProgresso} from "../../flashcards/progresso";
import type {Dados,Questao} from "../tipos";
import {calcular,type Emblema,type SessaoLocal} from "./motor";

/** Famílias do armário, na ordem em que aparecem. Cada emblema ilustrado pertence a uma só. */
export const FAMILIAS=[
  {id:"passos",titulo:"Primeiros passos",ids:[1,3,13,21,23,92,94]},
  {id:"constancia",titulo:"Constância",ids:[27,2,38,28,63,14,62,36,39,15,16,77,78,79]},
  {id:"sessoes",titulo:"Questões e sessões",ids:[4,65,25,26,72,48,33,71,41,70,44,67,29,64,11,9,12,69,34,66,22,91,90,96,80]},
  {id:"revisao",titulo:"Revisão",ids:[6,40,30,68,46,45,10,17,42,32,61,93]},
  {id:"areas",titulo:"Áreas do acervo",ids:[37,19,24,43,35,8,20]},
  {id:"temas",titulo:"Grandes temas",ids:[49,50,51,52,53,54,55,56,57,58,95]},
  {id:"biblioteca",titulo:"Biblioteca",ids:[5,7,31,60,18,47,59]},
  {id:"plantao",titulo:"Plantão",ids:[74,75,76,73]},
  {id:"provas",titulo:"Provas e bancas",ids:[81,82,83,84,85,86,87,88,89]}
] as const;
export type Nivel="comum"|"raro"|"lendario";
export const NIVEIS:Record<Nivel,string>={comum:"Comum",raro:"Raro",lendario:"Lendário"};
const RAROS=new Set([2,4,8,12,14,24,25,29,30,31,33,34,38,41,42,43,44,46,47,49,50,51,52,53,54,55,56,57,58,61,62,65,69,70,73,74,75,76,78,82,84,85,86,87,88,89,90,92,94,95]),LENDARIOS=new Set([20,26,28,35,36,45,48,59,60,63,64,66,67,68,71,72,79,80,83,91,93,96]);
/** Secretos: só mostram a arte e a regra depois de conquistados. */
const SECRETOS=new Set([15,16,17,39]);
export const VITRINE_MAXIMO=3;
export const chaveVitrine="anestesio:vitrine:v1";

export type Item=Emblema & {familia:string;nivel:Nivel;secreta:boolean;em:number|null};
export const nivelDe=(id:number):Nivel=>LENDARIOS.has(id)?"lendario":RAROS.has(id)?"raro":"comum";
const peso={comum:1,raro:2,lendario:3};

/**
 * O que já foi conquistado fica guardado para sempre neste aparelho, mesmo que a sessão que
 * deu o emblema saia da lista das 30 últimas. `ganhas` guarda quando (0 = antes deste registro).
 */
export const chaveConquistas="anestesio:conquistas:v1";
export type Guardado={ganhas:Record<string,number>;pendentes:number[];avisos:boolean};
export function lerAlbum(valor:unknown):Guardado|null{
  const g=valor as Partial<Guardado>|null;
  if(!g||typeof g.ganhas!=="object"||!g.ganhas||Array.isArray(g.ganhas))return null;
  const ganhas=Object.fromEntries(Object.entries(g.ganhas).filter(([id,em])=>/^\d+$/.test(id)&&Number.isFinite(em)));
  return {ganhas,avisos:g.avisos!==false,
    pendentes:Array.isArray(g.pendentes)?g.pendentes.filter(id=>Number.isInteger(id)&&String(id) in ganhas):[]};
}
/**
 * O ranking (Perfil.tsx) lê por aqui. O servidor só aceita emblemas até este número: os de cima ficam no armário,
 * mas não vão para o lado do apelido. Subir junto com a migração 20261230130000 e o filtro de ranking/api.ts.
 */
export const ULTIMO_NO_RANKING=72;
export function lerGuardado(valor:unknown):Guardado|null{
  const g=lerAlbum(valor);
  return g&&{...g,pendentes:g.pendentes.filter(id=>id<=ULTIMO_NO_RANKING),
    ganhas:Object.fromEntries(Object.entries(g.ganhas).filter(([id])=>Number(id)<=ULTIMO_NO_RANKING))};
}
/** A primeira leitura importa o passado em silêncio. Depois, cada emblema novo entra na fila de avisos uma vez. */
export function reconciliar(guardado:Guardado|null,ganhos:number[],agora:number):Guardado{
  if(!guardado)return {ganhas:Object.fromEntries(ganhos.map(id=>[id,0])),pendentes:[],avisos:true};
  const novos=ganhos.filter(id=>!(String(id) in guardado.ganhas));
  if(!novos.length)return guardado;
  return {...guardado,ganhas:{...guardado.ganhas,...Object.fromEntries(novos.map(id=>[id,agora]))},
    pendentes:guardado.avisos?[...new Set([...guardado.pendentes,...novos])]:[]};
}
/** O mais raro primeiro: um aviso só agrupa desbloqueios simultâneos. */
export const ordenarPendentes=(ids:number[])=>[...ids].sort((a,b)=>peso[nivelDe(b)]-peso[nivelDe(a)]||a-b);

export function sessoesLocais(questoes:Questao[]){
  const ids=new Set(questoes.map(q=>q.id));
  const provas=new Map<string,Rodada>();
  for(const {id,prova} of questoes){
    if(!provas.has(prova.id)) provas.set(prova.id,{chave:"prova-"+prova.id,inicio:0,modo:"treino",titulo:prova.nome,ids:[]});
    provas.get(prova.id)!.ids.push(id);
  }
  const salvas=rodadas();
  const sessoes=(Array.isArray(salvas)?salvas:[]).filter(r=>r&&Array.isArray(r.ids)&&r.ids.length&&r.ids.every(id=>ids.has(id)));
  const abrir=(rodada:Rodada):SessaoLocal=>({rodada,estado:ler<Estado|null>(chaveSessao(rodada.chave),null)});
  const historico=sessoes.map(abrir);
  const pendente=[...historico,...Array.from(provas.values(),abrir)]
    .filter(({estado:e,rodada:r})=>e&&!e.fim&&e.itens&&e.assinatura===r.modo+":"+r.ids.join("|")&&r.ids[e.pos])
    .sort((a,b)=>b.estado!.inicio-a.estado!.inicio)[0];
  return {historico,pendente};
}

function montar(dados:Dados,questoes:Questao[],agora:number){
  const {historico,pendente}=sessoesLocais(questoes);
  const plano=roteiro(questoes,dados,lerPlano(),agora);
  const lidos=ler<string[]>("anestesio:livros:lidos",[]);
  const bruto=calcular(dados,questoes,historico,agora,planoMontado(),
    {lidos:Array.isArray(lidos)?new Set(lidos).size:0,cartoes:Object.values(lerProgresso().cartoes).filter(f=>f.r).length,banco:{vistos:plano.total-plano.pendentes,total:plano.total}});
  return {...bruto,plano,pendente,historico};
}
type Base=ReturnType<typeof montar> & {agora:number};
let ultimo:{dados:Dados;questoes:Questao[];dia:string;marca:string;valor:Base}|undefined;

/** O álbum completo do aluno: emblemas (com o que já ficou guardado), sequência, números e plano. */
export function usarAlbum(dados:Dados,questoes:Questao[]){
  const [agora,atualizar]=useState(Date.now);
  useEffect(()=>{
    const recarregar=()=>atualizar(Date.now());
    const timer=setTimeout(recarregar,msAteAmanha(agora)+100);
    window.addEventListener("storage",recarregar);
    window.addEventListener("focus",recarregar);
    return ()=>{clearTimeout(timer);window.removeEventListener("storage",recarregar);window.removeEventListener("focus",recarregar)};
  },[agora]);
  const base=useMemo(():Base=>{
    // A página e o aviso de conquista pedem a mesma conta: uma vez por mudança de dados.
    // Respostas dadas depois que a tela abriu também contam: o relógio é o de agora, não o da abertura.
    const instante=Math.max(agora,Date.now());
    const dia=chaveDoDia(instante),marca=localStorage.getItem(chaveRitmo)+"|"+localStorage.getItem("anestesio:livros:lidos")+"|"+localStorage.getItem(chaveSessoes)+"|"+localStorage.getItem(chaveFlashcards());
    if(ultimo&&ultimo.dados===dados&&ultimo.questoes===questoes&&ultimo.dia===dia&&ultimo.marca===marca&&instante-ultimo.valor.agora<60000)return ultimo.valor;
    const valor={...montar(dados,questoes,instante),agora:instante};
    ultimo={dados,questoes,dia,marca,valor};
    return valor;
  },[agora,dados,questoes]);
  const [guardado,guardar]=useState(()=>lerAlbum(ler(chaveConquistas,null)));
  useEffect(()=>{
    const atual=lerAlbum(ler(chaveConquistas,null));
    const novo=reconciliar(atual,base.emblemas.filter(e=>e.ganhou).map(e=>e.id),Date.now());
    if(novo!==atual)gravar(chaveConquistas,novo);
    guardar(novo);
  },[base]);
  const emblemas:Item[]=useMemo(()=>base.emblemas.map(e=>{
    const em=guardado?.ganhas[e.id];
    const ganhou=!e.emBreve&&(e.ganhou||em!==undefined);
    return {...e,ganhou,valor:ganhou?Math.max(e.valor,e.meta):e.valor,em:ganhou?em||null:null,
      familia:FAMILIAS.find(f=>(f.ids as readonly number[]).includes(e.id))?.id??"passos",nivel:nivelDe(e.id),secreta:SECRETOS.has(e.id)};
  }),[base,guardado]);
  return {...base,emblemas,avisos:guardado?.avisos!==false,recarregar:()=>atualizar(Date.now()),
    ligarAvisos(ligado:boolean){
      const atual=lerAlbum(ler(chaveConquistas,null))??reconciliar(null,[],0);
      const novo={...atual,avisos:ligado,pendentes:ligado?atual.pendentes:[]};
      gravar(chaveConquistas,novo);guardar(novo);
    }};
}
export type Album=ReturnType<typeof usarAlbum>;

/** A vitrine: até três emblemas conquistados, escolhidos pelo aluno (mesma chave de antes). */
export function usarVitrine(emblemas:Item[]){
  const [pins,fixar]=useState(()=>{const p=ler<number[]>(chaveVitrine,[]);return Array.isArray(p)?p.filter(Number.isInteger).slice(0,VITRINE_MAXIMO):[]});
  const [falha,avisar]=useState(false);
  const ganhos=new Set(emblemas.filter(e=>e.ganhou).map(e=>e.id));
  return {vitrine:pins.filter(id=>ganhos.has(id)),falha,
    salvar(ids:number[]){const novos=ids.slice(0,VITRINE_MAXIMO);fixar(novos);avisar(!gravar(chaveVitrine,novos))}};
}

/** O próximo emblema a buscar: o que falta menos, fora os secretos e os em preparo. */
export function proximoEmblema(emblemas:Item[]){
  return emblemas.filter(e=>!e.ganhou&&!e.secreta&&!e.emBreve).sort((a,b)=>b.valor/b.meta-a.valor/a.meta||a.meta-b.meta)[0];
}

/** Há uma questão aberta na tela? Enquanto houver, nenhum aviso aparece. */
export function emQuestao(hash:string){
  const [pagina,id]=hash.replace(/^#\/?/,"").split("?")[0].split("/");
  const chave=pagina==="sessao"&&id?id:pagina==="treinar"&&id&&!["provas","historico"].includes(id)?"prova-"+id:"";
  if(!chave)return false;
  return ler<Estado|null>(chaveSessao(decodeURIComponent(chave)),null)?.fim!==true;
}
