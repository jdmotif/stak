// The drawing table: shows the open artboard and handles every pointer on it.
// Three sheets lie on top of each other: the table with its checkered paper, the artwork, and the lines of the selection.
import {uid} from '../mockup-core.mjs'
import {layout,textSize} from '../mockup/type.js'
import {canvasOf} from '../mockup/noise.js'
import {Stroke,brushOf} from './brush.js'
import {Retouch,retouchKinds} from './retouch.js'
import {Surface,TILE} from './surface.js'
import {frameOf} from './painter.js'
import * as A from './area.js'
import * as C from './craft.js'
import {areaLines,between,distances,printArea} from './arrange.js'
import {drawing,palm,penFound,penOf,pressed} from './pen.js'
import {words} from './touch.js'
import * as E from './edit.js'
import {eraseChoice} from './handy.js'
import {artMenu} from './quick.js'
import {Cropper} from './crop.js'
import {grid,rulers} from './ruler.js'
import {printOf} from './check.js'
import {Pen,Bender} from './points.js'
import {around,at,boxOf,corners,grow,invert,join,meet,move,mul,read,rotate,scale,still} from './matrix.js'
import {maskSheet} from './masks.js'

const BLUE='#2f93ff',HANDLES=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]],clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const turns=['ew-resize','nwse-resize','ns-resize','nesw-resize']
const cursors={select:'default',brush:'none',eraser:'none',text:'text',shape:'crosshair',pick:'crosshair',hand:'grab',zoom:'zoom-in',area:'crosshair',pen:'crosshair',bend:'default',bucket:'crosshair',measure:'crosshair',retouch:'none',crop:'default'}
export class Desk{
 constructor(app,root){
  Object.assign(this,{app,root,views:new Map(),pointers:new Map(),guides:[],need:{},spot:null,held:'',d:1,w:0,h:0})
  const make=(name,rest={})=>{const c=document.createElement('canvas');c.className=name;for(const k in rest)c.setAttribute(k,rest[k]);root.append(c);return c}
  this.table=make('table',{'aria-hidden':'true'});this.art=make('art',{'aria-hidden':'true'});this.marks=make('marks',{id:'marks',tabindex:'0',role:'application','aria-label':'Artboard. Choose a tool, or use the arrow keys to move the selected layer.'})
  this.words=document.createElement('textarea');Object.assign(this.words,{id:'words',hidden:true,spellcheck:false,maxLength:2000});this.words.setAttribute('aria-label','Text on the artboard');root.append(this.words)
  this.pen=new Pen(this);this.bender=new Bender(this);this.cropper=new Cropper(this);this.poly=null;this.march=0
  setInterval(()=>{if(this.app.state.area&&!document.hidden&&this.w&&!this.act&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&this.app.space.on!=='mockup'){this.march=(this.march+1)%8;this.draw('marks')}},140)
  new ResizeObserver(()=>this.fit()).observe(root)
  const m=this.marks;m.addEventListener('pointerdown',e=>this.down(e));m.addEventListener('pointermove',e=>this.move(e));for(const n of ['pointerup','pointercancel'])m.addEventListener(n,e=>this.up(e,n==='pointercancel'))
  m.addEventListener('pointerleave',()=>{if(!this.act){this.spot=null;this.draw('marks');this.app.space.foot()}});m.addEventListener('dblclick',e=>this.double(e));m.addEventListener('contextmenu',e=>e.preventDefault());m.addEventListener('wheel',e=>this.wheel(e),{passive:false})
  this.words.addEventListener('input',()=>this.typed());this.words.addEventListener('blur',()=>this.endText());this.words.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'||e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();this.endText();m.focus({preventScroll:true})}})
 }
 get design(){return this.app.state.design}
 get tool(){return this.held||this.app.space.tool}
 get busy(){return !!this.act&&this.act.kind!=='pan'}
 // ----- Where the artboard is on the screen. `k` is screen pixels per artboard pixel, `x` and `y` the artboard point in the middle.
 get view(){const d=this.design;if(!d)return null;let v=this.views.get(d.id);if(!v||v.fit&&(v.w!==this.w||v.h!==this.h||v.dw!==d.w||v.dh!==d.h))this.views.set(d.id,v=this.whole());return v}
 whole(){const d=this.design,room=Math.min(56*this.d,this.w*.08,this.h*.1);return {k:Math.max(.01,Math.min((this.w-room*2)/d.w,(this.h-room*2)/d.h)),x:d.w/2,y:d.h/2,fit:true,w:this.w,h:this.h,dw:d.w,dh:d.h}}
 get matrix(){const v=this.view;return [v.k,0,0,v.k,this.w/2-v.x*v.k,this.h/2-v.y*v.k]}
 fit(){
  const r=this.root.getBoundingClientRect();if(!r.width||!r.height)return
  this.d=Math.min(2.5,devicePixelRatio||1);this.w=Math.round(r.width*this.d);this.h=Math.round(r.height*this.d);for(const c of [this.table,this.art,this.marks]){c.width=this.w;c.height=this.h}
  this.draw('all');this.app.space.foot()
 }
 set(v){const d=this.design;if(!d)return;this.views.set(d.id,{k:clamp(v.k,.01,64),x:clamp(v.x,-d.w*.5,d.w*1.5),y:clamp(v.y,-d.h*.5,d.h*1.5)});this.draw('all');this.app.space.foot()}
 zoom(f,px=this.w/2,py=this.h/2){const v=this.view;if(!v)return;const k=clamp(v.k*f,.01,64),[x,y]=at(invert(this.matrix),px,py);this.set({k,x:x-(px-this.w/2)/k,y:y-(py-this.h/2)/k})}
 real(){const v=this.view;if(v)this.set({...v,k:1,fit:false})}
 reset(){const d=this.design;if(!d)return;this.views.delete(d.id);this.draw('all');this.app.space.foot()}
 toward(ids){const b=E.boundsOf(this.app,this.design,ids);if(b&&b.w&&b.h)this.set({k:Math.min(this.w*.7/b.w,this.h*.7/b.h,8),x:b.x+b.w/2,y:b.y+b.h/2})}
 pan(dx,dy){const v=this.view;if(v)this.set({k:v.k,x:v.x-dx/v.k,y:v.y-dy/v.k})}
 wheel(e){e.preventDefault();if(this.act)return;const [x,y]=this.at(e);if(e.ctrlKey||e.metaKey||e.altKey||!e.deltaX&&Math.abs(e.deltaY)>=50&&!e.shiftKey)this.zoom(Math.exp(-clamp(e.deltaY,-120,120)*(e.ctrlKey&&Math.abs(e.deltaY)<50?.01:.0018)),x,y);else this.pan(-(e.shiftKey?e.deltaY:e.deltaX)*this.d,e.shiftKey?0:-e.deltaY*this.d)}
 tryOn(ids,change){this.tried=ids&&{ids,change};this.draw('all')}
 // ----- Drawing. Everything waits for the next frame, and while painting only the painted part is redrawn.
 draw(what,box){
  if(what==='all')this.need={table:true,art:true,marks:true};else if(box){this.need.box=join(this.need.box,box)}else this.need[what]=true
  this.wait||=requestAnimationFrame(()=>{this.wait=0;this.render()})
 }
 render(){
  if(!this.w||!this.root.clientWidth)return
  const n=this.need;this.need={};let d=this.design
  // A look that is only tried on: it shows here and nowhere else, and no step is added.
  if(this.tried&&d){const {ids,change}=this.tried;d={...d,layers:d.layers.map(l=>ids.includes(l.id)?change(l):l)}}
  if(n.table)this.paper()
  if(!d){this.art.getContext('2d').clearRect(0,0,this.w,this.h);this.marks.getContext('2d').clearRect(0,0,this.w,this.h);return}
  if(n.art||n.box){
   const x=this.art.getContext('2d'),m=this.matrix;let clip=null
   if(!n.art){const b=boxOf(corners(m,n.box));clip={x:Math.floor(b.x)-2,y:Math.floor(b.y)-2,w:Math.ceil(b.w)+5,h:Math.ceil(b.h)+5}}
   x.setTransform(...still);clip?x.clearRect(clip.x,clip.y,clip.w,clip.h):x.clearRect(0,0,this.w,this.h);const {solo}=this.app.state.ui;this.app.painter.draw(x,d,m,{clip,...(solo&&{only:new Set(solo.flatMap(id=>E.below(d,id)))})})
   if(this.view.k>=12)this.pixels(x,clip)
  }
  if(n.marks||n.art)this.lines()
  if(!this.words.hidden)this.placeWords()
 }
 paper(){
  const x=this.table.getContext('2d');x.setTransform(...still);x.fillStyle='#17191c';x.fillRect(0,0,this.w,this.h);const d=this.design;if(!d)return
  const b=boxOf(corners(this.matrix,{x:0,y:0,w:d.w,h:d.h}))
  if(!this.checks){const s=8,c=canvasOf(s*2),t=c.getContext('2d');t.fillStyle='#3a3d43';t.fillRect(0,0,s*2,s*2);t.fillStyle='#4a4e55';t.fillRect(0,0,s,s);t.fillRect(s,s,s,s);this.checks=x.createPattern(c,'repeat')}
  x.fillStyle=this.app.under||this.checks;this.checks.setTransform(new DOMMatrix([this.d,0,0,this.d,b.x,b.y]));x.fillRect(b.x,b.y,b.w,b.h);x.strokeStyle='#5b616b';x.lineWidth=this.d;x.strokeRect(b.x-this.d/2,b.y-this.d/2,b.w+this.d,b.h+this.d)
 }
 // Close up, thin lines show where each pixel ends.
 pixels(x,clip){
  const m=this.matrix,k=m[0],d=this.design,a=clip||{x:0,y:0,w:this.w,h:this.h},x0=Math.max(0,Math.floor((a.x-m[4])/k)),x1=Math.min(d.w,Math.ceil((a.x+a.w-m[4])/k)),y0=Math.max(0,Math.floor((a.y-m[5])/k)),y1=Math.min(d.h,Math.ceil((a.y+a.h-m[5])/k))
  x.save();x.setTransform(...still);x.beginPath();x.rect(a.x,a.y,a.w,a.h);x.clip();x.fillStyle='#80808038';for(let i=x0;i<=x1;i++)x.fillRect(Math.round(m[4]+i*k),m[5]+y0*k,1,(y1-y0)*k);for(let i=y0;i<=y1;i++)x.fillRect(m[4]+x0*k,Math.round(m[5]+i*k),(x1-x0)*k,1);x.restore()
 }
 // The frame of the selection: along the layer when there is one, square to the artboard when there are more.
 frame(){
  const {app}=this,d=this.design,all=E.leaves(d,app.state.pick).filter(l=>l.m);if(!all.length)return null
  if(all.length===1){const l=all[0],f=frameOf(l,app.sources,app.state.project.art);return f?.w?{m:l.m,...f,one:l}:null}
  const b=E.boundsOf(app,d,app.state.pick);return b&&b.w&&{m:still,...b}
 }
 free(){const d=this.design,all=E.leaves(d,this.app.state.pick);return all.length>0&&all.every(l=>!E.isLocked(d,l)&&!l.fixed)}
 grips(f){
  const s=mul(this.matrix,f.m),out=HANDLES.map(([i,j])=>{const [x,y]=at(s,f.x+f.w*(i+1)/2,f.y+f.h*(j+1)/2);return {i,j,x,y}}),[t,b]=[out[1],out[5]],long=Math.hypot(t.x-b.x,t.y-b.y)||1,lift=(this.touch?34:24)*this.d
  // Small layers get only corner handles, so the layer itself can still be grabbed.
  const [l,r]=[out[7],out[3]],wide=Math.hypot(l.x-r.x,l.y-r.y),list=out.filter(h=>h.i&&h.j||(h.i?long:wide)>44*this.d);list.push({turn:true,x:t.x+(t.x-b.x)/long*lift,y:t.y+(t.y-b.y)/long*lift});return list
 }
 lines(){
  const x=this.marks.getContext('2d'),{app}=this,d=this.design,m=this.matrix,px=this.d;x.setTransform(...still);x.clearRect(0,0,this.w,this.h);x.lineWidth=px*1.25;if(app.maskView)maskSheet(this,x);x.strokeStyle=BLUE
  const path=pts=>{x.beginPath();pts.forEach(p=>x.lineTo(...p));x.closePath();x.stroke()},hot=this.hover&&d.layers.find(l=>l.id===this.hover)
  if(hot&&!app.state.pick.includes(hot.id)&&!this.act)for(const l of E.leaves(d,[hot.id])){const c=E.cornersOf(app,l);if(c.length)path(c.map(p=>at(m,...p)))}
  if(app.state.pick.length&&['select','text','shape','area'].includes(this.tool)){
   const f=this.frame()
   if(f){
    const all=E.leaves(d,app.state.pick);if(!f.one)for(const l of all){x.globalAlpha=.45;const c=E.cornersOf(app,l);if(c.length)path(c.map(p=>at(m,...p)))}x.globalAlpha=1;path(corners(mul(m,f.m),f))
    if(this.tool!=='area'&&this.free()&&this.words.hidden){const g=this.grips(f),r=g.at(-1),top=corners(mul(m,f.m),f);x.beginPath();x.moveTo((top[0][0]+top[1][0])/2,(top[0][1]+top[1][1])/2);x.lineTo(r.x,r.y);x.stroke();x.fillStyle='#fff';for(const h of g){const s=(this.touch?6:4)*px;x.beginPath();h.turn?x.arc(h.x,h.y,s*1.2,0,7):x.rect(h.x-s,h.y-s,s*2,s*2);x.fill();x.stroke()}}
   }
  }
  if(app.space.set.grid)grid(x,this);app.space.near?.()
  this.ants(x);if(this.tool==='pen')this.pen.lines(x);if(this.tool==='bend')this.bender.lines(x);if(this.tool==='crop')this.cropper.lines(x)
  if(this.guides.length){x.strokeStyle='#ff5fa2';x.lineWidth=px;x.beginPath();for(const g of this.guides){if(g.axis){const y=at(m,0,g.line)[1];x.moveTo(0,y);x.lineTo(this.w,y)}else{const v=at(m,g.line,0)[0];x.moveTo(v,0);x.lineTo(v,this.h)}}x.stroke()}
  if(this.act?.kind==='move'&&this.act.moved&&this.act.t){areaLines(this,x);if(app.space.set.gaps!==false){const {box:b,t}=this.act;distances(this,x,{...b,x:b.x+t[4],y:b.y+t[5]},this.act.others||(this.act.others=this.neighbors()))}}
  if(app.space.keyLayer){const b=E.boundsOf(app,d,[app.space.keyLayer]);if(b){x.save();x.strokeStyle='#ff5fa2';x.lineWidth=3*px;path(corners(m,b));x.restore()}}
  const a=this.act;if(a?.kind==='zone'||this.poly)this.sketch(x)
  if(a?.kind==='area'||a?.kind==='shape'){const b=boxOf(corners(m,a.box||{x:0,y:0,w:0,h:0}));x.setLineDash(a.kind==='area'?[4*px,3*px]:[]);x.strokeRect(b.x,b.y,b.w,b.h);x.setLineDash([])}
  if(a?.label){const [lx,ly]=a.to,t=a.label;x.font=12*px+'px "JetBrains Mono",monospace';const w=x.measureText(t).width+14*px,bx=clamp(lx+16*px,0,this.w-w),by=clamp(ly+18*px,0,this.h-24*px);x.fillStyle='#101113e6';x.fillRect(bx,by,w,23*px);x.fillStyle='#f5f5f7';x.fillText(t,bx+7*px,by+15.5*px)}
  const tape=this.tool==='measure'&&this.tape?.design===d.id&&this.tape;if(tape){
   const p=at(m,...tape.from),q=at(m,...tape.to),n=Math.hypot(q[0]-p[0],q[1]-p[1])||1,u=(q[1]-p[1])/n*7*px,v=-(q[0]-p[0])/n*7*px;for(const [c,w] of [['#000000b0',4],[BLUE,2]]){x.strokeStyle=c;x.lineWidth=w*px;x.beginPath();x.moveTo(...p);x.lineTo(...q);for(const e of [p,q]){x.moveTo(e[0]-u,e[1]-v);x.lineTo(e[0]+u,e[1]+v)}x.stroke()}
   const t=this.measured().text;x.font=12*px+'px "JetBrains Mono",monospace';const w=x.measureText(t).width+14*px,bx=clamp((p[0]+q[0])/2+10*px,0,this.w-w),by=clamp((p[1]+q[1])/2+10*px,0,this.h-24*px);x.fillStyle='#101113e6';x.fillRect(bx,by,w,23*px);x.fillStyle='#f5f5f7';x.fillText(t,bx+7*px,by+15.5*px)
  }
  // Where the clone brush copies from.
  if(this.tool==='retouch'&&app.space.set.retouch.kind==='clone'&&this.source?.design===d.id){const o=this.act?.kind==='stroke'||this.gap&&app.space.set.retouch.aligned&&this.spot?this.gap:null,p=o&&this.spot?[this.spot[0]-o[0],this.spot[1]-o[1]]:this.source.at,[sx,sy]=at(m,...p),r=8*px;for(const [c,w] of [['#000000b0',3.6],['#fff',1.4]]){x.strokeStyle=c;x.lineWidth=w*px;x.beginPath();x.arc(sx,sy,r,0,7);x.moveTo(sx-r*1.7,sy);x.lineTo(sx+r*1.7,sy);x.moveTo(sx,sy-r*1.7);x.lineTo(sx,sy+r*1.7);x.stroke()}}
  if(app.space.set.rulers)rulers(x,this)
  if(['brush','eraser','retouch'].includes(this.tool)&&this.spot&&!this.touch&&!this.pinch){
   // The ring shows the real size of the brush. A tiny brush gets a cross instead.
   const [cx,cy]=at(m,...this.spot),r=app.space.brush.size*this.view.k/2;x.lineWidth=px*2.6;x.strokeStyle='#000000a0';const ring=()=>{x.beginPath();if(r>2.5*px)x.arc(cx,cy,r,0,7);if(r<=2.5*px||this.exact){x.moveTo(cx-6*px,cy);x.lineTo(cx+6*px,cy);x.moveTo(cx,cy-6*px);x.lineTo(cx,cy+6*px)}x.stroke()};ring();x.lineWidth=px;x.strokeStyle='#fff';ring()
   // A second, thin ring shows where a soft brush is still at full strength, and a dot shows its color.
   const {hardness,kind:tip}=app.space.brush;if(r>14*px&&hardness<.95){x.globalAlpha=.55;x.setLineDash([3*px,3*px]);x.beginPath();x.arc(cx,cy,Math.max(2*px,r*hardness),0,7);x.stroke();x.setLineDash([]);x.globalAlpha=1}
   if(this.tool==='brush'&&r>7*px){const q=r*Math.SQRT1_2+9*px;x.fillStyle=app.state.ui.mask?'#fff':app.space.ink;x.beginPath();x.arc(cx+q,cy+q,5*px,0,7);x.fill();x.lineWidth=px*1.5;x.strokeStyle='#101113';x.stroke();if(tip!=='round'){x.font=11*px+'px Archivo,sans-serif';const w=x.measureText(brushOf(tip).name).width;x.fillStyle='#101113c0';x.fillRect(cx+q+9*px,cy+q-8*px,w+10*px,16*px);x.fillStyle='#f5f5f7';x.fillText(brushOf(tip).name,cx+q+14*px,cy+q+4*px)}}
  }
 }
 // The measured line in pixels, in centimeters on the print, and as an angle.
 measured(){
  const {tape,design:d}=this;if(!tape||tape.design!==d?.id)return null;const dx=tape.to[0]-tape.from[0],dy=tape.to[1]-tape.from[1],px=Math.hypot(dx,dy),{ppi,w:wide}=printOf(this.app,d),inch=px/ppi,unit=this.app.state.project.units==='in'?'in':'cm',say=v=>unit==='in'?(v/ppi).toFixed(2)+' in':(v/ppi*2.54).toFixed(2)+' cm'
  return {px,inch,dx:say(Math.abs(dx)),dy:say(Math.abs(dy)),long:say(px),angle:Math.round(Math.atan2(-dy,dx)*180/Math.PI),text:say(px)+', '+Math.round(px)+' px',wide}
 }
 // The edge of the selection: a line of dashes that walks along it.
 ants(x){
  const s=this.app.state.area;if(!s)return;const m=this.matrix,k=1/this.d,w=Math.ceil(this.w*k),h=Math.ceil(this.h*k),key=[...m,w,h].join();let e=this.edge
  if(e?.s!==s||e.key!==key){
   const c=canvasOf(w,h),y=c.getContext('2d',{willReadFrequently:true});this.app.painter.tiles(y,s,mul(scale(k),m),{x:0,y:0,w,h});const i=y.getImageData(0,0,w,h),p=i.data,on=new Uint8Array(w*h);for(let j=0;j<on.length;j++)on[j]=p[j*4+3]>127
   for(let v=0,j=0;v<h;v++)for(let u=0;u<w;u++,j++){const a=on[j]&&(!u||!on[j-1]||u===w-1||!on[j+1]||!v||!on[j-w]||v===h-1||!on[j+w]);p[j*4]=p[j*4+1]=p[j*4+2]=255;p[j*4+3]=a?255:0}y.putImageData(i,0,0);e=this.edge={s,key,c,out:canvasOf(w,h)}
  }
  if(!this.dashes){const c=canvasOf(8),y=c.getContext('2d'),i=y.createImageData(8,8);for(let v=0;v<8;v++)for(let u=0;u<8;u++){const l=(u+v)%8<4?0:255;i.data.set([l,l,l,255],(v*8+u)*4)}y.putImageData(i,0,0);this.dashes=c}
  const y=e.out.getContext('2d');y.globalCompositeOperation='copy';y.drawImage(e.c,0,0);y.globalCompositeOperation='source-in';const f=y.createPattern(this.dashes,'repeat');f.setTransform(new DOMMatrix([1,0,0,1,this.march,0]));y.fillStyle=f;y.fillRect(0,0,w,h);x.imageSmoothingEnabled=false;x.drawImage(e.out,0,0,w,h,0,0,w*this.d,h*this.d);x.imageSmoothingEnabled=true
 }
 // The line of a selection while it is being drawn.
 sketch(x){
  const m=this.matrix,a=this.act,px=this.d;x.save();x.strokeStyle='#fff';x.lineWidth=px*1.5;x.beginPath()
  if(this.poly){for(const p of this.poly)x.lineTo(...at(m,...p));if(this.spot)x.lineTo(...at(m,...this.spot));const [f]=this.poly,[fx,fy]=at(m,...f);x.rect(fx-3*px,fy-3*px,6*px,6*px)}
  else if(a.path)for(const p of a.path)x.lineTo(...at(m,...p));else if(a.box){const b=boxOf(corners(m,a.box));a.what==='ellipse'?x.ellipse(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,0,0,7):x.rect(b.x,b.y,b.w,b.h)}
  x.stroke();x.strokeStyle='#000';x.setLineDash([4*px,4*px]);x.stroke();x.restore()
 }
 // ----- Selecting
 how(e){return e.shiftKey&&e.altKey?'meet':e.shiftKey?'add':e.altKey?'cut':this.app.space.set.area.how}
 zone(e,base){
  const {app}=this,o=app.space.set.area,{p}=base,how=this.how(e),d=this.design,now=app.state.area
  if(o.kind==='polygon'){if(this.poly&&Math.hypot(...at(this.matrix,...this.poly[0]).map((v,i)=>v-base.to[i]))<9*this.d&&this.poly.length>2)return this.closePoly();if(!this.poly){this.poly=[];this.polyHow=how}this.poly.push(p);return this.draw('marks')}
  if(o.kind==='wand')return this.wand(p,how)
  if(o.kind==='brush')return this.paint(e,base,how==='cut'?'eraser':'brush','area')
  // Inside the selection a drag moves it.
  if(how==='new'&&now&&this.covers(now,p))return this.start({...base,kind:'zone',shift:now,what:'move'})
  this.start({...base,kind:'zone',what:o.kind,how,path:o.kind==='lasso'?[p]:null})
 }
 covers(s,[x,y]){x=Math.floor(x);y=Math.floor(y);const t=s.tiles.get(Math.floor(x/TILE)+','+Math.floor(y/TILE));return !!t&&t.pixels.getContext('2d').getImageData(((x%TILE)+TILE)%TILE,((y%TILE)+TILE)%TILE,1,1).data[3]>127}
 async wand(p,how){const {app}=this,o=app.space.set.area,d=this.design;await app.sources.all([d]);const s=A.similar(app.painter,d,...p,{tolerance:o.tolerance,touching:o.touching,only:o.all||!app.state.pick.length?null:new Set(E.leaves(d,app.state.pick).map(l=>l.id)),background:o.all||!app.state.pick.length});app.state.mark('Select by color',A.combine(app.state.area,s,how));this.draw('marks')}
 closePoly(){const path=this.poly,how=this.polyHow;this.poly=null;if(path?.length>2)this.taken('Polygon selection',boxOf(path),x=>{x.beginPath();for(const q of path)x.lineTo(...q);x.closePath();x.fill()},how);this.draw('marks')}
 taken(name,box,paint,how){const {state,space}=this.app,d=this.design,n=space.set.area.feather;let s=A.draw(d,box,paint);if(n>0&&s.tiles.size)s=A.feather(d,s,n);state.mark(name,A.combine(state.area,s,how))}
 // ----- Pointers
 at(e){const r=this.marks.getBoundingClientRect();return [(e.clientX-r.left)*this.d,(e.clientY-r.top)*this.d]}
 rest(){clearTimeout(this.press?.t);this.press=null}
 on(e){return at(invert(this.matrix),...this.at(e))}
 gripAt(px,py){const f=this.app.state.pick.length&&this.free()&&this.frame();if(!f)return null;const reach=(this.touch?22:this.pen2?14:9)*this.d;let best=null
  // On something small the handles would cover all of it. There a finger inside moves it, and only outside it resizes.
  if(this.touch){const m=mul(this.matrix,f.m),w=Math.hypot(m[0],m[1])*f.w,h=Math.hypot(m[2],m[3])*f.h,[u,v]=at(invert(m),px,py),in4=(n,z)=>n>z*.12&&n<z*.88;if(Math.min(w,h)<96*this.d&&in4(u-f.x,f.w)&&in4(v-f.y,f.h))return null}
  for(const g of this.grips(f)){const n=Math.hypot(g.x-px,g.y-py);if(n<reach&&(!best||n<best.n))best={...g,n}}return best&&{...best,f}}
 // The topmost layer that has something at this point. Text counts as a whole, or thin letters would be hard to catch.
 layerAt(x,y,deep){
  const {app}=this,d=this.design
  for(const l of [...d.layers].reverse()){
   if(!l.m||l.type==='fill'||!E.isShown(d,l)||E.isLocked(d,l)||!l.opacity)continue
   const f=frameOf(l,app.sources,app.state.project.art);if(!f?.w)continue
   const slack=l.type==='text'||l.type==='shape'?6*this.d/this.view.k/Math.max(.001,Math.hypot(l.m[0],l.m[1])):0,[u,v]=at(invert(l.m),x,y);if(u<f.x-slack||v<f.y-slack||u>f.x+f.w+slack||v>f.y+f.h+slack)continue
   if(l.type==='text'||l.type==='shape'&&(Math.min(l.w,l.h)<20||l.shape==='line')||app.painter.pixel(d,x,y,new Set([l.id]))[3]>6)return deep?l:E.topOf(d,l)
  }return null
 }
 down(e){
  if(palm(this,e))return;const pen=e.pointerType==='pen',hand=penOf(this.app.space);if(pen){penFound(this.app);if(!this.act?.pen){if(this.act||this.pinch)this.stop();this.pointers.clear();this.pinch=null}this.penAt=performance.now()}
  this.touch=e.pointerType==='touch';this.pen2=pen;this.marks.focus({preventScroll:true});if(!this.words.hidden)this.endText();this.app.space.side('desk');if(!this.design)return
  try{this.marks.setPointerCapture(e.pointerId)}catch{}this.pointers.set(e.pointerId,this.at(e))
  if(this.pointers.size===2){this.rest();this.stop();const [a,b]=[...this.pointers.values()];this.pinch={n:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return}
  if(this.pointers.size>2||this.pinch)return
  // A finger that stays put opens the same menu as the right button.
  this.rest();if(this.touch&&this.tool==='select')this.press={x:e.clientX,y:e.clientY,t:setTimeout(()=>{const {press}=this;this.press=null;if(press&&this.pointers.size===1){this.stop();this.menu({clientX:press.x,clientY:press.y},at(invert(this.matrix),...this.pointers.values().next().value))}},550)}
  const {app}=this,to=this.at(e),p=at(invert(this.matrix),...to),base={from:to,to,p,moved:false,merge:uid(),pen},drawn=drawing.includes(this.tool),tool=e.button===1||hand.only&&this.touch&&drawn||pen&&e.button===2&&hand.side==='hand'?'hand':pen&&e.button===2&&hand.side==='pick'?'pick':pen&&hand.tail&&(e.button===5||e.buttons&32)&&this.tool==='brush'?'eraser':this.tool
  if(e.button===2&&tool===this.tool)return this.menu(e,p)
  if(tool==='hand')return this.start({...base,kind:'pan'})
  if(tool==='measure'){this.tape=null;return this.start({...base,kind:'measure'})}
  if(tool==='zoom')return this.start({...base,kind:'zoom',out:e.altKey})
  if(tool==='pick'||e.altKey&&tool==='brush'){this.start({...base,kind:'pick'});return this.sample(p)}
  if(tool==='retouch'&&app.space.set.retouch.kind==='clone'&&(e.altKey||app.space.aiming)){app.space.aiming=false;this.source={design:this.design.id,at:p};this.gap=null;app.space.refresh();return this.draw('marks')}
  if(['brush','eraser','retouch'].includes(tool))return this.paint(e,base,tool)
  if(tool==='area')return this.zone(e,base)
  if(tool==='pen')return this.pen.down(e,base)
  if(tool==='bend')return this.bender.down(e,base)
  if(tool==='crop')return this.cropper.down(e,base)
  if(tool==='bucket')return this.pour(p)
  if(tool==='shape')return this.start({...base,kind:'shape',box:null})
  if(tool==='text'){const l=this.layerAt(...p,true);if(l?.type==='text'){app.state.choose([l.id]);return this.write(l.id)}this.addAt=p;return}
  const g=this.gripAt(...to),hold=()=>new Map(app.state.pick.flatMap(id=>E.whole(this.design,id)).map(l=>[l.id,structuredClone(l)]))
  if(g)return this.start({...base,kind:g.turn?'turn':'size',g,hold:hold()})
  const hit=this.layerAt(...p,e.ctrlKey||e.metaKey),{pick}=app.state,mine=hit&&(pick.includes(hit.id)||E.leaves(this.design,pick).some(l=>l.id===hit.id))
  if(!hit)return this.start({...base,kind:'area',keep:e.shiftKey?pick:[]})
  if(e.shiftKey)app.state.choose(pick.includes(hit.id)?pick.filter(i=>i!==hit.id):[...pick,hit.id]);else if(!mine)app.state.choose([hit.id])
  if(app.state.pick.length&&this.free())this.start({...base,kind:'move',hold:hold(),box:E.boundsOf(app,this.design,app.state.pick),copy:e.altKey})
 }
 // The right button, or a long press, asks what can be done here.
 menu(e,p){
  const {app}=this,d=this.design,all=[];if(!d)return;for(const l of [...d.layers].reverse())if(l.m&&!all.some(o=>o.id===l.id)){const t=E.topOf(d,l);if(!all.includes(t)&&this.hits(l,...p))all.push(t)}
  const [hit]=all;if(hit&&!app.state.pick.includes(hit.id))app.state.choose([hit.id]);else if(!hit&&!app.state.area)app.state.choose([]);artMenu(app,{x:e.clientX,y:e.clientY,under:all})
 }
 hits(l,x,y){const {app}=this,d=this.design;if(l.type==='fill'||l.type==='group'||!E.isShown(d,l)||E.isLocked(d,l))return false;const f=frameOf(l,app.sources,app.state.project.art);if(!f?.w)return false;const [u,v]=at(invert(l.m),x,y);return u>=f.x&&v>=f.y&&u<=f.x+f.w&&v<=f.y+f.h&&(l.type==='text'||app.painter.pixel(d,x,y,new Set([l.id]))[3]>6)}
 start(a){this.act=a;this.draw('marks')}
 move(e){
  if(e.pointerType==='touch'&&!this.pointers.has(e.pointerId))return;if(e.pointerType==='pen')this.penAt=performance.now()
  if(this.pointers.has(e.pointerId))this.pointers.set(e.pointerId,this.at(e));if(this.press&&Math.hypot(e.clientX-this.press.x,e.clientY-this.press.y)>9)this.rest()
  if(!this.design)return
  if(this.pinch){if(this.pointers.size===2){const [a,b]=[...this.pointers.values()],n=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;this.zoom(n/this.pinch.n,x,y);this.pan(x-this.pinch.x,y-this.pinch.y);this.pinch={n,x,y}}return}
  const a=this.act,to=this.at(e);this.spot=at(invert(this.matrix),...to);this.app.space.foot()
  if(!a){this.point(e,to);return}
  if(a.kind==='points')return a.move(e,at(invert(this.matrix),...to),to)
  if(a.kind==='stroke'){for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e]){const [x,y]=this.on(c);a.points.push({x,y,p:c.pointerType==='pen'?pressed(this.app.space,c.pressure):1})}this.draw('marks');a.wait||=requestAnimationFrame(()=>{a.wait=0;this.flow(a)});return}
  if(!a.moved&&Math.hypot(to[0]-a.from[0],to[1]-a.from[1])<(this.touch?7:3)*this.d)return
  const last=a.to;a.to=to;a.moved=true;a.keys={shift:e.shiftKey,alt:e.altKey,ctrl:e.ctrlKey||e.metaKey}
  if(a.kind==='zone'&&a.path){for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])a.path.push(this.on(c));return this.draw('marks')}
  if(a.kind==='pan'){this.marks.style.cursor='grabbing';return this.pan(to[0]-last[0],to[1]-last[1])}
  if(a.kind==='zoom')return this.zoom(Math.exp((to[0]-last[0])/this.d*.008),...a.from)
  if(a.kind==='pick')return this.sample(this.spot)
  a.wait||=requestAnimationFrame(()=>{a.wait=0;if(this.act===a)this.drag(a)})
 }
 point(e,to){
  const t=this.tool;let c=cursors[t]
  if(e.altKey&&t==='brush')c='crosshair'
  if(t==='select'&&e.pointerType==='mouse'){
   const g=this.gripAt(...to),h=g?null:this.layerAt(...this.spot,e.ctrlKey||e.metaKey),id=h?.id||'';if(g){const s=mul(this.matrix,g.f.m),a=Math.atan2(g.j*(s[3]<0?-1:1),g.i*(s[0]*s[3]-s[1]*s[2]<0?-1:1))+Math.atan2(s[1],s[0]);c=g.turn?'grab':turns[((Math.round(a/(Math.PI/4))%4)+4)%4]}else if(h)c='move'
   if(this.hover!==id){this.hover=id;this.draw('marks')}
  }else this.hover=''
  this.marks.style.cursor=c;if(['brush','eraser','pen','retouch'].includes(t)||this.poly)this.draw('marks')
 }
 // One step of moving, turning or resizing. It always starts from where the layers were, so nothing adds up wrongly.
 drag(a){
  const back=invert(this.matrix),p=at(back,...a.to),{app}=this,{unit}=app.space,d=this.design,say=v=>app.space.show(v)
  // How far it is from one point to another, on the screen and in print.
  if(a.kind==='measure'){let [x,y]=p;if(a.keys.shift){const n=Math.hypot(x-a.p[0],y-a.p[1]),r=Math.round(Math.atan2(y-a.p[1],x-a.p[0])/(Math.PI/4))*Math.PI/4;x=a.p[0]+Math.cos(r)*n;y=a.p[1]+Math.sin(r)*n}this.tape={design:d.id,from:a.p,to:[x,y]};app.space.refresh();return this.draw('marks')}
  if(a.kind==='area'){a.box=boxOf([a.p,p]);const {box}=a;app.state.pick=[...new Set([...a.keep,...E.kids(d,null).filter(l=>l.type!=='fill'&&E.isShown(d,l)&&!E.isLocked(d,l)).filter(l=>{const b=E.boundsOf(app,d,[l.id]);return b&&meet(b,{...box,w:box.w||.01,h:box.h||.01})}).map(l=>l.id)])];return this.draw('marks')}
  if(a.kind==='shape'){let w=p[0]-a.p[0],h=p[1]-a.p[1];if(app.space.shape==='line'){a.end=p;if(a.keys.shift){const n=Math.hypot(w,h),r=Math.round(Math.atan2(h,w)/(Math.PI/12))*Math.PI/12;a.end=[a.p[0]+Math.cos(r)*n,a.p[1]+Math.sin(r)*n]}a.box=boxOf([a.p,a.end])}else{if(a.keys.shift){const s=Math.max(Math.abs(w),Math.abs(h));w=s*(Math.sign(w)||1);h=s*(Math.sign(h)||1)}a.box=a.keys.alt?{x:a.p[0]-Math.abs(w),y:a.p[1]-Math.abs(h),w:Math.abs(w)*2,h:Math.abs(h)*2}:boxOf([a.p,[a.p[0]+w,a.p[1]+h]])}a.label=say(a.box.w)+' × '+say(a.box.h)+' '+unit;return this.draw('marks')}
  if(a.kind==='zone'){
   if(a.what==='move'){const x=Math.round(p[0]-a.p[0]),y=Math.round(p[1]-a.p[1]);app.state.mark('Move selection',A.transform(d,a.shift,move(x,y)),{merge:a.merge});return this.draw('marks')}
   let w=p[0]-a.p[0],h=p[1]-a.p[1];if(a.keys.shift&&a.how!=='add'){const s=Math.max(Math.abs(w),Math.abs(h));w=s*(Math.sign(w)||1);h=s*(Math.sign(h)||1)}a.box=boxOf([a.p,[a.p[0]+w,a.p[1]+h]]);a.label=say(a.box.w)+' × '+say(a.box.h)+' '+unit;return this.draw('marks')
  }
  let t=still,name='Move'
  if(a.kind==='move'){
   if(a.copy){a.copy=false;E.duplicate(app);a.hold=new Map(app.state.pick.flatMap(id=>E.whole(this.design,id)).map(l=>[l.id,structuredClone(l)]))}
   let x=p[0]-a.p[0],y=p[1]-a.p[1];if(a.keys.shift)Math.abs(x)>Math.abs(y)?y=0:x=0
   ;[x,y]=this.snap(a.box,x,y,a.keys);if(!this.guides.some(g=>!g.axis))x=Math.round(x);if(!this.guides.some(g=>g.axis))y=Math.round(y);t=move(x,y);a.label='X '+say(a.box.x+x)+'  Y '+say(a.box.y+y)
  }else{
   const {f}=a.g,mid=at(f.m,f.x+f.w/2,f.y+f.h/2)
   if(a.kind==='turn'){
    name='Rotate';const now=read(f.m).r,mirror=f.m[0]*f.m[3]-f.m[1]*f.m[2]<0;let r=(Math.atan2(p[1]-mid[1],p[0]-mid[0])-Math.atan2(a.p[1]-mid[1],a.p[0]-mid[0]))*180/Math.PI,end=now+r
    if(a.keys.shift)end=Math.round(end/15)*15;else if(!a.keys.ctrl){const near=Math.round(end/90)*90;if(Math.abs(end-near)<2)end=near}
    r=end-now;t=around(rotate(r),...mid);a.label=Math.round((((mirror?end+180:end)%360)+540)%360-180)+'°'
   }else{
    name='Resize';const {i,j}=a.g,own=invert(f.m),[u,v]=at(own,...p),[u0,v0]=at(own,...a.p),ax=a.keys.alt?f.x+f.w/2:f.x+f.w*(1-i)/2,ay=a.keys.alt?f.y+f.h/2:f.y+f.h*(1-j)/2,hx=f.x+f.w*(i+1)/2,hy=f.y+f.h*(j+1)/2
    let sx=i?(hx+u-u0-ax)/(hx-ax):1,sy=j?(hy+v-v0-ay)/(hy-ay):1;const words=f.one?.type==='text'
    // Corners keep the proportions and edges do not. Shift does the opposite. Letters are never stretched.
    if(words||!!(i&&j)!==a.keys.shift){const s=i&&j?(Math.abs(sx)>Math.abs(sy)?sx:sy):i?sx:sy;sx=i?s:Math.abs(s);sy=j?s:Math.abs(s);if(i&&j)sy=s}
    const min=1/this.view.k;for(const [n,k] of [['sx',f.w],['sy',f.h]]){let q=n==='sx'?sx:sy;if(Math.abs(q)*k<min)q=min/k*(Math.sign(q)||1);n==='sx'?sx=q:sy=q}
    t=mul(f.m,mul(around(scale(sx,sy),ax,ay),own));const r=read(f.m);a.label=say(Math.abs(f.w*sx*r.sx))+' × '+say(Math.abs(f.h*sy*r.sy))+' '+unit
   }
  }
  a.t=t;a.name=name;E.edit(app,name,q=>{for(const l of q.layers){const was=a.hold.get(l.id);if(!was)continue;if(was.m)l.m=mul(t,was.m);if(was.mask?.linked)l.mask.m=mul(t,was.mask.m);if(!was.m)continue;if(was.type==='path')l.path=structuredClone(was.path);if(was.type==='shape'){l.w=was.w;l.h=was.h}if(was.text)l.text={...was.text};E.settle(l)}},{merge:a.merge});this.draw('marks')
 }
 neighbors(){const {app}=this,d=this.design,mine=new Set(E.leaves(d,app.state.pick).map(l=>l.id));return d.layers.filter(l=>l.m&&l.type!=='fill'&&!mine.has(l.id)&&E.isShown(d,l)).slice(-40).map(l=>E.boundsOf(app,d,[l.id])).filter(Boolean)}
 // Pulls the selection to the middle and edges of the artboard and to other layers.
 snap(b,dx,dy,keys){
  this.guides=[];if(!this.app.space.snap||keys.ctrl)return [dx,dy]
  const {app}=this,d=this.design,near=6*this.d/this.view.k,xs=[0,d.w/2,d.w],ys=[0,d.h/2,d.h],out=[dx,dy]
  if(!this.act.others)this.act.others=this.neighbors()
  for(const o of this.act.others){xs.push(o.x,o.x+o.w/2,o.x+o.w);ys.push(o.y,o.y+o.h/2,o.y+o.h)}
  // The print area and the middle of the garment pull too, and so does the place exactly between two neighbors.
  if(this.act.area===undefined)this.act.area=printOf(app,d).layer?printArea(app,d):null;const area=this.act.area;if(area){const {box:o}=area;xs.push(o.x,area.mid,o.x+o.w);ys.push(o.y,o.y+o.h/2,o.y+o.h)}
  for(const [axis,list,from,size] of [[0,xs,b.x,b.w],[1,ys,b.y,b.h]]){if(keys.shift&&!out[axis])continue;let best=null;for(const line of list)for(const side of [.5,0,1]){const n=line-(from+out[axis]+size*side);if(Math.abs(n)<near&&(!best||Math.abs(n)<Math.abs(best.n)-.01))best={n,line}}if(best){out[axis]+=best.n;this.guides.push({axis,line:best.line})}
   else{const now={x:b.x+out[0],y:b.y+out[1],w:b.w,h:b.h},mid=between(now,this.act.others,d,axis),n=mid===null?near:mid-(from+out[axis]+size/2);if(Math.abs(n)<near){out[axis]+=n;this.act.even=true}}}
  return out
 }
 up(e,cancel=false){
  if(e.pointerType==='touch'&&!this.pointers.has(e.pointerId))return;if(e.pointerType==='pen')this.penAt=performance.now()
  this.rest();this.pointers.delete(e.pointerId);if(this.pinch){if(!this.pointers.size)this.pinch=null;return}
  const a=this.act,{app}=this
  if(this.addAt&&!a){const p=this.addAt;this.addAt=null;if(!cancel)this.newText(...p);return}
  if(!a)return
  if(a.wait){cancelAnimationFrame(a.wait);a.wait=0;if(!cancel&&a.kind!=='stroke')this.drag(a)}
  if(a.kind==='points'){cancel?this.stop():(this.act=null,a.end?.(e),app.state.seal(),app.settled(),this.draw('all'));return}
  if(a.kind==='stroke'){cancel?this.stop():this.dry(a);return}
  this.act=null;this.guides=[]
  if(a.kind==='zoom'&&!a.moved)this.zoom(a.out||e.altKey?.5:2,...a.from)
  if(a.kind==='area'){if(!a.moved&&!a.keep.length)app.state.pick=[];app.state.emit('ui')}
  if(a.kind==='zone'&&!cancel&&a.what!=='move'){
   if(!a.moved){if(a.how==='new')C.selectNone(app)}
   else if(a.path)this.taken('Lasso selection',boxOf(a.path),x=>{x.beginPath();for(const q of a.path)x.lineTo(...q);x.closePath();x.fill()},a.how)
   else{const b={x:Math.round(a.box.x),y:Math.round(a.box.y),w:Math.max(1,Math.round(a.box.w)),h:Math.max(1,Math.round(a.box.h))};this.taken(a.what==='ellipse'?'Round selection':'Rectangular selection',b,x=>{if(a.what==='ellipse'){x.beginPath();x.ellipse(b.x+b.w/2,b.y+b.h/2,b.w/2,b.h/2,0,0,7);x.fill()}else x.fillRect(b.x,b.y,b.w,b.h)},a.how)}
  }
  if(a.kind==='shape'&&!cancel){
   const {shape}=app.space,look=app.space.shapeLook();let box=a.moved&&a.box
   if(shape==='line'){const end=a.end||[a.p[0]+this.design.w*.3,a.p[1]],n=Math.max(1,Math.hypot(end[0]-a.p[0],end[1]-a.p[1])),r=Math.atan2(end[1]-a.p[1],end[0]-a.p[0])*180/Math.PI;E.insert(app,'Add line',[{...look,type:'shape',shape,name:'Line',w:n,h:Math.max(1,app.space.line),m:mul(move((a.p[0]+end[0])/2,(a.p[1]+end[1])/2),rotate(r)),stroke:null}])}
   else{if(!box||box.w<2||box.h<2){const s=Math.min(this.design.w,this.design.h)*.3;box={x:a.p[0]-s/2,y:a.p[1]-s/2,w:s,h:s}}E.addShape(app,shape,box,look)}
   app.space.use('select')
  }
  if(['move','size','turn'].includes(a.kind)&&a.moved){if(a.t)app.did={t:a.t,name:a.name};app.state.seal();app.settled()}
  this.draw('all')
 }
 // Ends what the pointer was doing without keeping it.
 stop(){
  if(this.poly){this.poly=null;this.draw('marks');return true}if(!this.act&&this.pen.stop())return true
  const a=this.act;if(!a)return false;if(a.wait)cancelAnimationFrame(a.wait);this.act=null;this.guides=[];const {app}=this
  if(a.kind==='stroke'){app.painter.live=null;if(a.on==='area')app.state.zone=a.was&&{design:a.board,s:a.was};if(a.made){app.state.undo();app.state.future.pop()}app.sheets.stale()}
  else if(a.moved&&app.state.past.at(-1)?.merge===a.merge){app.state.undo();app.state.future.pop()}
  app.settled();this.draw('all');return true
 }
 double(e){if(this.poly){this.poly.pop();return this.closePoly()}if(!this.design||this.tool!=='select')return;const l=this.layerAt(...this.on(e),true);if(!l)return;this.app.state.choose([l.id]);if(l.type==='text')this.write(l.id);else if(l.type==='path')this.app.space.use('pen');else if(l.type==='linked')this.app.space.openBoard(l.design)}
 async pour(p){const {app}=this,d=this.design,o=app.space.set.area;if(p[0]<0||p[1]<0||p[0]>=d.w||p[1]>=d.h)return;await app.sources.all([d]);const l=app.state.picked[0],behind=!d.background&&d.layers.length>0&&l?.type!=='paint'&&app.painter.pixel(d,...p)[3]<40
  // An empty place is colored behind the artwork and a little under its edge, straight through faint leftovers, so no rim and no specks show.
  let s=A.similar(app.painter,d,...p,{tolerance:behind?Math.max(110,o.tolerance):o.tolerance,touching:o.touching});if(behind&&s.tiles.size)s=A.grow(d,s,2);if(app.state.area)s=A.combine(s,app.state.area,'meet');C.fill(app,s,'Fill area',behind);const filled=app.state.pick[0]
  if(behind&&o.touching&&!app.state.area)app.tell('Colored behind the artwork. Closed gaps are areas of their own.',false,{time:9000,action:'Color the whole background',run:()=>C.ground(app,app.space.ink,filled)})}
 sample(p){const d=this.design;if(p[0]<0||p[1]<0||p[0]>=d.w||p[1]>=d.h)return;const c=this.app.painter.pixel(d,...p);if(c[3]>10)this.app.space.setInk('#'+[0,1,2].map(i=>c[i].toString(16).padStart(2,'0')).join(''))}
 // ----- Painting
 // What the brush works on: a paint layer, the mask of a layer, or the selection itself.
 paint(e,base,tool,on=''){
  const {app}=this,d=this.design,{space,state}=app;let erase=tool==='eraser',l=state.picked.length===1?state.picked[0]:null,made=false,surface=null,place=still,color=space.ink;const fix=tool==='retouch'?space.set.retouch:null,way=fix&&retouchKinds[fix.kind],kind=on||(!fix&&state.ui.mask&&l?.id===state.ui.mask?'mask':'layer')
  if(kind!=='area'){
   if(l&&E.isLocked(d,l))return app.tell('This layer is locked. Unlock it first.',true)
   if(l&&!E.isShown(d,l))return app.tell('This layer is hidden. Show it first.',true)
  }
  if(kind==='area'){surface=state.area;color='#000000';if(erase&&!surface)return}
  else if(kind==='mask'){
   const m=l.mask;if(m.kind==='path')return app.tell('This mask is a shape. Change its points with the pen, or delete it and paint a new one.',true)
   if(m.art&&!app.sources.surface(m.art))return app.tell('This mask is still loading.',true);surface=m.art?app.sources.surface(m.art):null;place=m.m;color='#000000'
   // The eraser hides and the brush brings back, whichever way the mask is stored.
   if(!m.show)erase=!erase;if(erase&&!surface)return app.tell(tool==='eraser'?'Everything is hidden already. Paint with the brush to bring parts back.':'Nothing is hidden here yet. Use the eraser to hide parts of the layer.')
  }else{
   if(l?.type==='paint'&&l.warp)return app.tell('This layer is bent. Paint on a new layer, or make this one flat first.',true,{action:'Make it flat',run:()=>space.flatten()})
   if(erase&&l?.type!=='paint'){
    if(!l)return app.tell(d.layers.length?'Select the layer you want to erase on, in the list of layers.':'There is nothing to erase yet.',true)
    if(l.mask?.kind==='paint'){state.set({mask:l.id});return this.paint(e,base,tool)}return eraseChoice(app,l)
   }
   if(l?.type==='paint'&&l.art&&!app.sources.surface(l.art))return app.tell('This layer is still loading.',true)
   if(fix){
    if(fix.kind==='clone'&&this.source?.design!==d.id)return app.tell(words('Pick the place to copy from first: hold Alt and click it, or press “Pick the source”.','Pick the place to copy from first: press “Pick the source”, then tap that place.'),true)
    // These change pixels that are there, so they need a layer with pixels.
    if(!way.make&&l?.type!=='paint')return l?app.tell('“'+way.name+'” works on paint layers. Make a paint layer out of “'+l.name+'”? The look stays the same.',true,l.type==='adjust'?{}:{action:'Make it paintable',run:()=>space.flatten()}):app.tell('Select a paint layer first.',true)
   }
   if(l?.type!=='paint'){const id=uid();if(!E.insert(app,way?.step||'Brush stroke',[{id,type:'paint',name:way?.name||'Layer',m:still}]).length)return;l=this.design.layers.find(x=>x.id===id);made=true}
   surface=l.art?app.sources.surface(l.art):null;place=l.m
  }
  const brush=kind==='area'?{...space.brush,kind:'round',hardness:.95,opacity:1,flow:1,size:space.set.brush.size}:space.brush,[x,y]=base.p;let stroke;if(fix){
   const [sx,sy]=this.source?.at||[0,0];if(fix.kind==='clone'&&(!fix.aligned||!this.gap))this.gap=[x-sx,y-sy]
   const all=way.make&&(fix.from==='all'||made),look=fix.kind==='pattern'&&{id:'pattern-brush',w:d.w,h:d.h,ppi:d.ppi,background:null,layers:[E.patternLayer(fix,space.ink)]},from=look||d,sample=all||look?(c,m)=>{const {live}=app.painter;app.painter.live=null;try{app.painter.draw(c,from,m,{background:false})}finally{app.painter.live=live}}:null
   stroke=new Retouch({kind:fix.kind,set:fix,sample,offset:fix.kind==='clone'?this.gap.map(v=>-v):null,base:surface,place,brush:{...space.brush,kind:'round'},alphaLock:!!l.alphaLock,page:d,seed:1,area:state.area})
  }else stroke=new Stroke({base:surface,place,brush,color,erase,alphaLock:kind==='layer'&&l.alphaLock&&!erase,page:this.design,seed:space.set.seed||(Math.random()*1e9)|0,area:kind==='area'?null:state.area})
  const a={...base,kind:'stroke',on:kind,stroke,layer:l?.id,made,erase,name:way?.step,points:[{x,y,p:e.pointerType==='pen'?pressed(space,e.pressure):1}],board:this.design.id,was:state.area}
  // With Shift the line starts where the last one ended.
  const last=this.ended;if(e.shiftKey&&last&&last.layer===l?.id&&kind!=='area')a.points.unshift({...last.point})
  if(kind!=='area')app.painter.live={layer:l.id,surface:stroke.surface,mask:kind==='mask'};this.start(a);this.flow(a)
 }
 flow(a){if(!a.points.length)return;a.last=a.points.at(-1);a.stroke.add(a.points.splice(0));let b=a.stroke.changed();if(!b)return;if(a.on==='area'){this.app.state.zone={design:a.board,s:new Surface(new Map(a.stroke.surface.tiles))};return this.draw('marks')}if(b){if(a.on==='mask'){const f=this.app.state.picked[0]?.mask?.feather||0;if(f)b=grow(b,f*2)}b=this.app.painter.reaching(this.design,a.layer,b);this.draw('art',b);this.app.sheets.touch(a.board,b);this.app.soon()}}
 dry(a){
  const {app}=this,s=a.stroke;if(a.points.length)a.last=a.points.at(-1)
  s.add(a.points.length?a.points.splice(0):[a.last],true);let b=s.changed();const {used}=s,surface=s.finish();this.act=null
  if(a.on==='area'){const {state}=app;state.zone=a.was&&{design:a.board,s:a.was};state.mark(a.erase?'Take off selection':'Paint selection',surface);return this.draw('marks')}
  if(!used){app.painter.live=null;return this.draw('all')}
  this.ended={layer:a.layer,point:a.last};if(b)b=app.painter.reaching(this.design,a.layer,b);if(b)app.sheets.touch(a.board,b)
  if(a.on==='mask'){const l=this.design.layers.find(x=>x.id===a.layer),f=l.mask.feather;if(f&&b)b=grow(b,f*2);C.changeMask(app,a.erase===l.mask.show?'Hide with mask':'Show with mask',(m,x,p)=>{m.art=C.record(app,p,surface,'Mask')})}else app.space.keepPaint(a.layer,surface,a.name||(a.erase?'Erase':'Brush stroke'),{quiet:a.made});app.painter.live=null;app.sheets.adopt(a.board);if(b)this.draw('art',b);this.draw('marks');app.settled()
 }
 // ----- Writing on the artboard
 async newText(x,y){
  // The letters may need a moment to load. What is typed until then is kept.
  const w=this.words;w.value='';w.hidden=false;w.style.cssText='left:0;top:0;width:1px;opacity:0';w.focus({preventScroll:true})
  const l=await E.addText(this.app,{value:'Text',color:this.app.space.ink,...this.app.space.type,align:Math.abs(x-this.design.w/2)<this.design.w*.12?'center':'left'},x,y,this.design.w*.5);const early=w.value,over=w.hidden;if(!l){w.hidden=true;return}
  this.app.space.use('select');this.write(l.id,true);if(early){w.value=early;w.setSelectionRange(early.length,early.length);this.typed()}if(over&&early.trim())this.endText()
 }
 write(id,fresh=false){
  const l=this.design.layers.find(x=>x.id===id);if(!l||E.isLocked(this.design,l))return
  this.writing=id;const w=this.words;w.value=l.text.value;w.hidden=false;this.placeWords();w.focus({preventScroll:true});w.select();this.fresh=fresh;this.draw('marks')
 }
 // The letters on the artboard stay as they are. Over them lies a text box with the same letters that can't be seen, only its cursor.
 placeWords(){
  const l=this.design?.layers.find(x=>x.id===this.writing);if(!l)return this.endText()
  const t=l.text,b=layout(t),s=this.words.style,{w,h}=textSize(t),k=t.size,m=mul(scale(1/this.d),mul(this.matrix,l.m)),curved=t.shape!=='none'||!!l.warp||['along','box','parts','kerns','wide','tall','fit','italic','lift','repeat','lower'].some(k=>t[k]);this.words.classList.toggle('plain',curved)
  if(curved){const c=boxOf(corners(m,{x:-w/2,y:-h/2,w,h}));s.cssText='left:'+clamp(c.x,8,Math.max(8,this.root.clientWidth-268))+'px;top:'+clamp(c.y+c.h+12,8,Math.max(8,this.root.clientHeight-90))+'px';return}
  // A fixed letter size keeps browsers with a smallest font size from changing it.
  const F=100,q=k/F,x=this.gauge||=canvasOf(1).getContext('2d');x.font=t.weight+' '+F+'px "MK '+t.font+'"';const f=x.measureText('H'),up=f.fontBoundingBoxAscent,low=f.fontBoundingBoxDescent
  const top=-h/2-b.y*k-(((t.line*F-up-low)/2+up)*q),left=-w/2-b.x*k,n=mul(m,mul(move(left,top),scale(q)))
  s.cssText='left:0;top:0;transform:matrix('+n.join()+');font:'+t.weight+' '+F+'px/'+t.line+' "MK '+t.font+'";letter-spacing:'+t.spacing*F+'px;text-align:'+t.align+';width:'+((b.wide+t.spacing)*F+4)+'px;height:'+(t.value.split('\n').length*t.line*F)+'px;text-transform:'+(t.caps?'uppercase':'none')+';caret-color:'+BLUE
 }
 typed(){if(!this.writing)return;const v=this.words.value;E.edit(this.app,'Edit text',d=>{const l=d.layers.find(x=>x.id===this.writing);if(!l)return false;E.retype(l,{value:v,...E.keepParts(l.text,v)});if(this.fresh)l.name=v.split('\n')[0].trim().slice(0,24)||'Text'},{merge:'words'+this.writing});this.placeWords()}
 endText(){
  const id=this.writing;this.writing=null;this.words.hidden=true;if(!id)return;this.app.state.seal();const l=this.design?.layers.find(x=>x.id===id)
  if(l&&!l.text.value.trim()){this.app.state.choose([id]);E.remove(this.app)}this.app.settled();this.draw('marks')
 }
 nudge(x,y){if(this.free())E.transform(this.app,'Move',move(x,y),'nudge')}
 // Turns layers into one paint layer. A single picture keeps all of its own pixels.
 tiles(ids){
  const {app}=this,o=this.design,d=C.soloOf(o,ids),b=E.leaves(o,ids).some(l=>l.type==='fill'||l.type==='adjust')?{x:0,y:0,w:d.w,h:d.h}:meet(grow(E.boundsOf(app,o,ids)||{x:0,y:0,w:1,h:1},4+Math.max(0,...E.leaves(o,ids).map(l=>l.stroke?l.strokeWidth*Math.max(1,E.sizeOf(l.m)):0))),{x:0,y:0,w:d.w,h:d.h}),out=[];if(!b)return out
  for(let y=Math.floor(b.y/TILE);y*TILE<b.y+b.h;y++)for(let x=Math.floor(b.x/TILE);x*TILE<b.x+b.w;x++)out.push([x,y]);return out.map(([x,y])=>{const c=canvasOf(TILE);app.painter.draw(c.getContext('2d',{willReadFrequently:true}),d,move(-x*TILE,-y*TILE),{only:null,background:false});return [x,y,c]})
 }
}
