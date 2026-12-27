/*
 * Aquarela viva. Anima a pintura que já existe, sem desenhar nada novo: o traço treme em três redesenhos, como animação
 * feita à mão; a aguada se espalha a partir de uma gota, com pigmento acumulado na borda molhada; e, depois de seca, a
 * densidade da tinta continua variando devagar. Um contexto só atende a página inteira. Sem WebGL fica a imagem parada.
 */
const vertice="attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
const fragmento=`precision highp float;
uniform sampler2D img;uniform float t,umido,semente,cena;uniform vec3 fundo;uniform vec2 prop;varying vec2 v;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f(vec2 p){return .5*n(p)+.3*n(p*2.1+7.)+.2*n(p*4.3+3.);}
vec3 viva(vec3 a,vec2 p){vec4 c=texture2D(img,p);vec3 b=c.a>.5?c.rgb/c.a:vec3(1.);
  return max(b.r,max(b.g,b.b))-min(b.r,min(b.g,b.b))>max(a.r,max(a.g,a.b))-min(a.r,min(a.g,a.b))?b:a;}
void main(){
  vec2 q=v*prop;float redesenho=mod(floor(t*5.),3.)*17.;
  vec2 treme=(vec2(n(q*24.+redesenho),n(q*24.+40.+redesenho))-.5)*mix(.009,.004,cena);
  vec4 c=texture2D(img,v+treme/prop);
  // A cena vem sem papel: põe o papel de volta para separar traço e aguada, e tira no fim.
  vec3 cor=cena>.5?c.rgb+(1.-c.a)*fundo:c.a>.003?c.rgb/c.a:vec3(1.);
  float fluxo=f(q*3.+semente+vec2(t*.07,-t*.045));
  float chega=.6*f(q*4.+semente*3.)+.5*distance(q,vec2(prop.x*mix(.42,.78,cena),mix(.2,.4,cena)));
  float molhado=umido*mix(1.25,1.75,cena);
  float aberto=smoothstep(chega-.03,chega+.06,molhado);
  float borda=exp(-pow((molhado-chega-.03)/.045,2.))*(1.-smoothstep(.85,1.,umido));
  float densidade=mix(.5,1.55,fluxo)+borda*1.3;
  if(fundo.r<.5){
    vec3 d=cor-fundo;float s=max(d.r,max(d.g,d.b))-min(d.r,min(d.g,d.b));
    vec3 f2=clamp(fundo+d*mix(1.,densidade*aberto,smoothstep(.04,.16,s)),0.,1.);
    vec3 e=max((f2-fundo)/(1.-fundo),(fundo-f2)/fundo);float k=max(e.r,max(e.g,e.b));
    gl_FragColor=vec4(clamp(f2-(1.-k)*fundo,0.,k),k);return;
  }
  float mx=max(cor.r,max(cor.g,cor.b)),mn=min(cor.r,min(cor.g,cor.b));
  float aguada=smoothstep(.05,.17,mx-mn);
  vec3 seco=mix(vec3(1.),vec3(.1,.14,.17),clamp((.4-mx)/.26,0.,1.));
  vec3 tinta=pow(max(cor,.02),vec3(densidade));
  vec3 final=mix(cor,mix(seco,tinta,aberto),aguada);
  if(cena>.5){float k=1.-min(final.r,min(final.g,final.b));gl_FragColor=vec4(final-(1.-k),k);return;}
  vec4 saida=vec4(final*c.a,c.a);
  if(cena<.5){
    // A poça que escapou do contorno do assento, atrás do desenho.
    float forma=.33-length((v-vec2(.5,.27))*vec2(.78,1.35))+(f(q*3.4+semente*2.+t*.03)-.5)*.42;
    float poca=smoothstep(0.,.045,forma)*aberto,beira=exp(-pow((forma-.02)/.018,2.))*aberto;
    // A cor vem do ponto mais vivo do assento (livro e prancheta são brancos) e some antes da borda da folha.
    vec3 tom=viva(viva(viva(viva(vec3(1.),vec2(.28,.3)),vec2(.42,.2)),vec2(.5,.33)),vec2(.7,.31));
    vec2 m=smoothstep(vec2(0.),vec2(.07),v)*smoothstep(vec2(0.),vec2(.07),1.-v);
    float a=(poca*mix(.1,.26,fluxo)+beira*.2)*(1.-c.a)*m.x*m.y;
    saida+=vec4(tom*a,a);
  }
  gl_FragColor=saida;
}`;
type Motor={tela:HTMLCanvasElement;gl:WebGLRenderingContext;u:Record<string,WebGLUniformLocation|null>};
let motor:Motor|null|undefined;
const texturas=new Map<string,WebGLTexture>();
function ligar():Motor|null{
  if(motor!==undefined)return motor;
  motor=null;
  try{
    const tela=document.createElement("canvas"),gl=tela.getContext("webgl",{premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false});
    if(!gl)return null;
    const programa=gl.createProgram()!;
    for(const [tipo,fonte] of [[gl.VERTEX_SHADER,vertice],[gl.FRAGMENT_SHADER,fragmento]] as const){
      const s=gl.createShader(tipo)!;gl.shaderSource(s,fonte);gl.compileShader(s);gl.attachShader(programa,s);
    }
    gl.linkProgram(programa);
    if(!gl.getProgramParameter(programa,gl.LINK_STATUS))return null;
    gl.useProgram(programa);
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);gl.bindAttribLocation(programa,0,"p");
    const lugar=gl.getAttribLocation(programa,"p");gl.enableVertexAttribArray(lugar);gl.vertexAttribPointer(lugar,2,gl.FLOAT,false,0,0);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    const u=Object.fromEntries(["t","umido","semente","cena","fundo","prop"].map(n=>[n,gl.getUniformLocation(programa,n)]));
    tela.addEventListener("webglcontextlost",()=>{motor=null;texturas.clear()});
    motor={tela,gl,u};
  }catch{/* Sem WebGL fica a pintura parada. */}
  return motor;
}
/** A arte grande é reduzida em 2D antes de virar textura; direto na placa o traço fino sairia pontilhado. */
function textura(gl:WebGLRenderingContext,img:HTMLImageElement,largura:number){
  const nl=img.naturalWidth,alvo=Math.min(nl,Math.ceil(largura*1.15/160)*160),chave=img.currentSrc+"|"+alvo;
  let tx=texturas.get(chave);
  if(tx){gl.bindTexture(gl.TEXTURE_2D,tx);return}
  if(texturas.size>=24){const [velha,alvo]=texturas.entries().next().value!;gl.deleteTexture(alvo);texturas.delete(velha)}
  let fonte:HTMLImageElement|HTMLCanvasElement=img;
  if(alvo<nl){
    fonte=document.createElement("canvas");fonte.width=alvo;fonte.height=Math.max(1,Math.round(img.naturalHeight*alvo/nl));
    const c=fonte.getContext("2d")!;c.imageSmoothingQuality="high";c.drawImage(img,0,0,fonte.width,fonte.height);
  }
  tx=gl.createTexture()!;gl.bindTexture(gl.TEXTURE_2D,tx);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fonte);
  for(const [k,x] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);
  texturas.set(chave,tx);
}
export const QUADROS_POR_SEGUNDO=12;
/** Segundos que a gota leva para tomar o papel. */
export const MOLHAR=1.9;
export const umidade=(t:number)=>{const x=Math.min(1,Math.max(0,t/MOLHAR));return 1-(1-x)**2.2};
/** Pinta `img` em `canvas`. Chame `quadro` a cada passo do relógio; devolve falso enquanto a imagem parada deve ficar à vista. */
export function aquarela({semente=0,cena=false,noite=false,maximo=560}:{semente?:number;cena?:boolean;noite?:boolean;maximo?:number}={}){
  let t=0,resto=1;
  return (dt:number,img:HTMLImageElement|null,canvas:HTMLCanvasElement|null)=>{
    if(!img?.complete||!img.naturalWidth||!canvas)return false;
    const w0=canvas.clientWidth,h0=canvas.clientHeight;
    if(w0<56)return false;
    const m=ligar();
    if(!m)return false;
    t+=dt;resto+=dt;
    if(resto<1/QUADROS_POR_SEGUNDO)return true;
    resto=0;
    const e=Math.min(Math.min(devicePixelRatio||1,2),maximo/w0),w=Math.max(1,Math.round(w0*e)),h=Math.max(1,Math.round(h0*e));
    const {gl,tela,u}=m;
    if(tela.width<w||tela.height<h){tela.width=Math.max(tela.width,w);tela.height=Math.max(tela.height,h)}
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    try{textura(gl,img,w)}catch{return false}
    gl.viewport(0,0,w,h);gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(u.t,t);gl.uniform1f(u.umido,umidade(t));gl.uniform1f(u.semente,semente);gl.uniform1f(u.cena,cena?1:0);
    gl.uniform2f(u.prop,w/h,1);if(noite)gl.uniform3f(u.fundo,18/255,34/255,43/255);else gl.uniform3f(u.fundo,1,1,1);
    gl.drawArrays(gl.TRIANGLES,0,3);
    const c=canvas.getContext("2d")!;c.clearRect(0,0,w,h);c.drawImage(tela,0,tela.height-h,w,h,0,0,w,h);
    return true;
  };
}
