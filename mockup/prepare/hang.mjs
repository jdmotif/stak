import {abs,clamp,floor,hypot,max,min,noise3,sqrt} from './pieces.mjs'
// Lets cloth fall. p: points; ends: pairs of points; rest: how long each pair is; give: how firmly it keeps that length, longer and shorter.
// push(x,old,o,t) keeps the point at o out of the body, and hold(x,t) pulls points to where they are sewn. t runs from 0 to 1.
export function settle({p,ends,rest,give,fixed,push,hold=null,floorAt=null,frames=130,thick=.42,gravity=420}){
 const N=p.length/3,x=Float64Array.from(p),old=x.slice(),v=new Float64Array(N*3)
 const M=rest.length,E=Int32Array.from(ends),R=Float64Array.from(rest),G=Float64Array.from(give)
 const steps=10,h=1/60/steps,size=thick*1.6,cells=1<<17,first=new Int32Array(cells),after=new Int32Array(N),hash=(a,b,c)=>((a*92837111)^(b*689287499)^(c*283923481))&(cells-1)
 for(let t=0;t<frames;t++){
  const calm=t>frames*.7?.985:.995
  for(let q=0;q<steps;q++){
   for(let i=0;i<N;i++){if(fixed[i])continue;const o=i*3;for(let c=0;c<3;c++){v[o+c]*=calm;old[o+c]=x[o+c]}v[o+1]-=gravity*h;for(let c=0;c<3;c++){const s=clamp(v[o+c],-160,160);x[o+c]+=s*h}}
   for(let turnOver=0;turnOver<2;turnOver++)for(let m=0;m<M;m++){const e=turnOver?M-1-m:m,a=E[e*2]*3,b=E[e*2+1]*3,dx=x[b]-x[a],dy=x[b+1]-x[a+1],dz=x[b+2]-x[a+2],l=sqrt(dx*dx+dy*dy+dz*dz)||1e-6,wa=fixed[a/3]?0:1,wb=fixed[b/3]?0:1;if(!(wa+wb))continue;const k=(l-R[e])/l*G[e*2+(l<R[e]?1:0)]/(wa+wb);x[a]+=dx*k*wa;x[a+1]+=dy*k*wa;x[a+2]+=dz*k*wa;x[b]-=dx*k*wb;x[b+1]-=dy*k*wb;x[b+2]-=dz*k*wb}
   // Layers of cloth do not pass through each other.
   if(q%2===0){first.fill(-1);for(let i=0;i<N;i++){const o=i*3,b=hash(floor(x[o]/size),floor(x[o+1]/size),floor(x[o+2]/size));after[i]=first[b];first[b]=i}
    for(let i=0;i<N;i++){const o=i*3,cx=floor(x[o]/size),cy=floor(x[o+1]/size),cz=floor(x[o+2]/size);for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)for(let c=-1;c<2;c++)for(let n=first[hash(cx+a,cy+b,cz+c)];n>=0;n=after[n])if(n>i){const w=n*3,dx=x[w]-x[o],dy=x[w+1]-x[o+1],dz=x[w+2]-x[o+2],d=dx*dx+dy*dy+dz*dz;if(d>=thick*thick||d<1e-9)continue;const r=hypot(p[w]-p[o],p[w+1]-p[o+1],p[w+2]-p[o+2]);if(r<thick*2.2)continue;const l=sqrt(d),k=(thick-l)/l*.5;if(!fixed[i]){x[o]-=dx*k;x[o+1]-=dy*k;x[o+2]-=dz*k}if(!fixed[n]){x[w]+=dx*k;x[w+1]+=dy*k;x[w+2]+=dz*k}}}}
   if(hold)hold(x,t/frames)
   for(let i=0;i<N;i++){if(fixed[i])continue;const o=i*3
    push(x,old,o,t/frames)
    if(floorAt!==null&&x[o+1]<floorAt){x[o+1]=floorAt;old[o]+=(x[o]-old[o])*.8;old[o+2]+=(x[o+2]-old[o+2])*.8}
    for(let c=0;c<3;c++)v[o+c]=(x[o+c]-old[o+c])/h}
  }
 }
 let worst=0,sum=0,n=0;for(let e=0;e<M;e++)if(G[e*2]===1){const a=E[e*2]*3,b=E[e*2+1]*3,s=abs(hypot(x[a]-x[b],x[a+1]-x[b+1],x[a+2]-x[b+2])/R[e]-1);sum+=s;n++;worst=max(worst,s)}
 console.log('hung',N,'points, stretch',(sum/n*100).toFixed(1)+'%, most',(worst*100).toFixed(0)+'%')
 return x
}
// A pusher from upright ovals around the body: body(y) lists {x,z,rx,rz}.
export const ovals=body=>(x,old,o)=>{for(const b of body(x[o+1])){const dx=(x[o]-b.x)/b.rx,dz=(x[o+2]-b.z)/b.rz,l=hypot(dx,dz);if(l<1&&l>1e-6){x[o]=b.x+dx/l*b.rx;x[o+2]=b.z+dz/l*b.rz;for(let c=0;c<3;c++)old[o+c]+=(x[o+c]-old[o+c])*.35}}}
// Lets trousers hang on a pair of legs, so the folds come from the weight and stiffness of the cloth and not from a pattern.
// hang({shape,wide,turn,body,...}) returns at(front,side,a,y): where the cloth ends up, for the same places the bare shape uses.
export function hang({shape,turn,top,hem,crotch,body,slack=()=>1,floorAt=null,stiff=.2,shear=.5,frames=130,cell=.72,seed=3,thick=.42,gravity=420,stiffWide=0,hemHold=0,hemAt=null,fixedAbove=1e9}){
 const J=46,low=Math.round((crotch-hem)/cell),high=Math.round((top-crotch)/cell),K=low+high,yOf=k=>k<=low?hem+(crotch-hem)*k/low:crotch+(top-crotch)*(k-low)/high,kOf=y=>y<=crotch?(y-hem)/(crotch-hem)*low:low+(y-crotch)/(top-crotch)*high
 // Four panels share their points along the seams.
 const slot=(f,s,j,k)=>((f?0:1)*2+(s>0?0:1))*(J+1)*(K+1)+k*(J+1)+j,id=new Int32Array(4*(J+1)*(K+1)).fill(-1),p=[]
 for(const f of [true,false])for(const s of [1,-1])for(let k=0;k<=K;k++)for(let j=0;j<=J;j++){
  const twins=[slot(f,s,j,k)];if(j===0)twins.push(slot(!f,s,j,k));if(j===J){if(k<=low)twins.push(slot(!f,s,j,k));if(k>=low)twins.push(slot(f,-s,j,k));if(k===low)twins.push(slot(!f,-s,j,k))}
  if(id[twins[0]]>=0)continue;const y=yOf(k),q=shape(f,turn(f,j/J,y),y),n=p.length/3;for(const t of twins)id[t]=n;p.push(q.x*s,y,q.z)
 }
 const N=p.length/3,bare=p.slice(),fixed=new Uint8Array(N),wool=noise3(seed),ends=[],rest=[],give=[]
 const link=(a,b,g,scale=1,squash=1)=>{if(a===b)return;ends.push(a,b);rest.push(hypot(p[a*3]-p[b*3],p[a*3+1]-p[b*3+1],p[a*3+2]-p[b*3+2])*scale);give.push(g,g*squash)}
 // A place beyond a seam belongs to the panel on the other side.
 const next=(f,s,j,k)=>{if(j<0)return id[slot(!f,s,-j,k)];if(j>J)return k<=low?id[slot(!f,s,2*J-j,k)]:id[slot(f,-s,2*J-j,k)];return id[slot(f,s,j,k)]}
 for(const f of [true,false])for(const s of [1,-1])for(let k=0;k<=K;k++)for(let j=0;j<=J;j++){
  const a=id[slot(f,s,j,k)],long=slack(yOf(k),f);if(k===K||yOf(k)>=fixedAbove)fixed[a]=1
  if(j<J)link(a,next(f,s,j+1,k),1);if(k<K)link(a,next(f,s,j,k+1),1,long)
  if(j<J&&k<K){const d=sqrt((1+long*long)/2);link(a,next(f,s,j+1,k+1),shear,d);link(next(f,s,j+1,k),next(f,s,j,k+1),shear,d)}
  if(j<J)link(a,next(f,s,j+2,k),stiff);if(k<K-1)link(a,next(f,s,j,k+2),stiff,long)
  if(stiffWide){if(j%2===0&&j<J)link(a,next(f,s,j+4,k),stiffWide,1,.6);if(k<K-3)link(a,next(f,s,j,k+4),stiffWide,long,.6)}
 }
 // The cloth starts a little crumpled, so it folds where it wants to.
 for(let i=0;i<N;i++)if(!fixed[i]){const w=k=>wool(p[i*3]*.22+k*9,p[i*3+1]*.3,p[i*3+2]*.22)*.35;p[i*3]+=w(1);p[i*3+2]+=w(2)}
 // The opening at the bottom keeps its shape, as a sewn hem does.
 const ring=[...new Set([true,false].flatMap(f=>[1,-1].flatMap(s=>Array.from({length:J+1},(_,j)=>id[slot(f,s,j,0)]))))],aims=ring.map(i=>{const q=bare.slice(i*3,i*3+3);return [i,hemAt?hemAt(q):[q[0],q[1]+wool(q[0]*.12,4,q[2]*.12)*.9+(q[2]>0?.6:-.3)*min(1,abs(q[2])/6),q[2]]]})
 const x=settle({p,ends,rest,give,fixed,frames,thick,gravity,floorAt,push:ovals(body),hold:hemHold?(x,t)=>{const k=hemHold*min(1,t*4);for(const [i,q] of aims)for(let c=0;c<3;c++)x[i*3+c]+=(q[c]-x[i*3+c])*k}:null})
 // Smooth in between the points, across the seams too.
 const w=t=>[((-.5*t+1)*t-.5)*t,(1.5*t-2.5)*t*t+1,((-1.5*t+2)*t+.5)*t,(.5*t-.5)*t*t]
 return (front,side,a,y)=>{
  const u=a*J,j=floor(u),z=clamp(kOf(y),0,K),k=min(K-1,floor(z)),wu=w(u-j),wv=w(z-k),o=[0,0,0]
  for(let r=0;r<4;r++){const kk=clamp(k+r-1,0,K);for(let c=0;c<4;c++){const i=next(front,side,j+c-1,kk)*3,m=wu[c]*wv[r];o[0]+=x[i]*m;o[1]+=x[i+1]*m;o[2]+=x[i+2]*m}}
  return o
 }
}
