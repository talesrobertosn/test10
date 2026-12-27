import {Ferramenta} from "../classificacoes/Ferramenta";
import {catalogo} from "./catalogo";
export {publicado} from "./catalogo";

const laboratorio = import.meta.env.DEV ? () => import("./laboratorio") : undefined;

export function PaginaClassificacoes({rota}: {rota:string[]}) {
  return <Ferramenta rota={rota} base="classificacoes" titulo="Classificações"
    catalogo={catalogo} laboratorio={laboratorio}/>;
}

export default PaginaClassificacoes;
