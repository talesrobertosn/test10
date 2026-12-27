import {MARCA} from "../../src/marca.ts";
import {objetivos} from "./objetivos.ts";

export const cursos=objetivos.map(o=>({
  id:o.id,caminho:"curso-"+o.caminho,titulo:"Curso e aulas para "+o.nome,
  descricao:`O ${MARCA.nome} não é um curso e não oferece aulas. Use as questões para revisar o que estudou em aula ou por conta própria.`,
  texto:o.metodo+" Depois, volte ao material de estudo e escreva uma pergunta que ajude a lembrar o ponto que faltou."
}));
