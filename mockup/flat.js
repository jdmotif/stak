// The flat view: one piece of fabric seen straight on, with its print, rulers and guides. It works without 3D graphics.
import {layersIn} from '../mockup-core.mjs'
import {garments,partOf} from './garments.js'
import {canvasOf} from './noise.js'
import {drawPanel,frameFor} from './raster.js'

const shades=new WeakMap(),trace=(ctx,surface,to)=>{ctx.beginPath();for(const line of surface.rim()){line.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](...to(...p)));ctx.closePath()}}
// The folds of the garment, painted once as a soft shadow over the flat piece.
function shadeOf(surface,geometry){
 if(shades.has(surface))return shades.get(surface)
 const {x0,x1,y0,y1}=surface.box,k=7,c=canvasOf((x1-x0)*k,(y1-y0)*k),x=c.getContext('2d'),cm=surface.cm,shade=geometry.attributes.shade,i=surface.i
 // Once with wide lines, so there is shade up to the smoothed edge, and once exactly.
 for(const wide of [k*2,.8])for(let t=0;t<i.length;t+=3){
  const v=Math.round(255*(1-Math.min(1,.12+(shade.getX(i[t])+shade.getX(i[t+1])+shade.getX(i[t+2]))/3)))
  x.beginPath();for(let e=0;e<3;e++)x.lineTo((cm.getX(i[t+e])-x0)*k,(y1-cm.getY(i[t+e]))*k);x.closePath();x.fillStyle=x.strokeStyle=`rgb(${255-v},${255-v},${255-v})`;x.fill();x.lineWidth=wide;x.stroke()
 }
 shades.set(surface,c);return c
}
export class Flat{
 constructor(pictures){this.pictures=pictures;this.prints=new Map()}
 // The print of one piece. The 3D view already has it; without 3D it is drawn here.
 print(project,panel,surface,engine,size=1400){
  const t=engine?.textures.get(panel),m=engine?.materials.get(panel)?.userData
  if(m){if(!m.u.uHasArt.value)return null;const r=m.u.uRegion.value;return {image:t.art.image,x:r.x,y:r.y,w:1/r.z,h:1/r.w}}
  const cw=project.colorways.find(c=>c.id===project.active),own=layersIn(project,cw).filter(l=>l.panel===panel&&l.visible),frame=own.length&&frameFor(own,surface.box,size);if(!frame)return null
  let p=this.prints.get(panel+size);if(!p)this.prints.set(panel+size,p={image:canvasOf(size)})
  const key=JSON.stringify([own,cw.colors,own.map(l=>l.design?this.pictures.stamp?.(l.design):0)]);if(p.key!==key)p.key=drawPanel(p.image,null,own,frame,cw.colors[partOf(panel)],this.pictures)?null:key
  const side=size/frame.ppcm;return Object.assign(p,{x:frame.x0,y:frame.y1-side,w:side,h:side})
 }
 // The piece on its own, for a picture without 3D graphics.
 async picture({project,panel,model,width,height}){
  const {box}=model.surfaces[panel],scale=Math.min(width/(box.x1-box.x0),height/(box.y1-box.y0))*.86,out=canvasOf(width,height),keep=this.sheet;this.sheet=null
  this.draw(out.getContext('2d'),{project,panel,model,area:{x:0,y:0,w:width,h:height},scale,toPage:(x,y)=>[width/2+(x-(box.x0+box.x1)/2)*scale,height/2-(y-(box.y0+box.y1)/2)*scale],alone:true,size:3000});this.sheet=keep;this.prints.delete(panel+3000);return out
 }
 // One piece on a small canvas, for the garment map.
 small(canvas,{project,panel,model,engine}){
  const {box}=model.surfaces[panel],ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height,scale=Math.min(w/(box.x1-box.x0),h/(box.y1-box.y0))*.94,keep=this.sheet;this.sheet=this.tiny||null;ctx.clearRect(0,0,w,h)
  this.draw(ctx,{project,panel,model,engine,area:{x:0,y:0,w,h},scale,toPage:(x,y)=>[w/2+(x-(box.x0+box.x1)/2)*scale,h/2-(y-(box.y0+box.y1)/2)*scale],alone:true,size:512});this.tiny=this.sheet;this.sheet=keep
 }
 draw(ctx,{project,panel,model,engine,area,toPage,scale,alone,size}){
  const surface=model.surfaces[panel],cw=project.colorways.find(c=>c.id===project.active),{box}=surface,[left,top]=toPage(box.x0,box.y1)
  ctx.save();ctx.beginPath();ctx.rect(area.x,area.y,area.w,area.h);ctx.clip()
  if(!alone){ctx.fillStyle='#17181b';ctx.fillRect(area.x,area.y,area.w,area.h)}
  const w=(box.x1-box.x0)*scale,h=(box.y1-box.y0)*scale,shade=shadeOf(surface,model.pieces.find(p=>p.name===panel).geometry)
  // Cloth, print and folds are put together on their own canvas, so the print ends at the edge of the piece.
  const k=alone?1:Math.min(2,window.devicePixelRatio||1),most=alone?4096:2400,W=Math.min(most,Math.round(w*k)),H=Math.min(most*h/w,Math.round(h*k)),c=this.sheet||=canvasOf(1);if(c.width!==Math.max(1,Math.round(W))||c.height!==Math.max(1,Math.round(H))){c.width=W;c.height=H}
  const s=c.getContext('2d'),q=W/(box.x1-box.x0);s.globalCompositeOperation='source-over';s.clearRect(0,0,W,H);s.fillStyle=cw.colors[partOf(panel)];s.fillRect(0,0,W,H)
  const print=this.print(project,panel,surface,engine,size);if(print){s.imageSmoothingQuality='high';s.drawImage(print.image,(print.x-box.x0)*q,(box.y1-print.y-print.h)*q,print.w*q,print.h*q)}
  s.globalCompositeOperation='multiply';s.globalAlpha=.75;s.drawImage(shade,0,0,W,H);s.globalAlpha=1;s.globalCompositeOperation='destination-in';s.fillStyle='#000';trace(s,surface,(x,y)=>[(x-box.x0)*q,(box.y1-y)*q]);s.fill('evenodd');s.globalCompositeOperation='source-over'
  ctx.drawImage(c,left,top,w,h)
  if(!alone){trace(ctx,surface,toPage);ctx.strokeStyle='#5a5f69';ctx.lineWidth=1;ctx.stroke()}
  ctx.restore()
 }
}
// Rulers along the top and left of the flat view, with zero in the middle of the piece.
export function rulers(ctx,area,toPage,scale,units,dpi=300){
 const size=20,per=units==='in'?2.54:units==='px'?2.54/dpi:1,steps=units==='px'?[50,100,300,600,1200,3000]:units==='in'?[.25,.5,1,2,5,10]:[.5,1,2,5,10,20],step=steps.find(s=>s*per*scale>=44)||steps.at(-1),[ox,oy]=toPage(0,0)
 ctx.save();ctx.beginPath();ctx.rect(area.x,area.y,area.w,area.h);ctx.clip();ctx.fillStyle='#1d1f23';ctx.fillRect(area.x,area.y,area.w,size);ctx.fillRect(area.x,area.y,size,area.h);ctx.fillStyle='#a5a9b2';ctx.strokeStyle='#4a4e57';ctx.font='10px "MK JetBrains Mono",monospace';ctx.lineWidth=1
 const d=step*per*scale;ctx.beginPath()
 for(let i=Math.ceil((area.x+size-ox)/d);ox+i*d<area.x+area.w;i++){const x=ox+i*d;ctx.moveTo(x,area.y+12);ctx.lineTo(x,area.y+size);ctx.fillText(String(+(i*step).toFixed(2)),x+3,area.y+10)}
 for(let i=Math.ceil((oy-area.y-area.h)/d);oy-i*d>area.y+size;i++){const y=oy-i*d;ctx.moveTo(area.x+12,y);ctx.lineTo(area.x+size,y);ctx.save();ctx.translate(area.x+10,y-3);ctx.rotate(-Math.PI/2);ctx.fillText(String(+(i*step).toFixed(2)),0,0);ctx.restore()}
 ctx.stroke();ctx.fillStyle='#1d1f23';ctx.fillRect(area.x,area.y,size,size);ctx.fillStyle='#a5a9b2';ctx.fillText(units,area.x+3,area.y+13);ctx.restore()
}
