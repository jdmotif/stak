// The sums behind Recolor: finding the colors of a picture, and giving them other ones while light, shadow and soft edges stay.
import {fromHsl,rgbOf,toHsl} from './adjust.js'
import {calmParts,contrastOf,gap,hexOf,lab,mainColors,unlab} from './palette.js'

const clamp=v=>v<0?0:v>1?1:v,smooth=t=>{t=clamp(t);return t*t*(3-2*t)},of=c=>lab(...rgbOf(c)),chroma=c=>Math.hypot(c[1],c[2]),hueGap=(a,b)=>{const d=Math.abs(Math.atan2(a[2],a[1])-Math.atan2(b[2],b[1]))*180/Math.PI;return d>180?360-d:d}
// The main colors with the part each one covers. A swatch is a color that is really in the picture, not an average.
export function swatches(data,w,most=8){
 const calm=calmParts(data,w),list=mainColors(calm,most,{near:.07,least:.006}),mids=list.map(x=>of(x.color)),count=new Map()
 for(let i=0;i<calm.length;i+=4)if(calm[i+3]>200){const c=calm[i]<<16|calm[i+1]<<8|calm[i+2];count.set(c,(count.get(c)||0)+1)}
 const best=list.map(()=>[0,-1]);for(const [c,n] of [...count].sort((a,b)=>b[1]-a[1]).slice(0,4000)){const v=lab((c>>16)/255,(c>>8&255)/255,(c&255)/255);let j=0,d=9;mids.forEach((m,i)=>{const e=Math.hypot(m[0]-v[0],m[1]-v[1],m[2]-v[2]);if(e<d){d=e;j=i}});if(d<.05&&n>best[j][0])best[j]=[n,c]}
 return list.map((x,i)=>({color:best[i][1]>=0?'#'+best[i][1].toString(16).padStart(6,'0'):x.color,share:x.share}))
}
// One color, moved the way `from` moves to `to`. With `shade`, darker and lighter tones stay darker and lighter.
export function carried(v,a,b,shade=1){
 const L=v[0]<=a[0]?(a[0]>.02?v[0]*b[0]/a[0]:b[0]+(v[0]-a[0])*.6):1-(1-v[0])*(1-b[0])/Math.max(.02,1-a[0]),ca=chroma(a);let A,B
 if(ca>.035){const r=Math.min(1.5,Math.max(0,(v[1]*a[1]+v[2]*a[2])/(ca*ca)));A=b[1]*r+(v[1]-a[1]*r)*.35;B=b[2]*r+(v[2]-a[2]*r)*.35}
 else{const near=1-smooth(Math.abs(L-b[0])/.75)*.7;A=b[1]*near+(v[1]-a[1])*.5;B=b[2]*near+(v[2]-a[2])*.5}
 return [b[0]+(L-b[0])*shade,b[1]+(A-b[1])*shade,b[2]+(B-b[2])*shade]
}
// Makes the table that answers for every color. `pairs` holds what each color of the picture becomes, unchanged ones too: they hold their place.
export function swapper(pairs,{near=.5,shade=1}={}){
 const list=pairs.map(([p,q])=>({a:of(p),b:of(q),same:p===q})),reach=.03+near*.5,N=33,t=new Float32Array(N**3*3),exact=new Map(pairs.map(([p,q])=>[parseInt(p.slice(1),16),q===p?null:rgbOf(q).map(v=>Math.round(v*255))]))
 const one=(r,g,b)=>{
  const v=lab(r,g,b);let i=-1,j=-1,d=1e9,e=1e9;list.forEach((x,n)=>{const w=Math.hypot((v[0]-x.a[0])*.75,v[1]-x.a[1],v[2]-x.a[2]);if(w<d){e=d;j=i;d=w;i=n}else if(w<e){e=w;j=n}});if(i<0)return [r,g,b]
  // Between two colors it is a bit of both, so soft edges stay soft.
  const share=j<0?1:1-smooth((d/(d+e||1)-.12)/.76),k=1-smooth((d-reach*.8)/(reach*.4)),go=(x,s)=>x.same||!s?[0,0,0]:carried(v,x.a,x.b,shade).map((q,c)=>(q-v[c])*s),p=go(list[i],share*k),q=j<0?[0,0,0]:go(list[j],(1-share)*k);if(!p.some(Boolean)&&!q.some(Boolean))return [r,g,b];return unlab(v[0]+p[0]+q[0],v[1]+p[1]+q[1],v[2]+p[2]+q[2])
 }
 for(let r=0,o=0;r<N;r++)for(let g=0;g<N;g++)for(let b=0;b<N;b++,o+=3){const c=one(r/(N-1),g/(N-1),b/(N-1));t[o]=c[0]*255;t[o+1]=c[1]*255;t[o+2]=c[2]*255}
 let last=-1,out=[0,0,0];const f=(N-1)/255
 return (r,g,b)=>{
  const key=r<<16|g<<8|b;if(key===last)return out;last=key;if(exact.has(key))return out=exact.get(key)||[r,g,b]
  const x=r*f,y=g*f,z=b*f,X=Math.min(N-2,x|0),Y=Math.min(N-2,y|0),Z=Math.min(N-2,z|0),u=x-X,v=y-Y,w=z-Z,at=(X*N+Y)*N+Z,res=[0,0,0]
  for(let i=0;i<8;i++){const k=(i&4?u:1-u)*(i&2?v:1-v)*(i&1?w:1-w);if(!k)continue;const o=(at+(i&4?N*N:0)+(i&2?N:0)+(i&1))*3;res[0]+=t[o]*k;res[1]+=t[o+1]*k;res[2]+=t[o+2]*k}
  return out=res
 }
}
// Colors that are shades of the changed one move with it.
export function followers(pairs,at,to){
 const a=of(pairs[at][0]),b=of(to),like=v=>chroma(a)>.045?chroma(v)>.045&&hueGap(v,a)<24:chroma(a)>.012&&chroma(v)>.012&&Math.hypot(v[1]-a[1],v[2]-a[2])<.03&&hueGap(v,a)<40&&Math.abs(v[0]-a[0])<.2;return pairs.map(([p,q],i)=>{const v=of(p);return i!==at&&p===q&&like(v)?[p,hexOf(...unlab(...carried(v,a,b)))]:[p,q]})
}
// How well every color can be seen on a garment. Under 1.6 it nearly disappears.
export const faint=(pairs,shares,cloth)=>pairs.map(([,q],i)=>({i,color:q,share:shares[i]??0,contrast:contrastOf(q,cloth)})).filter(x=>x.contrast<1.6&&x.share>.012)
// The same color, only as much lighter or darker as the garment asks for.
export function readable(color,cloth,least=3){
 const v=of(color),up=of(cloth)[0]<.6;let best=color;for(let n=0;n<=40;n++){const L=up?v[0]+(1-v[0])*n/40:v[0]*(1-n/40),c=hexOf(...unlab(L,v[1]*(1-n/90),v[2]*(1-n/90)));best=c;if(contrastOf(c,cloth)>=least)break}return best
}
// Changes only what would disappear on the garment. When black turns white, the white next to it turns dark, so the drawing stays a drawing.
export function madeFor(pairs,shares,cloth){
 let out=pairs.map(p=>[...p]);const bad=faint(out,shares,cloth);if(!bad.length)return out;const gray=c=>chroma(of(c))<.04
 for(const {i,color} of bad){const next=gray(color)?(of(cloth)[0]<.6?'#f5f5f7':'#1d1d1f'):readable(color,cloth);out=out.map(([p,q],j)=>j===i?[p,next]:gray(next)&&gray(q)&&gap(q,next)<.12&&!bad.some(b=>b.i===j)?[p,color]:[p,q])}
 return out
}
// Puts the colors of a palette on the picture: the darkest on the darkest, the lightest on the lightest.
export function dressed(pairs,colors){const order=list=>list.map((c,i)=>[of(c)[0],i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),from=order(pairs.map(p=>p[0])),to=order(colors),out=pairs.map(p=>[...p]);from.forEach((i,n)=>{out[i][1]=colors[to[from.length===1?0:Math.round(n*(to.length-1)/(from.length-1))]]});return out}

// Shades of one ink, from dark to light, for artwork in a single color.
export function inkSteps(ink){const v=of(ink),dark=Math.min(v[0],.34),up=.93;return [0,.28,.55,.78,1].map(t=>hexOf(...unlab(dark+(up-dark)*t,v[1]*(1-t*.75),v[2]*(1-t*.75))))}
// Other colors by chance. What is dark stays dark, what is light stays light and grey stays nearly grey, so the drawing can still be read.
export function chance(pairs,roll=Math.random){
 const turn=roll(),kinds=[[0,.5],[0,.08,.92],[0,.33,.67],[0,.42,.58]],kind=kinds[Math.floor(roll()*kinds.length)];let n=0
 return pairs.map(([p])=>{const [,q,l]=toHsl(...rgbOf(p)),grey=chroma(of(p))<.04;if(grey&&(l>.9||l<.14)&&pairs.length>1)return [p,p];const hue=(turn+kind[n++%kind.length]+(roll()-.5)*.05+1)%1;return [p,hexOf(...fromHsl(hue*360,grey?.12+roll()*.2:Math.min(.95,Math.max(.45,q)*(.85+roll()*.3)),Math.min(.94,Math.max(.08,l+(roll()-.5)*.14))))]})
}
