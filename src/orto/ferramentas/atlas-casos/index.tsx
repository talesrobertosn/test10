import {Ferramenta} from "../classificacoes/Ferramenta";
import {catalogo} from "./catalogo";
export {publicado} from "./catalogo";

const laboratorio = import.meta.env.DEV ? () => import("./laboratorio") : undefined;

export function PaginaAtlasCasos({rota}: {rota:string[]}) {
  return <Ferramenta rota={rota} base="atlas-casos" titulo="Atlas de casos"
    catalogo={catalogo} laboratorio={laboratorio}/>;
}

export default PaginaAtlasCasos;
