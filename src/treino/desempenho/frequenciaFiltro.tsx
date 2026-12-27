import {useMemo,useState} from "react";
import {colecoes,colecoesDe,ehColecao,listaColecoes} from "../colecoes";
import {gravar,ler} from "../historico";
import type {Questao} from "../tipos";
import {daSba,chaveColecao as chave} from "./frequencia";


export function usarColecao(questoes:Questao[],persistir=true){
  const [salva,definir]=useState(()=>persistir?ler<string>(chave,""):"");
  const disponiveis=useMemo(()=>{
    const presentes=new Set(questoes.filter(q=>daSba(q)).flatMap(q=>colecoesDe(q.prova)));
    return listaColecoes.filter(c=>presentes.has(c));
  },[questoes]);
  const colecao=ehColecao(salva)&&disponiveis.includes(salva)?salva:undefined;
  const seletor=disponiveis.length>0&&<label>Coleção da SBA{" "}
    <select style={{minHeight:44,maxWidth:"100%"}} value={colecao??""} onChange={e=>{
      definir(e.target.value);
      if(persistir)gravar(chave,e.target.value);
    }}>
      <option value="">Todas as coleções</option>
      {disponiveis.map(c=><option key={c} value={c}>{colecoes[c]}</option>)}
    </select>
  </label>;
  return {colecao,seletor};
}
