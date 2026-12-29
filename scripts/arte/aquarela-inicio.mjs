// Pigmento em camadas sobre papel transparente. Gerar na raiz com node scripts/arte/aquarela-inicio.mjs.
import sharp from "sharp";
const w=1050,h=720, pixels=Buffer.alloc(w*h*4);
let seed=473;
const sorte=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const ruido=Float32Array.from({length:65536},()=>sorte()-.5);
const misturar=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
function onda(x,y,r){
  x=x/r+100;y=y/r+100;
  const i=Math.floor(x),j=Math.floor(y),v=(a,b)=>ruido[(a+257*b)&65535];
  return misturar(misturar(v(i,j),v(i+1,j),x-i),misturar(v(i,j+1),v(i+1,j+1),x-i),y-j);
}
const lavagens=[[510,350,368,285,31,144,148,.27],[700,400,236,236,56,149,137,.34],
 [412,336,238,232,57,144,167,.31],[465,453,297,158,28,115,142,.21],[720,209,150,133,241,179,72,.42],
 [745,334,202,169,252,192,93,.18],[547,420,309,174,17,107,134,.24],[487,587,360,33,30,95,99,.26]];
for(let n=0;n<90;n++){
  const a=sorte()*6.28,r=.78+sorte()*.40,d=1+sorte()**3*9;
  lavagens.push([530+380*r*Math.cos(a),355+263*r*Math.sin(a),d,d*.92,28,132,142,.16+sorte()*.4]);
}
for(const [cx,cy,rx,ry,R,G,B,alpha] of lavagens){
 const k=sorte()*352;
 for(let y=Math.max(0,Math.floor(cy-ry*1.32));y<Math.min(h,cy+ry*1.32);y++)for(let x=Math.max(0,Math.floor(cx-rx*1.32));x<Math.min(w,cx+rx*1.32);x++){
  const f=onda(x+k,y,88)*.28+onda(x,y+k,27)*.115+onda(x+k,y,8)*.065+onda(x,y,2)*.038;
  const d=Math.hypot((x-cx)/rx,(y-cy)/ry)+f;
  if(d>=1)continue;
  const i=(y*w+x)*4,a=Math.min(.9,alpha*(.72+.5*onda(x,y,37)+.27*onda(x,y,8)+.32*(sorte()-.5)+.46*Math.exp(-80*(1-d)))*Math.min(1,(1-d)*75,x/55,y/52,(h-y)/52,(w-x)/55));
  const old=pixels[i+3]/255*(1-a),sum=old+a;
  if(!sum)continue;
  for(const [j,c] of [R,G,B].entries())pixels[i+j]=(c*a+pixels[i+j]*old)/sum;
  pixels[i+3]=255*sum;
 }
}
await sharp(pixels,{raw:{width:w,height:h,channels:4}}).webp({quality:81,alphaQuality:40}).toFile('src/arte/inicio/lavagem.webp');
