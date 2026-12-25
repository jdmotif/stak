// Bending. A warp says where each part of a layer's frame goes. The picture is then drawn triangle by triangle, and every pixel
// belongs to exactly one triangle, so there are no seams. Only numbers go in and out.
const bez=(a,b,c,d,t)=>{const u=1-t;return u*u*u*a+3*u*u*t*b+3*u*t*t*c+t*t*t*d}
// Moves from a square to any four corners the way a camera would see it.
function perspective([p,q,r,s]){
 // p top left, q top right, r bottom left, s bottom right.
 const dx1=q[0]-s[0],dx2=r[0]-s[0],dx3=p[0]-q[0]+s[0]-r[0],dy1=q[1]-s[1],dy2=r[1]-s[1],dy3=p[1]-q[1]+s[1]-r[1],n=dx1*dy2-dx2*dy1||1e-9,g=(dx3*dy2-dx2*dy3)/n,h=(dx1*dy3-dx3*dy1)/n
 const a=q[0]-p[0]+g*q[0],b=r[0]-p[0]+h*r[0],d=q[1]-p[1]+g*q[1],e=r[1]-p[1]+h*r[1];return (u,v)=>{const w=Math.max(.02,g*u+h*v+1);return [(a*u+b*v+p[0])/w,(d*u+e*v+p[1])/w]}
}
// Every bend works on a frame of 1 by 1. `r` is the frame's width divided by its height, so round things stay round.
const bends={
 arch:(u,v,k)=>[u,v-k*.6*(1-(2*u-1)**2)],
 rise:(u,v,k)=>{const t=u*u*(3-2*u);return [u,v+k*.8*(.5-t)]},
 flag:(u,v,k)=>[u,v+k*.25*Math.sin(u*Math.PI*2)],
 wave:(u,v,k)=>[u+k*.06*Math.sin(v*Math.PI*2),v+k*.16*Math.sin(u*Math.PI*4)],
 arc:(u,v,k,r)=>{if(Math.abs(k)<.01)return [u,v];const a=Math.abs(k)*Math.PI*.95,R=r/a,h=(u-.5)*a,up=k>0,q=Math.max(.01,R+(up?.5-v:v-.5));return [.5+Math.sin(h)*q/r,up?.5+R-Math.cos(h)*q:.5-R+Math.cos(h)*q]},
 bulge:(u,v,k)=>{const f=1-(2*u-1)**2;return [u,.5+(v-.5)*(1+k*f)]},
 squeeze:(u,v,k)=>{const f=1-(2*v-1)**2;return [.5+(u-.5)*(1-k*.6*f),v]},
 fish:(u,v,k)=>{const t=2*u-1,f=Math.cos(t*Math.PI*.9);return [u,.5+(v-.5)*(1+k*.7*f)]},
 lens:(u,v,k)=>{const x=2*u-1,y=2*v-1,d=Math.min(1,Math.hypot(x,y)/1.4143),f=1+k*.75*(1-d*d);return [.5+x*f/2,.5+y*f/2]},
 twist:(u,v,k,r)=>{const x=(u-.5)*r,y=v-.5,d=Math.hypot(x,y)/Math.hypot(r/2,.5),a=k*Math.PI*Math.max(0,1-d)**1.5,c=Math.cos(a),s=Math.sin(a);return [.5+(x*c-y*s)/r,.5+x*s+y*c]},
 tilt:(u,v,k)=>{const t=k*.7,w=1+t*(v-.5);return [.5+(u-.5)*w,.5+(v-.5)*(1-Math.abs(t)*.25)]}
}
// Leads from a place in the frame (0 to 1) to where it ends up, in the same measure.
export function warpOf(w,ratio=1){
 let go
 if(w.kind==='corners')go=perspective(w.points)
 else if(w.kind==='mesh')go=(u,v)=>[0,1].map(i=>bez(...[0,1,2,3].map(r=>bez(...[0,1,2,3].map(c=>handle(w.points,r,c,i)),u)),v))
 else go=(u,v)=>bends[w.kind](u,v,w.bend,ratio)
 const a=(w.across||0)*.6,d=(w.down||0)*.6;if(!a&&!d)return go
 return (u,v)=>{let [x,y]=go(u,v);x-=.5;y-=.5;const p=1/Math.max(.15,1-a*x*1.2-d*y*1.2);return [.5+x*p,.5+y*p]}
}
// The mesh passes through all 16 of its points: they are turned into the handles of a curved sheet here.
function handle(p,r,c,i){
 const at=(y,x)=>p[y*4+x][i],row=y=>{const [a,b,q,d]=[0,1,2,3].map(x=>at(y,x));return [a,(-5*a+18*b-9*q+2*d)/6,(2*a-9*b+18*q-5*d)/6,d]}
 const [a,b,q,d]=[0,1,2,3].map(y=>row(y)[c]);return [a,(-5*a+18*b-9*q+2*d)/6,(2*a-9*b+18*q-5*d)/6,d][r]
}
export const gridSize=w=>w.kind==='corners'||w.kind==='tilt'?24:32
// The bent frame as points, (n+1)² of them, row by row.
export function gridOf(w,frame,n=gridSize(w),pu=0,pv=0){
 const go=warpOf(w,frame.w/frame.h),out=new Float64Array((n+1)*(n+1)*4);let i=0
 for(let y=0;y<=n;y++)for(let x=0;x<=n;x++){const u=(x/n)*(1+pu*2)-pu,v=(y/n)*(1+pv*2)-pv,[p,q]=go(u,v);out[i++]=frame.x+p*frame.w;out[i++]=frame.y+q*frame.h;out[i++]=u;out[i++]=v}
 return out
}
export function warpBox(w,frame){const g=gridOf(w,frame,16);let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0;for(let i=0;i<g.length;i+=4){x0=Math.min(x0,g[i]);x1=Math.max(x1,g[i]);y0=Math.min(y0,g[i+1]);y1=Math.max(y1,g[i+1])}return {x:x0,y:y0,w:x1-x0,h:y1-y0}}
// Where a point of the bent layer was before bending, or null.
export function unwarp(w,frame,px,py){
 const n=gridSize(w),g=gridOf(w,frame,n),s=(n+1)*4;for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*s+x*4;for(const [i,j,k] of [[a,a+4,a+s],[a+4,a+s+4,a+s]]){const d=(g[j]-g[i])*(g[k+1]-g[i+1])-(g[k]-g[i])*(g[j+1]-g[i+1]);if(!d)continue;const b=((px-g[i])*(g[k+1]-g[i+1])-(g[k]-g[i])*(py-g[i+1]))/d,c=((g[j]-g[i])*(py-g[i+1])-(px-g[i])*(g[j+1]-g[i+1]))/d;if(b>=-1e-6&&c>=-1e-6&&b+c<=1+1e-6)return [frame.x+(g[i+2]+(g[j+2]-g[i+2])*b+(g[k+2]-g[i+2])*c)*frame.w,frame.y+(g[i+3]+(g[j+3]-g[i+3])*b+(g[k+3]-g[i+3])*c)*frame.h]}}
 return null
}
// Draws `from` ({data,w,h}, colors not multiplied) into `to` ({data,w,h}) through a grid whose points are pixels of `to` and places
// of `from` (0 to 1 over its whole size).
export function drawGrid(from,to,grid,n){
 const {data:S,w:sw,h:sh}=from,{data:D,w,h}=to,s=(n+1)*4
 const tri=(i,j,k)=>{
  const ax=grid[i],ay=grid[i+1],bx=grid[j],by=grid[j+1],cx=grid[k],cy=grid[k+1],d=(bx-ax)*(cy-ay)-(cx-ax)*(by-ay);if(Math.abs(d)<1e-9)return
  const y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(h-1,Math.ceil(Math.max(ay,by,cy)-.5)-1)
  const au=grid[i+2]*sw-.5,av=grid[i+3]*sh-.5,ux=(((grid[j+2]-grid[i+2])*(cy-ay)-(grid[k+2]-grid[i+2])*(by-ay))/d)*sw,uy=(((grid[k+2]-grid[i+2])*(bx-ax)-(grid[j+2]-grid[i+2])*(cx-ax))/d)*sw,vx=(((grid[j+3]-grid[i+3])*(cy-ay)-(grid[k+3]-grid[i+3])*(by-ay))/d)*sh,vy=(((grid[k+3]-grid[i+3])*(bx-ax)-(grid[j+3]-grid[i+3])*(cx-ax))/d)*sh
  for(let y=y0;y<=y1;y++){
   const Y=y+.5;let l=1/0,r=-1/0;for(const [px,py,qx,qy] of [[ax,ay,bx,by],[bx,by,cx,cy],[cx,cy,ax,ay]])if((py<=Y)!==(qy<=Y)){const X=px+(Y-py)*(qx-px)/(qy-py);if(X<l)l=X;if(X>r)r=X}
   const x0=Math.max(0,Math.ceil(l-.5)),x1=Math.min(w-1,Math.ceil(r-.5)-1);let u=au+(x0+.5-ax)*ux+(Y-ay)*uy,v=av+(x0+.5-ax)*vx+(Y-ay)*vy
   for(let x=x0,o=(y*w+x0)*4;x<=x1;x++,o+=4,u+=ux,v+=vx){
    const iu=Math.floor(u),iv=Math.floor(v);if(iu<-1||iv<-1||iu>=sw||iv>=sh)continue
    const fu=u-iu,fv=v-iv,a0=iu>=0&&iv>=0?(iv*sw+iu)*4:-1,a1=iu+1<sw&&iv>=0?(iv*sw+iu+1)*4:-1,a2=iu>=0&&iv+1<sh?((iv+1)*sw+iu)*4:-1,a3=iu+1<sw&&iv+1<sh?((iv+1)*sw+iu+1)*4:-1
    const w0=a0<0?0:(1-fu)*(1-fv)*S[a0+3],w1=a1<0?0:fu*(1-fv)*S[a1+3],w2=a2<0?0:(1-fu)*fv*S[a2+3],w3=a3<0?0:fu*fv*S[a3+3],t=w0+w1+w2+w3;if(t<.5)continue
    D[o]=((w0&&S[a0]*w0)+(w1&&S[a1]*w1)+(w2&&S[a2]*w2)+(w3&&S[a3]*w3))/t;D[o+1]=((w0&&S[a0+1]*w0)+(w1&&S[a1+1]*w1)+(w2&&S[a2+1]*w2)+(w3&&S[a3+1]*w3))/t;D[o+2]=((w0&&S[a0+2]*w0)+(w1&&S[a1+2]*w1)+(w2&&S[a2+2]*w2)+(w3&&S[a3+2]*w3))/t;D[o+3]=t
   }
  }
 }
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=y*s+x*4;tri(a,a+4,a+s);tri(a+4,a+s+4,a+s)}
}
