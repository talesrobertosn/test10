import {expect,test} from 'vitest'
import {exemplo} from './laboratorio'
import {AULAS,buscar,capituloEm,falaEm,destacar,duracaoTotal,relogio,videosNoAr} from './catalogo'
import {avancar,fracaoVista,juntarProgresso,mapaJunto,ultimaAssistida} from './progresso'
import {videoParaAvisar} from './AvisoVideoNovo'
import {metricasVideos} from './conquistas'
import {escolherSugestoes} from './sorteio'
import {videoIndicado} from './VideoDoTema'
test('produção vazia e exemplo sem vídeo',()=>{
 expect(Object.keys(AULAS)).toEqual([])
 expect(videosNoAr([exemplo])).toEqual([])
 expect(buscar('exemplo')).toEqual([])
 expect(videoIndicado()).toBeNull()
})
test('capítulos, legendas e destaque sem acentos',()=>{
 expect(duracaoTotal(exemplo)).toBe(120)
 expect(capituloEm(exemplo,59).n).toBe(1)
 expect(capituloEm(exemplo,60).n).toBe(2)
 expect(falaEm(exemplo.capitulos[0],30)).toBe(1)
 expect(relogio(3601)).toBe('1:00:01')
 expect(destacar('Uma revisão','revisao')).toEqual(['Uma ','revisão',''])
 expect(escolherSugestoes([exemplo],[],1)).toEqual([exemplo.titulo])
})
test('pular não conclui, assistir a 90% conclui e retoma',()=>{
 const a=avancar(undefined,exemplo,55,false,1)
 expect(a.vistos).toEqual([])
 const b=avancar(a,exemplo,54,true,2)
 expect(b.vistos).toEqual([1])
 expect(fracaoVista(exemplo,b)).toBe(.5)
 const c={t:120,vistos:[2],em:3}
 const junto=juntarProgresso(b,c)
 expect(junto).toEqual({...c,vistos:[1,2]})
 const mapa=mapaJunto({exemplo:b},{'p.exemplo':c,avisos:[]})
 expect(ultimaAssistida(mapa)).toEqual(['exemplo',junto])
 expect(metricasVideos(mapa,new Map([['exemplo',2]])).vidCompletos).toBe(1)
})
test('avisa só uma vez quando publicado',()=>{
 const lista=[{slug:'exemplo',titulo:'Exemplo',numero:'01',fila:1,noAr:true}]
 expect(videoParaAvisar(['fila-1'],[],lista)?.slug).toBe('exemplo')
 expect(videoParaAvisar(['fila-2'],[],lista)).toBeNull()
 expect(videoParaAvisar(['fila-1'],['exemplo'],lista)).toBeNull()
})

test('busca encontra a fala no segundo e oculta o exemplo na publicação',()=>{
 AULAS[exemplo.slug]=exemplo
 try{
   expect(buscar('segunda frase')[0]).toMatchObject({tipo:'fala',t:30})
   expect(buscar('segunda frase',12,true)).toEqual([])
   expect(buscar('segunda parte')[0]).toMatchObject({tipo:'capitulo',t:60})
 }finally{delete AULAS[exemplo.slug]}
})
test('pausa acompanha a ordem das questões e ignora capítulo em produção',async()=>{
 const {pausasDo}=await import('./AulaVideo')
 const {idDaQuestao}=await import('../../treino/identidade')
 const cap={...exemplo.capitulos[0],questoes:[idDaQuestao('exemplo',1)],falas:[[12,'Pausa e responde!']] as [number,string][]}
 expect(pausasDo({...exemplo,capitulos:[cap,{...cap,emProducao:true}]})).toEqual([{t:12,cap:1,i:0}])
})
