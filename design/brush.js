// The brush. A stroke is a row of dabs along the path of the pointer. The dabs first add up on tiles of their own, and those go
// over the layer once, so a stroke never gets darker than its opacity where it crosses itself.
import {canvasOf,cracks,fractal} from '../mockup/noise.js'
import {gate} from './area.js'
import {copyTile,keyOf,Surface,Tile,TILE,tilesIn} from './surface.js'
import {boxOf,corners,grow,invert,join,meet,mul} from './matrix.js'

// STAK's own brushes. Each is only numbers, and its texture is made by code.
const base={hardness:.9,opacity:1,flow:1,spacing:.08,scatter:0,smooth:.35,pressure:'size',tip:'round',angle:0,round:1,follow:false,vary:0,twist:0,texture:'',bite:.5,scale:1,thin:0}
const own=(id,name,group,more)=>({...base,id,name,group,...more})
export const brushGroups=['Basic','Ink and pencil','Marker and chalk','Spray','Worn','Screen print','Fabric']
export const brushes=[
 own('round','Round','Basic',{hardness:.92}),
 own('soft','Airbrush','Spray',{hardness:0,flow:.16,smooth:.3,pressure:'flow'}),
 own('ink','Ink','Ink and pencil',{hardness:1,spacing:.05,smooth:.65,thin:.55}),
 own('spray','Spray','Spray',{hardness:.6,flow:.7,spacing:.12,scatter:1,smooth:.1,pressure:'flow',tip:'dots'}),
 own('dry','Dry ink','Worn',{hardness:.95,flow:.85,spacing:.05,smooth:.3,tip:'dry',follow:true}),
 own('hard','Hard edge','Basic',{hardness:1,smooth:.2}),
 own('flat','Flat','Basic',{hardness:1,round:.22,angle:-35,spacing:.03}),
 own('pencil','Pencil','Ink and pencil',{hardness:.5,flow:.75,spacing:.06,smooth:.25,texture:'paper',bite:.55,scale:.6,vary:.12}),
 own('nib','Calligraphy nib','Ink and pencil',{hardness:1,round:.14,angle:-45,spacing:.02,smooth:.6}),
 own('marker','Marker','Marker and chalk',{hardness:.95,opacity:.72,round:.55,angle:-20,spacing:.03,pressure:''}),
 own('chalk','Chalk','Marker and chalk',{hardness:.7,flow:.8,spacing:.07,texture:'paper',bite:.78,scale:1.6,vary:.15,twist:1}),
 own('crayon','Crayon','Marker and chalk',{hardness:.85,flow:.6,spacing:.05,texture:'grain',bite:.7,scale:1.4}),
 own('speckle','Speckle','Spray',{hardness:.9,flow:1,spacing:.35,tip:'dots',vary:.5}),
 own('distress','Distressed','Worn',{hardness:.8,flow:.9,spacing:.1,texture:'wear',bite:.72,scale:1.5,vary:.2,twist:1}),
 own('grunge','Grunge','Worn',{tip:'blots',hardness:1,spacing:.3,scatter:.25,vary:.45,twist:1,smooth:.1}),
 own('crack','Cracked','Worn',{hardness:.95,spacing:.06,texture:'cracks',bite:.45,scale:1.2}),
 own('halftone','Halftone','Screen print',{hardness:0,flow:.3,texture:'halftone',bite:1,scale:1,pressure:'flow',smooth:.3}),
 own('screen','Screen print','Screen print',{hardness:.9,texture:'grain',bite:.4,scale:1}),
 own('grain','Grain','Screen print',{hardness:.1,flow:.35,texture:'grain',bite:.95,scale:.8,pressure:'flow'}),
 own('weave','Fabric','Fabric',{hardness:.75,flow:.8,texture:'weave',bite:.7,scale:1}),
 own('fleece','Fleece','Fabric',{tip:'fibers',hardness:1,spacing:.16,scatter:.15,twist:1,vary:.3,flow:.7})
]
export const tipNames={round:'Round',dots:'Drops',dry:'Bristles',blots:'Blots',fibers:'Fibers',image:'Your picture'}
export const textureNames={'':'None',paper:'Paper',grain:'Grain',wear:'Wear',cracks:'Cracks',halftone:'Halftone dots',weave:'Weave'}
// Brushes a designer made. They stay in this browser and can be saved as a file.
const mine=new Map(),pictures=new Map()
export const brushOf=id=>mine.get(id)||brushes.find(b=>b.id===id)||brushes[0]
export function cleanBrush(v){
 const n=(k,a,b)=>typeof v[k]==='number'&&Number.isFinite(v[k])?Math.min(b,Math.max(a,v[k])):base[k],o={id:typeof v.id==='string'?v.id.slice(0,60):'',name:String(v.name||'My brush').slice(0,40),group:'Mine',hardness:n('hardness',0,1),opacity:n('opacity',.01,1),flow:n('flow',.01,1),spacing:n('spacing',.02,2),scatter:n('scatter',0,2),smooth:n('smooth',0,1),angle:n('angle',-180,180),round:n('round',.05,1),vary:n('vary',0,1),twist:n('twist',0,1),bite:n('bite',0,1),scale:n('scale',.25,6),thin:n('thin',0,1),follow:!!v.follow,
  pressure:['size','flow',''].includes(v.pressure)?v.pressure:'size',tip:Object.hasOwn(tipNames,v.tip)?v.tip:'round',texture:Object.hasOwn(textureNames,v.texture)?v.texture:''}
 if(typeof v.image==='string'&&/^data:image\/png;base64,[\w+/=]+$/.test(v.image)&&v.image.length<200000)o.image=v.image;else if(o.tip==='image')o.tip='round';if(typeof v.size==='number')o.size=Math.min(1500,Math.max(1,v.size));return o
}
export async function learn(list){mine.clear();for(const v of list){const b=cleanBrush(v);mine.set(b.id,b);if(b.image&&!pictures.has(b.image)){const i=new Image();i.src=b.image;await i.decode().then(()=>pictures.set(b.image,i)).catch(()=>{})}}}
export const defaultBrush={kind:'round',size:60,...Object.fromEntries(['hardness','opacity','flow','smooth'].map(k=>[k,brushes[0][k]]))}
// ----- Textures lie still on the artboard while the brush moves over them. 0 is where paint sticks first.
const maps=new Map(),SIDE=512
function mapOf(kind,scale){
 const key=kind+scale.toFixed(2);let m=maps.get(key);if(m)return m;m=new Uint8Array(SIDE*SIDE)
 const cells=n=>Math.max(2,Math.round(n/scale))
 if(kind==='halftone'){const n=Math.max(2,Math.round(SIDE/(14*scale)/2)*2),c=Math.PI*2*n/SIDE;for(let y=0;y<SIDE;y++)for(let x=0;x<SIDE;x++)m[y*SIDE+x]=255*(.5-(Math.cos((x+y)*c/2)*Math.cos((x-y)*c/2))/2)}
 else if(kind==='weave'){const n=Math.max(4,Math.round(SIDE/(8*scale)/2)*2);for(let y=0;y<SIDE;y++)for(let x=0;x<SIDE;x++){const u=x*n/SIDE,v=y*n/SIDE,over=(Math.floor(u)+Math.floor(v))%2,p=over?u%1:v%1,q=over?v%1:u%1;m[y*SIDE+x]=255*Math.min(1,.15+.85*Math.abs(p*2-1)**2+.25*Math.abs(q*2-1))}}
 else{const f=kind==='cracks'?cracks(SIDE,cells(9),7):kind==='wear'?fractal(SIDE,cells(20),5,41):kind==='paper'?fractal(SIDE,cells(90),3,17):fractal(SIDE,cells(200),1,29);let a=1/0,b=-1/0;for(const v of f){a=Math.min(a,v);b=Math.max(b,v)}for(let i=0;i<m.length;i++)m[i]=255*(f[i]-a)/(b-a||1)}
 if(kind!=='halftone'&&kind!=='weave'){const seen=new Uint32Array(256);for(const v of m)seen[v]++;let sum=0;const flat=seen.map(n=>{sum+=n;return Math.round((sum-n/2)/m.length*255)});for(let i=0;i<m.length;i++)m[i]=kind==='cracks'?255-flat[m[i]]:flat[m[i]]}
 if(maps.size>24)maps.clear();maps.set(key,m);return m
}
export {mapOf as textureMap,SIDE as textureSide}
// Makes the paper, chalk and other textures while nothing else is going on, so that the first stroke does not have to wait for them.
export function warm(){const list=[...new Map(brushes.filter(b=>b.texture).map(b=>[b.texture+b.scale,b])).values()],later=globalThis.requestIdleCallback||(fn=>setTimeout(()=>fn({timeRemaining:()=>9}),200)),next=()=>{const b=list.shift();if(!b)return;mapOf(b.texture,b.scale);later(next,{timeout:8000})};later(next,{timeout:8000})}
function dice(seed){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
const tips=new Map()
// One dab in one color. It is drawn once and then stamped.
export function tipOf(kind,size,hardness,color,image){
 const d=Math.min(1536,Math.max(3,Math.ceil(size)+2)),key=[kind,d,hardness.toFixed(2),color,image?.length||0].join();let c=tips.get(key);if(c)return c
 c=canvasOf(d);const x=c.getContext('2d'),r=d/2,edge=Math.max(0,Math.min(hardness,1-1.5/r)),g=x.createRadialGradient(r,r,0,r,r,r)
 for(let i=0;i<=8;i++){const t=i/8,a=1-t*t*(3-2*t);g.addColorStop(edge+(1-edge)*t,'rgba(0,0,0,'+a+')')}
 x.fillStyle=g;x.fillRect(0,0,d,d)
 // Dry ink is a row of bristles with room between them. They follow the direction of the hand, which leaves streaks.
 if(kind==='dry'){const random=dice(11);x.clearRect(0,0,d,d);x.strokeStyle='#000';x.lineCap='round';for(let i=0;i<58;i++){const a=random()*Math.PI*2,q=Math.sqrt(random())*r*.95,s=d*(.004+.017*random()**1.6);x.lineWidth=Math.max(1.2,s*2);x.beginPath();x.moveTo(r+Math.cos(a)*q-d*.026,r+Math.sin(a)*q);x.lineTo(r+Math.cos(a)*q+d*.026,r+Math.sin(a)*q);x.stroke()}}
 if(kind==='blots'){const random=dice(5);x.clearRect(0,0,d,d);x.fillStyle='#000';for(let i=0;i<26;i++){const a=random()*Math.PI*2,q=random()**.7*r*.8,s=r*(.04+.3*random()**3);x.beginPath();for(let j=0;j<9;j++){const b=j/9*Math.PI*2,n=s*(.6+.7*random());x.lineTo(r+Math.cos(a)*q+Math.cos(b)*n,r+Math.sin(a)*q+Math.sin(b)*n)}x.fill()}}
 if(kind==='fibers'){const random=dice(9);x.clearRect(0,0,d,d);x.strokeStyle='#000';x.lineCap='round';for(let i=0;i<34;i++){const a=random()*Math.PI*2,q=Math.sqrt(random())*r*.75,b=random()*Math.PI*2,l=r*(.12+.25*random());x.lineWidth=Math.max(.8,d*.008);const px=r+Math.cos(a)*q,py=r+Math.sin(a)*q;x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+Math.cos(b)*l*.6,py+Math.sin(b)*l*.6,px+Math.cos(b+.9)*l,py+Math.sin(b+.9)*l);x.stroke()}}
 const picture=kind==='image'&&pictures.get(image);if(picture){x.clearRect(0,0,d,d);const k=(d-2)/Math.max(picture.naturalWidth,picture.naturalHeight),w=picture.naturalWidth*k,h=picture.naturalHeight*k;x.imageSmoothingQuality='high';x.drawImage(picture,r-w/2,r-h/2,w,h)}
 x.globalCompositeOperation='source-in';x.fillStyle=color;x.fillRect(0,0,d,d)
 if(tips.size>60)tips.clear();tips.set(key,c);return c
}
export class Stroke{
 // `place` leads from the layer to the artboard. Everything outside the artboard stays clean.
 constructor({base,place,brush,color='#000000',erase=false,alphaLock=false,page,seed=1,area=null}){
  Object.assign(this,{base:base||new Surface(),brush:{...brushOf(brush.kind),...brush},color,erase,alphaLock,page,area,gates:new Map()})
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
  if(b.tip==='dots'){for(let i=0;i<7;i++){const a=this.random()*Math.PI*2,r=Math.sqrt(this.random())*size/2;this.stamp(x+Math.cos(a)*r,y+Math.sin(a)*r,Math.max(1,size*(.015+(.05+.12*b.vary)*this.random()**2)),flow*(.4+.6*this.random()),0)}return}
  if(!b.scatter&&!b.vary&&!b.twist)return this.stamp(x,y,size,flow,(b.follow?this.way||0:0)+b.angle*Math.PI/180)
  const a=this.random()*Math.PI*2,n=b.scatter*size*Math.sqrt(this.random());this.stamp(x+Math.cos(a)*n,y+Math.sin(a)*n,Math.max(.7,size*(1-b.vary*this.random())),flow,(b.follow?this.way||0:0)+b.angle*Math.PI/180+b.twist*(this.random()-.5)*Math.PI*2)
 }
 stamp(x,y,size,flow,turn){
  const r=size/2+1,box={x:x-r,y:y-r,w:r*2,h:r*2};if(!meet(box,{x:0,y:0,w:this.page.w,h:this.page.h}))return
  this.dirty=join(this.dirty,box)
  const tip=tipOf(this.brush.tip,size,this.brush.hardness,this.erase?'#000000':this.color,this.brush.image),k=size/(tip.width-2),c=Math.cos(turn)*k,s=Math.sin(turn)*k,n=this.brush.round,m=mul(this.into,[c,s,-s*n,c*n,x,y])
  for(const [tx,ty] of tilesIn(boxOf(corners(this.into,box)))){
   const key=keyOf(tx,ty);let t=this.buffers.get(key)
   // An eraser has nothing to do where nothing is painted, and neither has a layer that keeps its transparency.
   if(!t){if((this.erase||this.alphaLock)&&!this.base.tiles.has(key))continue
    const canvas=canvasOf(TILE),ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.beginPath();this.edge.forEach(([px,py])=>ctx.lineTo(px-tx*TILE,py-ty*TILE));ctx.closePath();if(!this.inside(tx,ty))ctx.clip();this.buffers.set(key,t={canvas,ctx,x:tx,y:ty})}
   t.ctx.globalAlpha=Math.min(1,flow);t.ctx.setTransform(m[0],m[1],m[2],m[3],m[4]-tx*TILE,m[5]-ty*TILE);t.ctx.drawImage(tip,-tip.width/2,-tip.height/2);this.touched.add(key)
  }
 }
 mark(box){this.dirty=join(this.dirty,box)}
 // The part of the selection that lies on one tile, and a dab without color.
 gateAt(tx,ty){const key=keyOf(tx,ty);let g=this.gates.get(key);if(!g)this.gates.set(key,g=gate(this.area,this.into,tx,ty));return g}
 dabOf(d){return tipOf('round',d-2,this.brush.hardness,'#000000')}
 inside(tx,ty){const back=invert(this.into),b=boxOf(corners(back,{x:tx*TILE,y:ty*TILE,w:TILE,h:TILE}));return b.x>=0&&b.y>=0&&b.x+b.w<=this.page.w&&b.y+b.h<=this.page.h}
 // Puts what was added since the last time over the layer.
 press(){
  for(const key of this.touched){
   const b=this.buffers.get(key);let t=this.surface.tiles.get(key);const old=this.base.tiles.get(key)
   if(!t||t===old){t=new Tile(copyTile(old));this.surface.tiles.set(key,t)}else{const x=t.canvas.getContext('2d');x.globalCompositeOperation='copy';x.globalAlpha=1;if(old)x.drawImage(old.pixels,0,0);else x.clearRect(0,0,TILE,TILE)}
   t.small=[];const x=t.canvas.getContext('2d');x.globalAlpha=this.brush.opacity;x.globalCompositeOperation=this.erase?'destination-out':this.alphaLock?'source-atop':'source-over';x.drawImage(this.held(key,b),0,0);x.globalAlpha=1;x.globalCompositeOperation='source-over'
  }
  if(this.touched.size)this.surface.known=this.surface.exact=null
  this.touched.clear()
 }
 // With a selection, only what lies in it gets through.
 held(key,b){
  if(!this.area&&!this.brush.texture)return b.canvas
  const c=this.spare||=canvasOf(TILE),x=c.getContext('2d',{willReadFrequently:true});x.globalCompositeOperation='copy';x.drawImage(b.canvas,0,0)
  if(this.brush.texture)this.bite(x,b)
  if(this.area){const g=this.gateAt(b.x,b.y);x.globalCompositeOperation='destination-in';x.drawImage(g,0,0)}return c
 }
 // Paint sticks to the high spots of the texture first. More paint fills the low ones.
 bite(x,b){
  const {texture,bite,scale}=this.brush,m=mapOf(texture,scale),i=x.getImageData(0,0,TILE,TILE),p=i.data,ox=((b.x*TILE)%SIDE+SIDE)%SIDE,oy=((b.y*TILE)%SIDE+SIDE)%SIDE,halves=texture==='halftone',soft=halves?26:44,pull=halves?1:1/(1-bite*.65)
  for(let y=0,o=3;y<TILE;y++){const row=((oy+y)%SIDE)*SIDE;for(let u=0;u<TILE;u++,o+=4){const a=p[o];if(!a)continue;const t=m[row+(ox+u)%SIDE]*pull,v=(a-t)/soft;p[o]=v<=0?0:v>=1?(halves?255:a):v*(halves?255:a)}}x.putImageData(i,0,0)
 }
 // The part of the artboard that changed since the last look.
 changed(){const d=this.dirty;this.dirty=null;return d&&grow(d,2)}
 finish(){for(const key of this.buffers.keys()){const t=this.surface.tiles.get(key);if(t&&t.empty)this.surface.tiles.delete(key)}this.buffers.clear();this.gates.clear();this.surface.known=this.surface.exact=null;return this.surface}
 get used(){return this.buffers.size>0}
}

// A line drawn with a brush, for buttons and lists.
const strips=new Map()
// Samples are drawn one after the other when the page is free, so opening the brush panel never waits for all of them.
const sketch=(brush,w,h,color)=>{const c=canvasOf(w,h),size=brush.tip==='dots'||brush.tip==='blots'?h*.7:h*.42,s=new Stroke({place:[1,0,0,1,0,0],brush:{...brush,kind:brush.id||brush.kind,size,smooth:0},color,page:{w,h},seed:7}),pts=[];for(let i=0;i<=40;i++){const t=i/40;pts.push({x:w*(.12+.76*t),y:h*(.5+.16*Math.sin(t*6.5)),p:.35+.65*Math.sin(Math.PI*t)})}s.add(pts,true);s.finish().lay(c.getContext('2d'),{x:0,y:0,w,h},0);return c}
const wanted=new Map();let drawing=false
function sketches(){drawing=false;const [key,job]=wanted.entries().next().value||[];if(!key)return;wanted.delete(key);if(job.to.some(o=>o.isConnected)){const c=sketch(...job.of);if(strips.size>150)strips.clear();strips.set(key,c);for(const o of job.to)o.getContext('2d').drawImage(c,0,0)}if(wanted.size){drawing=true;setTimeout(sketches,4)}}
export function strip(brush,w=128,h=48,color='#f5f5f7'){
 const key=JSON.stringify([brush,w,h,color]),c=strips.get(key),o=canvasOf(w,h);if(c){o.getContext('2d').drawImage(c,0,0);return o}
 const job=wanted.get(key);if(job)job.to.push(o);else wanted.set(key,{of:[brush,w,h,color],to:[o]});if(!drawing){drawing=true;setTimeout(sketches,30)}return o
}
