/** A marca mora só aqui. Trocar nome, endereço ou assunto neste arquivo muda o aplicativo, os e-mails e os documentos. */
export const MARCA={
  nome:"Banco do Anestesista",
  semAcento:"Banco do Anestesista",
  curto:"Banco",
  mascote:"Banco",
  simulados:"Simulados do Banco do Anestesista",
  slogan:"Banco de questões de anestesiologia para residência e título",
  promessa:"Treine para TEA e TSA com simulados e revise seus erros.",
  titulos:"O TEA é o Título de Especialista em Anestesiologia. O TSA é o Título Superior em Anestesiologia.",
  independencia:"O site é independente e não tem vínculo com a Sociedade Brasileira de Anestesiologia (SBA).",
  dominio:"https://bancodoanestesista.com.br/",
  email:"contato@anestesioquestoes.example"
} as const;
/** Identificadores permanentes dos arquivos e do progresso sincronizado. */
export const APLICATIVO_DADOS="AnestesioQuestões";
export const ARQUIVO_ACERVO="AnestesioQuestoes-acervo.anestesio";
export const PREFIXO_RELATORIO=MARCA.semAcento.toLowerCase().replaceAll(" ","-");
export const ESPECIALIDADE={nome:"Anestesiologia",adjetivo:"anestesiológica",profissional:"anestesiologista"} as const;
/** Matéria padrão do acervo. */
export const MATERIA=ESPECIALIDADE.nome;
export const COR={petroleo:"#104456",acao:"#09685F",fundo:"#F7F8F8",texto:"#18242E",ambar:"#C98A1B"} as const;
