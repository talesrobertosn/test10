import {expect,test,vi} from "vitest";
import {paginasDeBusca} from "../../scripts/busca";
import {MARCA} from "../marca";
import {idDaQuestao} from "../treino/identidade";
import type {Fonte} from "../../scripts/conteudo";

vi.mock("../../nucleo/registro.ts",()=>({ferramentas:[
  {id:"exemplo",nome:"Calculadora de exemplo",descricao:"Exemplo de interface",publico:"Exemplo"}
]}));

const dados:Record<string,unknown>={
  "provas/catalogo.json":[{id:"exemplo",nome:"Exemplo",modalidade:"me",colecao:"nacional",banca:"SBA",tipo:"objetiva"}],
  "provas/exemplo.json":[
    {numero:1,formato:"unica",enunciado:"Exemplo A",alternativas:["Um","Dois"],estado:"definitiva"},
    {numero:2,formato:"vf",enunciado:"Exemplo B",alternativas:["Um","Dois","Três","Quatro"],gabarito:"VF*-",estado:"preliminar"},
    {numero:3,formato:"julgamento",enunciado:"Exemplo C",letras:"CE",estado:"retificada"},
    {numero:4,formato:"discursiva",enunciado:"Exemplo D",estado:"pendente"},
    {numero:5,enunciado:"Outra matéria",fora:true,anulada:true},
    {numero:6,enunciado:"Exemplo F",estado:"provavel"}
  ].map(q=>({...q,nivel:"ME2"})),
  "provas/temas.json":{[idDaQuestao("exemplo",1)]:{tema:"Área",subtema:"Assunto"},[idDaQuestao("exemplo",5)]:{tema:"Excluído"}},
  "provas/comentarios/exemplo.json":{2:{conceito:"Comentário <exemplo>"}}
};
const fonte:Fonte={modo:"publico",privado:()=>null,caminho:n=>n,ler:<T>(n:string,p?:T)=>(dados[n]??p) as T};
const paginas=paginasDeBusca(MARCA.dominio,fonte);
test("o índice aponta para a ferramenta registrada e a página abre o aplicativo",()=>{
  expect(paginas.find(p=>p.caminho==="calculadoras/")?.html).toContain('href="/calculadoras/exemplo/"');
  expect(paginas.find(p=>p.caminho==="calculadoras/exemplo/")?.html).toContain('href="/#/calculadoras/exemplo"');
});
test("mostra os formatos e as situações de chave",()=>{
  const html=paginas.find(p=>p.caminho==="provas-anteriores/exemplo/")!.html;
  for(const s of ["Escolha única","a) Verdadeiro","b) Falso","c) Anulada","d) Sem chave","C) Certo","E) Errado","Questão discursiva","definitiva","preliminar","retificada","pendente","anulada","provável","Outra matéria"])expect(html).toContain(s);
  expect(html).toContain("exemplo%3A001");
});
test("separa nível, coleção, banca e tema, sem classificar outras matérias",()=>{
  expect(paginas.map(p=>p.caminho)).toEqual(expect.arrayContaining(["me2/","me2/nacional/","bancas/sba/","questoes/tema/assunto/"]));
  expect(paginas.map(p=>p.html).join("").replaceAll("Anestesia em Pediatria","")).not.toMatch(/Excluído|pediatr|revalida|\bTEP\b|\bR[14]\b/i);
  expect(paginas.find(p=>p.caminho==="questoes/exemplo-2/")?.html).toContain("Comentário &lt;exemplo&gt;");
});
