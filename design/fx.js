// The sums behind the effects of a layer. They get the finished picture of the layer on a sheet of its own and change it there: the layer
// itself stays as it was. Lengths are given in pixels of the artboard and noise hangs on the middle of the layer, so an effect looks the
// same on the screen, on the garment and in a file, only finer or coarser.
import {fxKinds} from '../design-fx.mjs'
import {canvasOf,field} from '../mockup/noise.js'
import {colorAt,fromHsl,lumaOf,rgbOf} from './adjust.js'
import {blur} from './blur.js'
import {calmEdge} from './cut.js'
import {contour} from './contour.js'
import {sweep} from './far.js'
import {swapper} from './swap.js'
import {look,takeOut} from './backdrop.js'
import {tidy} from './tidy.js'
import {along,opening,smear,spun,zoomed} from './gpu.js'
import {lab,mainColors,unlab} from './palette.js'
import {inkStyle} from './shapes.js'

const clamp=v=>v<0?0:v>1?1:v,mix=(a,b,t)=>a+(b-a)*t,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},frac=v=>v-Math.floor(v),rad=d=>d*Math.PI/180,bytes=c=>rgbOf(c).map(v=>v*255)
const hash=(x,y,s=0)=>{let n=Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1274126177)|0;n=Math.imul(n^n>>>13,1274126177);return ((n^n>>>16)>>>0)/4294967296}
const pull=(v,contrast)=>(v-.5)*(contrast>=0?1+contrast*3:1+contrast)+.5
// ----- One picture that can be looked at as numbers or as a canvas, whichever the next effect needs.
export class Pic{
 constructor(c){this.c=c;this.w=c.width;this.h=c.height;this.i=null;this.far=null}
 get x(){return this.c.getContext('2d',{willReadFrequently:true})}
 get data(){return (this.i||=this.x.getImageData(0,0,this.w,this.h)).data}
 get canvas(){if(this.i){this.x.putImageData(this.i,0,0);this.i=null}return this.c}
 set data(d){this.i=new ImageData(d,this.w,this.h);this.far=null}
 copy(){const c=canvasOf(this.w,this.h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(this.canvas,0,0);return c}
 soft(sigma){return blur(this.copy(),this.w,this.h,sigma)}
 // The softened colors as numbers. They stay right next to clear parts, because clear parts have no weight.
 around(sigma){if(sigma<.4){const d=this.data;return d.slice()}return this.soft(sigma).getContext('2d').getImageData(0,0,this.w,this.h).data}
 // How far every pixel is from the edge: below zero inside, above zero outside. Only right up to `reach`.
 edge(reach){const f=2**Math.max(0,Math.floor(Math.log2(reach/14)));if(!this.far||this.far.f>f){const {w,h}=this,W=Math.ceil(w/f),H=Math.ceil(h/f);let d;if(f>1){const c=canvasOf(W,H),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(this.canvas,0,0,w/f,h/f);d=x.getImageData(0,0,W,H).data}else d=this.data;const s=distance(d,W,H);this.far={f,d:f>1?larger(s,W,H,w,h,f):s}}return this.far.d}
}
function distance(d,w,h){
 const n=w*h,out=new Float32Array(n),inn=new Float32Array(n)
 for(let i=0;i<n;i++){const a=d[i*4+3]/255;if(a<=.004){out[i]=1e20;inn[i]=0}else if(a>=.996){out[i]=0;inn[i]=1e20}else{const e=.5-a;out[i]=e>0?e*e:0;inn[i]=e<0?e*e:0}}
 // Outside the sheet there is nothing.
 sweep(out,w,h);sweep(inn,w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const rim=Math.min(x,y,w-1-x,h-1-y)+.5;out[i]=Math.sqrt(out[i])-Math.min(Math.sqrt(inn[i]),rim)}return out
}
function larger(s,W,H,w,h,f){
 const out=new Float32Array(w*h);for(let y=0,i=0;y<h;y++){const v=Math.min(H-1,Math.max(0,(y+.5)/f-.5)),y0=v|0,y1=Math.min(H-1,y0+1),fy=v-y0;for(let x=0;x<w;x++,i++){const u=Math.min(W-1,Math.max(0,(x+.5)/f-.5)),x0=u|0,x1=Math.min(W-1,x0+1),fx=u-x0,a=s[y0*W+x0],b=s[y0*W+x1],c=s[y1*W+x0],d=s[y1*W+x1];out[i]=(a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy)*f}}return out
}
// Softens plain numbers with running averages.
function calm(a,w,h,r,rounds=2){
 r=Math.round(r);if(r<1)return a;let from=a,to=new Float32Array(a.length)
 for(let n=0;n<rounds;n++){
  for(let y=0;y<h;y++){const o=y*w;let s=from[o]*r;for(let x=0;x<r;x++)s+=from[o+Math.min(w-1,x)];for(let x=0;x<w;x++){s+=from[o+Math.min(w-1,x+r)]-(x?from[o+Math.max(0,x-r-1)]:0);to[o+x]=s/(r*2+1)}}
  const next=n||from!==a?from:new Float32Array(a.length)
  for(let x=0;x<w;x++){let s=to[x]*r;for(let y=0;y<r;y++)s+=to[Math.min(h-1,y)*w+x];for(let y=0;y<h;y++){s+=to[Math.min(h-1,y+r)*w+x]-(y?to[Math.max(0,y-r-1)*w+x]:0);next[y*w+x]=s/(r*2+1)}}
  from=next
 }return from
}
// ----- Noise. Every place in a field holds how many hundredths of it are lower, so "40 percent" really is 40 percent.
const evens=new Map()
function even(kind){
 if(!evens.has(kind)){const f=field(kind),n=f.length,count=new Uint32Array(4096),out=new Float32Array(n);for(const v of f)count[Math.min(4095,v*4095|0)]++;let sum=0;const at=count.map(c=>(sum+=c)-c);for(let i=0;i<n;i++){const v=f[i]*4095,b=Math.min(4095,v|0);out[i]=(at[b]+count[b]*(v-b))/n}evens.set(kind,out)}return evens.get(kind)
}
const plain=new Map(),raw=kind=>{if(!plain.has(kind))plain.set(kind,field(kind));return plain.get(kind)}
// Reads a field that repeats after `size` pixels of the sheet.
function read(f,size,seed=0,e,turn=0,stretch=1){
 const k=512/Math.max(1,size),c=Math.cos(rad(turn))*k,s=Math.sin(rad(turn))*k,ox=hash(seed,1)*512+1e5*512,oy=hash(seed,2)*512+1e5*512,X=e.x,Y=e.y
 return (x,y)=>{x+=X;y+=Y;const u=(x*c+y*s)/stretch+ox,v=y*c-x*s+oy,x0=Math.floor(u),y0=Math.floor(v),fx=u-x0,fy=v-y0,a=(y0&511)*512,b=(y0+1&511)*512,p=x0&511,q=x0+1&511,m=f[a+p]+(f[a+q]-f[a+p])*fx;return m+(f[b+p]+(f[b+q]-f[b+p])*fx-m)*fy}
}
const each=(p,fn)=>{const {data:d,w,h}=p;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4)if(d[i+3])fn(d,i,x,y)}
// ----- From tone to ink
// How see-through each part is as a whole, from 0 to 1, without counting the thin soft edge that all artwork has. A half clear part
// gets smaller dots of full ink, because a print has no half clear ink. The pixels themselves become as solid as they can be.
function solidly({data:d,w,h}){
 const n=w*h;let out=null;const near=[];for(const r of [1.5,3])for(let a=0;a<8;a++)near.push([Math.round(Math.cos(a*Math.PI/4)*r),Math.round(Math.sin(a*Math.PI/4)*r)])
 for(let i=0,y=0;y<h;y++)for(let x=0;x<w;x++,i++){const a=d[i*4+3];if(!a||a===255)continue;let top=a;for(const [q,z] of near){const X=x+q,Y=y+z;if(X>=0&&Y>=0&&X<w&&Y<h){const v=d[(Y*w+X)*4+3];if(v>top)top=v}}if(top<250){out||=new Float32Array(n).fill(1);out[i]=top/255}}
 if(out)for(let i=0;i<n;i++)if(out[i]<1)d[i*4+3]=Math.min(255,d[i*4+3]/out[i])
 return out
}
const reachOf=(s,p,e)=>{
 const d=p.around(s.size*e.k*.42*(1-(s.detail??.1)*.95+.095)),of=s.of||'dark',low=s.cut||0;return {d,at:i=>{const a=d[i+3];if(!a)return 0;const l=lumaOf(d[i],d[i+1],d[i+2])/255;let v=of==='clear'?a/255:of==='light'?l:1-l;v=pull(v,s.contrast||0)+(of==='light'||of==='clear'?1:-1)*(s.light||0);return low&&v<low?0:clamp(v)}}
}
// Puts `c` of 0 to 1 of ink on one pixel: in the ink color, in its own color, or on paper.
function inker(s,soft=null){
 const [r,g,b]=bytes(s.ink||'#1d1d1f'),[R,G,B]=bytes(s.ground||'#f5f5f7'),clear=s.of==='clear'
 return (d,i,c)=>{
  const a=clear?255:d[i+3]
  if(s.own){if(clear&&soft&&!d[i+3]){d[i]=soft[i];d[i+1]=soft[i+1];d[i+2]=soft[i+2]}if(s.paper){d[i]=mix(R,d[i],c);d[i+1]=mix(G,d[i+1],c);d[i+2]=mix(B,d[i+2],c);d[i+3]=a}else d[i+3]=a*c;return}
  if(s.paper){d[i]=mix(R,r,c);d[i+1]=mix(G,g,c);d[i+2]=mix(B,b,c);d[i+3]=a}else{d[i]=r;d[i+1]=g;d[i+2]=b;d[i+3]=a*c}
 }
}
// Which part of a cell fills first. Sorted, so a tone of 30 percent covers 30 percent of the cell.
const spotForms={round:(u,v)=>.5+.25*(Math.cos(u*6.2832)+Math.cos(v*6.2832)),oval:(u,v)=>.5+.3*Math.cos(u*6.2832)+.2*Math.cos(v*6.2832),square:(u,v)=>1-2*Math.max(Math.abs(u),Math.abs(v)),diamond:(u,v)=>1-Math.abs(u)-Math.abs(v),line:(u,v)=>.5+.5*Math.cos(v*6.2832),cross:(u,v)=>1-2*Math.min(Math.abs(u),Math.abs(v))},spotTables=new Map()
function spotOf(shape){
 const f=spotForms[shape];if(!spotTables.has(shape)){const n=160,count=new Float32Array(1025);for(let y=0;y<n;y++)for(let x=0;x<n;x++)count[Math.round(clamp(f((x+.5)/n-.5,(y+.5)/n-.5))*1024)]++;let sum=0;spotTables.set(shape,count.map(c=>(sum+=c)/(n*n)))}
 const t=spotTables.get(shape);return (u,v)=>t[clamp(f(u,v))*1024|0]
}
const fill=(tone,rank,gain)=>{if(tone<=.004)return 0;if(tone>=.996)return 1;let c=clamp((tone+rank-1)*gain+.5);if(tone<.04)c*=tone*25;else if(tone>.96)c=1-(1-c)*(1-tone)*25;return c}
// ----- Moving pixels. `where` puts the place to look into SX and SY.
let SX=0,SY=0
function pullPixels(p,where){
 const {data:d,w,h}=p,out=new Uint8ClampedArray(d.length)
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  where(x,y);if(!(SX>-1&&SY>-1&&SX<w&&SY<h))continue
  const x0=Math.floor(SX),y0=Math.floor(SY),fx=SX-x0,fy=SY-y0;let r=0,g=0,b=0,a=0
  for(let j=0;j<2;j++)for(let q=0;q<2;q++){const X=x0+q,Y=y0+j;if(X<0||Y<0||X>=w||Y>=h)continue;const o=(Y*w+X)*4,k=(q?fx:1-fx)*(j?fy:1-fy)*d[o+3];r+=d[o]*k;g+=d[o+1]*k;b+=d[o+2]*k;a+=k}
  if(a>.2){out[i]=r/a;out[i+1]=g/a;out[i+2]=b/a;out[i+3]=a+.5}
 }p.data=out
}
// Red, green and blue each from a place of their own.
function apartColors(p,places){
 const {data:d,w,h}=p,out=new Uint8ClampedArray(d.length),v=[0,0,0],A=[0,0,0]
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
  for(let c=0;c<3;c++){places[c](x,y);const X=Math.round(SX),Y=Math.round(SY);if(X<0||Y<0||X>=w||Y>=h){v[c]=A[c]=0;continue}const o=(Y*w+X)*4;A[c]=d[o+3];v[c]=d[o+c]*A[c]}
  const a=Math.max(A[0],A[1],A[2]);if(a){out[i]=v[0]/a;out[i+1]=v[1]/a;out[i+2]=v[2]/a;out[i+3]=a}
 }p.data=out
}
const ramp=list=>{const t=new Float32Array(1024*3);for(let i=0;i<1024;i++)t.set(colorAt(list,i/1023).slice(0,3).map(v=>v*255),i*3);return t}
const finishes={
 mirror:[[0,'#dfe6ee'],[.2,'#8fa0b4'],[.42,'#f7faff'],[.5,'#ffffff'],[.515,'#23272d'],[.66,'#5d6671'],[.84,'#c5ced8'],[1,'#ffffff']],dark:[[0,'#6d7580'],[.25,'#1b1e22'],[.45,'#aeb7c2'],[.5,'#f4f7fb'],[.52,'#08090b'],[.75,'#2b3036'],[1,'#8a939e']],
 sky:[[0,'#0b2f7a'],[.25,'#2f7fe0'],[.45,'#cfe8ff'],[.5,'#ffffff'],[.52,'#3a2a22'],[.72,'#9a7a5c'],[1,'#f6e6cf']],liquid:[[0,'#f8fafc'],[.12,'#5a626c'],[.26,'#eef2f6'],[.4,'#2b2f35'],[.55,'#ffffff'],[.7,'#7b8490'],[.85,'#f1f4f7'],[1,'#3a3f46']],
 gold:[[0,'#fff1b8'],[.22,'#c98a1b'],[.44,'#ffe58a'],[.5,'#fffbe6'],[.52,'#5a3205'],[.72,'#b87415'],[1,'#ffe08a']],rose:[[0,'#ffe3dc'],[.22,'#c27464'],[.44,'#ffd0c2'],[.5,'#fff6f3'],[.52,'#4a1c18'],[.72,'#a65a4e'],[1,'#ffcabb']]
}
const metals={silver:[[0,'#2c2f33'],[.45,'#9298a0'],[.8,'#dfe3e8'],[1,'#ffffff']],gold:[[0,'#3a2204'],[.4,'#a87218'],[.75,'#f0c75a'],[1,'#fff6cf']],copper:[[0,'#2b0f07'],[.4,'#94492a'],[.75,'#e59a6d'],[1,'#ffe6d3']],steel:[[0,'#0c0d0f'],[.45,'#3c4148'],[.8,'#7d858f'],[1,'#c6ccd3']]}
const heat=[[0,'#05061a'],[.18,'#2a0a6b'],[.36,'#a0148c'],[.54,'#ef3b2c'],[.72,'#ff9d1c'],[.88,'#ffee58'],[1,'#ffffff']]
// Which way the surface leans, from heights.
const lean=(f,w,h,x,y,i)=>{const a=f[x?i-1:i],b=f[x<w-1?i+1:i],c=f[y?i-w:i],d=f[y<h-1?i+w:i];SX=(b-a)/2;SY=(d-c)/2}
// ----- Patterns. Each says how far a place is inside the ink, in parts of one repeat.
const tri=v=>Math.abs(frac(v)-.5)*2
const patternForms={
 stripes:(u,v,l)=>l/2-Math.abs(frac(v)-.5),dots:(u,v,l)=>{const r=Math.floor(v*2);return l*.36-Math.hypot(frac(u+(r&1)/2)-.5,(frac(v*2)-.5)/2)},
 checker:(u,v,l)=>{const a=Math.abs(frac(u)-.5)-.25,b=Math.abs(frac(v)-.5)-.25,m=Math.min(Math.abs(a),Math.abs(b));return a*b>0?m:-m},grid:(u,v,l)=>l*.3-Math.min(Math.abs(frac(u)-.5),Math.abs(frac(v)-.5)),
 zigzag:(u,v,l)=>l/2-Math.abs(frac(v+tri(u)*.35)-.5),
 scales:(u,v,l)=>{const row=Math.floor(v*2);for(let r=row+1;r>row-2;r--){const cx=frac(u+(r&1)/2)-.5,cy=v-r/2,d=Math.hypot(cx,cy);if(cy>=0&&d<.5)return l*.16-Math.abs(d-.5+l*.08)}return -.1},
 weave:(u,v,l)=>{const a=Math.floor(u*2)+Math.floor(v*2)&1,x=frac(u*2)-.5,y=frac(v*2)-.5;return ((l*.45+.05)-Math.abs(a?x:y))/2},
 houndstooth:(u,v)=>{const i=Math.floor(frac(u)*8),j=Math.floor(frac(v)*8);return ((i+j)%4<2?i<4:j<4)?.2:-.2},
 carbon:(u,v,l)=>{const i=Math.floor(u*4),j=Math.floor(v*4),on=((i+j)%4+4)%4<2,x=on?frac(v*4):frac(u*4);return (Math.sin(x*Math.PI)-(1-l)*1.1)*.12*(on?1:.7)}
}
// ----- The effects that work on the pixels of the artwork. `s` holds the settings, `e` the size and place of the sheet.
const runs={
 fade(p,s){const L=s.lift*70,k=1-s.amount*.45,q=1-s.amount*.5;each(p,(d,i)=>{const l=lumaOf(d[i],d[i+1],d[i+2]);for(let c=0;c<3;c++){let v=l+(d[i+c]-l)*q;v=128+(v-128)*k+L*(1-v/255);d[i+c]=v*(1+[.1,.03,-.14][c]*s.warmth)}})},
 worn(p,s,e){const a=read(even('wear'),s.size*e.k,s.seed,e),b=read(even('grain'),s.size*e.k*.35,s.seed+7,e,31),c=read(even('patch'),s.size*e.k*2.6,s.seed+3,e,12),edge=1/(.02+s.soft*.5);each(p,(d,i,x,y)=>{const n=a(x,y)*(.72-s.fine*.4)+b(x,y)*(.1+s.fine*.4)+c(x,y)*.18;d[i+3]*=clamp((n-.5+(1-s.amount)*.62-.12)*edge+.5)})},
 cracks(p,s,e){const a=read(raw('crack'),s.size*e.k,s.seed,e),b=read(even('patch'),s.size*e.k*2.2,s.seed+5,e,20),c=read(even('grain'),s.size*e.k*.5,s.seed+9,e);each(p,(d,i,x,y)=>{const w=s.amount*.34*mix(1,smooth(b(x,y)*1.5-.25)*1.7,s.patchy)*(.55+c(x,y)*.9);if(w>.004)d[i+3]*=clamp((a(x,y)-w)/(.02+w*.35)+.5)})},
 edges(p,s,e){const r=s.depth*e.k,f=p.edge(r*2),a=read(even('wear'),s.size*4*e.k,s.seed,e),b=read(even('grain'),s.size*2.4*e.k,s.seed+2,e,40),{w}=p;each(p,(d,i,x,y)=>{const n=a(x,y)*.6+b(x,y)*.4,cut=r*mix(.5,smooth((n-.2)*1.6)*1.5,s.amount);d[i+3]*=clamp(-f[y*w+x]-cut+.5)});p.far=null},
 washed(p,s,e){const a=read(even('wear'),s.size*e.k,s.seed,e),b=read(even('grain'),s.size*e.k*.4,s.seed+4,e,50),c=read(even('patch'),s.size*e.k*3,s.seed+1,e),f=1-s.fade*.55;each(p,(d,i,x,y)=>{const n=a(x,y)*.4+b(x,y)*.6,g=mix(.4,1.5,c(x,y));d[i+3]*=f*(1-smooth((n-1+s.amount*.75*g)*3.2)*.95)})},
 weather(p,s,e){const a=read(even('wear'),s.size*e.k*.7,s.seed,e,s.angle,1+s.streak*7),b=read(even('patch'),s.size*e.k*1.6,s.seed+2,e),c=read(even('grain'),s.size*e.k*.3,s.seed+8,e,s.angle,1+s.streak*4);each(p,(d,i,x,y)=>{const n=a(x,y)*.45+b(x,y)*.3+c(x,y)*.25,t=smooth((n-1+s.amount*.72)*4.5),k=1-t*.35;d[i]*=k;d[i+1]*=k;d[i+2]*=k;d[i+3]*=1-t})},
 erode(p,s,e){const r=s.depth*e.k,f=p.edge(Math.max(2,r*2.5)),a=read(even('wear'),s.size*5*e.k,s.seed,e),b=read(even('grain'),s.size*6*e.k,s.seed+3,e,25),{w}=p;each(p,(d,i,x,y)=>{const n=a(x,y)*.5+b(x,y)*.5,cut=r*(1+(n-.5)*3*s.rough),hole=s.holes?clamp((b(x,y)-1+s.holes*.16)*14):0;d[i+3]*=clamp(-f[y*w+x]-Math.max(0,cut)+.5)*(1-hole)});p.far=null},
 grain(p,s,e){const z=s.size*e.k,k=Math.min(1,z+.25),amp=s.amount*k,g=c=>z>1.5?read(even('grain'),z*128,s.seed+c*11,e):(x,y)=>hash(x+e.x,y+e.y,s.seed+c*11),a=g(0),b=s.mono?a:g(1),c=s.mono?a:g(2);each(p,(d,i,x,y)=>{const n=a(x,y)-.5;if(s.cut){d[i+3]*=clamp(1-Math.max(0,n+.5-(1-s.amount*.9))*6*k);return}const v=amp*190;d[i]+=n*v;d[i+1]+=(s.mono?n:b(x,y)-.5)*v;d[i+2]+=(s.mono?n:c(x,y)-.5)*v})},
 paper(p,s,e){const z=s.size*e.k,a=read(even('wear'),z*1.2,s.seed,e,12,4),b=read(even('wear'),z*1.2,s.seed+2,e,102,4),c=read(even('grain'),z*.8,s.seed+5,e),q=read(raw('crack'),z*7,s.seed+6,e),{w}=p,f=p.edge(6);each(p,(d,i,x,y)=>{const n=Math.max(a(x,y),b(x,y))*.6+c(x,y)*.4;let m=smooth((n-1+s.amount*.55)*6);if(s.crease)m=Math.max(m,clamp(1-(q(x,y)-s.crease*.035)/(.012+s.crease*.03))*c(x,y)*1.5);d[i+3]*=1-clamp(m)*(f[y*w+x]>-1.5?.8:1)})},
 oldcopy(p,s,e){const put=inker(s),b=read(even('grain'),s.size*e.k*42,s.seed,e),c=read(even('patch'),s.size*e.k*90,s.seed+3,e),t=read(even('wear'),s.size*e.k*50,s.seed+4,e,90,14),q=p.around(2*e.k);each(p,(d,i,x,y)=>{const n=b(x,y),l=1-(lumaOf(d[i],d[i+1],d[i+2])*.6+lumaOf(q[i],q[i+1],q[i+2])*.4)/255;let v=clamp((l-(1-s.level)+(n-.5)*s.noise*.9)*5+.5);v*=1-smooth((t(x,y)-1+s.streak*.4)*5)*.85;v=Math.max(v,clamp((n*c(x,y)-1+s.noise*.13)*30)*.9);put(d,i,v)})},
 halftone(p,s,e){
  const z=Math.max(1,s.size*e.k),t=reachOf(s,p,e),put=inker(s,t.d),spot=spotOf(s.shape),gain=Math.max(1.2,z/2.7),c=Math.cos(rad(s.angle))/z,q=Math.sin(rad(s.angle))/z,{data:d,w,h}=p,all=s.of==='clear',part=!all&&!s.paper&&solidly(p)
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){if(!d[i+3]&&!(all&&t.d[i+3]))continue;const X=x+e.x,Y=y+e.y,u=X*c+Y*q,v=Y*c-X*q;put(d,i,fill(clamp(t.at(i)*(part?part[i/4]:1)*s.dot*s.dot),spot(u-Math.round(u),v-Math.round(v)),gain))}p.far=null
 },
 colorhalf(p,s,e){
  const z=Math.max(1,s.size*e.k),spot=spotOf('round'),gain=Math.max(1.2,z/2.7),soft=p.around(z*.42*(1-s.detail*.95+.095)),[R,G,B]=bytes(s.ground),turns=[15,75,0,45].map(a=>[Math.cos(rad(a+s.angle))/z,Math.sin(rad(a+s.angle))/z]),k=new Float32Array(4),part=!s.paper&&solidly(p)
  each(p,(d,i,x,y)=>{
   const r=clamp(pull(soft[i]/255,s.contrast)+s.light),g=clamp(pull(soft[i+1]/255,s.contrast)+s.light),b=clamp(pull(soft[i+2]/255,s.contrast)+s.light),m=1-Math.max(r,g,b),K=m*m,n=1-K||1;k[0]=(1-r-K)/n;k[1]=(1-g-K)/n;k[2]=(1-b-K)/n;k[3]=K
   const X=x+e.x,Y=y+e.y;for(let c=0;c<4;c++){const [a,q]=turns[c],u=X*a+Y*q,v=Y*a-X*q;k[c]=fill(clamp(k[c]*(part?part[i/4]:1)*s.dot*s.dot),spot(u-Math.round(u),v-Math.round(v)),gain)*s.strength}
   const n0=1-k[3]*.92,v0=(1-k[0]*.95)*(1-k[1]*.06)*n0,v1=(1-k[0]*.35)*(1-k[1]*.9)*(1-k[2]*.05)*n0,v2=(1-k[0]*.08)*(1-k[1]*.45)*(1-k[2]*.92)*n0
   if(s.paper){d[i]=R*v0;d[i+1]=G*v1;d[i+2]=B*v2;return}
   // Without paper the ink is as clear as the paper would have been white.
   const a=1-Math.min(v0,v1,v2);if(a<.004){d[i+3]=0;return}d[i]=(v0-1+a)/a*255;d[i+1]=(v1-1+a)/a*255;d[i+2]=(v2-1+a)/a*255;d[i+3]*=a
  });p.far=null
 },
 hatch(p,s,e){
  const z=Math.max(2,s.size*e.k),t=reachOf(s,p,e),put=inker(s),n=s.levels,wob=read(even('wear'),z*22,3,e),part=!s.paper&&s.of!=='clear'&&solidly(p),lines=Array.from({length:n},(_,j)=>{const a=rad(s.angle+[0,90,45,-45][j]);return [Math.cos(a)/z,Math.sin(a)/z]})
  each(p,(d,i,x,y)=>{const v=t.at(i)*(part?part[i/4]:1),X=x+e.x,Y=y+e.y,o=(wob(x,y)-.5)*s.wobble*1.4;let c=0;for(let j=0;j<n;j++){const q=clamp((v-j/(n+.6))*(n+.6)/2.1);if(!q)break;const [a,b]=lines[j],l=Math.abs(frac(Y*a-X*b+o)-.5)*z;c=Math.max(c,clamp(q*.42*z*s.dot*(1+(wob(x+99,y)-.5)*s.wobble)-l+.5)*Math.min(1,q*z))}put(d,i,c)});p.far=null
 },
 stipple(p,s,e){
  const z=Math.max(1.6,s.size*e.k),t=reachOf({...s,size:s.size*1.2},p,e),put=inker(s),{w,h,data:d}=p,part=!s.paper&&s.of!=='clear'&&solidly(p),ink=new Float32Array(w*h),gx=Math.floor(e.x/z)-1,gy=Math.floor(e.y/z)-1
  // Tones that a dot cannot cover alone get more dots, on a finer grid.
  for(let round=0;round<3;round++){const g=z/(1+round*.35),nx=Math.ceil(w/g)+3,ny=Math.ceil(h/g)+3,sx=Math.floor(e.x/g)-1,sy=Math.floor(e.y/g)-1;for(let j=0;j<ny;j++)for(let q=0;q<nx;q++){const cx=sx+q,cy=sy+j,X=(cx+.5+(hash(cx,cy,s.seed+round*50)-.5)*.95)*g-e.x,Y=(cy+.5+(hash(cy,cx,s.seed+9+round*50)-.5)*.95)*g-e.y,ix=X|0,iy=Y|0;if(X<0||Y<0||ix>=w||iy>=h)continue;const v=t.at((iy*w+ix)*4)*(part?part[iy*w+ix]:1)*1.25-round*.33;if(v<=0||hash(cx,cy,s.seed+77+round)>v*2.2)continue
   const r=Math.max(.45,s.dot*z*.62*Math.sqrt(Math.min(1,v))),R=Math.ceil(r+1);for(let b=Math.max(0,iy-R);b<=Math.min(h-1,iy+R);b++)for(let a=Math.max(0,ix-R);a<=Math.min(w-1,ix+R);a++){const c=clamp(r+.5-Math.hypot(a-X,b-Y));if(c>ink[b*w+a])ink[b*w+a]=c}}}
  for(let i=0;i<ink.length;i++)if(d[i*4+3])put(d,i*4,ink[i]);p.far=null
 },
 dither(p,s,e){
  const z=Math.max(1,s.size*e.k),{w,h,data:d}=p,ox=frac(e.x/z)*z,oy=frac(e.y/z)*z,W=Math.ceil((w+ox)/z)+1,H=Math.ceil((h+oy)/z)+1,sum=new Float32Array(W*H*5)
  for(let y=0,i=0;y<h;y++){const r=Math.floor((y+oy)/z)*W;for(let x=0;x<w;x++,i+=4){const a=d[i+3],o=(r+Math.floor((x+ox)/z))*5;sum[o+4]++;if(!a)continue;sum[o]+=d[i]*a;sum[o+1]+=d[i+1]*a;sum[o+2]+=d[i+2]*a;sum[o+3]+=a}}
  const n=s.own?3:1,val=new Float32Array(W*H*n);for(let o=0;o<W*H;o++){const a=sum[o*5+3]||1,c=[0,1,2].map(q=>sum[o*5+q]/a/255);for(let q=0;q<n;q++)val[o*n+q]=pull(n>1?c[q]:lumaOf(...c),s.contrast)+s.light}
  const L=s.own?s.steps-1:1,bayer=(x,y)=>{let v=0,q=0;for(let b=2;b>=0;b--){const X=x>>q&1,Y=y>>q&1;v|=((X^Y)<<1|Y)<<b*2;q++}return (v+.5)/64},bx=Math.floor(e.x/z),by=Math.floor(e.y/z)
  for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let q=0;q<n;q++){const o=(y*W+x)*n+q;if(!sum[(y*W+x)*5+3])continue;const v=val[o],r=s.way==='spread'?Math.round(clamp(v)*L)/L:Math.min(L,Math.floor(clamp(v)*L+(s.way==='noise'?hash(x+bx,y+by,q*31+5)*.98:bayer(x+bx&7,y+by&7))))/L;if(s.way==='spread'){const f=v-r,go=(a,b,k)=>{if(a>=0&&a<W&&b<H)val[(b*W+a)*n+q]+=f*k};go(x+1,y,7/16);go(x-1,y+1,3/16);go(x,y+1,5/16);go(x+1,y+1,1/16)}val[o]=r}
  const put=inker(s);for(let y=0,i=0;y<h;y++){const r=Math.floor((y+oy)/z)*W;for(let x=0;x<w;x++,i+=4){const o=r+Math.floor((x+ox)/z),on=sum[o*5+3]/sum[o*5+4]>127;if(!on){d[i+3]=0;continue}d[i+3]=255;if(s.own){d[i]=val[o*3]*255;d[i+1]=val[o*3+1]*255;d[i+2]=val[o*3+2]*255}else put(d,i,s.of==='light'?val[o]:1-val[o])}}p.far=null
 },
 bitmap(p,s,e){const q=p.around(s.smooth*e.k),put=inker(s),g=Math.max(3,s.smooth*e.k*2);each(p,(d,i)=>{const l=lumaOf(q[i],q[i+1],q[i+2])/255,v=clamp((s.level-l)*g*1.6+.5);put(d,i,s.invert?1-v:v)});p.far=null},
 bleed(p,s,e){
  const r=Math.max(.6,s.spread*e.k),f=p.edge(r*2.5),a=read(even('wear'),s.size*4*e.k,s.seed,e),b=read(even('grain'),s.size*5*e.k,s.seed+2,e,33),q=p.around(r),{data:d,w,h}=p,g=calm(f.slice(),w,h,r*.7)
  for(let y=0,i=0,o=0;y<h;y++)for(let x=0;x<w;x++,i+=4,o++){if(f[o]>r*2.6)continue;const n=a(x,y)*.6+b(x,y)*.4,v=clamp(r*(1+(n-.5)*2.4*s.rough)-g[o]+.5);if(!v){d[i+3]=0;continue}if(!d[i+3]&&q[i+3]){d[i]=q[i];d[i+1]=q[i+1];d[i+2]=q[i+2]}const rim=1-s.pool*.55*smooth(1-Math.abs(g[o]-r*.45)/(r*1.1));d[i]*=rim;d[i+1]*=rim;d[i+2]*=rim;d[i+3]=Math.max(d[i+3]*(f[o]<0?1:0),v*255)}p.far=null
 },
 screen(p,s,e){const z=Math.max(1.5,s.mesh*e.k),fine=Math.min(1,s.mesh*e.k/2.4),a=read(even('patch'),s.mesh*90*e.k,s.seed,e),b=read(even('grain'),s.mesh*24*e.k,s.seed+3,e);each(p,(d,i,x,y)=>{const X=(x+e.x)/z*6.2832,Y=(y+e.y)/z*6.2832,m=(1-Math.cos(X))*(1-Math.cos(Y))/4,u=a(x,y),n=b(x,y);let k=1-s.amount*fine*.8*(1-Math.sqrt(m))*mix(.55,1.35,u)-s.uneven*.35*u;k*=1-clamp((n-1+s.holes*.09)*22);d[i+3]*=clamp(k)});p.far=null},
 chrome(p,s,e){
  const {w,h}=p,r=Math.max(1,s.depth*e.k),f=p.edge(r*1.2),g=new Float32Array(w*h);for(let i=0;i<g.length;i++){const t=clamp(-f[i]/r);g[i]=Math.sqrt(1-(1-t)*(1-t))*r}
  const H=calm(g,w,h,Math.max(1,r*.09)),n=read(even('patch'),Math.max(e.box.w,e.box.h)*1.1,s.seed,e),m=read(even('wear'),Math.max(e.box.w,e.box.h)*1.4,s.seed+4,e),lut=ramp(finishes[s.look]),lx=Math.cos(rad(s.angle)),ly=Math.sin(rad(s.angle)),c=.35+s.shine*1.15,span=Math.abs(lx)*e.box.w+Math.abs(ly)*e.box.h||1,cx=e.box.x+e.box.w/2,cy=e.box.y+e.box.h/2
  each(p,(d,i,x,y)=>{lean(H,w,h,x,y,i>>2);const slope=(SX*lx+SY*ly)*.62,flat=((x-cx)*-lx+(y-cy)*-ly)/span,o=(n(x,y)-.5)*s.wave*.7+(m(x,y)-.5)*s.wave*.35;let t=.5+flat*(.35+s.bands*.8)-slope*.8+o;t=Math.abs(((t+1)%2+2)%2-1);t=1-t;const j=Math.round(clamp(t)*1023)*3,l=lumaOf(lut[j],lut[j+1],lut[j+2]),k=128+(l-128)*c-l;d[i]=lut[j]+k;d[i+1]=lut[j+1]+k;d[i+2]=lut[j+2]+k})
 },
 metal(p,s,e){const lut=ramp(metals[s.metal]),b=read(even('grain'),e.k*900,s.seed,e,s.angle,26),z=s.size*e.k,a=rad(s.angle+90+18),cx=Math.cos(a)/z,cy=Math.sin(a)/z,n=read(even('patch'),z*2,s.seed+2,e);each(p,(d,i,x,y)=>{const l=lumaOf(d[i],d[i+1],d[i+2])/255,X=x+e.x,Y=y+e.y,q=.5+.5*Math.cos((X*cx+Y*cy+n(x,y)*.35)*6.2832),v=clamp(.3+l*.45+(q*q-.4)*s.shine*.75+(b(x,y)-.5)*s.brush*.5),j=Math.round(v*1023)*3;d[i]=lut[j];d[i+1]=lut[j+1];d[i+2]=lut[j+2]})},
 holo(p,s,e){const z=s.size*e.k,a=rad(s.angle),cx=Math.cos(a)/z,cy=Math.sin(a)/z,n=read(even('patch'),z*1.8,s.seed,e),m=read(even('wear'),z*2.6,s.seed+3,e,40);each(p,(d,i,x,y)=>{const l=lumaOf(d[i],d[i+1],d[i+2])/255,f=(n(x,y)+m(x,y)*.6)*s.fold*1.1,t=(x+e.x)*cx+(y+e.y)*cy+f+l*.35,c=fromHsl(t*360,1-s.soft*.25,.56+s.soft*.2),g=Math.max(0,Math.sin((t*2.1+f)*6.2832))**6*.45,k=.55+l*.5;for(let q=0;q<3;q++)d[i+q]=mix(d[i+q],clamp(c[q]*k+g)*255,s.amount)})},
 split(p,s,e){const x=Math.cos(rad(s.angle))*s.by*e.k/2,y=Math.sin(rad(s.angle))*s.by*e.k/2;apartColors(p,[1,0,-1].map(n=>(X,Y)=>{SX=X+x*n;SY=Y+y*n}))},
 fringe(p,s,e){const {x,y,w,h}=e.box,cx=x+w/2,cy=y+h/2,r=Math.hypot(w,h)/2||1;apartColors(p,[1,0,-1].map(n=>(X,Y)=>{const k=1+n*s.by*e.k/r;SX=cx+(X-cx)*k;SY=cy+(Y-cy)*k}))},
 glitch(p,s,e){
  const z=Math.max(1,s.size*e.k),rows=new Map(),row=Y=>{let y=Y+e.y,n=0;const big=Math.floor(y/z);n=big*8+Math.floor(frac(y/z)*(1+Math.floor(hash(big,1,s.seed)*4)));let v=rows.get(n);if(v===undefined){v=hash(n,3,s.seed)<s.amount?(hash(n,4,s.seed)*2-1)*s.by*e.k:0;rows.set(n,v)}return v}
  apartColors(p,[1,0,-1].map(q=>(X,Y)=>{const o=row(Y);SX=X-o+q*s.split*e.k*(o?1:.35)/2;SY=Y}))
 },
 pixels(p,s,e){
  const z=Math.max(1,s.size*e.k),{w,h,data:d}=p,brick=s.shape==='brick',oy=frac(e.y/z)*z,row0=Math.floor(e.y/z),H=Math.ceil((h+oy)/z)+1,ox=frac(e.x/z)*z,W=Math.ceil((w+ox)/z)+3,sum=new Float32Array(W*H*5),half=r=>brick&&(r+row0&1)?z/2:0
  for(let y=0,i=0;y<h;y++){const r=Math.floor((y+oy)/z),q=half(r)+ox;for(let x=0;x<w;x++,i+=4){const o=(r*W+Math.floor((x+q)/z))*5,a=d[i+3];sum[o+4]++;if(!a)continue;sum[o]+=d[i]*a;sum[o+1]+=d[i+1]*a;sum[o+2]+=d[i+2]*a;sum[o+3]+=a}}
  const g=s.gap*z/2,R=z/2-g;for(let y=0,i=0;y<h;y++){const r=Math.floor((y+oy)/z),q=half(r)+ox,v=y+oy-r*z+.5;for(let x=0;x<w;x++,i+=4){const c=Math.floor((x+q)/z),o=(r*W+c)*5,a=sum[o+3],u=x+q-c*z+.5;if(!a||a/sum[o+4]<100){d[i+3]=0;continue}d[i]=sum[o]/a;d[i+1]=sum[o+1]/a;d[i+2]=sum[o+2]/a;d[i+3]=255*(s.shape==='round'?clamp(R-Math.hypot(u-z/2,v-z/2)+.5):s.gap?clamp(Math.min(u,z-u,v,z-v)-g+.5):1)}}p.far=null
 },
 scan(p,s,e){const z=Math.max(1,s.size*e.k),c=Math.cos(rad(s.angle))/z,q=Math.sin(rad(s.angle))/z,g=Math.min(1,z/3);each(p,(d,i,x,y)=>{const l=Math.abs(frac((y+e.y)*c-(x+e.x)*q)-.5)*z,v=clamp(s.width*z/2-l+.5)*s.amount*mix(s.width,1,g);if(s.cut)d[i+3]*=1-v;else{d[i]*=1-v;d[i+1]*=1-v;d[i+2]*=1-v}});if(s.cut)p.far=null},
 blocks(p,s,e){const z=Math.max(2,s.size*e.k),near=(X,Y)=>{let u=(X+e.x)/z,v=(Y+e.y)/(z*.42),n=0;for(let l=0;l<3;l++){const a=Math.floor(u),b=Math.floor(v);if(hash(a,b,s.seed+l*9)<s.amount*.55){SX=X-(hash(a,b,s.seed+l*9+1)*2-1)*s.by*e.k;SY=Y-(hash(a,b,s.seed+l*9+2)*2-1)*s.by*e.k*.25;return}u=u*1.7+3;v=v*2.3+5}SX=X;SY=Y};pullPixels(p,(X,Y)=>{near(X,Y);SX=Math.round(SX);SY=Math.round(SY)})},
 lens(p,s,e){const {x,y,w,h}=e.box,cx=x+w/2,cy=y+h/2,r=Math.hypot(w,h)/2||1,a=s.amount*.6;pullPixels(p,(X,Y)=>{const dx=X-cx,dy=Y-cy,q=(dx*dx+dy*dy)/(r*r),k=a>=0?(1+a*q)/(1+a):1/(1-a*(1-q)*.9)*(1);SX=cx+dx*(a>=0?k*(1+a*.0):k*(1-a*.0));SY=cy+dy*k})},
 trails(p,s,e){const from=p.copy(),c=canvasOf(p.w,p.h),x=c.getContext('2d',{willReadFrequently:true}),n=s.count,dx=Math.cos(rad(s.angle))*s.by*e.k/n,dy=Math.sin(rad(s.angle))*s.by*e.k/n;const lay=i=>{x.globalAlpha=(1-s.fade*(i/(n+.5)))*(s.fade>0?mix(1,Math.min(1,14/n),s.fade*.6):1);x.drawImage(from,dx*i,dy*i)};if(s.behind){for(let i=n;i>0;i--)lay(i);x.globalAlpha=1;x.drawImage(from,0,0)}else{for(let i=0;i<=n;i++)lay(i)}p.c=c;p.i=null;p.far=null},
 soften(p,s,e){p.c=p.soft(s.size*e.k*.5);p.i=null;p.far=null},
 motion(p,s,e){const a=rad(s.angle),l=s.by*e.k,x=Math.cos(a)*l,y=Math.sin(a)*l;smeared(p,s,[s.side==='both'?along(x,y):along(x,y,0,1)])},
 zoomblur(p,s,e){smeared(p,s,[zoomed(...middle(s,e),s.by*e.k,Math.hypot(e.box.w,e.box.h)/2)])},
 spinblur(p,s,e){smeared(p,s,[spun(...middle(s,e),s.by*e.k,Math.hypot(e.box.w,e.box.h)/2)])},
 lensblur(p,s,e){smeared(p,s,opening(s.size*e.k,s.turn),1+s.light*5)},
 sharpen(p,s,e){const q=p.around(s.size*e.k*.5),low=s.least*24;each(p,(d,i)=>{const v=lumaOf(d[i],d[i+1],d[i+2])-lumaOf(q[i],q[i+1],q[i+2]),k=low?smooth((Math.abs(v)-low*.5)/low):1,b=v*k*s.amount;d[i]+=b;d[i+1]+=b;d[i+2]+=b})},
 // Soft edges are a mix of the artwork and what was behind it. The part that was behind is taken out again, or covered by its neighbors.
 pure(p,s,e){
  if(s.way==='mix'){const b=bytes(s.from);each(p,(d,i)=>{const a=d[i+3]/255;if(a<.996)for(let c=0;c<3;c++)d[i+c]=(d[i+c]-b[c]*(1-a))/a});return}
  const {data:d,w,h}=p,m=new Uint8Array(w*h);for(let i=0;i<m.length;i++)m[i]=d[i*4+3];calmEdge(d,m,w,h,Math.max(1,Math.round(s.size*e.k)))
 },
 // Works on the middle tones, so black stays black and white stays white.
 clarity(p,s,e){const q=p.around(s.size*e.k*.5);each(p,(d,i)=>{const l=lumaOf(d[i],d[i+1],d[i+2]),v=l-lumaOf(q[i],q[i+1],q[i+2]),t=l/127.5-1,b=v*s.amount*(1-t*t*t*t);d[i]+=b;d[i+1]+=b;d[i+2]+=b})},
 // Evens out small steps in tone and keeps the big ones: edges stay where they are.
 calm(p,s,e){
  const {w,h,data:d}=p,n=w*h,r=Math.max(1,s.size*e.k*.5),soft=(s.amount*.16)**2+1e-6,o=[0,1,2].map(()=>new Float32Array(n)),g=new Float32Array(n),W=new Float32Array(n);for(let i=0;i<n;i++){const j=i*4,a=d[j+3]/255,R=d[j]/255,G=d[j+1]/255,B=d[j+2]/255,y=.3*R+.59*G+.11*B;W[i]=a;g[i]=y;o[0][i]=y*a;o[1][i]=(R-y)*a;o[2][i]=(B-y)*a}
  const ga=new Float32Array(n),gg=new Float32Array(n);for(let i=0;i<n;i++){ga[i]=g[i]*W[i];gg[i]=g[i]*g[i]*W[i]}const mw=calm(W,w,h,r,1).slice(),mg=calm(ga,w,h,r,1).slice(),mm=calm(gg,w,h,r,1).slice()
  const A=new Float32Array(n),B=new Float32Array(n);for(let i=0;i<n;i++){const k=mw[i]||1,m=mg[i]/k,v=Math.max(0,mm[i]/k-m*m),t=v/(v+soft);A[i]=t*mw[i];B[i]=m*(1-t)*mw[i]}
  const sa=calm(A,w,h,r,1).slice(),sb=calm(B,w,h,r,1).slice(),sw=calm(mw,w,h,r,1).slice(),wide=r*1.6,u=calm(o[1],w,h,wide,2).slice(),v=calm(o[2],w,h,wide,2).slice(),ow=calm(W,w,h,wide,2).slice()
  for(let i=0;i<n;i++){const j=i*4;if(!d[j+3])continue;const k=sw[i]||1,y=(sa[i]*g[i]+sb[i])/k,q=ow[i]||1,m=mg[i]/(mw[i]||1),flat=1-clamp(Math.max(0,mm[i]/(mw[i]||1)-m*m)/(soft*4)),c=s.color*flat*Math.min(1,s.amount*2),cr=mix(d[j]/255-g[i],u[i]/q,c),cb=mix(d[j+2]/255-g[i],v[i]/q,c),R=y+cr,Z=y+cb,G=(y-.3*R-.11*Z)/.59;d[j]=R*255;d[j+1]=G*255;d[j+2]=Z*255}
 },
 bloom(p,s,e){
  const c=p.copy(),x=c.getContext('2d',{willReadFrequently:true}),m=x.getImageData(0,0,p.w,p.h),t=bytes(s.tint);for(let i=0;i<m.data.length;i+=4){const l=lumaOf(m.data[i],m.data[i+1],m.data[i+2])/255;m.data[i+3]*=smooth((l-s.level+.12)/.24)}x.putImageData(m,0,0);const q=blur(c,p.w,p.h,s.size*e.k*.5).getContext('2d').getImageData(0,0,p.w,p.h).data
  each(p,(d,i)=>{const a=q[i+3]/255*s.amount;for(let j=0;j<3;j++)d[i+j]=255-(255-d[i+j])*(1-Math.min(1,a*q[i+j]/255*t[j]/255))})
 },
 vignette(p,s,e){const {x,y,w,h}=e.box,c=bytes(s.color),k=Math.abs(s.amount);each(p,(d,i,X,Y)=>{const u=(X+.5-x-w/2)/(w/2),v=(Y+.5-y-h/2)/(h/2),r=Math.sqrt((u*u+v*v)/2)/s.size,a=smooth((r-1+s.soft)/(s.soft*1.6))*k;for(let j=0;j<3;j++)d[i+j]=s.amount<0?d[i+j]+(255-d[i+j])*a:mix(d[i+j],c[j],a)})},
 relief(p,s,e){const {w,h}=p,q=p.around(Math.max(.5,s.size*e.k*.3)),n=w*h,f=new Float32Array(n),r=Math.max(1,s.size*e.k*.5),dx=Math.round(Math.cos(rad(s.angle))*r),dy=Math.round(Math.sin(rad(s.angle))*r);for(let i=0;i<n;i++)f[i]=lumaOf(q[i*4],q[i*4+1],q[i*4+2])*q[i*4+3]/255
  each(p,(d,i,x,y)=>{const at=(X,Y)=>f[Math.min(h-1,Math.max(0,Y))*w+Math.min(w-1,Math.max(0,X))],v=(at(x-dx,y-dy)-at(x+dx,y+dy))*s.amount;if(s.own){d[i]+=v;d[i+1]+=v;d[i+2]+=v}else d[i]=d[i+1]=d[i+2]=127.5+v})},
 thermal(p,s,e){const q=p.around(s.smooth*e.k),lut=ramp(heat);each(p,(d,i)=>{let l=lumaOf(q[i],q[i+1],q[i+2])/255;if(s.flip)l=1-l;const j=Math.round(clamp(l+s.turn*.6)*1023)*3;d[i]=lut[j];d[i+1]=lut[j+1];d[i+2]=lut[j+2]})},
 cutout(p,s,e){const q=calmColors(p,s.smooth*e.k),n=s.levels-1;each(p,(d,i)=>{const r=q[i]/255,g=q[i+1]/255,b=q[i+2]/255,l=lumaOf(r,g,b),L=Math.round(l*n)/n,k=l?L/l:0,c=[r,g,b].map(v=>L+(Math.min(1,v*k)-L)*s.color);for(let j=0;j<3;j++)d[i+j]=Math.round(clamp(c[j])*12)/12*255})},
 outline(p,s,e){
  const {w,h}=p,r=Math.max(.6,s.width*e.k),lines=inkLines(p,r,s.detail),[R,G,B]=bytes(s.ink),f=p.edge(r*1.5),{data:d}=p
  for(let i=0;i<w*h;i++){const o=i*4;if(!d[o+3])continue;const c=Math.max(lines[i],clamp(r+f[i]+.5));if(s.only){d[o]=R;d[o+1]=G;d[o+2]=B;d[o+3]*=c}else{d[o]=mix(d[o],R,c);d[o+1]=mix(d[o+1],G,c);d[o+2]=mix(d[o+2],B,c)}}if(s.only)p.far=null
 },
 engrave(p,s,e){
  const z=Math.max(2,s.size*e.k),t=reachOf(s,p,e),put=inker(s),q=p.around(z*2.2),c=Math.cos(rad(s.angle))/z,n=Math.sin(rad(s.angle))/z
  each(p,(d,i,x,y)=>{const X=x+e.x,Y=y+e.y,bow=(lumaOf(q[i],q[i+1],q[i+2])/255-.5)*s.flow*6,l=Math.abs(frac(Y*c-X*n+bow)-.5)*z,v=t.at(i);put(d,i,v<.03?0:clamp((v*.46+.03)*z-l+.5))});p.far=null
 },
 woodcut(p,s,e){
  const z=Math.max(3,s.size*e.k),t=reachOf({...s,size:s.size*.8},p,e),put=inker(s),a=read(even('wear'),z*12,s.seed,e,s.angle,3),b=read(even('grain'),z*9,s.seed+3,e,s.angle,3.5),c=Math.cos(rad(s.angle))/z,n=Math.sin(rad(s.angle))/z
  each(p,(d,i,x,y)=>{const X=x+e.x,Y=y+e.y,o=(a(x,y)-.5)*s.rough*2.2,l=Math.abs(frac(Y*c-X*n+o)-.5)*2,v=t.at(i)+(b(x,y)-.5)*s.rough*.35;put(d,i,v>.82?1:v<.14?0:clamp((clamp(v*1.1)-l)*z*.5+.5))});p.far=null
 },
 comic(p,s,e){
  const z=Math.max(2,s.size*e.k),soft=calmColors(p,z*.5),spot=spotOf('round'),gain=Math.max(1.2,z/2.7),n=s.levels,r=s.width*e.k,lines=r>.3?inkLines(p,Math.max(.6,r),.55):null,f=r>.3?p.edge(r*1.5):null,c=Math.SQRT1_2/z
  each(p,(d,i,x,y)=>{const o=i>>2,X=x+e.x,Y=y+e.y,u=(X+Y)*c,v=(Y-X)*c;let R=soft[i]/255,G=soft[i+1]/255,B=soft[i+2]/255;const l=lumaOf(R,G,B),low=Math.floor(l*n)/n,up=Math.min(1,low+1/n),q=fill(clamp((l-low)*n),spot(u-Math.round(u),v-Math.round(v)),gain),L=mix(low,up,q),k=l>.001?L/l:0;const k1=lines?1-Math.max(lines[o],clamp(r+f[o]+.5)):1;d[i]=clamp(L+(R*k-L)*s.color)*255*k1;d[i+1]=clamp(L+(G*k-L)*s.color)*255*k1;d[i+2]=clamp(L+(B*k-L)*s.color)*255*k1})
 },
 photocopy(p,s,e){const r=Math.max(1,s.detail*e.k),q=p.around(r),m=p.around(r*.18),put=inker(s),g=read(even('grain'),e.k*700,5,e);each(p,(d,i,x,y)=>{const a=lumaOf(m[i],m[i+1],m[i+2])/255,b=lumaOf(q[i],q[i+1],q[i+2])/255;put(d,i,clamp(clamp((b-a)*9)+clamp((s.level*.6-a)*4)+(g(x,y)-.5)*s.noise*.9*clamp((s.level+.25-a)*3)))});p.far=null},
 silhouette(p,s,e){const r=s.smooth*e.k;if(r>.5){const {w,h,data:d}=p,f=calm(p.edge(r*3).slice(),w,h,r);for(let i=0;i<f.length;i++){d[i*4+3]=clamp(.5-f[i])*255}p.far=null}const x=(p.canvas,p.x);x.save();x.globalCompositeOperation='source-in';x.fillStyle=inkStyle(x,s.ink,e.box);x.fillRect(0,0,p.w,p.h);x.restore()},
 duotone(p,s){const a=bytes(s.dark),b=bytes(s.light);each(p,(d,i)=>{const l=clamp(pull(lumaOf(d[i],d[i+1],d[i+2])/255,s.contrast));d[i]=mix(a[0],b[0],l);d[i+1]=mix(a[1],b[1],l);d[i+2]=mix(a[2],b[2],l)})},
 stencil(p,s,e){const r=Math.max(.5,s.smooth*e.k),q=p.around(r),put=inker(s),g=Math.max(3,r*2),z=s.every*e.k,c=Math.cos(rad(s.angle-90))/z,n=Math.sin(rad(s.angle-90))/z,b=s.bridge*e.k/2;each(p,(d,i,x,y)=>{const l=lumaOf(q[i],q[i+1],q[i+2])/255;let v=clamp((s.level-l)*g*1.4+.5);if(s.invert)v=1-v;if(b)v*=clamp(Math.abs(frac((x+e.x)*c+(y+e.y)*n)-.5)*z-b+.5);put(d,i,v)});p.far=null},
 poster(p,s,e){const q=calmColors(p,s.smooth*e.k),n=s.stops.length,c=s.stops.map(x=>bytes(x[1])),g=read(even('grain'),e.k*900,2,e);each(p,(d,i,x,y)=>{const l=lumaOf(q[i],q[i+1],q[i+2])/255+(g(x,y)-.5)*s.grain*.35,j=Math.min(n-1,Math.max(0,Math.floor(l*n)));d[i]=c[j][0];d[i+1]=c[j][1];d[i+2]=c[j][2]})},
 trace(p,s,e){const {w,h}=p,r=Math.max(.6,s.width*e.k),q=p.around(r),put=inker(s),at=(x,y)=>{const i=(Math.min(h-1,Math.max(0,y))*w+Math.min(w-1,Math.max(0,x)))*4;return (lumaOf(q[i],q[i+1],q[i+2])/255+1)*q[i+3]/510},o=Math.max(1,Math.round(r));each(p,(d,i,x,y)=>{const a=at(x+o,y)-at(x-o,y),b=at(x,y+o)-at(x,y-o),c=at(x+o,y+o)-at(x-o,y-o),t=at(x+o,y-o)-at(x-o,y+o);put(d,i,smooth((Math.sqrt(a*a+b*b+(c*c+t*t)/2)*(1.5+s.gain*9)-.18)*1.5))});p.far=null},
 swap(p,s,e){
  if(!s.pairs.some(([a,b])=>a!==b))return;const to=swapper(s.pairs,s),q=s.grain&&s.shade<.98?p.around(Math.max(1,10*e.k)):null;each(p,(d,i)=>{const g=q?(lumaOf(d[i],d[i+1],d[i+2])-lumaOf(q[i],q[i+1],q[i+2]))*(1-s.shade):0,c=to(d[i],d[i+1],d[i+2]);d[i]=c[0]+g;d[i+1]=c[1]+g;d[i+2]=c[2]+g})
 },
 drop(p,s,e){const {data:d,w,h}=p,one=!s.inside&&s.colors.length===1?look(d,w,h):null,near=one?.ink&&Math.max(...one.color.map((v,i)=>Math.abs(v-bytes(s.colors[0])[i])))<14,m=takeOut(d,w,h,{refs:s.colors.map(bytes),tolerance:s.near,holes:!s.inside,ink:near?one.ink:null,wide:Math.min(10,Math.max(1.5,2*e.k))});for(let i=0;i<m.length;i++)d[i*4+3]=m[i];p.far=null},
 tidy(p,s,e){tidy(p.data,p.w,p.h,s,e.k);p.far=null},
 contrast(p,s){each(p,(d,i)=>{const l=lumaOf(d[i],d[i+1],d[i+2]),v=clamp(pull(l/255+s.light*.5,s.amount))*255;for(let c=0;c<3;c++)d[i+c]=v+(d[i+c]-l)*s.color*(s.amount>0?1+s.amount*.5:1+s.amount*.6)})},
 sewn(p,s,e){
  // Thread has only a few colors. Every field of one color gets stitches in its own direction, like a machine would lay them.
  const {w,h}=p,q=calmColors(p,Math.max(.6,s.smooth*e.k)),list=mainColors(q,s.colors,{near:.05}).map(x=>[bytes(x.color),lab(...rgbOf(x.color))]);if(!list.length)return
  const known=new Int16Array(32768).fill(-1),at=new Uint8Array(w*h),find=n=>{const v=lab(((n>>10)+.5)/32,((n>>5&31)+.5)/32,((n&31)+.5)/32);let a=1e9,A=0;list.forEach(([,c],j)=>{const r=(c[0]-v[0])**2+(c[1]-v[1])**2+(c[2]-v[2])**2;if(r<a){a=r;A=j}});return known[n]=A};for(let i=0;i<at.length;i++){const o=i*4,n=(q[o]>>3)<<10|(q[o+1]>>3)<<5|q[o+2]>>3;at[i]=known[n]<0?find(n):known[n]}
  const z=s.size*e.k,fine=clamp((z-1.2)/1.6)
  if(s.way==='rubber'){
   // Molded in steps: every color lies at a height of its own, and light comes from the upper left.
   const f=p.edge(30*e.k+2),up=new Float32Array(w*h);for(let i=0;i<up.length;i++)up[i]=f[i]>0?0:(1+(at[i]%4)*.55)*22*e.k;const H=calm(up,w,h,Math.max(1,6*e.k));each(p,(d,i,x,y)=>{lean(H,w,h,x,y,i/4);const l=clamp(.5-(SX*.7+SY*.7)*s.depth*.55),c=list[at[i/4]][0],b=l>.5?(l-.5)*1.1:(l-.5)*.95;for(let j=0;j<3;j++)d[i+j]=b>0?mix(c[j],255,b):c[j]*(1+b)});return
  }
  const turn=list.map((_,j)=>rad(s.angle+(s.way==='woven'?0:[0,68,-52,34,-24,86][j%6]))),C=turn.map(Math.cos),S=turn.map(Math.sin),long=s.way==='woven'?4:9
  each(p,(d,i,x,y)=>{
   const j=at[i/4],c=list[j][0],X=(x+e.x)/z,Y=(y+e.y)/z,u=X*C[j]+Y*S[j],v=Y*C[j]-X*S[j],row=Math.floor(v),a=v-row,t=u/long+(s.way==='woven'?row*.25:frac(row*.382+hash(row,j,3)*.12)),b=frac(t)
   // Round across the thread, and a little dark where a stitch goes into the cloth.
   const over=1-(2*a-1)**2,end=smooth(Math.min(b,1-b)*long*.55),g=hash(Math.floor(t),row,j)-.5,l=mix(1,(.62+over*.5)*(.72+end*.32)+g*.09,s.depth*fine*1.15),k=l>1?(l-1)*1.6:0;for(let n=0;n<3;n++)d[i+n]=l>1?mix(c[n],255,k):c[n]*l
  })
 },
 recolor(p,s){
  const a=lab(...rgbOf(s.from)),b=lab(...rgbOf(s.to)),r=s.reach*.6,f=Math.max(.004,r*s.soft);let last=-1,out=null
  each(p,(d,i)=>{const c=d[i]<<16|d[i+1]<<8|d[i+2];if(c!==last){last=c;const v=lab(d[i]/255,d[i+1]/255,d[i+2]/255),dist=Math.hypot((v[0]-a[0])*(s.shade?.45:1),v[1]-a[1],v[2]-a[2]),k=1-smooth((dist-r+f)/f/1.0001),t=unlab(s.shade?v[0]+b[0]-a[0]:b[0],b[1]+(v[1]-a[1])*.35,b[2]+(v[2]-a[2])*.35);out=k>0?[mix(d[i],t[0]*255,k),mix(d[i+1],t[1]*255,k),mix(d[i+2],t[2]*255,k)]:null}if(out){d[i]=out[0];d[i+1]=out[1];d[i+2]=out[2]}})
 },
 reduce(p,s,e){
  const q=calmColors(p,s.smooth*e.k),list=s.colors.map(c=>[bytes(c),lab(...rgbOf(c))]),known=new Int16Array(32768).fill(-1),two=new Uint8Array(32768),share=new Float32Array(32768)
  const find=n=>{const v=lab(((n>>10)+.5)/32,((n>>5&31)+.5)/32,((n&31)+.5)/32);let a=1e9,b=1e9,A=0,B=0;list.forEach(([,c],j)=>{const d=(c[0]-v[0])**2+(c[1]-v[1])**2+(c[2]-v[2])**2;if(d<a){b=a;B=A;a=d;A=j}else if(d<b){b=d;B=j}});known[n]=A;two[n]=B;a=Math.sqrt(a);b=Math.sqrt(b);share[n]=b<1e8?a/(a+b||1):0}
  each(p,(d,i,x,y)=>{const n=(q[i]>>3)<<10|(q[i+1]>>3)<<5|q[i+2]>>3;if(known[n]<0)find(n);const z=Math.max(1,Math.round(s.dot*e.k)),c=list[s.mix&&share[n]*s.mix>hash(Math.floor((x+e.x)/z),Math.floor((y+e.y)/z),8)*.98?two[n]:known[n]][0];d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2]})
 },
 wave(p,s,e){const c=Math.cos(rad(s.angle)),q=Math.sin(rad(s.angle)),z=s.size*e.k,a=s.by*e.k,f={round:t=>Math.sin(t*6.2832),sharp:t=>1-4*Math.abs(frac(t+.25)-.5)*1,step:t=>Math.round(Math.sin(t*6.2832)*2)/2}[s.shape];pullPixels(p,(x,y)=>{const u=((x+e.x)*c+(y+e.y)*q)/z,o=f(u+s.shift/360)*a;SX=x+q*o;SY=y-c*o})},
 ripple(p,s,e){const cx=e.box.x+e.box.w*s.x,cy=e.box.y+e.box.h*s.y,z=s.size*e.k,a=s.by*e.k;pullPixels(p,(x,y)=>{const dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy)||1,o=Math.sin(r/z*6.2832)*a/r;SX=x+dx*o;SY=y+dy*o})},
 twirl(p,s,e){const cx=e.box.x+e.box.w*s.x,cy=e.box.y+e.box.h*s.y,R=Math.max(e.box.w,e.box.h)/2*s.reach||1,t=rad(s.turn);pullPixels(p,(x,y)=>{const dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy)/R;if(r>=1){SX=x;SY=y;return}const a=-t*(1-r)*(1-r),c=Math.cos(a),q=Math.sin(a);SX=cx+dx*c-dy*q;SY=cy+dx*q+dy*c})},
 pinch(p,s,e){const cx=e.box.x+e.box.w*s.x,cy=e.box.y+e.box.h*s.y,R=Math.max(e.box.w,e.box.h)/2*s.reach||1;pullPixels(p,(x,y)=>{const dx=x-cx,dy=y-cy,r=Math.hypot(dx,dy)/R;if(r>=1||!r){SX=x;SY=y;return}const k=s.amount>=0?1+s.amount*1.6*(1-r)*(1-r):r**(-s.amount*.9);SX=cx+dx*k;SY=cy+dy*k})},
 displace(p,s,e){const a=read(even('patch'),s.size*e.k*2.4,s.seed,e),b=read(even('patch'),s.size*e.k*2.4,s.seed+40,e,70),c=read(even('grain'),s.size*e.k*2,s.seed+80,e),k=s.by*e.k*2;pullPixels(p,(x,y)=>{const n=(c(x,y)-.5)*s.rough;SX=x+(a(x,y)-.5+n)*k;SY=y+(b(x,y)-.5+n)*k})},
 smear(p,s,e){
  const c=Math.cos(rad(s.angle)),q=Math.sin(rad(s.angle)),{x,y,w,h}=e.box,cx=x+w/2,cy=y+h/2,half=(Math.abs(c)*w+Math.abs(q)*h)/2,at=(s.at*2-1)*half,L=Math.max(1,s.by*e.k)
  pullPixels(p,(X,Y)=>{const u=(X-cx)*c+(Y-cy)*q;if(u<=at){SX=X;SY=Y;return}if(u>at+L){SX=-9;return}SX=X-(u-at)*c;SY=Y-(u-at)*q});if(s.fade)each(p,(d,i,X,Y)=>{const u=((X-cx)*c+(Y-cy)*q-at)/L;if(u>0)d[i+3]*=1-s.fade*smooth(u)})
 }
}
// Flat fields of color: softened, but edges between fields stay.
const middle=(s,e)=>[e.box.x+e.box.w*s.x,e.box.y+e.box.h*s.y]
function smeared(p,s,runs,power=1){const top=s.keep?p.copy():null,c=smear(p.canvas,runs,power);if(top)c.getContext('2d').drawImage(top,0,0);p.c=c;p.i=null;p.far=null}
function calmColors(p,sigma){
 if(sigma<.5)return p.data.slice();const {w,h}=p,a=p.around(sigma),b=p.around(sigma*.35),d=p.data,out=new Uint8ClampedArray(a.length)
 for(let i=0;i<out.length;i+=4){const e=Math.abs(lumaOf(a[i],a[i+1],a[i+2])-lumaOf(b[i],b[i+1],b[i+2])),k=smooth(e/34);for(let c=0;c<3;c++)out[i+c]=mix(a[i+c],b[i+c],k);out[i+3]=d[i+3]}return out
}
// Dark lines where colors change, like an inker would draw them: the difference between a little and a lot of softness.
function inkLines(p,r,detail){
 const {w,h}=p,a=p.around(r*.5),b=p.around(r*1.1),n=w*h,out=new Float32Array(n),k=2+detail*14;for(let i=0;i<n;i++){const o=i*4;let m=0;for(let c=0;c<3;c++)m=Math.max(m,(b[o+c]-a[o+c])/255);out[i]=smooth((m*k-.12)*1.7)}return out
}
// ----- The styles. They give back a sheet with ink that goes under, over or around the artwork.
const sheetOf=(p,fn)=>{const c=canvasOf(p.w,p.h),x=c.getContext('2d',{willReadFrequently:true});fn(x,c);return c}
const tinted=(c,color)=>{const x=c.getContext('2d');x.save();x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,c.width,c.height);x.restore();return c}
const steer=(s,e)=>[Math.cos(rad(s.angle))*s.by*e.k,Math.sin(rad(s.angle))*s.by*e.k]
// The shape of the artwork, grown by `by` pixels, or shrunk below zero.
function grown(p,by){
 if(Math.abs(by)<.3)return p.copy();const f=p.edge(Math.abs(by)*1.3),c=canvasOf(p.w,p.h),x=c.getContext('2d',{willReadFrequently:true}),i=x.createImageData(p.w,p.h),d=i.data;for(let n=0;n<f.length;n++)d[n*4+3]=clamp(by-f[n]+.5)*255;x.putImageData(i,0,0);return c
}
const outsideOf=(p,c)=>sheetOf(p,x=>{x.fillStyle='#000';x.fillRect(0,0,p.w,p.h);x.globalCompositeOperation='destination-out';x.drawImage(c,0,0)})
// A shape dragged along a line. Every step doubles what is there.
function dragged(c,dx,dy){
 const n=Math.max(Math.abs(dx),Math.abs(dy)),w=c.width,h=c.height;if(n<1)return c;const ux=dx/n,uy=dy/n;let a=c,done=0,step=1
 while(done<n){const go=Math.min(step,n-done),b=canvasOf(w,h),x=b.getContext('2d',{willReadFrequently:true});x.drawImage(a,0,0);x.drawImage(a,Math.round(ux*go),Math.round(uy*go));a=b;done+=go;step=done+1}return a
}
const styles={
 shadow(p,s,e){const g=grown(p,s.spread*e.k),[x,y]=steer(s,e),c=sheetOf(p,q=>q.drawImage(g,x,y));return tinted(blur(c,p.w,p.h,s.blur*e.k/2),s.color)},
 glow(p,s,e){const c=grown(p,s.spread*e.k),b=s.blur*e.k/2,x=c.getContext('2d');blur(c,p.w,p.h,b);tinted(c,s.color);x.globalAlpha=.6;x.drawImage(c,0,0);x.globalAlpha=1;return c},
 inshadow(p,s,e){const [x,y]=steer(s,e),o=outsideOf(p,s.spread?grown(p,-s.spread*e.k):p.canvas),c=sheetOf(p,q=>{q.fillStyle='#000';q.drawImage(o,x,y);if(x>0)q.fillRect(0,0,x+1,p.h);else q.fillRect(p.w+x-1,0,-x+1,p.h);if(y>0)q.fillRect(0,0,p.w,y+1);else q.fillRect(0,p.h+y-1,p.w,-y+1)});return tinted(blur(c,p.w,p.h,s.blur*e.k/2),s.color)},
 inglow(p,s,e){const f=p.edge((s.spread+s.blur)*e.k),a=s.spread*e.k,b=Math.max(1,s.blur*e.k),[R,G,B]=bytes(s.color);return sheetOf(p,(x)=>{const i=x.createImageData(p.w,p.h),d=i.data;for(let n=0;n<f.length;n++){if(f[n]>1)continue;let v=1-smooth((-f[n]-a)/b);if(s.from==='middle')v=1-v;const o=n*4;d[o]=R;d[o+1]=G;d[o+2]=B;d[o+3]=v*255}x.putImageData(i,0,0)})},
 stroke(p,s,e){
  const w=s.width*e.k,q=Math.max(1,s.soft*e.k),out=s.side==='outside'?w:s.side==='center'?w/2:0,inn=s.side==='inside'?-w:s.side==='center'?-w/2:-1.5,f=p.edge(w*1.3+q)
  return sheetOf(p,x=>{const i=x.createImageData(p.w,p.h),d=i.data;for(let n=0;n<f.length;n++){const v=f[n];if(v>out+q||v<inn-q)continue;d[n*4+3]=clamp((out-v)/q+.5)*clamp((v-inn)/q+.5)*255}x.putImageData(i,0,0);x.globalCompositeOperation='source-in';const g=out;x.fillStyle=inkStyle(x,s.ink,{x:e.box.x-g,y:e.box.y-g,w:e.box.w+g*2,h:e.box.h+g*2});x.fillRect(0,0,p.w,p.h)})
 },
 contour(p,s,e){
  const d=(p.body||p.canvas).getContext('2d',{willReadFrequently:true}).getImageData(0,0,p.w,p.h).data,a=new Float32Array(p.w*p.h);for(let i=0;i<a.length;i++)a[i]=d[i*4+3]/255;const {ink:c,body}=contour(a,p.w,p.h,s,e.k),g=s.side==='inside'?0:(s.gap+s.width)*e.k,x=c.getContext('2d');p.next=body
  // Thread keeps its light and dark lines under the color.
  const colored=sheetOf(p,y=>{y.fillStyle=inkStyle(y,s.ink,{x:e.box.x-g,y:e.box.y-g,w:e.box.w+g*2,h:e.box.h+g*2});y.fillRect(0,0,p.w,p.h)});if(s.look!=='plain'){const t=canvasOf(p.w,p.h),y=t.getContext('2d',{willReadFrequently:true});y.drawImage(colored,0,0);y.globalCompositeOperation='multiply';y.drawImage(c,0,0);y.globalCompositeOperation='destination-in';y.drawImage(c,0,0);return t}
  x.globalCompositeOperation='source-in';x.drawImage(colored,0,0);x.globalCompositeOperation='source-over';return c
 },
 paint:(p,s)=>sheetOf(p,x=>{x.fillStyle=s.color;x.fillRect(0,0,p.w,p.h)}),
 blendin:(p,s,e)=>sheetOf(p,x=>{const {box:b}=e,w=b.w*s.scale,h=b.h*s.scale;x.fillStyle=inkStyle(x,s.ink,{x:b.x+(b.w-w)/2,y:b.y+(b.h-h)/2,w,h});x.fillRect(0,0,p.w,p.h)}),
 pattern(p,s,e){
  const z=Math.max(2,s.size*e.k),c=Math.cos(rad(s.angle))/z,q=Math.sin(rad(s.angle))/z,[R,G,B]=bytes(s.color),[r,g,b]=bytes(s.ground),f=patternForms[s.look],n1=f?null:s.look==='camo'?read(even('patch'),z*5,4,e,s.angle):s.look==='crackle'?read(raw('crack'),z*5,2,e,s.angle):read(even('grain'),z*2.5,6,e,s.angle),d0=p.data
  return sheetOf(p,x=>{const i=x.createImageData(p.w,p.h),d=i.data;for(let y=0,o=0;y<p.h;y++)for(let X=0;X<p.w;X++,o+=4){if(!d0[o+3])continue;const u=(X+e.x)*c+(y+e.y)*q,v=(y+e.y)*c-(X+e.x)*q,m=f?clamp(f(u,v,s.line)*z+.5):s.look==='camo'?clamp((s.line-n1(X,y))*z*.4+.5):s.look==='crackle'?clamp((s.line*.3-n1(X,y))*z*.25+.5):clamp((s.line-n1(X,y))*5+.5);if(s.second){d[o]=mix(r,R,m);d[o+1]=mix(g,G,m);d[o+2]=mix(b,B,m);d[o+3]=255}else{d[o]=R;d[o+1]=G;d[o+2]=B;d[o+3]=m*255}}x.putImageData(i,0,0)})
 },
 bevel(p,s,e){
  const {w,h}=p,r=Math.max(1,s.size*e.k),f=p.edge(r*1.2),g=new Float32Array(w*h),out=s.kind!=='inner',pillow=s.kind==='pillow',form=s.form==='chisel'?t=>t:s.form==='step'?t=>smooth((t-.35)/.3):t=>Math.sqrt(1-(1-t)*(1-t))
  for(let i=0;i<g.length;i++){const v=-f[i];g[i]=pillow?form(clamp(Math.abs(v)/r))*r:form(clamp(out?(v+r)/(2*r):v/r))*r}
  const H=calm(g,w,h,Math.max(s.form==='chisel'?.6:1,s.soft*e.k)),lx=Math.cos(rad(s.angle)),ly=Math.sin(rad(s.angle)),[R,G,B]=bytes(s.light),[a,b,c]=bytes(s.shade)
  return sheetOf(p,x=>{const i=x.createImageData(w,h),d=i.data;for(let y=0,n=0;y<h;y++)for(let X=0;X<w;X++,n++){if(f[n]>(out?r+1:1))continue;lean(H,w,h,X,y,n);const v=-(SX*lx+SY*ly)*s.depth*1.7,l=v>0,o=n*4;d[o]=l?R:a;d[o+1]=l?G:b;d[o+2]=l?B:c;d[o+3]=clamp(Math.abs(v))*255}x.putImageData(i,0,0)})
 },
 extrude(p,s,e){
  const [x,y]=steer(s,e),n=Math.max(1,Math.min(28,Math.round(Math.hypot(x,y)/5))),one=dragged(p.copy(),x/n,y/n),base=rgbOf(s.color);let c=sheetOf(p,q=>{for(let i=n-1;i>=0;i--){const k=1-s.shade*(i/Math.max(1,n-1))*.85,t=sheetOf(p,z=>z.drawImage(one,0,0));tinted(t,'rgb('+base.map(v=>Math.round(v*k*255))+')');q.drawImage(t,Math.round(x*i/n),Math.round(y*i/n))}})
  if(s.line){const l=new Pic(sheetOf(p,q=>{q.drawImage(c,0,0);q.drawImage(p.canvas,0,0)})),o=tinted(grown(l,s.line*e.k),s.lineColor);o.getContext('2d').drawImage(c,0,0);c=o}return c
 },
 long(p,s,e){const [x,y]=steer(s,e),c=tinted(dragged(p.copy(),x,y),s.color),q=c.getContext('2d'),{box:b}=e,cx=b.x+b.w/2,cy=b.y+b.h/2;if(s.fade){const g=q.createLinearGradient(cx,cy,cx+x,cy+y);g.addColorStop(0,'#000');g.addColorStop(1,'rgba(0,0,0,'+(1-s.fade)+')');q.globalCompositeOperation='destination-in';q.fillStyle=g;q.fillRect(0,0,p.w,p.h);q.globalCompositeOperation='source-over'}return c}
}
// How many pixels of the artboard an effect needs around the layer.
export function growOf(list){let n=0;for(const f of list)if(f.on){const {grow:g}=fxKinds[f.kind];n+=typeof g==='function'?g(f.set):typeof g==='string'?f.set[g]:g||0}return Math.min(6000,n)}
// Runs a list of effects from first to last. What goes under the artwork comes back separately, because it mixes with the layers below.
// `e`: k pixels per pixel of the artboard, x and y the place of the sheet from the middle of the layer, box the layer on the sheet.
export function wear(canvas,list,e,solid=1){
 const p=new Pic(canvas),under=[],ghost=solid<1?canvasOf(p.w,p.h):null,shape=ghost&&p.copy(),lay=(c,ink,o,blend)=>{const x=c.getContext('2d');x.save();x.globalAlpha=o;x.globalCompositeOperation=blend==='normal'?'source-over':blend;x.drawImage(ink,0,0);x.restore()}
 for(const f of list){
  if(!f.on||!f.opacity)continue;const kind=fxKinds[f.kind],cut=f.mask?.on?e.veil(f.mask):null,limit=c=>{if(cut){const x=c.getContext('2d');x.globalCompositeOperation='destination-in';x.drawImage(cut,0,0);x.globalCompositeOperation='source-over'}return c}
  if(!kind.style){
   const half=f.opacity<1||cut||f.blend!=='normal',old=half?p.copy():null;runs[f.kind](p,f.set,e);if(!half){p.body=null;continue}
   const now=limit(p.copy());let out;if(f.blend!=='normal'){const c=canvasOf(p.w,p.h);lay(c,old,1,'normal');lay(c,now,f.opacity,f.blend);const x=c.getContext('2d');x.globalCompositeOperation='destination-in';const keep=canvasOf(p.w,p.h);lay(keep,old,1,'normal');lay(keep,now,1,'normal');x.drawImage(keep,0,0);out=c}
   else{const c=canvasOf(p.w,p.h),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(old,0,0);x.globalCompositeOperation='destination-out';x.globalAlpha=f.opacity;if(cut)x.drawImage(cut,0,0);else{x.fillStyle='#000';x.fillRect(0,0,p.w,p.h)}x.globalCompositeOperation='lighter';x.drawImage(now,0,0);out=c}
   p.c=out;p.i=null;p.far=null;p.body=null;continue
  }
  const ink=limit(styles[f.kind](p,f.set,e)),{canvas:art}=p
  if(kind.style==='under'){if(ghost){const x=ink.getContext('2d');x.globalCompositeOperation='destination-out';x.drawImage(shape,0,0);x.globalCompositeOperation='source-over'}under.push({c:ink,opacity:f.opacity,blend:f.blend});continue}
  if(kind.style==='back'){const x=p.x;x.save();x.globalAlpha=f.opacity;x.globalCompositeOperation='destination-over';x.drawImage(ink,0,0);x.restore();if(ghost){const y=ink.getContext('2d');y.globalCompositeOperation='destination-out';y.drawImage(shape,0,0);y.globalCompositeOperation='source-over';lay(ghost,ink,f.opacity,'normal')}p.far=null;continue}
  if(kind.style==='line'){if(f.set.side==='outside'){const x=p.x;x.save();x.globalAlpha=f.opacity;x.globalCompositeOperation='destination-over';x.drawImage(ink,0,0);x.restore()}else lay(art,ink,f.opacity,f.blend);if(ghost){const y=ink.getContext('2d');if(f.set.side==='outside'){y.globalCompositeOperation='destination-out';y.drawImage(shape,0,0);y.globalCompositeOperation='source-over'}lay(ghost,ink,f.opacity,f.blend)}p.far=null;
   // The next contour goes around this one, and never into the gap a border keeps from the artwork.
   p.body=f.kind==='contour'?p.next||p.body:null;continue}
  // Emboss also shades what lies around the artwork.
  if(f.kind==='bevel'&&f.set.kind!=='inner'){const o=canvasOf(p.w,p.h),x=o.getContext('2d');x.drawImage(ink,0,0);x.globalCompositeOperation='destination-out';x.drawImage(art,0,0);under.push({c:o,opacity:f.opacity,blend:f.blend})}
  const was=p.copy();lay(art,ink,f.opacity,f.blend);const x=p.x;x.save();x.globalCompositeOperation='destination-in';x.drawImage(was,0,0);x.restore()
  if(ghost){const y=ink.getContext('2d');y.globalCompositeOperation='destination-in';y.drawImage(was,0,0);y.globalCompositeOperation='source-over';lay(ghost,ink,f.opacity,f.blend)}
 }
 let {canvas:art}=p;if(ghost){const c=canvasOf(p.w,p.h),x=c.getContext('2d');x.globalAlpha=solid;x.drawImage(art,0,0);x.globalAlpha=1;x.drawImage(ghost,0,0);art=c}
 return {art,under}
}
