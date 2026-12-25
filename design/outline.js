// Turns pixels into outlines. Colors first become flat areas, then every area gets a line around it, and the line becomes curves.
import {calmParts,lab,mainColors} from './palette.js'
import {pointOf} from './paths.js'

const rgbOf=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
// Every pixel gets the number of its color, 0 is clear. Small specks and the soft rows between two colors go to their neighbors.
export function flatten(d,w,h,{colors=6,speck=12,palette=null,merge=0}={}){
 const n=w*h,list=palette||mainColors(calmParts(d,w),colors,{near:.03+merge*.2,least:.001}).map(c=>c.color),mids=list.map(c=>lab(...rgbOf(c).map(v=>v/255))),seen=new Map();let m=new Uint8Array(n)
 for(let i=0,o=0;i<n;i++,o+=4){if(d[o+3]<128||!mids.length)continue;const k=(d[o]>>2)<<12|(d[o+1]>>2)<<6|d[o+2]>>2;let v=seen.get(k);if(v===undefined){const q=lab(d[o]/255,d[o+1]/255,d[o+2]/255);let far=1/0;mids.forEach((p,j)=>{const e=(p[0]-q[0])**2+(p[1]-q[1])**2+(p[2]-q[2])**2;if(e<far){far=e;v=j+1}});seen.set(k,v)}m[i]=v}
 // Rows of one or two pixels between two other colors are only the soft edge between them.
 const thin=(step,row,len,many)=>{for(let j=0;j<many;j++){let i=0;while(i<len){const s=j*row+i*step,c=m[s];let e=i;while(e<len&&m[j*row+e*step]===c)e++;if(i&&e<len&&e-i<3){const a=m[s-step],b=m[j*row+e*step];if(a!==b&&a&&b&&c){const A=mids[a-1],B=mids[b-1],C=mids[c-1],d=B.map((v,q)=>v-A[q]),k=d.reduce((n,v)=>n+v*v,0),t=d.reduce((n,v,q)=>n+v*(C[q]-A[q]),0)/k,off=Math.hypot(...C.map((v,q)=>v-A[q]-d[q]*t));if(t>.05&&t<.95&&off<.16){const half=i+Math.round((e-i)*(1-t));for(let q=i;q<e;q++)m[j*row+q*step]=q<half?a:b}}}i=e}}}
 thin(1,w,w,h);thin(w,1,h,w)
 for(let round=0;round<2;round++){const o=m.slice(),count=new Uint8Array(list.length+1);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(m[i]===m[i-1]&&m[i]===m[i+1]&&m[i]===m[i-w]&&m[i]===m[i+w])continue;count.fill(0);let best=m[i],top=0;count[best]=1;for(let v=-w;v<=w;v+=w)for(let u=-1;u<=1;u++){const c=m[i+u+v];if(++count[c]>top){top=count[c];best=c}}if(top>=5)o[i]=best}m=o}
 // Areas smaller than `speck` pixels melt into what lies around them.
 const done=new Uint8Array(n),stack=new Int32Array(n);for(let s=0;s<n;s++){if(done[s])continue;const c=m[s];let top=0,size=0;stack[top++]=s;done[s]=1;const mine=[],round=new Map(),see=j=>{if(m[j]===c){if(!done[j]){done[j]=1;stack[top++]=j}}else if(size<=speck)round.set(m[j],(round.get(m[j])||0)+1)};while(top){const i=stack[--top],x=i%w;size++;if(size<=speck)mine.push(i);if(x)see(i-1);if(x<w-1)see(i+1);if(i>=w)see(i-w);if(i<n-w)see(i+w)}if(size<=speck&&round.size){const to=[...round].sort((a,b)=>b[1]-a[1])[0][0];for(const i of mine)m[i]=to}}
 return {map:m,colors:list}
}
// The lines where a sheet of numbers passes the middle, with a clear edge around it. Points lie between the pixels, so slants stay smooth.
export function rings(f,w,h){
 const W=w+2,H=h+2,at=(x,y)=>x<1||y<1||x>w||y>h?0:f[(y-1)*w+x-1],next=new Map(),spot=new Map(),cut=(a,b)=>(.5-a)/(b-a||1)
 // Every crossing has a name: the edge of the grid it lies on.
 const across=(x,y)=>{const k=(y*W+x)*2;if(!spot.has(k))spot.set(k,[x+cut(at(x,y),at(x+1,y))-.5,y-.5]);return k},down=(x,y)=>{const k=(y*W+x)*2+1;if(!spot.has(k))spot.set(k,[x-.5,y+cut(at(x,y),at(x,y+1))-.5]);return k}
 const go=(a,b)=>{const l=next.get(a);l?l.push(b):next.set(a,[b])}
 for(let y=0;y<H-1;y++)for(let x=0;x<W-1;x++){
  const a=at(x,y)>.5,b=at(x+1,y)>.5,c=at(x+1,y+1)>.5,d=at(x,y+1)>.5,k=a*8+b*4+c*2+d;if(!k||k===15)continue
  const T=()=>across(x,y),R=()=>down(x+1,y),B=()=>across(x,y+1),L=()=>down(x,y)
  if(k===8)go(L(),T());else if(k===4)go(T(),R());else if(k===2)go(R(),B());else if(k===1)go(B(),L());else if(k===12)go(L(),R());else if(k===6)go(T(),B());else if(k===3)go(R(),L());else if(k===9)go(B(),T());else if(k===14)go(L(),B());else if(k===13)go(B(),R());else if(k===11)go(R(),T());else if(k===7)go(T(),L())
  else if(k===10){go(L(),T());go(R(),B())}else{go(T(),R());go(B(),L())}
 }
 const out=[];for(const start of next.keys()){let k=start;while(next.get(k)?.length){const ring=[];let i=k;do{const l=next.get(i);if(!l?.length)break;ring.push(spot.get(i));i=l.pop()}while(i!==k);if(ring.length>2)out.push(ring)}}return out
}
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],mul=(a,k)=>[a[0]*k,a[1]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1],unit=a=>{const n=Math.hypot(...a)||1;return [a[0]/n,a[1]/n]}
const bez=(c,t)=>{const u=1-t;return add(add(mul(c[0],u*u*u),mul(c[1],3*u*u*t)),add(mul(c[2],3*u*t*t),mul(c[3],t*t*t)))}
// The curve that fits best through a row of points with known directions at both ends (Schneider's method, Graphics Gems, 1990). It splits where one curve is not enough.
export function fitCurve(p,near,from,to,out=[]){
 const n=p.length,first=p[0],last=p[n-1],long=Math.hypot(...sub(last,first));if(n===2){out.push([first,add(first,mul(from,long/3)),add(last,mul(to,long/3)),last]);return out}
 let u=[0];for(let i=1;i<n;i++)u.push(u[i-1]+Math.hypot(...sub(p[i],p[i-1])));u=u.map(v=>v/u[n-1]);let split=n>>1,worst=0
 for(let round=0;round<5;round++){
  let a=0,b=0,c=0,x=0,y=0;for(let i=0;i<n;i++){const t=u[i],s=1-t,b0=s*s*s,b1=3*s*s*t,b2=3*s*t*t,b3=t*t*t,A=mul(from,b1),B=mul(to,b2),r=sub(p[i],add(mul(first,b0+b1),mul(last,b2+b3)));a+=dot(A,A);b+=dot(A,B);c+=dot(B,B);x+=dot(A,r);y+=dot(B,r)}
  const det=a*c-b*b;let l=det?(x*c-y*b)/det:0,r=det?(a*y-b*x)/det:0;if(l<long*1e-3||r<long*1e-3||l>long*4||r>long*4)l=r=long/3
  const q=[first,add(first,mul(from,l)),add(last,mul(to,r)),last];worst=0;for(let i=1;i<n-1;i++){const e=sub(bez(q,u[i]),p[i]),v=dot(e,e);if(v>worst){worst=v;split=i}}
  if(worst<=near*near){out.push(q);return out}if(worst>near*near*16)break
  // Better places on the curve for every point, then once more.
  u=u.map((t,i)=>{if(!i||i===n-1)return t;const s=1-t,e=sub(bez(q,t),p[i]),d1=add(add(mul(sub(q[1],q[0]),3*s*s),mul(sub(q[2],q[1]),6*s*t)),mul(sub(q[3],q[2]),3*t*t)),d2=add(mul(add(sub(q[2],mul(q[1],2)),q[0]),6*s),mul(add(sub(q[3],mul(q[2],2)),q[1]),6*t)),k=dot(d1,d1)+dot(e,d2);return k?Math.min(1,Math.max(0,t-dot(e,d1)/k)):t})
 }
 const k=Math.min(Math.max(3,Math.min(36,n>>3)),split,n-1-split),mid=unit(sub(p[split-k],p[split+k]));fitCurve(p.slice(0,split+1),near,from,mid,out);return fitCurve(p.slice(split),near,mul(mid,-1),to,out)
}
// Where a closed line has a real corner: it turns a lot within a few pixels.
export function cornersOf(p,sharp=.9,reach=4){
 const n=p.length,turn=new Float32Array(n);if(n<16)return [];for(let i=0;i<n;i++){const a=unit(sub(p[i],p[(i-reach+n)%n])),b=unit(sub(p[(i+reach)%n],p[i]));turn[i]=Math.acos(Math.max(-1,Math.min(1,dot(a,b))))}
 const out=[];for(let i=0;i<n;i++){if(turn[i]<sharp)continue;let top=true;for(let k=1;k<=reach&&top;k++)if(turn[(i+k)%n]>turn[i]||turn[(i-k+n)%n]>=turn[i])top=false;if(top)out.push(i)}return out
}
// Pixels round every corner off a little. The two straight sides next to it show where the real point was.
function pointed(ring,spots){const n=ring.length,p=k=>ring[(k+n)%n],out=ring.slice();for(const i of spots){const a=p(i-7),b=p(i-3),c=p(i+3),d=p(i+7),u=sub(b,a),v=sub(d,c),det=u[0]*v[1]-u[1]*v[0];if(Math.abs(det)<.15*Math.hypot(...u)*Math.hypot(...v))continue;const t=((c[0]-b[0])*v[1]-(c[1]-b[1])*v[0])/det,q=add(b,mul(u,t));if(t<0||Math.hypot(...sub(q,ring[i]))>3.2)continue;out[i]=q;for(const k of [-1,1])for(let j=1;j<4;j++)out[(i+k*j+n)%n]=add(mul(q,1-j/4),mul(p(i+4*k),j/4))}return out}
export function curves(ring,{near=.6,sharp=.9}={}){
 const n=ring.length,spots=cornersOf(ring,sharp),cuts=spots.length?spots:[0],list=[];ring=pointed(ring,spots)
 for(let c=0;c<cuts.length;c++){const a=cuts[c],b=cuts[(c+1)%cuts.length],part=[];for(let i=a;;i=(i+1)%n){part.push(ring[i]);if(i===b&&part.length>1)break}
  const smooth=!spots.length,wide=Math.min(36,Math.max(2,n>>4)),t0=smooth?unit(sub(ring[(a+wide)%n],ring[(a-wide+n)%n])):unit(sub(part[Math.min(3,part.length-1)],part[0])),t1=smooth?mul(t0,-1):unit(sub(part[Math.max(0,part.length-4)],part.at(-1)));fitCurve(part,near,t0,t1,list)}
 return {closed:true,points:list.map((q,i)=>{const b=list[(i-1+list.length)%list.length],p=q[0];return pointOf(p[0],p[1],...sub(b[2],p),...sub(q[1],p))})}
}
const area=r=>{let a=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];a+=p[0]*q[1]-q[0]*p[1]}return Math.abs(a/2)}
// A color runs on below the colors above it, so no thin gaps show. An area it holds all around is filled, elsewhere it goes a few pixels under.
function under(map,w,h,own,later,reach=3){
 const n=map.length,f=new Float32Array(n),done=new Uint8Array(n),stack=new Int32Array(n);for(let i=0;i<n;i++)if(map[i]===own)f[i]=1
 for(let s=0;s<n;s++){if(done[s]||!later[map[s]])continue;let top=0,held=true;const mine=[],see=j=>{if(later[map[j]]){if(!done[j]){done[j]=1;stack[top++]=j}}else if(map[j]!==own)held=false};stack[top++]=s;done[s]=1
  while(top){const i=stack[--top],x=i%w;mine.push(i);if(x)see(i-1);else held=false;if(x<w-1)see(i+1);else held=false;if(i>=w)see(i-w);else held=false;if(i<n-w)see(i+w);else held=false}if(held)for(const i of mine)f[i]=1}
 for(let r=0;r<reach;r++){const add=[];for(let i=0;i<n;i++){if(f[i]||!later[map[i]])continue;const x=i%w;if(x&&f[i-1]||x<w-1&&f[i+1]||i>=w&&f[i-w]||i<n-w&&f[i+w])add.push(i)}for(const i of add)f[i]=1}return f
}
// Everything that can't be reached from the outside belongs to the shape.
function filled(f,w,h){
 const n=f.length,out=new Uint8Array(n),stack=[];const see=i=>{if(!f[i]&&!out[i]){out[i]=1;stack.push(i)}};for(let x=0;x<w;x++){see(x);see(n-1-x)}for(let y=0;y<h;y++){see(y*w);see(y*w+w-1)}while(stack.length){const i=stack.pop(),x=i%w;if(x)see(i-1);if(x<w-1)see(i+1);if(i>=w)see(i-w);if(i<n-w)see(i+w)}return Float32Array.from(out,v=>v?0:1)
}
// One path for each color.
export function outlines(d,w,h,{colors=6,speck=12,smooth=.5,sharp=.9,palette=null,skip=[],stack=true,merge=0,near=.35+smooth*1.1,holes=true}={}){
 const {map,colors:list}=flatten(d,w,h,{colors,speck,palette,merge}),share=new Float64Array(list.length+1);for(const v of map)share[v]++
 const order=list.map((color,i)=>({color,i:i+1,n:share[i+1]})).filter(c=>c.n&&!skip.includes(c.color)).sort((a,b)=>b.n-a.n),out=[],soft=Math.max(1,Math.round(1+smooth*1.5))
 order.forEach((c,k)=>{
  const later=new Uint8Array(list.length+1);if(stack)for(const v of order.slice(k+1))later[v.i]=1
  let f=under(map,w,h,c.i,later);if(!holes)f=filled(f,w,h);for(let r=0;r<soft;r++)f=calm(f,w,h)
  const path=rings(f,w,h).filter(r=>area(r)>Math.max(2,speck*.6)).map(r=>curves(r,{near,sharp}));if(path.length)out.push({color:c.color,share:c.n/map.length,path})
 });return {layers:out,colors:list.map((color,i)=>({color,share:share[i+1]/map.length}))}
}
// A very small blur, once across and once down.
function calm(a,w,h){const t=new Float32Array(a.length),o=new Float32Array(a.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;t[i]=(a[x?i-1:i]+a[i]*2+a[x<w-1?i+1:i])/4}for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;o[i]=(t[y?i-w:i]+t[i]*2+t[y<h-1?i+w:i])/4}return o}
