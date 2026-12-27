import {Ferramenta} from "../classificacoes/Ferramenta";
import {catalogo} from "./catalogo";
export {publicado} from "./catalogo";

const laboratorio = import.meta.env.DEV ? () => import("./laboratorio") : undefined;

export function PaginaPlanejador({rota}: {rota:string[]}) {
  return <Ferramenta rota={rota} base="planejador" titulo="Planejador"
    catalogo={catalogo} laboratorio={laboratorio}/>;
}

export default PaginaPlanejador;
