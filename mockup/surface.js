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
}
export function quickHits(geometry){geometry.computeBoundsTree=computeBoundsTree;geometry.disposeBoundsTree=disposeBoundsTree;geometry.computeBoundsTree({indirect:true})}
Mesh.prototype.raycast=acceleratedRaycast
export const caster=()=>{const r=new Raycaster();r.firstHitOnly=true;return r}
export const spot=()=>new Vector3()
