// Splits artwork into one plate for every ink. Only numbers go in and out, so it runs in strips of any size and without a browser.
// It is a careful suggestion: a printer who knows the press and the inks makes the final call.
import {rgbOf} from './adjust.js'
import {sweep} from './far.js'
import {lab} from './palette.js'

const EMPTY=255,apart=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2
// Dots grow so that half of the ink covers half of the area, for every tone.
const wave=(u,v)=>(Math.cos(u*6.283185)+Math.cos(v*6.283185))/4+.5
const levels=(()=>{const all=[];for(let y=0;y<64;y++)for(let x=0;x<64;x++)all.push(wave((x+.5)/64,(y+.5)/64));all.sort((a,b)=>b-a);return Float32Array.from({length:257},(_,i)=>i===256?-1:i?all[Math.min(4095,Math.round(i*16)-1)]:2)})()
// Reads which ink, or which two inks, make a color. `cloth` is the color of the garment: shades that run into it need no ink there.
function reader(inks,cloth,dots){
 const mids=inks.map(k=>lab(...rgbOf(k.color))),ground=cloth&&lab(...rgbOf(cloth)),known=new Map()
 return (r,g,b)=>{
  const key=r<<16|g<<8|b;let q=known.get(key);if(q)return q;const v=lab(r/255,g/255,b/255);let one=0,near=1e9;mids.forEach((m,i)=>{const d=apart(m,v);if(d<near){near=d;one=i}});q={one,off:near,two:one,part:1}
  if(dots&&near>.0004){
   let best=near;const all=ground?[...mids,ground]:mids
   for(let i=0;i<mids.length;i++)for(let j=i+1;j<all.length;j++){const a=all[i],c=all[j],w=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],n=w[0]**2+w[1]**2+w[2]**2;if(n<1e-6)continue;const t=Math.min(1,Math.max(0,((v[0]-a[0])*w[0]+(v[1]-a[1])*w[1]+(v[2]-a[2])*w[2])/n)),d=apart([a[0]+w[0]*t,a[1]+w[1]*t,a[2]+w[2]*t],v);if(d<best-1e-5){best=d;q={one:i,off:near,two:j===mids.length?-1:j,part:1-t}}}
  }
  if(known.size>200000)known.clear();known.set(key,q);return q
 }
}
// data: the pixels of a part of the artwork. x and y: where that part starts, so dots line up between strips. dot: the width of a dot in
// pixels. spread and choke: in pixels. Gives a plate of 0 and 1 for every ink, and one for the layer of white below them.
export function separate(data,w,h,{inks,way='solid',dot=6,spread=0,cloth='',base=null,x=0,y=0,read=reader(inks,cloth,way==='dots')}){
 const n=w*h,label=new Uint8Array(n).fill(EMPTY),off=new Uint8Array(n),plates=inks.map(()=>new Uint8Array(n)),any=new Uint8Array(n),dots=way==='dots'
 for(let i=0,o=0;i<n;i++,o+=4){
  const a=data[o+3];if(a<(dots?6:128))continue;const q=read(data[o],data[o+1],data[o+2])
  if(!dots){label[i]=q.one;off[i]=q.off>.0009?1:0;any[i]=1;continue}
  const X=i%w+x,Y=(i-i%w)/w+y,put=(k,part)=>{if(part>.985){plates[k][i]=1;return}if(part<.015)return;const t=inks[k].angle*Math.PI/180,c=Math.cos(t)/dot,s=Math.sin(t)/dot;if(wave(X*c+Y*s,Y*c-X*s)>=levels[Math.round(part*256)])plates[k][i]=1}
  put(q.one,q.part*a/255);if(q.two>=0&&q.two!==q.one)put(q.two,(1-q.part)*a/255);if(a>=128)any[i]=1
 }
 if(!dots){
  // Where two colors meet, the soft edge between them can look like a third ink. Such a hairline goes to one of its neighbors.
  const fixed=label.slice(),side=(i,step,most)=>{for(let k=1;k<=3;k++){const j=i+step*k;if(k>most)return EMPTY;if(label[j]!==label[i])return label[j]}return -1}
  for(let i=0;i<n;i++)if(off[i]){const X=i%w,Y=(i-X)/w;for(const [A,B] of [[side(i,-1,X),side(i,1,w-1-X)],[side(i,-w,Y),side(i,w,h-1-Y)]])if(A>=0&&B>=0&&A!==-1&&B!==-1){const o=i*4,v=lab(data[o]/255,data[o+1]/255,data[o+2]/255),opts=[A,B].filter(k=>k!==EMPTY);if(!opts.length)continue;fixed[i]=opts.map(k=>[k,apart(lab(...rgbOf(inks[k].color)),v)]).sort((p,q)=>p[1]-q[1])[0][0];break}}
  for(let i=0;i<n;i++)if(fixed[i]!==EMPTY)plates[fixed[i]][i]=1
 }
 if(spread>=.5&&!dots){
  // Lighter inks run a little under the darkest one, so a small shift on the press leaves no gap.
  const light=inks.map(k=>lab(...rgbOf(k.color))[0]),dark=light.indexOf(Math.min(...light)),r2=(spread+.25)**2
  plates.forEach((p,k)=>{if(k===dark||!inks[k].on)return;const f=new Float32Array(n);for(let i=0;i<n;i++)f[i]=p[i]?0:1e20;sweep(f,w,h);for(let i=0;i<n;i++)if(!p[i]&&any[i]&&f[i]<=r2)p[i]=1})
 }
 let under=null
 if(base){under=new Uint8Array(n);const light=inks.map(k=>lab(...rgbOf(k.color))[0]);plates.forEach((p,k)=>{if(!inks[k].on||!base.dark&&light[k]<.35)return;for(let i=0;i<n;i++)if(p[i])under[i]=1})
  if(dots)for(let i=0;i<n;i++)if(any[i]&&under[i]===0){const q=read(data[i*4],data[i*4+1],data[i*4+2]);if(q.two>=0&&q.part>.4&&(base.dark||light[q.one]>=.35))under[i]=1}
  if(base.choke>=.5){const f=new Float32Array(n),r2=(base.choke+.25)**2;for(let i=0;i<n;i++)f[i]=under[i]?1e20:0;sweep(f,w,h);for(let i=0;i<n;i++)if(under[i]&&f[i]<r2)under[i]=0}}
 return {plates,under}
}
// Lays the plates over each other on the cloth, the way the press would. `show` names the plates to see.
export function layInks({plates,under},n,{inks,base,cloth,show}){
 const out=new Uint8ClampedArray(n*4),c=rgbOf(cloth||'#ffffff').map(v=>v*255);for(let i=0,o=0;i<n;i++,o+=4){out[o]=c[0];out[o+1]=c[1];out[o+2]=c[2];out[o+3]=cloth?255:0}
 const lay=(p,color)=>{const q=rgbOf(color).map(v=>v*255);for(let i=0,o=0;i<n;i++,o+=4)if(p[i]){out[o]=q[0];out[o+1]=q[1];out[o+2]=q[2];out[o+3]=255}}
 if(under&&(!show||show.has('base')))lay(under,base.color);plates.forEach((p,i)=>{if(inks[i].on&&(!show||show.has(inks[i].color)))lay(p,inks[i].color)});return out
}
export {reader}
