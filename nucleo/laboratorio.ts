import { erro, numero, type Entrada, type Ferramenta, type Resultado, type Valores } from "./tipos";
import { semEscondidos, validar } from "./validar";

const fonte = "Dados fictícios do laboratório";
const campo = (id:string, rotulo:string, min:number, max:number, unidade?:string):Entrada =>
  ({id,rotulo,tipo:"numero",min,max,unidade,passo:0.1});
const linha = (rotulo:string, valor:number, unidade?:string) => ({rotulo,valor:numero(valor,3),unidade});

type Exemplo = Pick<Ferramenta,"id"|"nome"|"grupo"|"descricao"|"entradas"|"interface"|"metodo"|"sortear"> & {
  casos: [string,Valores][];
  resolver: (v:Valores)=>Omit<Resultado,"ok"|"erros"|"avisos">;
};

function exemplo({casos,resolver,...dados}:Exemplo):Ferramenta {
  return {
    ...dados, exemplo:true, publico:"Laboratório", revisao:"pendente",
    origem:{projeto:fonte,pasta:"",licenca:"",idOriginal:dados.id},
    cuidado:"Exercício fictício para conferir a interface.",
    treino:casos.map(([enunciado,valores])=>({enunciado,valores})),
    calcular(entrada){
      const valores=semEscondidos(dados.entradas,entrada);
      const erros=validar(dados.entradas,valores);
      if(Object.keys(erros).length) return erro(erros);
      return {ok:true,erros:{},avisos:[],...resolver(valores)};
    }
  };
}

export const laboratorio:Ferramenta[]=[
  exemplo({
    id:"lab-comprimento",nome:"Conversão de comprimento",grupo:"Medidas",
    descricao:"Converta uma medida e, se quiser, some uma segunda parcela.",
    metodo:"Um metro equivale a cem centímetros.",
    entradas:[campo("metros","Comprimento",0,1000,"m"),
      {id:"somar",tipo:"simnao",rotulo:"Adicionar centímetros?"},
      {...campo("extra","Parcela adicional",0,99,"cm"),visivel:v=>v.somar===true}],
    casos:[["Converta 1,5 m e acrescente 4 cm.",{metros:1.5,somar:true,extra:4}],
      ["Converta 3 m.",{metros:3,somar:false}]],
    resolver(v){
      const m=Number(v.metros), cm=m*100, extra=Number(v.extra??0);
      return {linhas:[linha("Total",cm+extra,"cm")],interpretacao:"Comprimento total em centímetros.",
        passos:[numero(m,5)+" × 100 = "+numero(cm,3),...(v.somar?[numero(cm,3)+" + "+numero(extra,3)+" = "+numero(cm+extra,3)]:[])]};
    }
  }),
  exemplo({
    id:"lab-pontos",nome:"Soma de pontos",grupo:"Instrumentos",interface:"escore",
    descricao:"Escolha uma pontuação para cada etapa.",metodo:"Some A, B e C. Cada etapa vale de zero a dois pontos.",
    entradas:["A","B","C"].map(id=>({id,tipo:"escolha",rotulo:"Etapa "+id,
      opcoes:["Ausente","Parcial","Completa"].map((rotulo,pontos)=>({id:String(pontos),rotulo,pontos}))})),
    casos:[["Marque as etapas como ausente, parcial e completa.",{A:"0",B:"1",C:"2"}]],
    resolver(v){
      const pontos=[v.A,v.B,v.C].map(Number), total=pontos.reduce((a,b)=>a+b,0);
      const nomes=["0 a 1","2 a 3","4 a 5","6"], indice=Math.floor(total/2);
      return {linhas:[linha("Total",total,"pontos")],faixa:{nomes,indice},
        interpretacao:"Faixa de pontuação: "+nomes[indice]+".",passos:[pontos.join(" + ")+" = "+total]};
    }
  }),
  exemplo({
    id:"lab-reta",nome:"Reta e ponto",grupo:"Medidas",interface:"grafico",
    descricao:"Compare um ponto com uma reta e suas paralelas.",metodo:"y = a × x + b. As paralelas ficam cinco unidades acima e abaixo.",
    entradas:[campo("a","Inclinação",0,5),campo("b","Intercepto",5,50),campo("x","Posição x",0,60),campo("y","Altura y",0,400)],
    casos:[["Compare o ponto (10, 32) com a reta y = 2x + 10.",{a:2,b:10,x:10,y:32}]],
    resolver(v){
      const a=Number(v.a),b=Number(v.b),x=Number(v.x),y=Number(v.y),alvo=a*x+b;
      return {linhas:[linha("Na reta",alvo),linha("Diferença",y-alvo)],
        interpretacao:Math.abs(y-alvo)<=5?"Dentro da faixa.":"Fora da faixa.",
        passos:[numero(a)+" × "+numero(x)+" + "+numero(b)+" = "+numero(alvo)],
        grafico:{min:0,max:60,x,y,curvas:["−5","Reta","+5"],ler:t=>[a*t+b-5,a*t+b,a*t+b+5]}};
    }
  }),
  exemplo({
    id:"lab-volume",nome:"Mesa de volumes",grupo:"Medidas",interface:"mesa",
    descricao:"Divida tinta em partes iguais e compare o fluxo de dois dispensadores.",
    metodo:"Divida o volume pelo número de partes e cada parte pelo tempo.",
    entradas:[campo("volume","Tinta",1,1000,"mL"),{...campo("partes","Partes",1,20),inteiro:true},
      campo("tempo","Tempo por parte",1,60,"min")],
    casos:[["Distribua 24 mL em quatro partes de três minutos.",{volume:24,partes:4,tempo:3}],
      ["Distribua 15 mL em duas partes de cinco minutos.",{volume:15,partes:2,tempo:5}]],
    resolver(v){
      const total=Number(v.volume),n=Number(v.partes),minutos=Number(v.tempo),volume=total/n;
      return {linhas:[linha("Por parte",volume,"mL"),linha("Fluxo",volume/minutos,"mL/min")],
        interpretacao:"Cada recipiente recebe a mesma quantidade.",fluxo:{volume,minutos},
        passos:[numero(total)+" ÷ "+n+" = "+numero(volume,3),numero(volume,3)+" ÷ "+numero(minutos)+" ≈ "+numero(volume/minutos,3)],
        secoes:[{titulo:"Comparação",itens:[1,2].map(k=>({nome:"Dispensador "+k,valor:numero(volume/minutos/k,3)+" mL/min",
          volume:numero(volume,3)+" mL",fonte,notas:["Tempo: "+numero(minutos*k)+" min"],alertas:[],outras:[]}))}]};
    }
  }),
  exemplo({
    id:"lab-instrumento",nome:"Sorteio de instrumento",grupo:"Instrumentos",interface:"instrumento",
    descricao:"Sorteie uma posição ou informe um número.",metodo:"Cada posição corresponde a um instrumento fictício.",
    sortear:()=>({posicao:1+Math.floor(Math.random()*3)}),
    entradas:[{...campo("posicao","Posição",1,3),inteiro:true}],
    casos:[["Identifique o instrumento da segunda posição.",{posicao:2}]],
    resolver(v){
      const nomes=["Régua A","Disco B","Esquadro C"],indice=Number(v.posicao)-1;
      return {linhas:[{rotulo:"Instrumento",valor:nomes[indice]}],interpretacao:"Posição "+v.posicao+" de 3.",
        passos:nomes.map((nome,i)=>(i+1)+". "+nome),faixa:{nomes,indice}};
    }
  })
];
