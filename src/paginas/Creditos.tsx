import {MARCA} from "../marca";
import {Canal} from "./Clausulas";
import "./institucional.css";
import "./condicoes.css";

/** Obras usadas na escrita e na conferência. Só título e edição: editora, ano e autores ficam na referência de cada texto. */
export const LIVROS=[
  ["Miller’s Anesthesia","9ª e 10ª edições"],
  ["Clinical Anesthesia (Barash)","8ª e 9ª edições"],
  ["Clinical Anesthesia Fundamentals (Barash)",""],
  ["Stoelting’s Pharmacology and Physiology in Anesthetic Practice","6ª edição"],
  ["Hadzic’s Peripheral Nerve Blocks","3ª edição"],
  ["Tratado de Anestesiologia SAESP",""]
] as const;
const fora={target:"_blank",rel:"noopener noreferrer"} as const;

/** Direitos autorais e retirada de conteúdo, do Orto (src/paginas/DireitosAutorais.tsx), com os créditos do que é de terceiros. */
export const Creditos=()=><article className="pagina estreita institucional condicoes">
  <h1>Direitos autorais e fontes</h1>
  <p>O {MARCA.nome} existe para ajudar quem estuda anestesiologia, e isso só é possível graças aos autores, às editoras e às bancas que produzem o conhecimento em que nos apoiamos. Respeitamos esse trabalho. Se um conteúdo seu aparece aqui de forma indevida, agradecemos por avisar: o pedido é atendido com prioridade.</p>

  <section className="condicoes-pedido" aria-labelledby="cr-pedido">
    <h2 id="cr-pedido">É titular de um conteúdo?</h2>
    <p>Mande o pedido pelo formulário. Não é preciso ter conta. A resposta vai para o seu e-mail em até 5 dias, e o conteúdo identificado pode sair do ar de forma preventiva enquanto analisamos.</p>
    <a className="botao principal" href="#/contato?assunto=direitos-autorais">Pedir correção ou retirada</a>
  </section>

  <section><h2>O que informar no pedido</h2>
    <ol>
      <li><strong>A página.</strong> O endereço da página ou a prova, o ano e o número da questão.</li>
      <li><strong>O conteúdo ou a figura.</strong> O trecho, a imagem ou a tabela. Um print ajuda.</li>
      <li><strong>A obra.</strong> Título, edição, autor ou editora e, se possível, o capítulo ou a página.</li>
      <li><strong>A titularidade.</strong> Seu nome e se você é o titular dos direitos ou fala em nome dele, como autor, editora, banca ou representante.</li>
      <li><strong>O que você pede.</strong> Correção, inclusão de crédito ou retirada.</li>
    </ol>
    <p>Uma mensagem simples com essas informações basta. Não mande documentos pessoais. Se faltar algo para confirmar a titularidade, pedimos por e-mail.</p></section>

  <section><h2>O que acontece depois</h2>
    <ol>
      <li><strong>Retirada preventiva.</strong> Quando o pedido permite identificar o conteúdo e indica a titularidade, ele pode sair do ar logo, antes do fim da análise.</li>
      <li><strong>Análise.</strong> O pedido é lido de boa-fé, junto com a fonte e o modo como o conteúdo é usado.</li>
      <li><strong>Resposta.</strong> Respondemos por e-mail em até 5 dias. Se a análise precisar de mais tempo, a resposta diz o motivo e o que já foi feito.</li>
      <li><strong>Solução.</strong> O conteúdo é corrigido, recebe o crédito, é reescrito, substituído ou continua fora do ar. Se entendermos que o uso é permitido, explicamos por quê.</li>
    </ol>
    <p>Nada disso limita o direito do titular de procurar outros meios. Este canal completa a cláusula 5 dos <a href="#/termos">Termos de uso</a>.</p></section>

  <section><h2>Livros usados como referência</h2>
    <ul>{LIVROS.map(([titulo,edicao])=><li key={titulo}><strong>{titulo}</strong>{edicao&&", "+edicao}</li>)}</ul>
    <p>Outras obras e diretrizes podem aparecer citadas no próprio comentário ou resumo. A citação indica a base consultada. Citar uma obra não significa parceria nem aval: os autores e as editoras não participam do site, não revisaram os textos e não o endossam.</p></section>

  <section><h2>Como usamos as obras</h2>
    <ul>
      <li><strong>Explicação, não cópia.</strong> Comentários, resumos, flashcards e questões autorais são feitos com inteligência artificial, a partir da bibliografia, para explicar o conteúdo com outras palavras. Podem ter erros, e não há garantia de revisão por um anestesiologista.</li>
      <li><strong>Livro, capítulo e página.</strong> Comentários e resumos citam a fonte para facilitar o estudo e a conferência. Parte deles ainda está sendo reescrita e pode estar sem a citação completa.</li>
      <li><strong>Limites da citação.</strong> Ela pode ter erro, e a edição, a numeração impressa e a página do arquivo digital podem diferir. Aponta onde estudar e não substitui a leitura do livro. Em caso de diferença, vale o livro.</li>
      <li><strong>Trechos curtos.</strong> O que é reproduzido vem identificado e na medida do estudo, da crítica ou da explicação (artigo 46 da Lei nº 9.610/1998).</li>
      <li><strong>Nenhum livro é vendido ou distribuído aqui.</strong> Os livros pertencem aos seus autores e editoras. Recomendamos sempre a leitura da obra original.</li>
    </ul></section>

  <section><h2>Provas anteriores</h2>
    <p>As questões de provas já aplicadas pertencem às bancas e instituições que as elaboraram, com seus enunciados e gabaritos oficiais. Eles não são feitos com inteligência artificial. O {MARCA.nome} não reivindica direitos sobre elas, não afirma ter autorização das bancas e as apresenta com a indicação da prova, para estudo, crítica e comentário. Os planos pagos não mudam essa titularidade.</p>
    <p>{MARCA.independencia} Nomes e siglas de provas, sociedades e bancas aparecem só para identificar o assunto e a origem.</p></section>

  <section><h2>Imagens</h2>
    <p>Figuras de provas e de obras pertencem aos seus titulares. Quando uma imagem de outra fonte é usada, a origem deve aparecer junto dela. Se faltar um crédito ou ele estiver errado, avise pelo botão no alto desta página.</p>
    <p>As ilustrações e os personagens do site fazem parte da identidade do {MARCA.nome}.</p></section>

  <section><h2>Atlas 3D de anatomia</h2>
    <p>Os modelos do <a href="#/atlas">Atlas 3D</a> são de terceiros e seguem licenças próprias. O aplicativo do atlas foi adaptado do Orto Questões, do mesmo criador.</p>
    <ul>
      <li><strong><a href="https://lifesciencedb.jp/bp3d/" {...fora}>BodyParts3D</a></strong>, © The Database Center for Life Science. Licença CC BY-SA 2.1 Japão.</li>
      <li><strong><a href="https://www.z-anatomy.com/" {...fora}>Z-Anatomy</a></strong>. Licença CC BY-SA 4.0.</li>
      <li><strong><a href="https://github.com/Grypa-JJ/anatomy-atlas-3d" {...fora}>Anatomy Atlas 3D</a></strong>, de Grypa-JJ. Modelos em CC BY-SA, como as fontes, e catálogos de nomes em MIT.</li>
      <li><strong><a href="https://github.com/hubmapconsortium/ccf-releases" {...fora}>Human Reference Atlas, HuBMAP</a></strong>. Licença CC BY 4.0. Órgãos da pelve feminina, encaixados no modelo em posição aproximada.</li>
    </ul>
    <p>O texto completo, com as adaptações feitas em cada conjunto, está em <a href={import.meta.env.BASE_URL+"atlas3d/v1/LICENCAS.md"} {...fora}>licenças do Atlas 3D</a>. Os modelos e suas adaptações continuam sob as licenças de origem, que as regras de uso do site não restringem.</p></section>

  <section><h2>Código aberto</h2>
    <p>O site usa estes componentes, cada um com a licença dos seus autores:</p>
    <ul>
      <li><strong>React</strong>, licença MIT.</li>
      <li><strong>Supabase JS</strong>, licença MIT.</li>
      <li><strong>three.js</strong>, licença MIT, e o decodificador <strong>Draco</strong>, do Google, licença Apache 2.0.</li>
      <li><strong>Lucide</strong>, ícones, <a href={import.meta.env.BASE_URL+"licenca-lucide.txt"} {...fora}>licença ISC</a>.</li>
      <li><strong>Archivo</strong> e <strong>Inter</strong>, fontes, licença SIL Open Font 1.1.</li>
    </ul></section>

  <section><h2>Outros assuntos</h2>
    <p>Para erro em questão, use “Relatar erro” na própria questão. Para acesso, assinatura ou dúvidas, use o <Canal/>.</p></section>

  <p className="condicoes-acoes"><a className="botao principal" href="#/contato?assunto=direitos-autorais">Pedir correção ou retirada</a> <a className="botao" href="#/termos">Termos de uso</a> <a className="botao" href="#/sobre">O projeto</a></p>
</article>;
