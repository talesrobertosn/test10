import {expect,test} from "vitest"
import {classificar,diferentes,recorde,melhoresDias} from "./regras"
import {parametros} from "./turno"
import {idDaQuestao} from "../../treino/identidade"

test("recordes separados e sem resultado fictício",()=>{
  const r={andarMaximo:4,torreMaximo:7}
  expect(recorde("torre",r)).toBe(7)
  expect(recorde("cripta",r)).toBe(4)
  expect(recorde("torre",{})).toBe(0)
  expect(recorde("cripta",{andarMaximo:-1})).toBe(0)
})
test("o placar recusa dados inválidos e só repassa os campos públicos",()=>{
  const l={posicao:1,voce:true,apelido:"Exemplo",valor:6,emblemas:[1,2,3,4],privado:""}
  expect(classificar([l])[0]).toEqual({posicao:1,voce:true,apelido:"Exemplo",valor:6,emblemas:[1,2,3]})
  expect(()=>classificar([{...l,apelido:"@"}])).toThrow()
  expect(()=>classificar([{...l,posicao:3}])).toThrow()
  expect(classificar([])).toEqual([])
})
test("a rodada fácil fica de fora e as modalidades não se misturam",()=>{
  const p={modo:"masmorra" as const,sementeBase:1,rodada:2,andar:1}
  expect(parametros({...p,nivel:"facil"},"exemplo")).toBeNull()
  expect(parametros(p,"exemplo")?.p_modo).toBe("cripta")
  expect(parametros({...p,modo:"torre",nivel:"dificil"},"exemplo")).toMatchObject({p_modo:"torre",p_nivel:"dificil"})
})
test("uma por identificador, só corrigidas e com limite móvel de sete dias",()=>{
  const agora=10*86400000
  const evento=(n:number,data:number,certa:boolean|null)=>({id:idDaQuestao("exemplo",n),certa,data,resposta:"",segundos:0,modo:"treino" as const})
  const h=[evento(1,1,true),evento(2,agora,false),evento(2,agora,true),evento(3,agora,null),evento(4,agora+1,true)]
  expect(diferentes(h,true,agora)).toBe(1)
  expect(diferentes(h,false,agora)).toBe(2)
})
test("ranking pessoal usa a última correção de cada dia e ignora lançamentos futuros",()=>{
  const agora=new Date(2026,10,20,12).getTime()
  const evento=(n:number,data:number,certa:boolean)=>({id:idDaQuestao("exemplo",n),certa,data,resposta:"",segundos:0,modo:"treino" as const})
  const h=[evento(1,agora,false),evento(1,agora-1,true),evento(2,agora+1,true),evento(1,agora-9*86400000,true)]
  expect(melhoresDias(h,true,agora)).toMatchObject([{total:1,acertos:0}])
  expect(melhoresDias(h,false,agora)).toMatchObject([{total:1,acertos:1},{total:1,acertos:0}])
})
