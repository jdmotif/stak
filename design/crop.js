// Crop: a frame on the layer with handles. The part outside is hidden by a mask, so the picture itself stays whole.
import {uid} from '../mockup-core.mjs'
import {designLimits} from '../design-core.mjs'
import * as A from './area.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {frameOf} from './painter.js'
import {at,boxOf,corners,invert,mul,still} from './matrix.js'

const spots=[[0,0],[.5,0],[1,0],[1,.5],[1,1],[.5,1],[0,1],[0,.5]]
export class Cropper{
 constructor(desk){this.desk=desk;this.app=desk.app;this.square=false}
 get goal(){const {state}=this.app,l=state.picked.length===1?state.picked[0]:null;if(!l?.m||l.type==='fill'||E.isLocked(state.design,l))return null;const f=frameOf(l,this.app.sources,state.project.art);return f?.w>0?{l,f}:null}
 // What is kept, along the sides of the layer. A crop that was made before is the start of the next one.
 get box(){
  const g=this.goal;if(!g)return null;if(this.own?.id===g.l.id)return this.own.box;const m=g.l.mask
  if(m?.kind==='path'&&m.path?.length===1&&m.path[0].points.length===4){const b=boxOf(m.path[0].points.map(p=>at(mul(invert(g.l.m),m.m),p[0],p[1])));return {x:b.x,y:b.y,w:b.w,h:b.h}}
  return {x:g.f.x,y:g.f.y,w:g.f.w,h:g.f.h}
 }
 set box(b){this.own={id:this.goal.l.id,box:b};this.app.space.refresh();this.desk.draw('marks')}
 grips(){const g=this.goal,b=this.box,m=g&&mul(this.desk.matrix,g.l.m);return g?spots.map(([u,v],i)=>{const [x,y]=at(m,b.x+b.w*u,b.y+b.h*v);return {i,u,v,x,y}}):[]}
 down(e,base){
  const {desk,app}=this,g=this.goal,pick=()=>{const l=desk.layerAt(...base.p,true);if(l&&l.id!==g?.l.id){this.own=null;app.state.choose([l.id])}}
  if(!g)return pick();const reach=(desk.touch?26:12)*desk.d,h=this.grips().map(s=>({...s,n:Math.hypot(s.x-base.to[0],s.y-base.to[1])})).filter(s=>s.n<reach).sort((a,b)=>a.n-b.n)[0],back=invert(g.l.m),b={...this.box},from=at(back,...base.p),{f}=g
  if(!h&&(from[0]<b.x||from[1]<b.y||from[0]>b.x+b.w||from[1]>b.y+b.h))return pick()
  desk.start({...base,kind:'points',move:(ev,q)=>{
   desk.act.moved=true;const [x,y]=at(back,...q),dx=x-from[0],dy=y-from[1],lim=(v,a,z)=>Math.min(z,Math.max(a,v))
   if(!h)return this.box={...b,x:lim(b.x+dx,f.x,f.x+f.w-b.w),y:lim(b.y+dy,f.y,f.y+f.h-b.h)}
   let x0=b.x,y0=b.y,x1=b.x+b.w,y1=b.y+b.h;const least=Math.max(1,Math.min(f.w,f.h)*.01);if(h.u===0)x0=lim(x0+dx,f.x,x1-least);if(h.u===1)x1=lim(x1+dx,x0+least,f.x+f.w);if(h.v===0)y0=lim(y0+dy,f.y,y1-least);if(h.v===1)y1=lim(y1+dy,y0+least,f.y+f.h)
   if((this.square||ev?.shiftKey)&&h.u!==.5&&h.v!==.5){const s=Math.min(x1-x0,y1-y0);if(h.u===0)x0=x1-s;else x1=x0+s;if(h.v===0)y0=y1-s;else y1=y0+s}
   this.box={x:x0,y:y0,w:x1-x0,h:y1-y0}
  }})
 }
 lines(x){
  const g=this.goal,{desk}=this;if(!g)return;const m=mul(desk.matrix,g.l.m),px=desk.d,b=this.box,out=corners(m,g.f),c=corners(m,b),line=(p,q)=>{x.beginPath();x.moveTo(...p);x.lineTo(...q);x.stroke()}
  x.save();x.fillStyle='#101113b0';x.beginPath();out.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();c.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));x.closePath();x.fill('evenodd')
  x.strokeStyle='#ffffff90';x.lineWidth=px;for(const k of [1/3,2/3]){line(at(m,b.x+b.w*k,b.y),at(m,b.x+b.w*k,b.y+b.h));line(at(m,b.x,b.y+b.h*k),at(m,b.x+b.w,b.y+b.h*k))}
  x.strokeStyle='#fff';x.lineWidth=px*1.5;x.beginPath();c.forEach(p=>x.lineTo(...p));x.closePath();x.stroke();x.strokeStyle='#2f93ff';x.fillStyle='#fff';for(const s of this.grips()){const r=(desk.touch?7:5)*px;x.beginPath();x.rect(s.x-r,s.y-r,r*2,r*2);x.fill();x.stroke()}x.restore()
 }
 reset(){this.own=null;this.desk.draw('marks')}
 whole(){const g=this.goal;if(g)this.box={x:g.f.x,y:g.f.y,w:g.f.w,h:g.f.h}}
 async apply(){
  const g=this.goal,{app}=this,b=this.box;if(!g)return;const {state}=app,path=[{closed:true,points:corners(g.l.m,b).map(p=>[...p,0,0,0,0])}],full=Math.abs(b.w-g.f.w)<.5&&Math.abs(b.h-g.f.h)<.5,old=g.l.mask,mine=old?.kind==='path'&&old.path?.length===1&&old.path[0].points.length===4
  if(old&&!mine){
   await app.sources.all([state.design]);const both=A.combine(A.ofMask(app.painter,state.design,g.l),A.draw(state.design,boxOf(path[0].points),x=>{A.traceInto(x,path);x.fill()}),'meet')
   E.edit(app,'Crop',(d,p)=>{d.layers.find(l=>l.id===g.l.id).mask={kind:'paint',show:true,m:still,art:C.record(app,p,both,'Mask'),density:1,feather:0,on:true,linked:true};E.sweep(p)})
  }else E.edit(app,'Crop',d=>{const l=d.layers.find(x=>x.id===g.l.id);if(full)delete l.mask;else l.mask={kind:'path',show:true,m:still,path,density:1,feather:0,on:true,linked:true}})
  this.own=null;app.space.use('select');if(!full)app.tell('Cropped. The rest is only hidden: choose Crop again to change it.')
 }
}
