import {Ferramenta} from "../classificacoes/Ferramenta";
import {catalogo} from "./catalogo";
export {publicado} from "./catalogo";

const laboratorio = import.meta.env.DEV ? () => import("./laboratorio") : undefined;

export function PaginaUltrassom({rota}: {rota:string[]}) {
  return <Ferramenta rota={rota} base="ultrassom" titulo="Ultrassom"
    catalogo={catalogo} laboratorio={laboratorio}/>;
}

export default PaginaUltrassom;
