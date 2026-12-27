import {useState} from 'react'
import {chaveFlashcards, lerProgresso, responderCartao} from '../../flashcards/progresso'
import {lerDados, registros} from '../../treino/historico'
import {CHAVE_REGISTROS, CHAVE_HISTORICO} from './progresso'

const chave=(nome:string)=>'anestesio:cripta:'+chaveFlashcards()+':'+nome
export function ler<T>(nome:string,padrao:T):T{
  if(nome==='respondidas') return registros(lerDados()) as T
  if(nome===CHAVE_REGISTROS || nome===CHAVE_HISTORICO){
    const pares=Object.entries(lerProgresso().cartoes).filter(([,f])=>f.r)
    return (nome===CHAVE_REGISTROS ? Object.fromEntries(pares.map(([id,f])=>[id,f.r])) :
      pares.sort((a,b)=>b[1].em-a[1].em).map(([id])=>id)) as T
  }
  try{return JSON.parse(localStorage.getItem(chave(nome))??'null')??padrao}catch{return padrao}
}
export function gravar(nome:string,valor:unknown){
  try{localStorage.setItem(chave(nome),JSON.stringify(valor));return true}catch{return false}
}
export function usarArmazenado<T>(nome:string,padrao:T){return useState(()=>ler(nome,padrao))}
export function registrarEstudo(r:{id:string; objetiva:boolean; assistida:boolean; chave:string; modo:string}){
  responderCartao(r.id,!r.objetiva?'denovo':r.assistida?'dificil':'bom')
}
export const recurso=(arquivo:string)=>import.meta.env.BASE_URL+arquivo
export const href=(rota:string)=>'#'+rota.replace('/flashcards/entrada','/cripta').replace('/flashcards/cripta','/cripta/jogar').replace('/flashcards/biblioteca?categoria=plano','/flashcards/agenda').replace('/flashcards/biblioteca','/cripta/estudo')
export function navegar(rota:string){location.hash=href(rota)}
export function sairDoJogo(){navegar('/flashcards')}
