// The border around the shape of artwork: a contour. It follows what can be seen (masks, holes and soft edges included) and never the
// frame around it. Round corners come from the distance to the edge, sharp and beveled ones from the edge as a line with corners.
import {canvasOf} from '../mockup/noise.js'
import {blur} from './blur.js'
import {sweep} from './far.js'

const clamp=v=>v<0?0:v>1?1:v,ctx=c=>c.getContext('2d',{willReadFrequently:true})
// ----- The edge as lines. `v` is above zero inside. Walks around every island and every hole, between the pixels.
const steps=[[0,-1,1,0],[1,0,0,1],[0,1,-1,0],[-1,0,0,-1]]
export function rings(v,w,h,fine=.35){
 const inside=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&v[y*w+x]>=0,seen=new Uint8Array(w*h),out=[]
 for(let Y=0;Y<h;Y++)for(let X=0;X<w;X++){
  if(!(v[Y*w+X]>=0)||seen[Y*w+X]&1||inside(X,Y-1))continue
  let x=X,y=Y,s=0;const pts=[]
  do{
   seen[y*w+x]|=1<<s;const [ox,oy,dx,dy]=steps[s],a=v[y*w+x],bx=x+ox,by=y+oy,b=bx>=0&&by>=0&&bx<w&&by<h?v[by*w+bx]:-Math.max(1e-6,a),t=clamp(a/Math.max(1e-6,a-b));pts.push([x+.5+ox*t,y+.5+oy*t])
   if(inside(x+ox+dx,y+oy+dy)){x+=ox+dx;y+=oy+dy;s=(s+3)&3}else if(inside(x+dx,y+dy)){x+=dx;y+=dy}else s=(s+1)&3
  }while(!(x===X&&y===Y&&s===0)&&pts.length<4e6)
  if(pts.length>3)out.push(fine?corners(simple(pts,fine)):pts)
 }return out
}
// Fewer points, never further than `far` from the line.
function simple(p,far){
 const n=p.length;if(n<8)return p;let a=0,b=0,most=-1;for(let i=1;i<n;i++){const d=(p[i][0]-p[0][0])**2+(p[i][1]-p[0][1])**2;if(d>most){most=d;b=i}}
 const keep=new Uint8Array(n);keep[a]=keep[b]=1;const q=[...p,p[0]],jobs=[[a,b],[b,n]]
 while(jobs.length){const [i,j]=jobs.pop();if(j-i<2)continue;const [x,y]=q[i],dx=q[j][0]-x,dy=q[j][1]-y,l=Math.hypot(dx,dy);let at=-1,m=far;for(let k=i+1;k<j;k++){const d=l?Math.abs((q[k][0]-x)*dy-(q[k][1]-y)*dx)/l:Math.hypot(q[k][0]-x,q[k][1]-y);if(d>m){m=d;at=k}}if(at>0){keep[at]=1;jobs.push([i,at],[at,j])}}
 return p.filter((_,i)=>keep[i])
}
// A corner in pixels is always a little cut off. Where two long sides nearly meet, they get their point back.
function corners(p){
 const out=[];const n=p.length;for(let i=0;i<n;i++){
  const a=p[(i+n-1)%n],b=p[i],c=p[(i+1)%n],d=p[(i+2)%n],short=Math.hypot(c[0]-b[0],c[1]-b[1])
  if(n>4&&short<2.6&&Math.hypot(b[0]-a[0],b[1]-a[1])>6&&Math.hypot(d[0]-c[0],d[1]-c[1])>6){const ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-d[0],vy=c[1]-d[1],k=ux*vy-uy*vx;if(Math.abs(k)>1e-6){const t=((d[0]-a[0])*vy-(d[1]-a[1])*vx)/k,x=a[0]+ux*t,y=a[1]+uy*t;if(Math.hypot(x-(b[0]+c[0])/2,y-(b[1]+c[1])/2)<4){out.push([x,y]);if(i===n-1)out.shift();i++;continue}}}
  out.push(b)
 }return out
}
export function pathOf(list){const q=new Path2D();for(const r of list){r.forEach(([x,y],i)=>i?q.lineTo(x,y):q.moveTo(x,y));q.closePath()}return q}
// ----- Shapes as plain numbers, 0 to 1 per pixel
export function edgeOf(a,w,h,reach){
 // Large borders are measured on a coarser grid. The distance changes slowly, so nothing of it shows.
 const f=2**Math.max(0,Math.floor(Math.log2(Math.max(1,reach)/18))),W=Math.ceil(w/f),H=Math.ceil(h/f);let s=a;if(f>1){s=new Float32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let t=0;for(let j=0;j<f;j++){const Y=y*f+j;if(Y>=h)break;for(let i=0;i<f;i++){const X=x*f+i;if(X<w)t+=a[Y*w+X]}}s[y*W+x]=t/(f*f)}}
 const n=W*H,out=new Float32Array(n),inn=new Float32Array(n);for(let i=0;i<n;i++){const v=s[i];if(v<=.004){out[i]=1e20}else if(v>=.996){inn[i]=1e20}else{const e=.5-v;out[i]=e>0?e*e:0;inn[i]=e<0?e*e:0}}
 sweep(out,W,H);sweep(inn,W,H);for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i++){const rim=Math.min(x,y,W-1-x,H-1-y)+.5;out[i]=Math.sqrt(out[i])-Math.min(Math.sqrt(inn[i]),rim)}if(f===1)return out
 const big=new Float32Array(w*h);for(let y=0,i=0;y<h;y++){const v=Math.min(H-1,Math.max(0,(y+.5)/f-.5)),y0=v|0,y1=Math.min(H-1,y0+1),fy=v-y0;for(let x=0;x<w;x++,i++){const u=Math.min(W-1,Math.max(0,(x+.5)/f-.5)),x0=u|0,x1=Math.min(W-1,x0+1),fx=u-x0,p=out[y0*W+x0],q=out[y0*W+x1],r=out[y1*W+x0],t=out[y1*W+x1];big[i]=(p+(q-p)*fx+(r-p)*fy+(p-q-r+t)*fx*fy)*f}}return big
}
export const at=(f,by,n=f.length)=>{const a=new Float32Array(n);for(let i=0;i<n;i++)a[i]=clamp(by-f[i]+.5);return a}
// Every clear part that can't be reached from the outside is a hole.
export function filled(a,w,h){
 const out=a.slice(),open=new Uint8Array(w*h),stack=[];const go=i=>{if(!open[i]&&a[i]<.5){open[i]=1;stack.push(i)}};for(let x=0;x<w;x++){go(x);go((h-1)*w+x)}for(let y=0;y<h;y++){go(y*w);go(y*w+w-1)}
 while(stack.length){const i=stack.pop(),x=i%w;if(x)go(i-1);if(x<w-1)go(i+1);if(i>=w)go(i-w);if(i<w*(h-1))go(i+w)}
 // Soft pixels next to the outside stay soft, the ones around a hole become full.
 for(let i=0;i<out.length;i++)if(!open[i]){const x=i%w;if(!(x&&open[i-1]||x<w-1&&open[i+1]||i>=w&&open[i-w]||i<w*(h-1)&&open[i+w]))out[i]=1}return out
}
// Gives every island a number and says how large it is.
export function islands(a,w,h){
 const id=new Int32Array(w*h),size=[0],stack=[];for(let s=0;s<id.length;s++){if(id[s]||a[s]<.5)continue;const n=size.length;let c=0;id[s]=n;stack.push(s);while(stack.length){const i=stack.pop(),x=i%w;c++;for(let dy=-w;dy<=w;dy+=w)for(let dx=-1;dx<2;dx++){const j=i+dx+dy;if(j<0||j>=id.length||x+dx<0||x+dx>=w||id[j]||a[j]<.5)continue;id[j]=n;stack.push(j)}}size.push(c)}return {id,size}
}
// Which island is nearest to every place, passed on from neighbor to neighbor, and how far the line between two of them is.
function apart(a,w,h){
 const {id,size}=islands(a,w,h);if(size.length<3)return null;const near=new Int32Array(w*h).fill(-1);for(let i=0;i<near.length;i++)if(id[i])near[i]=i
 const far=(i,s)=>{const dx=i%w-s%w,dy=(i/w|0)-(s/w|0);return dx*dx+dy*dy},look=(i,j)=>{const s=near[j];if(s>=0&&(near[i]<0||far(i,s)<far(i,near[i])))near[i]=s}
 for(let r=0;r<2;r++){for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){if(x)look(i,i-1);if(y){look(i,i-w);if(x)look(i,i-w-1);if(x<w-1)look(i,i-w+1)}}for(let y=h-1,i=w*h-1;y>=0;y--)for(let x=w-1;x>=0;x--,i--){if(x<w-1)look(i,i+1);if(y<h-1){look(i,i+w);if(x)look(i,i+w-1);if(x<w-1)look(i,i+w+1)}}}
 const line=new Float32Array(w*h).fill(1e20);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const n=id[near[i]];if(x<w-1&&id[near[i+1]]!==n||y<h-1&&id[near[i+w]]!==n)line[i]=0}sweep(line,w,h);return line
}
const canvas=(a,w,h)=>{const c=canvasOf(w,h),x=ctx(c),i=x.createImageData(w,h);for(let n=0;n<a.length;n++)i.data[n*4+3]=a[n]*255+.5;x.putImageData(i,0,0);return c}
const less=(c,by)=>{const x=ctx(c);x.globalCompositeOperation='destination-out';x.drawImage(by,0,0);x.globalCompositeOperation='source-over';return c}
// ----- One contour. `shape` holds the alpha of the artwork as 0 to 1, `k` pixels per pixel of the artboard. Gives back the ink without
// its color, and the whole body the next contour goes around.
export function contour(shape,w,h,s,k){
 const wide=Math.max(.5,s.width*k),gap=s.gap*k,round=s.smooth*k,inside=s.side==='inside',center=s.side==='center',out=inside?-gap:center?wide/2+gap:wide+gap,inn=out-wide
 let base=shape
 if(!s.tiny||s.least>0){const {id,size}=islands(base,w,h),least=((s.least>0?s.least:Math.max(12,s.width*1.2))*k)**2,most=Math.max(...size);base=base.map((v,i)=>id[i]&&size[id[i]]<Math.min(least,most)?0:v)}
 const kept=s.holes==='both'?base:filled(base,w,h);base=kept
 if(round>.5&&!inside){const f=edgeOf(base,w,h,round*1.3);base=at(edgeOf(at(f,round),w,h,round*1.3),-round);for(let i=0;i<base.length;i++)if(kept[i]>base[i])base[i]=kept[i];if(s.holes!=='both')base=filled(base,w,h)}
 const far=edgeOf(base,w,h,Math.max(Math.abs(out),Math.abs(inn))*1.3),lines=s.corner==='round'?null:pathOf(rings(base.map(v=>v-.5),w,h))
 const level=by=>{
  if(!lines)return canvas(at(far,by),w,h);const c=canvasOf(w,h),x=ctx(c);x.lineJoin=s.corner==='sharp'?'miter':'bevel';x.miterLimit=2.6;x.lineWidth=Math.abs(by)*2;x.fill(lines,'evenodd');if(Math.abs(by)>.05){if(by<0)x.globalCompositeOperation='destination-out';x.stroke(lines);x.globalCompositeOperation='source-over'}return c
 }
 const tight=inside&&gap<.05,outer=level(tight?1.5:out),body=inside?null:outer;let ink=canvasOf(w,h);ctx(ink).drawImage(outer,0,0)
 // Right against the artwork the ink goes a little under its edge, so no light shines through.
 if(!inside&&!center&&gap<.05){if(s.holes!=='fill')less(ink,canvas(at(edgeOf(kept,w,h,2),-1.5),w,h));else less(ink,canvas(at(edgeOf(shape,w,h,2),-1.5),w,h))}else less(ink,level(inn))
 if(!s.join){const line=apart(base,w,h);if(line){const half=Math.max(.6,wide*.09),cut=new Float32Array(line.length);for(let i=0;i<cut.length;i++)cut[i]=clamp(half-Math.sqrt(line[i])+.5);less(ink,canvas(cut,w,h))}}
 // Pushed to one side: the whole shape moves, and the artwork stays in front of it.
 if(s.push>0&&!inside){const a=s.turn*Math.PI/180,x=Math.cos(a)*s.push*k,y=Math.sin(a)*s.push*k,c=canvasOf(w,h);ctx(c).drawImage(outer,x,y);if(s.holes!=='fill')less(c,canvas(at(edgeOf(kept,w,h,2),-1.5),w,h));ink=c;const all=canvasOf(w,h);ctx(all).drawImage(outer,0,0);ctx(all).drawImage(outer,x,y);if(s.soft>0)blur(ink,w,h,s.soft*k/2);return {ink,body:all}}
 // On the inside it covers the edge itself, cut off where the artwork ends.
 if(tight){const x=ctx(ink);x.globalCompositeOperation='destination-in';x.drawImage(canvas(shape,w,h),0,0);x.globalCompositeOperation='source-over'}
 if(s.look!=='plain'){const mid=(out+inn)/2,v=new Float32Array(far.length);for(let i=0;i<v.length;i++)v[i]=mid-far[i];ink=stitches(ink,rings(v,w,h,0),w,h,wide,s.look)}
 if(s.soft>0)blur(ink,w,h,s.soft*k/2);return {ink,body}
}
// Thread: light and dark lines across the border, or a row of single stitches along it. The shades are gray here, the color comes after.
function stitches(ink,list,w,h,wide,look){
 const thread=look==='dash'?wide*2.6:Math.max(1.6,wide*.17),c=canvasOf(w,h),x=ctx(c);x.lineCap='round'
 if(look==='satin'){x.drawImage(ink,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#5c5c5c';x.fillRect(0,0,w,h);x.globalCompositeOperation='source-over'}
 for(const r of list){
  const n=r.length,sum=new Float32Array(n+1);for(let i=0;i<n;i++){const [a,b]=r[i],[p,q]=r[(i+1)%n];sum[i+1]=sum[i]+Math.hypot(p-a,q-b)}const all=sum[n];if(all<thread*3)continue;const count=Math.max(3,Math.round(all/thread)),span=Math.max(2,Math.round(Math.max(3,wide*.35)));let i=0
  const spot=t=>{t=(t%all+all)%all;let lo=0,hi=n;while(hi-lo>1){const m=lo+hi>>1;if(sum[m]<=t)lo=m;else hi=m}const [a,b]=r[lo],[p,q]=r[(lo+1)%n],f=(t-sum[lo])/((sum[lo+1]-sum[lo])||1);return [a+(p-a)*f,b+(q-b)*f]}
  for(;i<count;i++){const t=i*all/count
   if(look==='dash'){x.lineWidth=wide;x.strokeStyle='#e6e6e6';x.beginPath();const long=thread*.56,m=Math.max(2,Math.ceil(long/3));for(let j=0;j<=m;j++){const [a,b]=spot(t+long*j/m);j?x.lineTo(a,b):x.moveTo(a,b)}x.stroke();continue}
   const [a,b]=spot(t),[p,q]=spot(t-span),[u,v]=spot(t+span),l=Math.hypot(u-p,v-q)||1,nx=(v-q)/l*wide*.47,ny=-(u-p)/l*wide*.47,lean=.12;x.lineWidth=thread*.86;const g=x.createLinearGradient(a-nx,b-ny,a+nx,b+ny),hi=i&1?'#ffffff':'#e9e9e9';g.addColorStop(0,'#9a9a9a');g.addColorStop(.45,hi);g.addColorStop(1,'#8c8c8c');x.strokeStyle=g;x.beginPath();x.moveTo(a-nx-ny*lean,b-ny+nx*lean);x.lineTo(a+nx+ny*lean,b+ny-nx*lean);x.stroke()}
 }return c
}
