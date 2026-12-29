export function Preparacao(){
  return (
    <section className="ini-nivel ini-sobre" aria-labelledby="preparacao-titulo">
      <h2 id="preparacao-titulo">Como combinar curso e questões de anestesiologia?</h2>
      <p>O AnestesioQuestões é um banco de questões. Você pode usá-lo junto com as aulas de um curso ou estudar por conta própria. Os guias são abertos. Para responder, entre na sua conta.</p>
      <details>
        <summary>Faço residência em anestesiologia. Por onde começo?</summary>
        <p>Escolha seu ano no <a href={import.meta.env.BASE_URL+"provas-me1-me2-me3/"}>guia de ME1, ME2 e ME3</a>. Depois de cada aula, filtre o treino pelo assunto estudado. Na semana seguinte, volte ao <a href="#/erros">Caderno de erros</a> para conferir o que ainda precisa revisar.</p>
      </details>
      <details>
        <summary>Como complementar um curso para o TEA?</summary>
        <p>Consulte o <a href={import.meta.env.BASE_URL+"prova-tea/"}>guia da prova do TEA</a> e reserve uma edição para testar seu tempo. Nas demais, treine por tema. Quando quiser misturar os assuntos, <a href="#/treinar?categoria=tea&modo=simulado&situacao=todas">monte um simulado do TEA</a> e veja a correção no fim.</p>
      </details>
      <details>
        <summary>Como usar o banco durante um curso para o TSA?</summary>
        <p>Comece pelo <a href={import.meta.env.BASE_URL+"prova-tsa/"}>guia da prova do TSA</a>. Compare o programa do seu curso com os <a href={import.meta.env.BASE_URL+"54-pontos-anestesiologia/"}>54 pontos do programa</a>. Depois, <a href="#/treinar?categoria=tsa&situacao=todas">filtre as questões do TSA</a> e escolha o assunto da próxima revisão.</p>
      </details>
    </section>
  );
}
