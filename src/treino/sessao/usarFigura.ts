import {useCallback,useEffect,useState} from "react";
import {figuraDaEquipe,figuraNoAparelho} from "../acervoPrivado";

type Estado={origem:string|null;src:string|null;falhou:boolean};

/**
 * O endereço que o navegador consegue abrir para uma figura do acervo. As figuras protegidas não existem no site:
 * saem do acervo já aberto e viram um endereço temporário, que vale enquanto o componente estiver na tela.
 */
export function usarFigura(origem:string|null|undefined,tentativa=0){
  const alvo=origem||null;
  const protegida=!!alvo&&figuraDaEquipe(alvo);
  const [estado,definir]=useState<Estado>({origem:null,src:null,falhou:false});
  const [reserva,pedirReserva]=useState<string|null>(null);
  const local=protegida||reserva===alvo;
  useEffect(()=>{
    if(!alvo||!local)return;
    let ativo=true,criado:string|null=null;
    definir({origem:alvo,src:null,falhou:false});
    figuraNoAparelho(alvo).then(src=>{
      if(!ativo){if(src)URL.revokeObjectURL(src);return}
      criado=src;definir({origem:alvo,src,falhou:!src});
    }).catch(()=>{if(ativo)definir({origem:alvo,src:null,falhou:true})});
    return ()=>{ativo=false;if(criado)URL.revokeObjectURL(criado)};
  },[alvo,local,tentativa]);
  const atual=estado.origem===alvo?estado:null;
  // O endereço comum falhou: tenta uma vez a cópia deste aparelho.
  const aoFalhar=useCallback(()=>{
    if(!alvo)return;
    if(local)definir({origem:alvo,src:null,falhou:true});else pedirReserva(alvo);
  },[alvo,local]);
  return {src:local?atual?.src??null:alvo,falhou:local&&!!atual?.falhou,aoFalhar};
}
