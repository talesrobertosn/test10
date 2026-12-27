import {MARCA} from "../marca";

export const Creditos = () => (
  <div className="pagina estreita">
    <h1>Direitos autorais e fontes</h1>
    <section className="bloco"><h2>Provas e livros</h2><p>Os direitos sobre as questões e obras de referência pertencem aos respectivos titulares. O {MARCA.nome} é um projeto independente de estudo.</p></section>
    <section className="bloco"><h2>Créditos de código aberto</h2><p>A relação de componentes, autores e licenças está em revisão.</p></section>
    <section className="bloco"><h2>Fotos de licença aberta</h2><p>A publicação de imagens depende da conferência de autoria, licença e atribuição.</p></section>
    <section className="bloco"><h2>Atlas 3D de anatomia</h2><p>Os modelos têm licenças próprias. A identificação de cada conjunto e os termos de reutilização estão em revisão.</p></section>
    <section className="bloco"><h2>Dados de referência</h2><p>Consulte a fonte indicada em cada material. Para solicitar uma correção, use o <a href="#/contato">contato</a>.</p></section>
  </div>
);
