import {beforeEach,expect,test} from "vitest";
import {estadoDe,leituraDe,lerMarcas,montar,parouEm,pctDe,slug,AREAS} from "./dados";
import {alterarDestaque,exportarCaderno,montarCaderno,restaurarDestaque} from "./Caderno";

const guardado=new Map<string,string>();
beforeEach(()=>{
  guardado.clear();
  (globalThis as {localStorage?:unknown}).localStorage={
    getItem:(k:string)=>guardado.get(k)??null,setItem:(k:string,v:string)=>{guardado.set(k,v)},removeItem:(k:string)=>{guardado.delete(k)},
  };
});
const texto="# Asma\n\nAbertura do resumo.\n\n## Primeira parte\n\nUm parágrafo.\n\n### Detalhe\n\nOutro.\n\n## Segunda parte\n\nFim.";
const [livro]=montar([{id:"asma",titulo:"Asma",area:"Farmacologia",texto}]);

test("monta o livro com partes, minutos, volume e cor da área, sem mexer no texto",()=>{
  expect(livro.texto).toBe(texto);
  expect(livro.secoes.map(s=>[s.id,s.titulo,s.nivel])).toEqual([["b1","Primeira parte",2],["b3","Detalhe",3],["b5","Segunda parte",2]]);
  expect(livro).toMatchObject({slug:"farmacologia",volume:1,minutos:1,cor:AREAS["Farmacologia"].cor});
  expect(slug("Crescimento e nutrição")).toBe("crescimento-e-nutricao");
});
test("as 11 áreas da biblioteca têm cor própria e tema do banco de questões",()=>{
  expect(Object.keys(AREAS)).toHaveLength(11);
  expect(new Set(Object.values(AREAS).map(a=>a.cor)).size).toBe(11);
});
test("quem já usava o site não perde a leitura: a posição e os lidos antigos viram progresso",()=>{
  expect(leituraDe(livro,{},[])).toBeUndefined();
  guardado.set("anestesio:leitor:v1:asma:pos",JSON.stringify("b4"));
  const antiga=leituraDe(livro,{},[]);
  expect(antiga).toMatchObject({bloco:"b4"});
  expect(estadoDe(antiga)).toBe("andamento");
  expect(pctDe(antiga)).toBeGreaterThan(0);
  expect(parouEm(livro,antiga)).toBe("Primeira parte");
  expect(estadoDe(leituraDe(livro,{},["asma"]))).toBe("concluido");
  expect(pctDe(leituraDe(livro,{},["asma"]))).toBe(100);
});
test("o progresso novo respeita a lista de lidos nos dois sentidos",()=>{
  const l={bloco:"b5",fracao:.2,progresso:60,em:10};
  expect(estadoDe(leituraDe(livro,{asma:l},[]))).toBe("andamento");
  expect(estadoDe(leituraDe(livro,{asma:l},["asma"]))).toBe("concluido");
  expect(estadoDe(leituraDe(livro,{asma:{...l,concluidoEm:5}},[]))).toBe("andamento");
});
test("grifos no formato antigo continuam válidos e entram no caderno; marcadores ficam fora",()=>{
  const ancora={capitulo:"asma",versao:1,trechos:[{bloco:"b2",inicio:0,fim:2,exato:"Um"}],prefixo:"",sufixo:""};
  guardado.set("anestesio:leitor:v1:asma",JSON.stringify([
    {id:"a",ancora,cor:"verde",nota:"nota antiga"},
    {id:"b",ancora,cor:"amarelo",nota:"",marcador:true},
    {id:"c",ancora,cor:"cor-desconhecida",nota:""},
  ]));
  expect(lerMarcas("asma").map(m=>m.id)).toEqual(["a","b"]);
  const itens=montarCaderno([livro],lerMarcas);
  expect(itens).toHaveLength(1);
  expect(itens[0]).toMatchObject({texto:"Um",secao:"Primeira parte"});
  const md=exportarCaderno(itens);
  expect(md).toContain("## Asma (Farmacologia)");
  expect(md).toContain("> Um");
  expect(md).toContain("Nota: nota antiga");
});

const chave="anestesio:leitor:v1:exemplo";
function destaques(){
  const ancora={capitulo:"exemplo",versao:1,trechos:[{bloco:"b2",inicio:0,fim:2,exato:"M2"}],prefixo:"",sufixo:""};
  guardado.set(chave,JSON.stringify([1,2,3].map(i=>({id:"m"+i,nota:"N"+i,cor:"verde",ancora}))));
  return lerMarcas("exemplo");
}
test("desfazer repõe só a marca removida e preserva edições e exclusões posteriores",()=>{
  const [a,b,c]=destaques();
  const {remocao}=alterarDestaque("exemplo",a,null);
  alterarDestaque("exemplo",b,{nota:"Nova"});
  alterarDestaque("exemplo",c,null);
  expect(restaurarDestaque(remocao!)).toBe("");
  expect(lerMarcas("exemplo").map(m=>m.nota)).toEqual(["N1","Nova"]);
  expect(restaurarDestaque(remocao!)).toContain("mudou");
  expect(lerMarcas("exemplo")).toHaveLength(2);
});
test("campos independentes se combinam, mas edição antiga não apaga nota nem remove o destaque atualizado",()=>{
  const [a]=destaques();
  alterarDestaque("exemplo",a,{nota:"Outra aba"});
  expect(alterarDestaque("exemplo",a,{favorita:true}).erro).toBe("");
  expect(alterarDestaque("exemplo",a,{nota:"Antiga"}).erro).toContain("mudou");
  expect(alterarDestaque("exemplo",a,null).erro).toContain("mudou");
  expect(lerMarcas("exemplo")[0]).toMatchObject({favorita:true,nota:"Outra aba"});
});
test("recusa de gravação não anuncia remoção e permite tentar desfazer novamente",()=>{
  const [a,b]=destaques();
  const {remocao}=alterarDestaque("exemplo",a,null);
  const salvar=localStorage.setItem;
  localStorage.setItem=()=>{throw Error("cota")};
  try{
    expect(alterarDestaque("exemplo",b,null).remocao).toBeUndefined();
    expect(restaurarDestaque(remocao!)).toContain("salvar");
    expect(lerMarcas("exemplo")).toHaveLength(2);
  }finally{localStorage.setItem=salvar}
  expect(restaurarDestaque(remocao!)).toBe("");
});
test("não desfaz sobre armazenamento apagado ou ilegível",()=>{
  const [a]=destaques();
  const {remocao}=alterarDestaque("exemplo",a,null);
  guardado.delete(chave);
  expect(restaurarDestaque(remocao!)).toContain("salvar");
  expect(guardado.has(chave)).toBe(false);
  guardado.set(chave,"[");
  expect(restaurarDestaque(remocao!)).toContain("salvar");
  expect(guardado.get(chave)).toBe("[");
});
