// Looks at a picture and finds out what its background is, and takes a plain background out with clean edges. Only numbers, so it can be
// tested without a browser. Pixels are RGBA, masks hold 0 for gone and 255 for kept.
import {colorAt,shift} from './cut.js'
import {lab} from './palette.js'

const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v,labOf=(r,g,b)=>lab(r/255,g/255,b/255)
// How different two colors look, 0 to about 100. Around 2 is the smallest step an eye sees.
export const unlike=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2])*100
// For every color how far it looks from the nearest of `refs`, in steps small enough that none can be seen.
const N=64;export function tableOf(refs){const list=refs.map(c=>labOf(...c)),t=new Float32Array(N*N*N);for(let r=0,i=0;r<N;r++)for(let g=0;g<N;g++)for(let b=0;b<N;b++,i++){const c=labOf(r*255/(N-1),g*255/(N-1),b*255/(N-1));let m=1e9;for(const q of list)m=Math.min(m,unlike(c,q));t[i]=m}return t}
export const place=(r,g,b)=>((r*63/255+.5|0)*N+(g*63/255+.5|0))*N+(b*63/255+.5|0)
// ----- What is it? The rim says what the background is, the inside whether it is a photograph or a graphic.
export function look(d,w,h){
 const n=w*h,rim=[],band=Math.max(1,Math.round(Math.min(w,h)*.012)),step=Math.max(1,Math.round((w+h)*band/6000));let clear=0,soft=0,all=0
 for(let i=3;i<n*4;i+=4){if(d[i]<8)clear++;else if(d[i]<247)soft++}
 let rimAll=0,rimClear=0,s=0;for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(y>=band&&y<h-band&&x>=band&&x<w-band){x=w-band-1;continue}if(s++%step)continue;rimAll++;const o=(y*w+x)*4;if(d[o+3]<8)rimClear++;else rim.push([d[o],d[o+1],d[o+2]])}
 const labs=rim.map(c=>labOf(...c)),out={clear:clear/n,soft:soft/n,rimClear:rimClear/rimAll,color:null,share:0,noise:0}
 // The color most of the rim agrees on.
 if(rim.length>8){let best=-1,at=0;const tries=Math.min(48,rim.length);for(let k=0;k<tries;k++){const j=Math.floor(k*rim.length/tries);let c=0;for(let i=0;i<labs.length;i+=3)if(unlike(labs[i],labs[j])<5)c++;if(c>best){best=c;at=j}}
  const mine=rim.filter((_,i)=>unlike(labs[i],labs[at])<6),mid=[0,1,2].map(c=>mine.map(v=>v[c]).sort((a,b)=>a-b)[mine.length>>1]),m=labOf(...mid),far=mine.map(c=>unlike(labOf(...c),m)).sort((a,b)=>a-b);out.color=mid;out.share=mine.length/rim.length;out.noise=far[Math.floor(far.length*.97)]||0
 }
 // Graphics have flat areas and few colors, photographs have neither.
 const t=out.color&&tableOf([out.color]),seen=new Map();let flat=0,live=0,hop=Math.max(1,Math.round(Math.sqrt(n/160000)));for(let y=1;y<h-1;y+=hop)for(let x=1;x<w-1;x+=hop){const o=(y*w+x)*4;if(d[o+3]<200||t&&out.share>.5&&t[place(d[o],d[o+1],d[o+2])]<8)continue;live++;const q=o+4,z=o+w*4;if(Math.abs(d[o]-d[q])+Math.abs(d[o+1]-d[q+1])+Math.abs(d[o+2]-d[q+2])+Math.abs(d[o]-d[z])+Math.abs(d[o+1]-d[z+1])+Math.abs(d[o+2]-d[z+2])<5)flat++;const k=(d[o]>>4)<<8|(d[o+1]>>4)<<4|d[o+2]>>4;seen.set(k,(seen.get(k)||0)+1)}
 const least=live*.002;out.flat=live?flat/live:1;out.colors=[...seen.values()].filter(v=>v>least).length;out.photo=out.flat<.5&&out.colors>26;out.live=live*hop*hop/n
 // One ink on one paper: then the holes in letters are background too.
 const inks=[...seen].filter(([,v])=>v>live*.004).map(([k])=>[(k>>8)*17,(k>>4&15)*17,(k&15)*17]);out.ink=null
 if(!out.photo&&out.color&&inks.length){const c=out.color,far=v=>Math.hypot(v[0]-c[0],v[1]-c[1],v[2]-c[2]),top=inks.reduce((a,b)=>far(b)>far(a)?b:a),l=far(top)||1,u=top.map((v,i)=>(v-c[i])/l);if(l>60&&inks.every(v=>{const t=(v[0]-c[0])*u[0]+(v[1]-c[1])*u[1]+(v[2]-c[2])*u[2];return Math.hypot(v[0]-c[0]-u[0]*t,v[1]-c[1]-u[1]*t,v[2]-c[2]-u[2]*t)<14}))out.ink=inkOf(d,n,top)}
 out.oneInk=!!out.ink
 return out
}
// The exact ink: the average of what is close to it.
function inkOf(d,n,c){const s=[0,0,0];let k=0;for(let i=0;i<n*4;i+=4)if(d[i+3]>200&&Math.abs(d[i]-c[0])+Math.abs(d[i+1]-c[1])+Math.abs(d[i+2]-c[2])<40){s[0]+=d[i];s[1]+=d[i+1];s[2]+=d[i+2];k++}return k?s.map(v=>Math.round(v/k)):c}
// What to do about it, and how sure that is.
export function plan(l){
 if(l.rimClear>.6)return {way:'clear',sure:true}
 const near=(a,b)=>unlike(labOf(...a),labOf(...b)),kind=l.color&&(near(l.color,[255,255,255])<4.5?'white':near(l.color,[0,0,0])<17?'black':'color')
 if(l.photo)return {way:'subject',sure:l.share>.75,kind};if(l.share>.72)return {way:'color',kind,sure:l.share>.9&&!l.photo,holes:l.oneInk,ink:l.ink}
 return {way:'subject',sure:false,kind}
}
// ----- Taking a color out. Everything within `tolerance` of the color goes. The pixels between gone and kept are a mix of both, so it is
// worked out how much of each they hold: that keeps thin lines and round edges smooth. `d` gets the pure color of the artwork there.
// `holes` also takes the color where it is closed in, `wide` is how many pixels a soft edge covers, `seeds` where the background starts.
// `keep` are places inside closed-in areas that stay although `holes` is on, `drop` places inside closed-in areas that go although it is off.
// `crumbs` leaves the smallest pale specks alone, for artwork that lives from its grain.
export function takeOut(d,w,h,{refs,tolerance=8,holes=false,wide=2,seeds=null,ink=null,keep=[],drop=[],crumbs=false}){
 const n=w*h,t=tableOf(refs),far=new Float32Array(n),seen=new Uint8Array(n),m=new Uint8Array(n);for(let i=0,o=0;i<n;i++,o+=4)far[i]=d[o+3]<8?0:t[place(d[o],d[o+1],d[o+2])]
 // One ink on one color: every pixel is a mix of the two, so nothing has to be guessed.
 if(ink&&holes&&refs.length===1){const [r,g,b]=refs[0],x=ink[0]-r,y=ink[1]-g,z=ink[2]-b,l=x*x+y*y+z*z||1,low=tolerance/100*.6;const own=keep.length?guarded(far,w,h,tolerance,keep,Math.ceil(wide)+2):null;for(let i=0,o=0;i<n;i++,o+=4){if(own?.[i]===1){m[i]=d[o+3];continue}const a=clamp(((d[o]-r)*x+(d[o+1]-g)*y+(d[o+2]-b)*z)/l);m[i]=clamp((a-low)/(.97-low))*d[o+3];if(m[i]){d[o]=ink[0];d[o+1]=ink[1];d[o+2]=ink[2]}}return m}
 if(holes&&!seeds){const own=keep.length?guarded(far,w,h,tolerance,keep,0):null;for(let i=0;i<n;i++)if(far[i]<=tolerance&&own?.[i]!==1)seen[i]=1}else{
  const stack=new Int32Array(n);let top=0;const go=i=>{if(!seen[i]&&far[i]<=tolerance){seen[i]=1;stack[top++]=i}}
  if(seeds)for(const [x,y] of seeds)go(clamp(Math.floor(y*h),0,h-1)*w+clamp(Math.floor(x*w),0,w-1));else{for(let x=0;x<w;x++){go(x);go((h-1)*w+x)}for(let y=0;y<h;y++){go(y*w);go(y*w+w-1)}}for(const [x,y] of drop)go(at(x,y,w,h))
  while(top){const i=stack[--top],x=i%w;if(x)go(i-1);if(x<w-1)go(i+1);if(i>=w)go(i-w);if(i<n-w)go(i+w)}
 }
 if(!crumbs)dust(seen,far,w,h);for(let i=0;i<n;i++)m[i]=seen[i]?0:d[i*4+3];return clearEdge(d,m,w,h,refs,wide,far)
}
const at=(x,y,w,h)=>clamp(Math.floor(y*h),0,h-1)*w+clamp(Math.floor(x*w),0,w-1)
// The closed-in areas at `keep` get 1, and with them the soft edge around them, up to the middle between a kept area and one that goes.
function guarded(far,w,h,tolerance,keep,reach){
 const n=w*h,own=new Uint8Array(n);let front=[];const go=(i,v)=>{if(!own[i]&&far[i]<=tolerance){own[i]=v;front.push(i)}};for(const [x,y] of keep)go(at(x,y,w,h),1)
 for(let k=0;k<front.length;k++){const i=front[k],x=i%w;if(x)go(i-1,1);if(x<w-1)go(i+1,1);if(i>=w)go(i-w,1);if(i<n-w)go(i+w,1)}if(!reach)return own
 const kept=front;front=[];for(let i=0;i<n;i++)if(!own[i]&&far[i]<=tolerance){own[i]=2;const x=i%w;if(x&&far[i-1]>tolerance||x<w-1&&far[i+1]>tolerance||i>=w&&far[i-w]>tolerance||i<n-w&&far[i+w]>tolerance)front.push(i)}front=[...kept,...front]
 for(let k=0;k<reach;k++){const next=[];for(const i of front){const x=i%w,v=own[i];for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!own[j]){own[j]=v;next.push(j)}}front=next}return own
}
// Small files leave pale crumbs around every edge. Crumbs that hardly differ from the background go with it, real specks stay.
function dust(seen,far,w,h){
 const n=w*h,done=new Uint8Array(n),most=Math.max(24,n/40000);for(let s=0;s<n;s++){if(seen[s]||done[s]||far[s]>22)continue;const list=[s];done[s]=1;let top=far[s];for(let k=0;k<list.length&&list.length<=most;k++){const i=list[k],x=i%w;for(let dy=-w;dy<=w;dy+=w)for(let dx=-1;dx<2;dx++){const j=i+dx+dy;if(j<0||j>=n||x+dx<0||x+dx>=w||seen[j]||done[j])continue;done[j]=1;list.push(j);top=Math.max(top,far[j])}}if(list.length<=most&&top<=22)for(const i of list)seen[i]=1}
}
function clearEdge(d,m,w,h,refs,wide,far){
 const n=w*h,r=Math.max(1,Math.min(12,Math.ceil(wide))),gone=new Uint8Array(n);let ring=[];for(let i=0;i<n;i++)if(!m[i])gone[i]=1
 const step=new Uint8Array(n);let front=[];for(let i=0;i<n;i++)if(gone[i]){const x=i%w;if(x&&!gone[i-1]||x<w-1&&!gone[i+1]||i>=w&&!gone[i-w]||i<n-w&&!gone[i+w])front.push(i)}
 for(let k=1;k<=r;k++){const next=[];for(const i of front){const x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!gone[j]&&!step[j]){step[j]=k;next.push(j);ring.push(j)}}front=next}
 const was=new Uint8ClampedArray(ring.length*4),win=r+1
 for(let q=0;q<ring.length;q++){
  const i=ring[q],x=i%w,y=(i-x)/w,o=i*4;let best=i,top=far[i];const near=refs.length<2?refs[0]:refs.reduce((a,c)=>Math.abs(c[0]-d[o])+Math.abs(c[1]-d[o+1])+Math.abs(c[2]-d[o+2])<Math.abs(a[0]-d[o])+Math.abs(a[1]-d[o+1])+Math.abs(a[2]-d[o+2])?c:a)
  // The artwork's own color is the one nearby that differs most from the background.
  for(let Y=Math.max(0,y-win);Y<=Math.min(h-1,y+win);Y++)for(let X=Math.max(0,x-win);X<=Math.min(w-1,x+win);X++){const j=Y*w+X;if(!gone[j]&&far[j]>top*1.02){top=far[j];best=j}}
  const b=best*4,v0=d[b]-near[0],v1=d[b+1]-near[1],v2=d[b+2]-near[2],len=v0*v0+v1*v1+v2*v2||1,a=clamp(((d[o]-near[0])*v0+(d[o+1]-near[1])*v1+(d[o+2]-near[2])*v2)/len)
  // Only a real mix counts. A color that lies elsewhere is a color of the artwork.
  const off=Math.hypot(d[o]-near[0]-v0*a,d[o+1]-near[1]-v1*a,d[o+2]-near[2]-v2*a),mix=clamp(1.6-off/26),A=1-(1-a)*mix
  was[q*4]=d[o]+(d[b]-d[o])*mix;was[q*4+1]=d[o+1]+(d[b+1]-d[o+1])*mix;was[q*4+2]=d[o+2]+(d[b+2]-d[o+2])*mix;was[q*4+3]=Math.round(m[i]*A)
 }
 for(let q=0;q<ring.length;q++){const i=ring[q],o=i*4;m[i]=was[q*4+3];d[o]=was[q*4];d[o+1]=was[q*4+1];d[o+2]=was[q*4+2]}return m
}
// ----- The edge
const curve=(m,fn)=>{const t=Uint8Array.from({length:256},(_,i)=>clamp(Math.round(fn(i/255)*255),0,255));return m.map(v=>t[v])}
// 0 leaves the edge as it is, 1 makes it nearly a cut with scissors.
export const harden=(m,by)=>by>.01?curve(m,v=>(v-.5)*(1+by*by*24)+.5):m
// Rounds off steps: a wide blur that is made sharp again.
export function round(m,w,h,by,blur){return by<.5?m:curve(blur(m,w,h,by),v=>(v-.5)*(1+by*.9)+.5)}
// A light or dark rim that is left over: pixels near the edge that look like it lose their ink.
export function halo(d,m,w,h,{white=false,black=false,reach=4}){
 if(!white&&!black)return m;const inner=shift(m,w,h,-Math.max(1,Math.round(reach))),out=m.slice();for(let i=0,o=0;i<m.length;i++,o+=4){if(!m[i]||inner[i]>127)continue;const hi=Math.max(d[o],d[o+1],d[o+2]),lo=Math.min(d[o],d[o+1],d[o+2]);let k=0;if(white)k=clamp((lo-150)/70);if(black)k=Math.max(k,clamp((95-hi)/60));if(k){const f=1-k;out[i]=m[i]*f}}return out
}
// ----- Finding the subject alone. A question at a dozen places gives a dozen answers: the ones that agree are things, the rest is guessing.
export const spots=[[.5,.5],[.5,.28],[.5,.72],[.28,.5],[.72,.5],[.3,.25],[.7,.25],[.3,.78],[.7,.78],[.5,.12],[.5,.9]]
export function agree(finds,size=96){
 const list=finds.map(f=>{const s=new Float32Array(size*size);let a=0,sharp=0,some=0,rim=0;for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){const v=f.data[Math.min(f.h-1,Math.floor((y+.5)*f.h/size))*f.w+Math.min(f.w-1,Math.floor((x+.5)*f.w/size))];s[i]=v;if(v>.5){a++;if(!x||!y||x===size-1||y===size-1)rim++}if(v>.08){some++;if(v>.9)sharp++}}return {f,s,area:a/size/size,sharp:some?sharp/some:0,rim:rim/(size*4)}}).filter(x=>x.area>.004&&x.area<.97&&x.rim<.62&&x.sharp>.3)
 const share=(p,q)=>{let a=0,b=0;for(let i=0;i<p.s.length;i++){const u=p.s[i]>.5,v=q.s[i]>.5;if(u&&v)a++;if(u||v)b++}return b?a/b:0},inside=(p,q)=>{let a=0,b=0;for(let i=0;i<p.s.length;i++)if(p.s[i]>.5){b++;if(q.s[i]>.5)a++}return b?a/b:0}
 const groups=[];for(const x of [...list].sort((a,b)=>b.sharp-a.sharp)){const g=groups.find(g=>share(g.best,x)>.82);if(g)g.votes++;else groups.push({best:x,votes:1})}
 groups.sort((a,b)=>b.votes*b.best.sharp-a.votes*a.best.sharp);const main=groups[0];if(!main)return {keep:[],sure:0,groups:[]}
 // Another thing next to it counts as well when at least two places point at it.
 const keep=[main];for(const g of groups.slice(1))if(g.votes>1&&g.best.sharp>.8&&g.best.rim<.3&&!keep.some(k=>share(k.best,g.best)>.3||inside(g.best,k.best)>.6||inside(k.best,g.best)>.6))keep.push(g)
 const both={s:main.best.s.map((_,i)=>Math.max(...keep.map(g=>g.best.s[i])))}
 return {keep:keep.map(g=>g.best.f),sure:keep.reduce((n,g)=>n+g.votes,0)/finds.length*main.best.sharp,groups:groups.filter(g=>g.best.sharp>.6&&share(both,g.best)<.86).slice(0,3).map(g=>g.best.f)}
}
export {colorAt}
// ----- A second look at the edge of the subject. All sheets here run from 0 to 1.
// The model looks at a small copy, so its edge is vague. These are the parts worth a closer look: squares around the edge, each with a
// place that is surely inside the subject. Numbers run from 0 to 1 of the picture.
export function closeups(all,w,h,across=2){
 let x0=w,y0=h,x1=-1,y1=-1;for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++)if(all[i]>.5){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}if(x1<0)return []
 const pad=Math.max(w,h)*.04;x0=Math.max(0,x0-pad);y0=Math.max(0,y0-pad);x1=Math.min(w,x1+pad);y1=Math.min(h,y1+pad)
 const bw=x1-x0,bh=y1-y0,side=Math.max(48,Math.max(bw,bh)/across*1.3),nx=Math.max(1,Math.ceil((bw-side*.25)/(side*.75))),ny=Math.max(1,Math.ceil((bh-side*.25)/(side*.75))),out=[]
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const sw=Math.min(side,bw),sh=Math.min(side,bh),X=Math.round(nx>1?x0+(bw-sw)*i/(nx-1):x0),Y=Math.round(ny>1?y0+(bh-sh)*j/(ny-1):y0),W=Math.min(w-X,Math.round(sw)),H=Math.min(h-Y,Math.round(sh)),G=16,cell=new Float32Array(G*G)
  for(let b=0;b<G;b++)for(let a=0;a<G;a++){let s=0;for(let v=0;v<4;v++)for(let u=0;u<4;u++)s+=all[Math.min(h-1,Y+Math.floor((b+(v+.5)/4)*H/G))*w+Math.min(w-1,X+Math.floor((a+(u+.5)/4)*W/G))];cell[b*G+a]=s/16}
  const full=cell.reduce((s,v)=>s+v,0)/(G*G);if(full<.02||full>.985)continue
  // The most enclosed cell: the one with the most subject around it.
  let best=-1,at=[0,0];for(let b=0;b<G;b++)for(let a=0;a<G;a++){if(cell[b*G+a]<.9)continue;let s=0;for(let v=-3;v<4;v++)for(let u=-3;u<4;u++){const q=a+u,r=b+v;if(q>=0&&r>=0&&q<G&&r<G)s+=cell[r*G+q]}s-=Math.hypot(a-7.5,b-7.5)*.4;if(s>best){best=s;at=[a,b]}}
  if(best>0)out.push({x:X,y:Y,w:W,h:H,at:[(at[0]+.5)/G,(at[1]+.5)/G]})
 }return out
}
// Puts the closer looks into the first one, only near its edge and only where both see the same thing.
export function mergeLooks(all,w,h,looks,near){
 const out=Float32Array.from(all),sum=new Float32Array(w*h),got=new Float32Array(w*h);let used=0
 for(const {x:X,y:Y,w:W,h:H,find:f} of looks){
  const at=(x,y)=>f.data[Math.min(f.h-1,Math.floor((y+.5)*f.h/H))*f.w+Math.min(f.w-1,Math.floor((x+.5)*f.w/W))];let a=0,b=0;for(let y=0;y<H;y+=3)for(let x=0;x<W;x+=3){const p=at(x,y)>.5,q=all[(Y+y)*w+X+x]>.5;if(p&&q)a++;if(p||q)b++}if(!b||a/b<.86)continue;used++
  const soft=Math.max(4,Math.min(W,H)*.12);for(let y=0;y<H;y++)for(let x=0;x<W;x++){const e=Math.min(X?x:1e9,Y?y:1e9,X+W<w?W-1-x:1e9,Y+H<h?H-1-y:1e9),k=clamp((e+1)/soft),i=(Y+y)*w+X+x;sum[i]+=k;got[i]+=k*at(x,y)}
 }
 if(!used)return out;const wide=spread(all,w,h,near),tight=spread(all,w,h,-near);for(let i=0;i<out.length;i++)if(sum[i]>.02&&wide[i]&&!tight[i]){const k=clamp(sum[i]);out[i]+=(got[i]/sum[i]-out[i])*k}return out
}
const spread=(all,w,h,by)=>{const m=shift(Uint8Array.from(all,v=>v>.5?255:0),w,h,by);return m.map(v=>v>127?1:0)}
// Decides the vague pixels by color: is this more like the subject right next to it, or like the background right next to it?
export function decide(d,all,w,h,reach){
 const n=w*h,core=shift(Uint8Array.from(all,v=>v>.93?255:0),w,h,-1),off=shift(Uint8Array.from(all,v=>v>.07?255:0),w,h,1),r=Math.max(2,Math.round(reach)),out=new Float32Array(n)
 const sums=pick=>{const c=[0,1,2].map(()=>new Float32Array(n)),k=new Float32Array(n);for(let i=0,o=0;i<n;i++,o+=4)if(pick(i)){k[i]=1;for(let q=0;q<3;q++)c[q][i]=d[o+q]}return [...c.map(s=>box(s,w,h,r)),box(k,w,h,r)]}
 const F=sums(i=>core[i]>127),B=sums(i=>off[i]<=127&&d[i*4+3]>8)
 for(let i=0,o=0;i<n;i++,o+=4){
  const v=all[i];if(core[i]>127){out[i]=1;continue}if(off[i]<=127){out[i]=0;continue}
  const crisp=clamp((v-.5)*2.6+.5),kf=F[3][i],kb=B[3][i];if(kf<1e-4){out[i]=kb>1e-4?crisp*clamp((v-.35)*3):crisp;continue}if(kb<1e-4){out[i]=crisp;continue}
  let l=0,dot=0;const u=[0,0,0],c=[0,0,0];for(let q=0;q<3;q++){const f=F[q][i]/kf,b=B[q][i]/kb;u[q]=f-b;c[q]=d[o+q]-b;l+=u[q]*u[q];dot+=u[q]*c[q]}
  const a=clamp(dot/(l||1)),rest=Math.hypot(c[0]-u[0]*a,c[1]-u[1]*a,c[2]-u[2]*a),trust=clamp((Math.sqrt(l)-24)/70)*clamp(1.5-rest/45)
  // The color may move the answer of the model, never turn it over.
  out[i]=clamp(crisp+(clamp(a,crisp-.5,crisp+.5)-crisp)*trust)
 }return out
}
function box(a,w,h,r){
 const t=new Float32Array(a.length),o=new Float32Array(a.length);for(let y=0;y<h;y++){let s=0;const b=y*w;for(let x=0;x<Math.min(r,w);x++)s+=a[b+x];for(let x=0;x<w;x++){if(x+r<w)s+=a[b+x+r];if(x-r-1>=0)s-=a[b+x-r-1];t[b+x]=s}}
 for(let x=0;x<w;x++){let s=0;for(let y=0;y<Math.min(r,h);y++)s+=t[y*w+x];for(let y=0;y<h;y++){if(y+r<h)s+=t[(y+r)*w+x];if(y-r-1>=0)s-=t[(y-r-1)*w+x];o[y*w+x]=s/((2*r+1)**2)}}return o
}
// Loose crumbs go, and pinholes inside the subject close. A part stays when it is large enough, or when somebody clicked it (`wanted`).
// `first` is the first look: a small hole where it surely saw the subject is a mistake of the colors, such as a white camera on white.
export function sweep(all,w,h,wanted=[],first=null){
 const n=w*h,seen=new Uint8Array(n),list=new Int32Array(n),out=Float32Array.from(all),keep=new Set(wanted.map(([x,y])=>clamp(Math.floor(y*h),0,h-1)*w+clamp(Math.floor(x*w),0,w-1)))
 const parts=on=>{seen.fill(0);const all=[];let e=0;for(let s=0;s<n;s++){if(seen[s]||!on(s))continue;const from=e;let top=0,want=false,rim=false;list[e++]=s;seen[s]=1;for(let k=from;k<e;k++){const i=list[k],x=i%w;top=Math.max(top,out[i]);if(keep.has(i))want=true;if(!x||x===w-1||i<w||i>=n-w)rim=true;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!seen[j]&&on(j)){seen[j]=1;list[e++]=j}}const to=e;all.push({from,to,size:to-from,top,want,rim,inside:a=>{let s=0;for(let k=from;k<to;k++)s+=a[list[k]];return s/(to-from)}})}return all}
 const solid=parts(i=>out[i]>.04),most=solid.reduce((m,p)=>Math.max(m,p.size),0);for(const p of solid)if(!p.want&&(p.top<.6||p.size<most*.004))for(let k=p.from;k<p.to;k++)out[list[k]]=0
 for(const p of parts(i=>out[i]<.96))if(!p.rim&&(p.size<n*.00002||first&&p.size<n*.002&&p.inside(first)>.93))for(let k=p.from;k<p.to;k++)out[list[k]]=1
 return out
}

// On a plain background the colors know better than the model where a thing ends: a handle or a strap that hangs together with the subject
// and clearly has another color belongs to it. A darker shade of the background could be a shadow, so that never counts.
export function rejoin(d,all,w,h,back,step=22){
 const n=w*h,t=tableOf([back]),out=Float32Array.from(all),seen=new Uint8Array(n),list=[],own=i=>{const o=i*4;if(d[o+3]<200||t[place(d[o],d[o+1],d[o+2])]<step)return false;const r=[0,1,2].map(c=>d[o+c]/Math.max(20,back[c]));return Math.max(...r)-Math.min(...r)>.13||Math.min(...r)>1.12}
 for(let i=0;i<n;i++)if(all[i]>.9&&own(i)){seen[i]=1;list.push(i)}const first=list.length;for(let k=0;k<list.length;k++){const i=list[k],x=i%w;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!seen[j]&&own(j)){seen[j]=1;list.push(j)}}
 // More than the subject itself would be another thing that only touches it.
 let more=0;for(let k=first;k<list.length;k++)if(all[list[k]]<.5)more++;if(more>first*.5)return out;for(let k=first;k<list.length;k++)out[list[k]]=1;return out
}
