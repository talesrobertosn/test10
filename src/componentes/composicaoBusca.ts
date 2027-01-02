import type {KeyboardEvent} from "react";

// Alguns métodos de entrada ainda enviam 229 ao encerrar a composição.
export function compondoBusca(e:KeyboardEvent<HTMLInputElement>){
  if(!e.nativeEvent.isComposing && e.nativeEvent.keyCode!==229)return false;
  if(e.key==="Escape"){
    // Preserva o prefixo do campo de busca e mantém o diálogo aberto.
    e.preventDefault();
    e.stopPropagation();
  }
  return true;
}
