/** Cores das áreas da anestesiologia, na ordem dos emblemas da folha areas.webp. O resto do acervo usa a cor neutra. */
const CORES:Record<string,string> = {
  "Farmacologia":"#E0B15A","Anestesia por especialidade":"#6FAEC0","Perioperatório e complicações":"#D98A8A",
  "Fisiologia":"#C98F95","Física, equipamentos e monitorização":"#62B8A6","Via aérea e ventilação":"#7FC4DA",
  "Anestesia regional":"#9A8FC4","Ética, segurança e profissão":"#8FA2AD","Dor":"#C77B57","Avaliação e risco":"#8FAF6B"
};
const emblemas=Object.keys(CORES);
/** A casa 13 da folha (frasco) serve a tudo o que não é uma área da especialidade. */
export const emblemaDaArea=(nome:string)=>emblemas.includes(nome)?emblemas.indexOf(nome):13;
export const COR_DEMAIS="#A9B8C0";
export const corDaArea=(nome:string)=>CORES[nome]??COR_DEMAIS;
export const ehArea=(nome:string)=>nome in CORES;

export const semAcento=(s:string)=>s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");

/** Assuntos do acervo cujo resumo tem outro título. Vazio até haver resumos publicados. */
const APELIDOS:Record<string,string> = {};
export type ResumoCurto = {id:string; titulo:string};
/** Índice dos resumos pelo título, para achar o resumo de um assunto. */
export function indiceDeResumos(resumos:ResumoCurto[]) {
  const porTitulo=new Map(resumos.map(r=>[semAcento(r.titulo),r]));
  return (assunto:string)=>porTitulo.get(semAcento(assunto))??porTitulo.get(semAcento(APELIDOS[assunto]??""));
}
