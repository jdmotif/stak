// Points under the hand: the pen, which draws and changes paths, and the corners and mesh of a bent layer.
import {uid} from '../mockup-core.mjs'
import * as C from './craft.js'
import * as E from './edit.js'
import {addPoint,movePath,nearest,pointOf,trace,turnPoint} from './paths.js'
import {at,invert,mul,scale,still} from './matrix.js'
import {gridOf} from './warp.js'

const BLUE='#2f93ff',keyOf=(k,i)=>k+':'+i,far=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export class Pen{
 // `sel` holds the chosen points. `open` is the part that is still being drawn.
 constructor(desk){this.desk=desk;this.app=desk.app;this.sel=new Set();this.open=-1;this.layer=''}
 // What the pen works on: a path, the line that words follow, or a mask made of a shape.
 get goal(){
  const {state}=this.app,l=state.picked.length===1?state.picked[0]:null;if(!l||E.isLocked(state.design,l))return null
  if(this.layer!==l.id){this.layer=l.id;this.sel.clear();this.open=-1}
  if(state.ui.mask===l.id&&l.mask?.kind==='path')return {l,path:l.mask.path,m:l.mask.m,put:(x,p)=>{x.mask.path=p}}
  if(l.type==='path')return {l,path:l.path,m:l.m,put:(x,p)=>{x.path=p}}
  if(l.type==='text'&&l.text.along){const s=l.text.size,b=E.layoutOf(l.text),m=mul(l.m,mul([1,0,0,1,-(b.x+b.w/2)*s,-(b.y+b.h/2)*s],scale(s)));return {l,path:l.text.along,m,words:true,put:(x,p)=>E.retype(x,{along:p})}}
  return null
 }
 change(name,fn,merge=''){const g=this.goal;if(!g)return;E.edit(this.app,name,d=>{const x=d.layers.find(l=>l.id===g.l.id),p=structuredClone(g.path);if(fn(p)===false)return false;g.put(x,p)},{merge})}
 // The spot under the pointer, in screen pixels: a handle of a chosen point first, then points.
 hit(to){
  const g=this.goal;if(!g)return null;const m=mul(this.desk.matrix,g.m),reach=(this.desk.touch?20:8)*this.desk.d;let best=null
  const see=(x,y,o)=>{const n=far(at(m,x,y),to);if(n<reach&&(!best||n<best.n-.5))best={...o,n}}
  g.path.forEach((part,k)=>part.points.forEach((p,i)=>{if(this.sel.has(keyOf(k,i))){if(p[2]||p[3])see(p[0]+p[2],p[1]+p[3],{k,i,side:2});if(p[4]||p[5])see(p[0]+p[4],p[1]+p[5],{k,i,side:4})}}))
  if(!best)g.path.forEach((part,k)=>part.points.forEach((p,i)=>see(p[0],p[1],{k,i})));return best
 }
 down(e,base){
  const {app,desk}=this,merge=uid(),{to,p}=base;let g=this.goal
  const drag=(name,fn,end)=>desk.start({...base,kind:'points',merge,move:(ev,q)=>{if(!desk.act.moved&&far(ev?desk.at(ev):to,to)<2*desk.d)return;desk.act.moved=true;this.change(name,path=>fn(path,at(invert(g.m),...q),ev),merge);desk.draw('marks')},end})
  if(g&&this.open>=0&&g.path[this.open]){
   const part=g.path[this.open],h=this.hit(to),k=this.open,last=part.points.length-1
   if(h&&h.k===k&&h.i===0&&last>0){this.change('Close path',path=>{path[k].closed=true},merge);this.open=-1;this.sel=new Set([keyOf(k,0)]);return drag('Close path',(path,q)=>{const a=path[k].points[0];a[2]=a[0]-q[0];a[3]=a[1]-q[1];a[6]=1})}
   if(h&&h.k===k&&h.i===last&&!h.side){this.change('Corner',path=>{const a=path[k].points[last];a[4]=a[5]=0;a.length=6});return}
   let q=at(invert(g.m),...p);if(e.shiftKey){const a=part.points[last],n=Math.hypot(q[0]-a[0],q[1]-a[1]),r=Math.round(Math.atan2(q[1]-a[1],q[0]-a[0])/(Math.PI/4))*Math.PI/4;q=[a[0]+Math.cos(r)*n,a[1]+Math.sin(r)*n]}
   this.change('Add point',path=>{path[k].points.push(pointOf(...q))},merge);const i=last+1;this.sel=new Set([keyOf(k,i)])
   return drag('Add point',(path,v)=>{const a=path[k].points[i];path[k].points[i]=pointOf(a[0],a[1],a[0]-v[0],a[1]-v[1],v[0]-a[0],v[1]-a[1],1)})
  }
  const h=this.hit(to)
  if(h){
   const key=keyOf(h.k,h.i),part=g.path[h.k]
   if(e.altKey&&!h.side){this.change(part.points[h.i].slice(2,6).some(Boolean)?'Make corner':'Make smooth',path=>turnPoint(path[h.k],h.i));this.sel=new Set([key]);return desk.draw('marks')}
   if(h.side)return drag('Change curve',(path,q,ev)=>{const a=path[h.k].points[h.i],o=h.side===2?4:2;a[h.side]=q[0]-a[0];a[h.side+1]=q[1]-a[1];if(ev?.altKey)a.length=6;if(a[6]){const n=Math.hypot(a[o],a[o+1]),l=Math.hypot(a[h.side],a[h.side+1])||1;a[o]=-a[h.side]/l*n;a[o+1]=-a[h.side+1]/l*n}})
   if(e.shiftKey)this.sel.has(key)?this.sel.delete(key):this.sel.add(key);else if(!this.sel.has(key))this.sel=new Set([key])
   // The end of an open path goes on when it is clicked.
   const end=!part.closed&&!g.words&&(h.i===0||h.i===part.points.length-1)&&part.points.length>1&&!e.shiftKey,start=structuredClone(g.path),from=at(invert(g.m),...p),list=[...this.sel].map(s=>s.split(':').map(Number));desk.draw('marks')
   return drag('Move point',(path,q)=>{for(const [k,i] of list){const a=start[k].points[i];path[k].points[i][0]=a[0]+q[0]-from[0];path[k].points[i][1]=a[1]+q[1]-from[1]}},()=>{if(end&&this.app.state.past.at(-1)?.merge!==merge){if(h.i===0)this.change('Turn path around',path=>{path[h.k].points=path[h.k].points.reverse().map(a=>pointOf(a[0],a[1],a[4],a[5],a[2],a[3],a[6]))});this.open=h.k;this.sel=new Set([keyOf(h.k,g.path[h.k].points.length-1)])}})
  }
  if(g){
   const q=at(invert(g.m),...p),near=nearest(g.path,...q);if(near&&near.n*Math.hypot(g.m[0],g.m[1])*desk.view.k<(desk.touch?14:6)*desk.d){let i;this.change('Add point',path=>{i=addPoint(path,near.part,near.i,near.t)},merge);this.sel=new Set([keyOf(near.part,i)]);return drag('Add point',(path,v)=>{path[near.part].points[i][0]=v[0];path[near.part].points[i][1]=v[1]})}
   if(this.sel.size&&!e.shiftKey){this.sel.clear();return desk.draw('marks')}
  }
  // A new path, or with Shift one more part of this one.
  if(g&&e.shiftKey&&!g.words){const q=at(invert(g.m),...p),k=g.path.length;this.change('Add path',path=>{path.push({closed:false,points:[pointOf(...q)]})},merge);this.open=k}
  else{const [l]=E.insert(app,'Draw path',[{type:'path',name:'Path',path:[{closed:false,points:[pointOf(...p)]}],m:still,...app.space.penLook()}]);if(!l)return;g=this.goal;this.open=0}
  g=this.goal;const k=this.open;this.sel=new Set([keyOf(k,0)]);drag('Draw path',(path,v)=>{const a=path[k].points[0];path[k].points[0]=pointOf(a[0],a[1],a[0]-v[0],a[1]-v[1],v[0]-a[0],v[1]-a[1],1)})
 }
 // Ends a path that is being drawn. A path of one point is nothing and goes away.
 stop(){
  if(this.open<0)return false;const g=this.goal,k=this.open;this.open=-1
  if(g&&g.path[k]?.points.length<2){if(g.path.length<2)E.remove(this.app);else this.change('Delete path',path=>{path.splice(k,1)})}
  this.desk.draw('all');return true
 }
 remove(){
  if(!this.goal||!this.sel.size)return false;const g=this.goal,gone=this.sel;let left=0;for(const [k,part] of g.path.entries())if(part.points.filter((_,i)=>!gone.has(keyOf(k,i))).length>1)left++
  if(!left){if(g.words)return true;this.stop();E.remove(this.app);return true}
  this.change('Delete points',path=>{for(let k=path.length-1;k>=0;k--){path[k].points=path[k].points.filter((_,i)=>!gone.has(keyOf(k,i)));if(path[k].points.length<2)path.splice(k,1)}});if(this.open>=0)this.sel=new Set([keyOf(this.open,(this.goal?.path[this.open]?.points.length||1)-1)]);else this.sel.clear();this.desk.draw('all');return true
 }
 nudge(x,y){const g=this.goal;if(!g||!this.sel.size)return false;const m=invert([g.m[0],g.m[1],g.m[2],g.m[3],0,0]),[u,v]=at(m,x,y);this.change('Move point',path=>{for(const s of this.sel){const [k,i]=s.split(':').map(Number);path[k].points[i][0]+=u;path[k].points[i][1]+=v}},'pointnudge');this.desk.draw('marks');return true}
 turn(){const list=[...this.sel];if(list.length)this.change('Corner or curve',path=>{for(const s of list){const [k,i]=s.split(':').map(Number);turnPoint(path[k],i)}})}
 close(){const g=this.goal;if(!g)return;const k=this.open>=0?this.open:0;this.open=-1;this.change(g.path[k].closed?'Open path':'Close path',path=>{path[k].closed=!path[k].closed})}
 lines(x){
  const g=this.goal,{desk}=this;if(!g)return;const m=mul(desk.matrix,g.m),px=desk.d,path=movePath(g.path,m);x.save();x.strokeStyle=BLUE;x.lineWidth=px*1.25;x.beginPath();trace(x,path);x.stroke()
  if(this.open>=0&&desk.spot&&!desk.act&&!desk.touch){const a=path[this.open]?.points.at(-1),s=at(desk.matrix,...desk.spot);if(a){x.globalAlpha=.6;x.beginPath();x.moveTo(a[0],a[1]);x.bezierCurveTo(a[0]+a[4],a[1]+a[5],s[0],s[1],s[0],s[1]);x.stroke();x.globalAlpha=1}}
  const r=(desk.touch?5.5:3.5)*px;path.forEach((part,k)=>part.points.forEach((p,i)=>{
   const on=this.sel.has(keyOf(k,i));if(on)for(const s of [2,4])if(p[s]||p[s+1]){x.beginPath();x.moveTo(p[0],p[1]);x.lineTo(p[0]+p[s],p[1]+p[s+1]);x.stroke();x.beginPath();x.arc(p[0]+p[s],p[1]+p[s+1],r,0,7);x.fillStyle='#fff';x.fill();x.stroke()}
   x.beginPath();p[6]?x.arc(p[0],p[1],r*1.1,0,7):x.rect(p[0]-r,p[1]-r,r*2,r*2);x.fillStyle=on?BLUE:'#fff';x.fill();x.stroke()
  }));x.restore()
 }
}
// The handles of a bent layer.
export class Bender{
 constructor(desk){this.desk=desk;this.app=desk.app}
 get goal(){const {state}=this.app,l=state.picked.length===1?state.picked[0]:null;if(!l||!C.canBend(l)||E.isLocked(state.design,l))return null;const f=C.bodyOf(this.app,l);return f?.w>0?{l,f}:null}
 spots(){const g=this.goal;if(!g?.l.warp?.points)return [];const m=mul(this.desk.matrix,g.l.m);return g.l.warp.points.map(([u,v],i)=>{const [x,y]=at(m,g.f.x+u*g.f.w,g.f.y+v*g.f.h);return {i,x,y}})}
 down(e,base){
  const {desk,app}=this,g=this.goal
  if(!g){const l=desk.layerAt(...base.p,true);if(l)app.state.choose([l.id]);return}
  if(!g.l.warp?.points){const l=desk.layerAt(...base.p,true);if(l&&l.id!==g.l.id)app.state.choose([l.id]);return}
  const reach=(desk.touch?24:11)*desk.d,h=this.spots().map(s=>({...s,n:far([s.x,s.y],base.to)})).filter(s=>s.n<reach).sort((a,b)=>a.n-b.n)[0],merge=uid(),start=g.l.warp.points,back=invert(g.l.m),spot=p=>{const [x,y]=at(back,...p);return [(x-g.f.x)/g.f.w,(y-g.f.y)/g.f.h]},from=spot(base.p)
  if(!h){const l=desk.layerAt(...base.p,true);if(l&&l.id!==g.l.id)app.state.choose([l.id]);return}
  desk.start({...base,kind:'points',merge,move:(ev,q)=>{desk.act.moved=true;let [u,v]=spot(q);u-=from[0];v-=from[1];if(ev?.shiftKey)Math.abs(u*g.f.w)>Math.abs(v*g.f.h)?v=0:u=0
   const points=start.map((p,i)=>{
    if(i===h.i)return [p[0]+u,p[1]+v];if(start.length===16&&!ev?.altKey){const n=near(h.i,i);if(n)return [p[0]+u*n,p[1]+v*n]}return p
   });C.setWarp(app,{points},merge);desk.draw('marks')}})
 }
 lines(x){
  const g=this.goal,{desk}=this;if(!g)return;const m=mul(desk.matrix,g.l.m),px=desk.d,w=g.l.warp;x.save();x.strokeStyle=BLUE;x.lineWidth=px
  if(w){const n=12,q=gridOf(w,g.f,n),p=(i,j)=>at(m,q[(j*(n+1)+i)*4],q[(j*(n+1)+i)*4+1]);for(let j=0;j<=n;j++){x.globalAlpha=j%4?.25:.9;x.beginPath();for(let i=0;i<=n;i++)x.lineTo(...p(i,j));x.stroke();x.beginPath();for(let i=0;i<=n;i++)x.lineTo(...p(j,i));x.stroke()}}
  x.globalAlpha=1;for(const s of this.spots()){const r=(desk.touch?7:4.5)*px;x.beginPath();x.arc(s.x,s.y,r,0,7);x.fillStyle='#fff';x.fill();x.lineWidth=px*1.5;x.stroke()}x.restore()
 }
}
// A corner of the mesh takes the points next to it along a little.
function near(a,b){const n=Math.hypot(a%4-b%4,(a>>2)-(b>>2));return n===1?.35:0}
