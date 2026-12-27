import type {Dica} from "./falas";

/**
 * Dicas com fonte. A lista começa vazia de propósito: cada dica precisa recontar um flashcard publicado e revisado
 * (`id` é o cartão, `baralho` o arquivo em flashcards/, `resumo` o resumo publicado e `fonte` a do cartão, sem mudar
 * nada). Enquanto não houver nenhuma, o Banco petróleo usa as falas de método de estudo de falas.ts.
 */
export const revisaoDicas:{conferido:boolean;geradoEm:string|null}={conferido:false,geradoEm:null};
export const dicasDoBanco:readonly Dica[]=[];
