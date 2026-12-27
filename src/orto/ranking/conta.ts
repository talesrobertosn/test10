import {useSyncExternalStore} from "react"
import {contaDoEstudo, versaoConta, vigiarConta} from "../../treino/historico"
import {contaPed} from "../../treino/imagens"
import {aoMudarConta, contaAtiva} from "../../treino/situacaoConta"

function assinar(mudar:()=>void){
  const sair=aoMudarConta(mudar)
  window.addEventListener("storage",mudar)
  return ()=>{sair();window.removeEventListener("storage",mudar)}
}
const atual=()=>contaPed()&&contaAtiva()&&contaDoEstudo()?versaoConta:null
export const usarConta=()=>useSyncExternalStore(assinar,atual,()=>null)

export async function consultar<T>(nome:string, parametros:Record<string,unknown>){
  const config=contaPed(), vigente=vigiarConta()
  if(!config||atual()===null)throw Error("sem_conta")
  const {iniciar}=await import("../../treino/PainelConta")
  if(!vigente())throw Error("sem_conta")
  const cliente=iniciar(config.url,config.chave)
  const {data,error}=await cliente.rpc(nome,parametros)
  if(!vigente())throw Error("sem_conta")
  if(error)throw Error(error.message)
  return data as T
}
