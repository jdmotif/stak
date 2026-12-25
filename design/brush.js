// The brush. A stroke is a row of dabs along the path of the pointer. The dabs first add up on tiles of their own, and those go
// over the layer once, so a stroke never gets darker than its opacity where it crosses itself.
import {canvasOf} from '../mockup/noise.js'
import {copyTile,keyOf,Surface,Tile,TILE,tilesIn} from './surface.js'
import {boxOf,corners,grow,invert,join,meet,mul} from './matrix.js'

// STAK's own brushes. Each is only numbers, and its texture is made by code.
export const brushes=[
 {id:'round',name:'Round',hardness:.92,opacity:1,flow:1,spacing:.08,scatter:0,smooth:.35,pressure:'size',tip:'round'},
 {id:'soft',name:'Airbrush',hardness:0,opacity:1,flow:.16,spacing:.08,scatter:0,smooth:.3,pressure:'flow',tip:'round'},
 {id:'ink',name:'Ink',hardness:1,opacity:1,flow:1,spacing:.05,scatter:0,smooth:.65,pressure:'size',tip:'round',thin:.55},
 {id:'spray',name:'Spray',hardness:.6,opacity:1,flow:.7,spacing:.12,scatter:1,smooth:.1,pressure:'flow',tip:'dots'},
 {id:'dry',name:'Dry ink',hardness:.95,opacity:1,flow:.85,spacing:.05,scatter:0,smooth:.3,pressure:'size',tip:'dry'}
]
export const defaultBrush={kind:'round',size:60,...Object.fromEntries(['hardness','opacity','flow','smooth'].map(k=>[k,brushes[0][k]]))}
function dice(seed){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const tips=new Map()
// One dab in one color. It is drawn once and then stamped.
export function tipOf(kind,size,hardness,color){
 const d=Math.min(1536,Math.max(3,Math.ceil(size)+2)),key=[kind,d,hardness.toFixed(2),color].join();let c=tips.get(key);if(c)return c
 c=canvasOf(d);const x=c.getContext('2d'),r=d/2,edge=Math.max(0,Math.min(hardness,1-1.5/r)),g=x.createRadialGradient(r,r,0,r,r,r)
 for(let i=0;i<=8;i++){const t=i/8,a=1-t*t*(3-2*t);g.addColorStop(edge+(1-edge)*t,'rgba(0,0,0,'+a+')')}
 x.fillStyle=g;x.fillRect(0,0,d,d)
 // Dry ink is a row of bristles with room between them. They follow the direction of the hand, which leaves streaks.
 if(kind==='dry'){const random=dice(11);x.clearRect(0,0,d,d);x.strokeStyle='#000';x.lineCap='round';for(let i=0;i<58;i++){const a=random()*Math.PI*2,q=Math.sqrt(random())*r*.95,s=d*(.004+.017*random()**1.6);x.lineWidth=Math.max(1.2,s*2);x.beginPath();x.moveTo(r+Math.cos(a)*q-d*.026,r+Math.sin(a)*q);x.lineTo(r+Math.cos(a)*q+d*.026,r+Math.sin(a)*q);x.stroke()}}
 x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,d,d)
 if(tips.size>60)tips.clear();tips.set(key,c);return c
}
export class Stroke{
 // `place` leads from the layer to the artboard. Everything outside the artboard stays clean.
 constructor({base,place,brush,color='#000000',erase=false,alphaLock=false,page,seed=1}){
  Object.assign(this,{base:base||new Surface(),brush:{...brushes.find(b=>b.id===brush.kind),...brush},color,erase,alphaLock,page})
  this.into=invert(place);this.surface=new Surface(new Map(this.base.tiles));this.buffers=new Map();this.touched=new Set();this.random=dice(seed);this.last=null;this.left=0;this.spot=null;this.dirty=null
  // The page as the layer sees it, for clipping when a layer is moved or turned.
  this.edge=corners(this.into,{x:0,y:0,w:page.w,h:page.h})
 }
 // Points come in artboard pixels with the pen's pressure. The line follows the pointer a little behind when smoothing is on.
 add(points,end=false){
  for(const p of points){
   if(!this.spot){this.spot={...p};this.dab(p.x,p.y,p.p);this.last={...p};continue}
   const k=1-this.brush.smooth*.88,to={x:this.spot.x+(p.x-this.spot.x)*k,y:this.spot.y+(p.y-this.spot.y)*k,p:this.spot.p+(p.p-this.spot.p)*Math.max(.35,k)}
   const mid={x:(this.spot.x+to.x)/2,y:(this.spot.y+to.y)/2,p:(this.spot.p+to.p)/2};this.curve(this.last,this.spot,mid);this.last=mid;this.spot=to
  }
  if(end&&points.length&&this.spot){const p=points.at(-1);this.curve(this.last,this.spot,{...p,p:this.spot.p});this.last={...p,p:this.spot.p}}
  this.press()
 }
 // From a to c, bending towards b. Dabs keep the same distance however fast the pointer went.
 curve(a,b,c){
  const long=Math.hypot(b.x-a.x,b.y-a.y)+Math.hypot(c.x-b.x,c.y-b.y);if(long<.01)return
  const n=Math.max(2,Math.ceil(long/3));let from=a
  for(let i=1;i<=n;i++){
   const t=i/n,u=1-t,to={x:u*u*a.x+2*u*t*b.x+t*t*c.x,y:u*u*a.y+2*u*t*b.y+t*t*c.y,p:u*u*a.p+2*u*t*b.p+t*t*c.p},d=Math.hypot(to.x-from.x,to.y-from.y)
   if(d>.3){const w=Math.atan2(to.y-from.y,to.x-from.x),turn=Math.atan2(Math.sin(w-(this.way??w)),Math.cos(w-(this.way??w)));this.way=(this.way??w)+turn*Math.min(1,d/(this.brush.size*.35+1))}
   // Ink runs thinner when the hand is fast.
   this.speed=(this.speed??0)*.92+long*.08
   let gone=this.left;const step=()=>Math.max(.6,this.sizeAt(from.p)*this.brush.spacing)
   while(gone<=d){const q=d?gone/d:0;this.dab(from.x+(to.x-from.x)*q,from.y+(to.y-from.y)*q,from.p+(to.p-from.p)*q);gone+=step()}
   this.left=gone-d;from=to
  }
 }
 sizeAt(p){const b=this.brush;let s=b.size;if(b.pressure==='size')s*=.12+.88*p;if(b.thin)s*=1-b.thin*Math.min(1,(this.speed||0)/(b.size*1.6+20));return Math.max(.7,s)}
 dab(x,y,p){
  const b=this.brush,size=this.sizeAt(p),flow=b.pressure==='flow'?b.flow*p:b.flow
  if(b.tip==='dots'){for(let i=0;i<7;i++){const a=this.random()*Math.PI*2,r=Math.sqrt(this.random())*size/2;this.stamp(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(1,size*(.015+.05*this.random()**2)),flow*(.4+.6*this.random()),0)}return}
  this.stamp(x,y,size,flow,b.tip==='dry'?this.way||0:0)
 }
 stamp(x,y,size,flow,turn){
  const r=size/2+1,box={x:x-r,y:y-r,w:r*2,h:r*2};if(!meet(box,{x:0,y:0,w:this.page.w,h:this.page.h}))return
  this.dirty=join(this.dirty,box)
  const tip=tipOf(this.brush.tip,size,this.brush.hardness,this.erase?'#000000':this.color),k=size/(tip.width-2),c=Math.cos(turn)*k,s=Math.sin(turn)*k,m=mul(this.into,[c,s,-s,c,x,y])
  for(const [tx,ty] of tilesIn(boxOf(corners(this.into,box)))){
   const key=keyOf(tx,ty);let t=this.buffers.get(key)
   // An eraser has nothing to do where nothing is painted, and neither has a layer that keeps its transparency.
   if(!t){if((this.erase||this.alphaLock)&&!this.base.tiles.has(key))continue
    const canvas=canvasOf(TILE),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.beginPath();this.edge.forEach(([px,py])=>ctx.lineTo(px-tx*TILE,py-ty*TILE));ctx.closePath();if(!this.inside(tx,ty))ctx.clip();this.buffers.set(key,t={canvas,ctx,x:tx,y:ty})}
   t.ctx.globalAlpha=Math.min(1,flow);t.ctx.setTransform(m[0],m[1],m[2],m[3],m[4]-tx*TILE,m[5]-ty*TILE);t.ctx.drawImage(tip,-tip.width/2,-tip.height/2);this.touched.add(key)
  }
 }
 inside(tx,ty){const back=invert(this.into),b=boxOf(corners(back,{x:tx*TILE,y:ty*TILE,w:TILE,h:TILE}));return b.x>=0&&b.y>=0&&b.x+b.w<=this.page.w&&b.y+b.h<=this.page.h}
 // Puts what was added since the last time over the layer.
 press(){
  for(const key of this.touched){
   const b=this.buffers.get(key);let t=this.surface.tiles.get(key);const old=this.base.tiles.get(key)
   if(!t||t===old){t=new Tile(copyTile(old));this.surface.tiles.set(key,t)}else{const x=t.canvas.getContext('2d');x.globalCompositeOperation='copy';x.globalAlpha=1;if(old)x.drawImage(old.pixels,0,0);else x.clearRect(0,0,TILE,TILE)}
   t.small=[];const x=t.canvas.getContext('2d');x.globalAlpha=this.brush.opacity;x.globalCompositeOperation=this.erase?'destination-out':this.alphaLock?'source-atop':'source-over';x.drawImage(b.canvas,0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over'
  }
  if(this.touched.size)this.surface.known=this.surface.exact=null
  this.touched.clear()
 }
 // The part of the artboard that changed since the last look.
 changed(){const d=this.dirty;this.dirty=null;return d&&grow(d,2)}
 finish(){for(const key of this.buffers.keys()){const t=this.surface.tiles.get(key);if(t&&t.empty)this.surface.tiles.delete(key)}this.buffers.clear();this.surface.known=this.surface.exact=null;return this.surface}
 get used(){return this.buffers.size>0}
}
