// Lets the shirt of a 3D person fall around a new pose. The cloth keeps its size to about a percent, so prints stay as designed.
//   node mockup/prepare/drape.mjs <folder> <person> <pose>
// Reads work/shirt.glb and work/body.glb from person.mjs, and writes work/shirt-<pose>.bin: where each point of the shirt goes, and its direction.
import {writeFileSync} from 'node:fs'
import {readGLB} from './glb.mjs'
import {bonesOf,carry,joints,poses,spin,sub,weightsOf} from './poses.mjs'
const [,,folder,who,name]=process.argv,J=joints[who],pose=poses[who]?.[name];if(!pose)throw Error('Usage: node mockup/prepare/drape.mjs <folder> <person> <pose>')
process.chdir(folder)
const load=f=>{const g=readGLB(f),p=g.json.meshes[0].primitives[0];return {P:g.read(p.attributes.POSITION),N:g.read(p.attributes.NORMAL),U:g.read(p.attributes.TEXCOORD_0),I:g.read(p.indices)}},T=load('work/shirt.glb'),B=load('work/body.glb'),{hypot,min,max,PI,atan2,floor,sqrt,exp}=Math
const n=T.P.length/3,id=new Uint32Array(n);{const m=new Map();for(let i=0;i<n;i++){const k=T.P[i*3]+','+T.P[i*3+1]+','+T.P[i*3+2];let q=m.get(k);if(q===undefined)m.set(k,q=i);id[i]=q}}
// 1. A lighter, even net of about one centimeter: points spread over the cloth, each with the patch around it.
const GAP=1.05,near=Array.from({length:n},()=>null),edges=new Map();for(let f=0;f<T.I.length;f+=3)for(let e=0;e<3;e++){const a=id[T.I[f+e]],b=id[T.I[f+(e+1)%3]];if(a===b)continue;const k=a<b?a*n+b:b*n+a;edges.set(k,(edges.get(k)||0)+1);(near[a]||=new Set()).add(b);(near[b]||=new Set()).add(a)}
const rim=new Uint8Array(n);for(const [k,c] of edges)if(c===1){rim[floor(k/n)]=1;rim[k%n]=1}
const D=(a,b)=>hypot(T.P[a*3]-T.P[b*3],T.P[a*3+1]-T.P[b*3+1],T.P[a*3+2]-T.P[b*3+2]),dist=new Float32Array(n).fill(1e9),owner=new Int32Array(n).fill(-1),seeds=[]
const grow=(s,k)=>{dist[s]=0;owner[s]=k;let edge=[s];while(edge.length){const next=new Set();for(const a of edge)for(const b of near[a]){const d=dist[a]+D(a,b);if(d<dist[b]-1e-5&&d<GAP*3){dist[b]=d;owner[b]=k;next.add(b)}}edge=[...next]}}
const real=[];for(let i=0;i<n;i++)if(id[i]===i&&near[i])real.push(i);let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647;for(let i=real.length-1;i>0;i--){const j=floor(rnd()*(i+1));[real[i],real[j]]=[real[j],real[i]]}
for(const pass of [1,0])for(const far of [GAP*1.05,GAP*.9])for(const v of real)if(rim[v]>=pass&&dist[v]>=far){grow(v,seeds.length);seeds.push(v)}
const m=seeds.length,X=new Float64Array(m*3),rest=new Float64Array(m*3);seeds.forEach((v,k)=>{for(let c=0;c<3;c++)rest[k*3+c]=X[k*3+c]=T.P[v*3+c]})
const tri=[],seen=new Set();for(let f=0;f<T.I.length;f+=3){const a=owner[id[T.I[f]]],b=owner[id[T.I[f+1]]],c=owner[id[T.I[f+2]]];if(a<0||a===b||b===c||a===c)continue;const k=[a,b,c].sort((x,y)=>x-y).join();if(!seen.has(k)){seen.add(k);tri.push(a,b,c)}}
const pair=new Map();for(let t=0;t<tri.length;t+=3)for(let e=0;e<3;e++){const a=tri[t+e],b=tri[t+(e+1)%3],k=min(a,b)*m+max(a,b);if(!pair.has(k))pair.set(k,[]);pair.get(k).push(tri[t+(e+2)%3])}
const links=[];for(const [k,o] of pair){links.push([floor(k/m),k%m,0]);if(o.length===2&&o[0]!==o[1])links.push([o[0],o[1],1])}
for(let i=links.length-1;i>0;i--){const j=floor(rnd()*(i+1));[links[i],links[j]]=[links[j],links[i]]}
const L=links.length,la=Int32Array.from(links,l=>l[0]),lb=Int32Array.from(links,l=>l[1]),bend=Uint8Array.from(links,l=>l[2]),len=Float64Array.from(links,([a,b])=>hypot(rest[a*3]-rest[b*3],rest[a*3+1]-rest[b*3+1],rest[a*3+2]-rest[b*3+2]))
// Heavy cotton rolls into soft folds. Where prints sit it folds least, so no letter disappears in a crease.
const fold=Float64Array.from(links,([a])=>{const y=rest[a*3+1];return .03+.09*min(1,max(0,(y+32)/10))})
console.log('net',m,'points',tri.length/3,'triangles',L,'links')
// 2. What is under the cloth. The trunk is a shape around the middle, a little inside the shirt and slimmer at the waist. The arms are round.
const sleeve=seeds.map(v=>{const u=T.U[v*2];return u>.25&&u<.5}),collar=seeds.map(v=>T.U[v*2]>.5)
const A=72,Y0=-62,YN=100,R=new Float32Array(A*YN).fill(0),mid=y=>-1.2,slot=(x,y,z)=>[((atan2(x,z-mid(y))/PI/2+1)%1)*A,y-Y0]
{const w=new Float32Array(A*YN).fill(1e9),o=new Float32Array(A*YN);for(let i=0;i<n;i++){const u=T.U[i*2];if(u>.25&&u<.5)continue;const x=T.P[i*3],y=T.P[i*3+1],z=T.P[i*3+2],[a,b]=slot(x,y,z),k=floor(b)*A+floor(a)%A;w[k]=min(w[k],hypot(x,z-mid(y)))}
 const own=new Uint8Array(n);for(let i=0;i<B.P.length/3;i++){const x=B.P[i*3],y=B.P[i*3+1],z=B.P[i*3+2];if(y>-36.5||y<-61||Math.abs(x)>23)continue;const [a,b]=slot(x,y,z),k=floor(b)*A+floor(a)%A;o[k]=max(o[k],hypot(x,z-mid(y)))}
 const waist=[[-62,20,11.5],[-40,20,12],[-33,18.6,11.6],[-22,16.6,11],[-8,15.6,10.8],[4,16.6,11.2],[12,17.6,11.6],[20,18,11.4],[40,18,11]],oval=(t,y)=>{let i=0;while(i<waist.length-2&&waist[i+1][0]<y)i++;const [p,q]=[waist[i],waist[i+1]],s=min(1,max(0,(y-p[0])/(q[0]-p[0]))),a=p[1]+(q[1]-p[1])*s,b=p[2]+(q[2]-p[2])*s;return 1/hypot(Math.sin(t)/a,Math.cos(t)/b)}
 for(let b=0;b<YN;b++)for(let a=0;a<A;a++){const k=b*A+a,y=b+Y0+.5,t=(a+.5)/A*PI*2;let v=oval(t,y);if(y>-36){let s=w[k]<1e9?w[k]-(y>16?.35:.9):0;const free=1-min(1,max(0,(y-4)/14));v=s?s*(1-free)+min(s,v)*free:y>28?0:v}else v=o[k]||v;R[k]=v}
 for(let z=0;z<3;z++){const c=R.slice();for(let b=1;b<YN-1;b++)for(let a=0;a<A;a++){const k=b*A+a,l=b*A+(a+A-1)%A,q=b*A+(a+1)%A;R[k]=(c[k]*2+c[l]+c[q]+c[k-A]+c[k+A])/6}}}
const radius=(x,y,z)=>{const [a,b0]=slot(x,y,z),b=min(YN-1.01,max(0,b0-.5)),a0=(a-.5+A)%A,i=floor(a0),j=floor(b),u=a0-i,v=b-j,g=(p,q)=>R[q*A+p%A];return (g(i,j)*(1-u)+g(i+1,j)*u)*(1-v)+(g(i,j+1)*(1-u)+g(i+1,j+1)*u)*v}
const limbs=[['upper','shoulder','elbow',5.6,4.9],['fore','elbow','wrist',4.9,3.5],['hand','wrist','tip',3.8,3]].flatMap(([b,p,q,r0,r1])=>['L','R'].map(S=>{const s=S==='L'?1:-1,f=v=>[v[0]*s,v[1],v[2]];return {bone:b+S,a:f(J[p]),b:f(J[q]),r0,r1}}))
// 3. The motion. Everything starts as scanned and moves to the pose while the cloth hangs, slides and folds.
const V=new Float64Array(m*3),O=X.slice(),SKIN=.22,frames=150,after=130,SUB=8,h=1/60/SUB,lam=new Float64Array(L),mass=new Float64Array(m).fill(1);let bones=bonesOf(J,pose,0),was=bones
const push=(i,nx,ny,nz,d,mx,my,mz)=>{X[i]+=nx*d;X[i+1]+=ny*d;X[i+2]+=nz*d;let tx=X[i]-O[i]-mx,ty=X[i+1]-O[i+1]-my,tz=X[i+2]-O[i+2]-mz;const k=tx*nx+ty*ny+tz*nz;tx-=nx*k;ty-=ny*k;tz-=nz*k;const l=hypot(tx,ty,tz),f=l<d*.8?1:min(1,d*.45/(l||1));X[i]-=tx*f;X[i+1]-=ty*f;X[i+2]-=tz*f}
const hash=new Map(),CELL=1,TH=.62,cellOf=(x,y,z)=>(floor(x/CELL)+200)*160000+(floor(y/CELL)+200)*400+floor(z/CELL)+200
const smooth=t=>t*t*(3-2*t),t0=Date.now();let ends=[]
for(let F=0;F<frames+after;F++){
 for(let S=0;S<SUB;S++){
  const s=smooth(min(1,(F+S/SUB)/frames));was=bones;if(F<=frames)bones=bonesOf(J,pose,s);else was=bones
  const calm=F>frames+70?.985:.996
  for(let i=0;i<m*3;i++){O[i]=X[i];V[i]*=calm;if(i%3===1)V[i]-=981*h;X[i]+=V[i]*h}
  for(const e of limbs){const [p,q]=[bones[e.bone],was[e.bone]],at=(b,v)=>{const u=spin(b.q,sub(v,b.from));return [u[0]+b.to[0],u[1]+b.to[1],u[2]+b.to[2]]};e.p=at(p,e.a);e.q=at(p,e.b);e.p0=at(q,e.a);e.q0=at(q,e.b)}
  for(let it=0;it<4;it++){
   for(let k=0;k<L;k++){const a=la[k]*3,b=lb[k]*3,x=X[a]-X[b],y=X[a+1]-X[b+1],z=X[a+2]-X[b+2],l=sqrt(x*x+y*y+z*z)||1e-9;let c=l-len[k],w=bend[k]?fold[k]:c>0?1:.75;const g=c*w*.5/l;X[a]-=x*g;X[a+1]-=y*g;X[a+2]-=z*g;X[b]+=x*g;X[b+1]+=y*g;X[b+2]+=z*g}
   // The collar stays on the neck.
   for(let i=0;i<m;i++)if(collar[i]){const p=carry(bones,[['chest',1]],[rest[i*3],rest[i*3+1],rest[i*3+2]]);for(let c=0;c<3;c++)X[i*3+c]+=(p[c]-X[i*3+c])*.5}
  }
  if(pose.lift&&F<frames+25){const up=pose.lift.height*min(1,F/40)*(1-smooth(min(1,max(0,(F-frames+5)/30))));for(let i=0;i<m;i++)if(!sleeve[i]&&rest[i*3+1]<-6){const far=hypot(rest[i*3]-pose.lift.at[0],rest[i*3+2]-pose.lift.at[1]),k=exp(-far*far/110)*min(1,(-6-rest[i*3+1])/26),want=rest[i*3+1]+up*k;if(k>.03&&X[i*3+1]<want)X[i*3+1]+=(want-X[i*3+1])*.2}}
  if(S%2===0){// Cloth keeps a little distance from cloth.
   hash.clear();for(let i=0;i<m;i++){const k=cellOf(X[i*3],X[i*3+1],X[i*3+2]);const l=hash.get(k);l?l.push(i):hash.set(k,[i])}
   for(let i=0;i<m;i++){const x=X[i*3],y=X[i*3+1],z=X[i*3+2];for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(let c=-1;c<=1;c++){const l=hash.get(cellOf(x+a*CELL,y+b*CELL,z+c*CELL));if(l)for(const j of l)if(j>i){const dx=X[i*3]-X[j*3],dy=X[i*3+1]-X[j*3+1],dz=X[i*3+2]-X[j*3+2],d=sqrt(dx*dx+dy*dy+dz*dz);if(d<TH&&d>1e-6&&hypot(rest[i*3]-rest[j*3],rest[i*3+1]-rest[j*3+1],rest[i*3+2]-rest[j*3+2])>TH*1.6){const g=(TH-d)/d*.25;X[i*3]+=dx*g;X[i*3+1]+=dy*g;X[i*3+2]+=dz*g;X[j*3]-=dx*g;X[j*3+1]-=dy*g;X[j*3+2]-=dz*g}}}}
  }
  for(let i=0;i<m;i++){const o=i*3
   for(const e of limbs){const ux=e.q[0]-e.p[0],uy=e.q[1]-e.p[1],uz=e.q[2]-e.p[2],x=X[o]-e.p[0],y=X[o+1]-e.p[1],z=X[o+2]-e.p[2],t=min(1,max(0,(x*ux+y*uy+z*uz)/(ux*ux+uy*uy+uz*uz))),nx=x-ux*t,ny=y-uy*t,nz=z-uz*t,l=sqrt(nx*nx+ny*ny+nz*nz)||1e-9,r=e.r0+(e.r1-e.r0)*t+SKIN;if(l<r)push(o,nx/l,ny/l,nz/l,r-l,(e.p[0]-e.p0[0])*(1-t)+(e.q[0]-e.q0[0])*t,(e.p[1]-e.p0[1])*(1-t)+(e.q[1]-e.q0[1])*t,(e.p[2]-e.p0[2])*(1-t)+(e.q[2]-e.q0[2])*t)}
   // The trunk is tested where it was scanned: the turns are small, so going back is a plain subtraction.
   const p=[X[o],X[o+1],X[o+2]],w=weightsOf(J,p,false).filter(([b])=>b==='pelvis'||b==='chest'||b==='head').map(([b,k])=>[b==='head'?'chest':b,k]),sum=w.reduce((a,[,k])=>a+k,0)||1;if(!w.length||sum<.01)w.splice(0,9,['pelvis',1]);else for(const q of w)q[1]/=sum
   let q=p;for(let z=0;z<2;z++){const f=carry(bones,w,q);q=[q[0]+p[0]-f[0],q[1]+p[1]-f[1],q[2]+p[2]-f[2]]}
   const zc=q[2]-mid(q[1]),l=hypot(q[0],zc)||1e-9,g=radius(q[0],q[1],q[2])+SKIN;if(q[1]<33&&l<g){const slope=max(-2.5,min(2.5,(radius(q[0],q[1]+.7,q[2])-radius(q[0],q[1]-.7,q[2]))/1.4)),k=1/hypot(1,slope),d=(g-l)*k,N=[q[0]/l*k,-slope*k,zc/l*k],b0=carry(was,w,q);push(o,N[0],N[1],N[2],d,p[0]-b0[0]-(p[0]-carry(bones,w,q)[0]),p[1]-b0[1]-(p[1]-carry(bones,w,q)[1]),p[2]-b0[2]-(p[2]-carry(bones,w,q)[2]))}
  }
  for(let i=0;i<m*3;i++){V[i]=(X[i]-O[i])/h;if(V[i]>250)V[i]=250;else if(V[i]<-250)V[i]=-250}
 }
}
let strain=0,worst=0,c=0;for(let k=0;k<L;k++)if(!bend[k]){const a=la[k]*3,b=lb[k]*3,e=Math.abs(hypot(X[a]-X[b],X[a+1]-X[b+1],X[a+2]-X[b+2])/len[k]-1);strain+=e;c++;worst=max(worst,e)}
console.log('draped in',((Date.now()-t0)/1000).toFixed(1),'s; cloth stretched',(strain/c*100).toFixed(2)+'% on average, at most',(worst*100).toFixed(1)+'%, still moving',(sqrt(V.reduce((a,v)=>a+v*v,0)/m)).toFixed(1),'cm/s')
// 4. The full cloth follows its net. Every point moves with the turned patches around it, so the fine wrinkles stay.
const nb=Array.from({length:m},()=>new Set());for(let t=0;t<tri.length;t+=3)for(let e=0;e<3;e++){nb[tri[t+e]].add(tri[t+(e+1)%3]);nb[tri[t+(e+1)%3]].add(tri[t+e])}
const turn=new Float64Array(m*9);for(let i=0;i<m;i++){ // The best turn from the old patch to the new one.
 const M=new Float64Array(9),C0=[0,0,0],C1=[0,0,0],ring=[i,...nb[i]];const wide=new Set(ring);for(const j of nb[i])for(const q of nb[j])wide.add(q);for(const j of wide)for(let c=0;c<3;c++){C0[c]+=rest[j*3+c]/wide.size;C1[c]+=X[j*3+c]/wide.size}
 for(const j of wide)for(let a=0;a<3;a++)for(let b=0;b<3;b++)M[a*3+b]+=(X[j*3+a]-C1[a])*(rest[j*3+b]-C0[b])
 // A flat patch says nothing about its own direction, so the direction is added.
 const face=(S)=>{const s=[0,0,0];const o=[S[i*3],S[i*3+1],S[i*3+2]];for(const t of patches[i]){const a=[0,1,2].map(c=>S[tri[t+1]*3+c]-S[tri[t]*3+c]),b=[0,1,2].map(c=>S[tri[t+2]*3+c]-S[tri[t]*3+c]);s[0]+=a[1]*b[2]-a[2]*b[1];s[1]+=a[2]*b[0]-a[0]*b[2];s[2]+=a[0]*b[1]-a[1]*b[0]}const l=hypot(...s)||1;return s.map(v=>v/l)}
 var patches;patches||=(()=>{const p=Array.from({length:m},()=>[]);for(let t=0;t<tri.length;t+=3)for(let e=0;e<3;e++)p[tri[t+e]].push(t);return p})()
 const f0=face(rest),f1=face(X),k=wide.size*1.2;for(let a=0;a<3;a++)for(let b=0;b<3;b++)M[a*3+b]+=f1[a]*f0[b]*k
 let q=[0,0,0,1];for(let z=0;z<30;z++){const [x,y,zz,w]=q,Rm=[1-2*(y*y+zz*zz),2*(x*y-zz*w),2*(x*zz+y*w),2*(x*y+zz*w),1-2*(x*x+zz*zz),2*(y*zz-x*w),2*(x*zz-y*w),2*(y*zz+x*w),1-2*(x*x+y*y)];const o=[0,0,0];let d=1e-9;for(let c=0;c<3;c++){const r=[Rm[c],Rm[3+c],Rm[6+c]],a=[M[c],M[3+c],M[6+c]];o[0]+=r[1]*a[2]-r[2]*a[1];o[1]+=r[2]*a[0]-r[0]*a[2];o[2]+=r[0]*a[1]-r[1]*a[0];d+=r[0]*a[0]+r[1]*a[1]+r[2]*a[2]}const g=o.map(v=>v/Math.abs(d)),l=hypot(...g);if(l<1e-7){break}const s=Math.sin(l/2)/l,u=[g[0]*s,g[1]*s,g[2]*s,Math.cos(l/2)];q=[u[3]*q[0]+u[0]*q[3]+u[1]*q[2]-u[2]*q[1],u[3]*q[1]-u[0]*q[2]+u[1]*q[3]+u[2]*q[0],u[3]*q[2]+u[0]*q[1]-u[1]*q[0]+u[2]*q[3],u[3]*q[3]-u[0]*q[0]-u[1]*q[1]-u[2]*q[2]]}
 const [x,y,zz,w]=q;turn.set([1-2*(y*y+zz*zz),2*(x*y-zz*w),2*(x*zz+y*w),2*(x*y+zz*w),1-2*(x*x+zz*zz),2*(y*zz-x*w),2*(x*zz-y*w),2*(y*zz+x*w),1-2*(x*x+y*y)],i*9)
}
const out=new Float32Array(n*6);for(let v=0;v<n;v++){const i=id[v],k=max(0,owner[i]),p=[T.P[i*3],T.P[i*3+1],T.P[i*3+2]],N=[T.N[v*3],T.N[v*3+1],T.N[v*3+2]],P=[0,0,0],Q=[0,0,0],set=new Set([k,...nb[k]]);for(const j of nb[k])for(const q of nb[j])set.add(q);let sum=0
 for(const j of set){const d=[p[0]-rest[j*3],p[1]-rest[j*3+1],p[2]-rest[j*3+2]],e=max(0,1-(d[0]**2+d[1]**2+d[2]**2)/(GAP*1.9)**2)**3;if(!e)continue;sum+=e;for(let a=0;a<3;a++){const r=turn.subarray(j*9+a*3,j*9+a*3+3);P[a]+=(X[j*3+a]+r[0]*d[0]+r[1]*d[1]+r[2]*d[2])*e;Q[a]+=(r[0]*N[0]+r[1]*N[1]+r[2]*N[2])*e}}
 const l=hypot(...Q)||1;for(let c=0;c<3;c++){out[v*6+c]=P[c]/sum;out[v*6+3+c]=Q[c]/l}}
writeFileSync('work/shirt-'+name+'.bin',out);console.log('wrote work/shirt-'+name+'.bin')
