import {expect,test} from 'vitest'
import {atalhoIgnorado} from './teclado'
const tecla=(key:string,mais:object={},controle=false)=>({key,ctrlKey:false,metaKey:false,altKey:false,defaultPrevented:false,isComposing:false,
  target:{closest:()=>controle?{}:null} as unknown as EventTarget,...mais})
test('copiar, atalhos do sistema e composição não respondem',()=>{
  for(const mais of [{ctrlKey:true},{metaKey:true},{altKey:true},{defaultPrevented:true},{isComposing:true}])
    expect(atalhoIgnorado(tecla('c',mais))).toBe(true)
  expect(atalhoIgnorado(tecla('c'))).toBe(false)
})
test('Espaço fica com o controle em foco; as letras seguem valendo',()=>{
  expect(atalhoIgnorado(tecla(' ',{},true))).toBe(true)
  expect(atalhoIgnorado(tecla(' '))).toBe(false)
  expect(atalhoIgnorado(tecla('a',{},true))).toBe(false)
})
