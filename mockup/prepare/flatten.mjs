// Lays a curved piece of fabric out flat with as little stretching as possible, so a print keeps its size and shape.
// It is the "as rigid as possible" method: turn every triangle to fit, then move the points to agree with all of them.
export function flatten(points,tris,start,rounds=60){
 const n=points.length/3,m=tris.length/3
 const local=new Float64Array(m*4),cot=new Float64Array(m*3) // second and third corner in the triangle's own plane; one weight per edge
 for(let t=0;t<m;t++){
  const [a,b,c]=[tris[t*3]*3,tris[t*3+1]*3,tris[t*3+2]*3]
  const ux=points[b]-points[a],uy=points[b+1]-points[a+1],uz=points[b+2]-points[a+2],vx=points[c]-points[a],vy=points[c+1]-points[a+1],vz=points[c+2]-points[a+2]
  const l=Math.hypot(ux,uy,uz)||1e-9,x=(ux*vx+uy*vy+uz*vz)/l,y=Math.max(1e-7,Math.sqrt(Math.max(0,vx*vx+vy*vy+vz*vz-x*x)))
  local.set([l,0,x,y],t*4)
  const w=v=>Math.min(8,Math.max(.02,v))/2
  cot[t*3]=w((x*(x-l)+y*y)/(l*y)) // across the first edge, seen from the third corner
  cot[t*3+1]=w(x/y);cot[t*3+2]=w((l-x)/y) // seen from the first and the second corner
  // edges: 0-1 opposite c, 1-2 opposite a, 2-0 opposite b
 }
 const near=Array.from({length:n},()=>new Map())
 const diag=new Float64Array(n)
 for(let t=0;t<m;t++)for(let e=0;e<3;e++){
  const i=tris[t*3+e],j=tris[t*3+(e+1)%3],w=cot[t*3+e]
  near[i].set(j,(near[i].get(j)||0)+w);near[j].set(i,(near[j].get(i)||0)+w);diag[i]+=w;diag[j]+=w
 }
 const first=new Uint32Array(n+1);near.forEach((s,i)=>first[i+1]=first[i]+s.size)
 const col=new Uint32Array(first[n]),val=new Float64Array(first[n]);near.forEach((s,i)=>{let k=first[i];for(const [j,w] of s){col[k]=j;val[k++]=w}})
 for(let i=0;i<n;i++)diag[i]+=1e-9
 const times=(x,out)=>{for(let i=0;i<n;i++){let s=diag[i]*x[i];for(let k=first[i];k<first[i+1];k++)s-=val[k]*x[col[k]];out[i]=s}}
 const solve=(b,x,steps)=>{
  const r=new Float64Array(n),p=new Float64Array(n),q=new Float64Array(n);times(x,q)
  let rz=0;for(let i=0;i<n;i++){r[i]=b[i]-q[i];p[i]=r[i]/diag[i];rz+=r[i]*p[i]}
  const stop=rz*1e-10
  for(let s=0;s<steps&&rz>stop;s++){
   times(p,q);let pq=0;for(let i=0;i<n;i++)pq+=p[i]*q[i]
   const a=rz/pq;let next=0
   for(let i=0;i<n;i++){x[i]+=a*p[i];r[i]-=a*q[i];next+=r[i]*r[i]/diag[i]}
   const k=next/rz;rz=next;for(let i=0;i<n;i++)p[i]=r[i]/diag[i]+k*p[i]
  }
 }
 const U=new Float64Array(n),V=new Float64Array(n);for(let i=0;i<n;i++){U[i]=start[i*2];V[i]=start[i*2+1]}
 const bu=new Float64Array(n),bv=new Float64Array(n)
 for(let round=0;round<rounds;round++){
  bu.fill(0);bv.fill(0)
  for(let t=0;t<m;t++){
   const id=[tris[t*3],tris[t*3+1],tris[t*3+2]],L=[0,0,local[t*4],local[t*4+1],local[t*4+2],local[t*4+3]]
   let c=0,s=0
   for(let e=0;e<3;e++){
    const f=(e+1)%3,w=cot[t*3+e],dx=L[e*2]-L[f*2],dy=L[e*2+1]-L[f*2+1],du=U[id[e]]-U[id[f]],dv=V[id[e]]-V[id[f]]
    c+=w*(dx*du+dy*dv);s+=w*(dx*dv-dy*du)
   }
   const h=Math.hypot(c,s)||1;c/=h;s/=h
   for(let e=0;e<3;e++){
    const f=(e+1)%3,w=cot[t*3+e],dx=L[e*2]-L[f*2],dy=L[e*2+1]-L[f*2+1],ru=w*(c*dx-s*dy),rv=w*(s*dx+c*dy)
    bu[id[e]]+=ru;bu[id[f]]-=ru;bv[id[e]]+=rv;bv[id[f]]-=rv
   }
  }
  solve(bu,U,round<10?120:60);solve(bv,V,round<10?120:60)
 }
 // Turn it back to the way it started, and report how much each triangle was stretched.
 let mu=0,mv=0,su=0,sv=0;for(let i=0;i<n;i++){mu+=U[i]/n;mv+=V[i]/n;su+=start[i*2]/n;sv+=start[i*2+1]/n}
 let c=0,s=0;for(let i=0;i<n;i++){const x=U[i]-mu,y=V[i]-mv,a=start[i*2]-su,b=start[i*2+1]-sv;c+=x*a+y*b;s+=x*b-y*a}
 const h=Math.hypot(c,s);c/=h;s/=h
 const out=new Float64Array(n*2);for(let i=0;i<n;i++){const x=U[i]-mu,y=V[i]-mv;out[i*2]=c*x-s*y;out[i*2+1]=s*x+c*y}
 let flipped=0,area=0,off=0
 for(let t=0;t<m;t++){
  const [a,b,d]=[tris[t*3]*2,tris[t*3+1]*2,tris[t*3+2]*2],flat=((out[b]-out[a])*(out[d+1]-out[a+1])-(out[d]-out[a])*(out[b+1]-out[a+1]))/2,real=local[t*4]*local[t*4+3]/2
  if(flat<0)flipped++
  area+=real;off+=Math.abs(flat-real)
 }
 return {uv:out,flipped,stretch:off/area}
}
