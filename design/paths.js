// Lines and curves as numbers. A path is a list of parts, each with points [x, y, in x, in y, out x, out y, smooth].
// The handles count from their own point, so moving a point takes them along.
import {at,mul,still} from './matrix.js'

export const pointOf=(x,y,ix=0,iy=0,ox=0,oy=0,smooth=0)=>smooth?[x,y,ix,iy,ox,oy,1]:[x,y,ix,iy,ox,oy]
const K=.5522847498
// The curves of one part: start, two handles, end.
export const curvesOf=part=>{const p=part.points,out=[];for(let i=0;i<p.length-(part.closed?0:1);i++){const a=p[i],b=p[(i+1)%p.length];out.push([a[0],a[1],a[0]+a[4],a[1]+a[5],b[0]+b[2],b[1]+b[3],b[0],b[1]])}return out}
export function trace(ctx,path){
 for(const part of path){const [a]=part.points;ctx.moveTo(a[0],a[1]);for(const c of curvesOf(part)){if(c[2]===c[0]&&c[3]===c[1]&&c[4]===c[6]&&c[5]===c[7])ctx.lineTo(c[6],c[7]);else ctx.bezierCurveTo(...c.slice(2))}if(part.closed)ctx.closePath()}
}
const on=(c,t,i)=>{const u=1-t;return u*u*u*c[i]+3*u*u*t*c[i+2]+3*u*t*t*c[i+4]+t*t*t*c[i+6]}
export const curveAt=(c,t)=>[on(c,t,0),on(c,t,1)]
export function pathBox(path){
 let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;const see=(x,y)=>{x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 for(const part of path){for(const p of part.points)see(p[0],p[1]);for(const c of curvesOf(part))for(const i of [0,1]){
  // A curve can swing out past its ends where it runs level.
  const [a,b,q,d]=[c[i],c[i+2],c[i+4],c[i+6]],A=-a+3*b-3*q+d,B=2*(a-2*b+q),C=b-a,s=[];if(Math.abs(A)<1e-9){if(B)s.push(-C/B)}else{const D=B*B-4*A*C;if(D>=0)s.push((-B+Math.sqrt(D))/(2*A),(-B-Math.sqrt(D))/(2*A))}
  for(const t of s)if(t>0&&t<1)see(...curveAt(c,t))
 }}
 return x1>=x0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:{x:0,y:0,w:0,h:0}
}
export const movePath=(path,m)=>path.map(part=>({closed:part.closed,points:part.points.map(p=>{const [x,y]=at(m,p[0],p[1]),q=pointOf(x,y,m[0]*p[2]+m[2]*p[3],m[1]*p[2]+m[3]*p[3],m[0]*p[4]+m[2]*p[5],m[1]*p[4]+m[3]*p[5],p[6]);return q})}))
// Straight pieces that stay within `fine` of the curve, with how far along each point is.
export function flat(part,fine=.5){
 const out=[];let long=0,last=null;const put=(x,y)=>{if(last)long+=Math.hypot(x-last[0],y-last[1]);last=[x,y];out.push([x,y,long])}
 if(part.points.length)put(part.points[0][0],part.points[0][1])
 for(const c of curvesOf(part)){const bend=Math.max(Math.hypot(c[0]-2*c[2]+c[4],c[1]-2*c[3]+c[5]),Math.hypot(c[2]-2*c[4]+c[6],c[3]-2*c[5]+c[7])),n=Math.min(64,Math.max(1,Math.ceil(Math.sqrt(bend*.75/fine))));for(let i=1;i<=n;i++)put(...curveAt(c,i/n))}
 return out
}
// The closest spot on the lines: which part, which piece and how far along it.
export function nearest(path,x,y){
 let best=null;path.forEach((part,k)=>curvesOf(part).forEach((c,i)=>{
  let t0=0,n0=1/0;for(let j=0;j<=24;j++){const [px,py]=curveAt(c,j/24),n=(px-x)**2+(py-y)**2;if(n<n0){n0=n;t0=j/24}}
  for(let s=1/24;s>1e-4;s/=2)for(const t of [t0-s,t0+s])if(t>=0&&t<=1){const [px,py]=curveAt(c,t),n=(px-x)**2+(py-y)**2;if(n<n0){n0=n;t0=t}}
  if(!best||n0<best.n)best={n:n0,part:k,i,t:t0,at:curveAt(c,t0)}
 }));if(best)best.n=Math.sqrt(best.n);return best
}
// Adds a point without changing how the line runs.
export function addPoint(path,k,i,t){
 const part=path[k],a=part.points[i],b=part.points[(i+1)%part.points.length],c=curvesOf(part)[i],mix=(p,q)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t]
 const p0=[c[0],c[1]],p1=[c[2],c[3]],p2=[c[4],c[5]],p3=[c[6],c[7]],l1=mix(p0,p1),m=mix(p1,p2),r2=mix(p2,p3),l2=mix(l1,m),r1=mix(m,r2),o=mix(l2,r1),bent=a[4]||a[5]||b[2]||b[3]
 if(bent){a[4]=l1[0]-a[0];a[5]=l1[1]-a[1];b[2]=r2[0]-b[0];b[3]=r2[1]-b[1]}
 const made=bent?pointOf(o[0],o[1],l2[0]-o[0],l2[1]-o[1],r1[0]-o[0],r1[1]-o[1],1):pointOf(o[0],o[1]);part.points.splice(i+1,0,made);return i+1
}
// Turns a corner into a curve that follows its neighbors, or a curve back into a corner.
export function turnPoint(part,i){
 const p=part.points,a=p[i],n=p.length;if(a[2]||a[3]||a[4]||a[5]){p[i]=pointOf(a[0],a[1]);return}
 const before=p[i-1]||(part.closed?p[n-1]:a),after=p[i+1]||(part.closed?p[0]:a),x=after[0]-before[0],y=after[1]-before[1],long=Math.hypot(x,y)||1,l=Math.hypot(a[0]-before[0],a[1]-before[1])/3,r=Math.hypot(after[0]-a[0],after[1]-a[1])/3
 p[i]=pointOf(a[0],a[1],-x/long*l,-y/long*l,x/long*r,y/long*r,1)
}
// Takes the calls that would draw on a canvas and keeps them as a path. So a shape has one outline for the screen and for editing.
export class Recorder{
 constructor(){this.path=[];this.m=still;this.stack=[];this.now=null}
 save(){this.stack.push(this.m)}
 restore(){this.m=this.stack.pop()||still}
 translate(x,y){this.m=mul(this.m,[1,0,0,1,x,y])}
 scale(x,y){this.m=mul(this.m,[x,0,0,y,0,0])}
 beginPath(){this.path=[];this.now=null}
 moveTo(x,y){const [a,b]=at(this.m,x,y);this.path.push(this.now={closed:false,points:[pointOf(a,b)]})}
 lineTo(x,y){if(!this.now)return this.moveTo(x,y);const [a,b]=at(this.m,x,y),l=this.now.points.at(-1);if(Math.hypot(l[0]-a,l[1]-b)>1e-6)this.now.points.push(pointOf(a,b))}
 bezierCurveTo(ax,ay,bx,by,x,y){const l=this.now.points.at(-1),[p,q]=at(this.m,ax,ay),[r,s]=at(this.m,bx,by),[a,b]=at(this.m,x,y);l[4]=p-l[0];l[5]=q-l[1];this.now.points.push(pointOf(a,b,r-a,s-b))}
 closePath(){
  const n=this.now;if(!n)return;const a=n.points[0],z=n.points.at(-1);if(n.points.length>2&&Math.hypot(a[0]-z[0],a[1]-z[1])<1e-3){a[2]=z[2];a[3]=z[3];n.points.pop()}
  for(const p of n.points)if((p[2]||p[3])&&(p[4]||p[5])&&Math.abs(p[2]*p[5]-p[3]*p[4])<1e-3*(Math.hypot(p[2],p[3])*Math.hypot(p[4],p[5])))p[6]=1
  n.closed=true;this.now=null
 }
 rect(x,y,w,h){this.moveTo(x,y);this.lineTo(x+w,y);this.lineTo(x+w,y+h);this.lineTo(x,y+h);this.closePath()}
 ellipse(x,y,rx,ry,turn,from,to,back){
  const all=Math.min(Math.PI*2,Math.abs(to-from))*(back?-1:1),n=Math.max(1,Math.ceil(Math.abs(all)/(Math.PI/2)-1e-6)),d=all/n,k=4/3*Math.tan(d/4),spot=a=>[x+Math.cos(a)*rx,y+Math.sin(a)*ry]
  const [sx,sy]=spot(from);this.now?this.lineTo(sx,sy):this.moveTo(sx,sy);for(let i=0;i<n;i++){const a=from+i*d,b=a+d,[px,py]=spot(a),[qx,qy]=spot(b);this.bezierCurveTo(px-Math.sin(a)*rx*k,py+Math.cos(a)*ry*k,qx+Math.sin(b)*rx*k,qy-Math.cos(b)*ry*k,qx,qy)}
 }
 roundRect(x,y,w,h,r){
  const c=[r].flat()[0],rx=Math.min(w/2,typeof c==='object'?c.x:c),ry=Math.min(h/2,typeof c==='object'?c.y:c),a=rx*(1-K),b=ry*(1-K)
  this.moveTo(x+rx,y);this.lineTo(x+w-rx,y);this.bezierCurveTo(x+w-a,y,x+w,y+b,x+w,y+ry);this.lineTo(x+w,y+h-ry);this.bezierCurveTo(x+w,y+h-b,x+w-a,y+h,x+w-rx,y+h);this.lineTo(x+rx,y+h);this.bezierCurveTo(x+a,y+h,x,y+h-b,x,y+h-ry);this.lineTo(x,y+ry);this.bezierCurveTo(x,y+b,x+a,y,x+rx,y);this.closePath()
 }
 done(){this.path=this.path.filter(p=>p.points.length>1);return this.path}
}
