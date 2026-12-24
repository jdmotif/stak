// Finds places on the cloth: from a spot on the flat print to a point in space, and from a pointer to a spot on the print.
import {Mesh,Raycaster,Vector3} from 'three'
import {acceleratedRaycast,computeBoundsTree,disposeBoundsTree} from 'three-mesh-bvh'
const CELL=2
export class Surface{
 constructor(geometry){
  this.p=geometry.attributes.position;this.n=geometry.attributes.normal;this.cm=geometry.attributes.cm;this.i=geometry.index.array;this.grid=new Map()
  const u=this.cm;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
  for(let i=0;i<u.count;i++){const x=u.getX(i),y=u.getY(i);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  this.box={x0,y0,x1,y1}
  for(let t=0;t<this.i.length;t+=3){
   const xs=[0,1,2].map(k=>u.getX(this.i[t+k])),ys=[0,1,2].map(k=>u.getY(this.i[t+k]))
   for(let a=Math.floor(Math.min(...xs)/CELL);a<=Math.floor(Math.max(...xs)/CELL);a++)for(let b=Math.floor(Math.min(...ys)/CELL);b<=Math.floor(Math.max(...ys)/CELL);b++){const k=a*4096+b;let l=this.grid.get(k);if(!l)this.grid.set(k,l=[]);l.push(t)}
  }
 }
 // The point and direction of the cloth at a spot on the print, or null where there is no cloth.
 at(x,y,point,normal){
  const u=this.cm,i=this.i
  for(const t of this.grid.get(Math.floor(x/CELL)*4096+Math.floor(y/CELL))||[]){
   const a=i[t],b=i[t+1],c=i[t+2],ax=u.getX(a),ay=u.getY(a),bx=u.getX(b)-ax,by=u.getY(b)-ay,cx=u.getX(c)-ax,cy=u.getY(c)-ay,d=bx*cy-cx*by
   if(!d)continue
   const v=((x-ax)*cy-cx*(y-ay))/d,w=(bx*(y-ay)-(x-ax)*by)/d
   if(v<-.001||w<-.001||v+w>1.001)continue
   const k=1-v-w,m=(o,s)=>s.set(o.getX(a)*k+o.getX(b)*v+o.getX(c)*w,o.getY(a)*k+o.getY(b)*v+o.getY(c)*w,o.getZ(a)*k+o.getZ(b)*v+o.getZ(c)*w)
   m(this.p,point);if(normal)m(this.n,normal).normalize()
   return true
  }
  return false
 }
 // The outer edge of the piece as lines, for the flat view.
 outline(){
  if(this.edges)return this.edges
  const seen=new Map(),id=v=>Math.round(this.cm.getX(v)*200)+','+Math.round(this.cm.getY(v)*200)
  for(let t=0;t<this.i.length;t+=3)for(let e=0;e<3;e++){const a=this.i[t+e],b=this.i[t+(e+1)%3],k=id(a)<id(b)?id(a)+'|'+id(b):id(b)+'|'+id(a);seen.has(k)?seen.set(k,null):seen.set(k,[a,b])}
  return this.edges=[...seen.values()].filter(Boolean).map(([a,b])=>[this.cm.getX(a),this.cm.getY(a),this.cm.getX(b),this.cm.getY(b)])
 }
 // The same edge as closed lines, with the small steps between triangles smoothed away. The scan they come from is a little ragged.
 rim(){
  if(this.lines)return this.lines
  const id=(x,y)=>Math.round(x*200)+','+Math.round(y*200),next=new Map(),used=new Set(),edges=this.outline(),lines=[],chains=[]
  edges.forEach((e,i)=>{for(const k of [id(e[0],e[1]),id(e[2],e[3])])next.has(k)?next.get(k).push(i):next.set(k,[i])})
  for(let s=0;s<edges.length;s++){
   if(used.has(s))continue
   used.add(s);const e=edges[s],line=[[e[0],e[1]],[e[2],e[3]]]
   for(;;){const [x,y]=line.at(-1),k=id(x,y),i=next.get(k).find(j=>!used.has(j));if(i===undefined)break;used.add(i);const n=edges[i];line.push(id(n[0],n[1])===k?[n[2],n[3]]:[n[0],n[1]])}
   chains.push(line)
  }
  // Where the edge has a small gap, the loose ends are joined to the nearest one.
  const gap=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),shut=l=>gap(l[0],l.at(-1))<.01
  for(;;){
   const open=chains.filter(l=>!shut(l));let best=null
   for(const a of open)for(const b of open)if(a!==b)for(const [turnA,p] of [[0,a.at(-1)],[1,a[0]]])for(const [turnB,q] of [[0,b[0]],[1,b.at(-1)]]){const d=gap(p,q);if(d<Math.min(2,gap(a[0],a.at(-1)),gap(b[0],b.at(-1)))&&d<(best?.d??1e9))best={a,b,turnA,turnB,d}}
   if(!best)break
   const {a,b,turnA,turnB}=best;if(turnA)a.reverse();if(turnB)b.reverse();a.push(...b);chains.splice(chains.indexOf(b),1)
  }
  for(const line of chains){
   if(!shut(line))line.push(line[0])
   const long=line.map((p,i)=>i?Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]):0),total=long.reduce((a,b)=>a+b,0);if(total<12)continue
   const count=Math.round(total/.25),even=[];let at=1,past=0
   for(let i=0;i<count;i++){const want=i*total/count;while(at<line.length-1&&past+long[at]<want)past+=long[at++];const t=long[at]?Math.min(1,(want-past)/long[at]):0;even.push([line[at-1][0]+(line[at][0]-line[at-1][0])*t,line[at-1][1]+(line[at][1]-line[at-1][1])*t])}
   const reach=9,weight=Array.from({length:reach*2+1},(_,j)=>Math.exp(-(((j-reach)/4.5)**2)/2)),sum=weight.reduce((a,b)=>a+b)
   let smooth=even;for(let round=0;round<2;round++){const from=smooth;smooth=from.map((_,i)=>{let x=0,y=0;weight.forEach((w,j)=>{const p=from[(i+j-reach+count)%count];x+=p[0]*w;y+=p[1]*w});return [x/sum,y/sum]})}
   lines.push(smooth)
  }
  return this.lines=lines
 }
}
export function quickHits(geometry){geometry.computeBoundsTree=computeBoundsTree;geometry.disposeBoundsTree=disposeBoundsTree;geometry.computeBoundsTree({indirect:true})}
Mesh.prototype.raycast=acceleratedRaycast
export const caster=()=>{const r=new Raycaster();r.firstHitOnly=true;return r}
export const spot=()=>new Vector3()
