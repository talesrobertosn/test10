import {useState} from "react";

// Cada tela é remontada ao trocar a chave da ficha ou da vista.
export function useMemoria<T>(id:string, inicial:T, valido:(v:unknown)=>v is T) {
  const chave="anestesio:ferramentas:"+id;
  const [falha,avisar]=useState(false);
  const [valor,definir]=useState(()=>{
    try {
      const dado:unknown=JSON.parse(localStorage.getItem(chave)??"null");
      if(valido(dado))return dado;
    } catch { /* A sessão funciona sem armazenamento. */ }
    return inicial;
  });
  function salvar(novo:T) {
    definir(novo);
    try { localStorage.setItem(chave,JSON.stringify(novo)); avisar(false); }
    catch { avisar(true); }
  }
  return [valor,salvar,falha] as const;
}

export const listaTexto=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(x=>typeof x==="string");
