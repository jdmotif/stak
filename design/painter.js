// Draws an artboard at any size, for the screen, the garment, thumbnails and exports alike. Everything on STAK that shows an artboard
// goes through here, so what is on the garment is what is in the file. Only the asked part is drawn.
import {canvasOf} from '../mockup/noise.js'
import {drawText,loadFont,textSize} from '../mockup/type.js'
import {drawShape} from './shapes.js'
import {TILE} from './surface.js'
import {boxOf,corners,grow,invert,meet,move,mul,scale,sizeOf,still} from './matrix.js'

// The layer's own frame, around its own middle, in its own pixels.
export function frameOf(l,sources,art){
 if(l.type==='image'){const a=art[l.art],i=sources.image(l.art)?.source,w=i?.naturalWidth||a?.w||1,h=i?.naturalHeight||a?.h||1;return {x:-w/2,y:-h/2,w,h}}
 if(l.type==='paint')return sources.surface(l.art)?.edges||{x:0,y:0,w:0,h:0}
 if(l.type==='text'){const {w,h}=textSize(l.text);return {x:-w/2,y:-h/2,w,h}}
 if(l.type==='shape')return {x:-l.w/2,y:-l.h/2,w:l.w,h:l.h}
 return null
}
const whole=b=>{if(!b)return {x:0,y:0,w:0,h:0};const x=Math.floor(b.x+.001),y=Math.floor(b.y+.001);return {x,y,w:Math.ceil(b.x+b.w-.001)-x,h:Math.ceil(b.y+b.h-.001)-y}}
const spares=[]
const spare=(depth,w,h)=>{let c=spares[depth];if(!c)c=spares[depth]=canvasOf(w,h);if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}return c}
let sheet=null
export class Painter{
 // `live` can stand in for the saved pixels of one layer while somebody is painting on it.
 constructor(sources){this.sources=sources;this.live=null;this.missing=0}
 // `view` leads from the artboard to the pixels of `ctx`. `clip` is a box of those pixels.
 draw(ctx,design,view,{w=ctx.canvas.width,h=ctx.canvas.height,clip=null,skip='',background=true,only=null}={}){
  const page=boxOf(corners(view,{x:0,y:0,w:design.w,h:design.h})),part=meet(whole(clip?meet(clip,page):page),{x:0,y:0,w,h})
  this.missing=0;if(!part)return
  const kids=new Map();for(const l of design.layers){const k=l.parent||'';if(!kids.has(k))kids.set(k,[]);kids.get(k).push(l)}
  const job={design,view,w,h,part,skip,kids,only}
  ctx.save();ctx.setTransform(...still);ctx.beginPath();ctx.rect(part.x,part.y,part.w,part.h);ctx.clip()
  // The edge of the artboard cuts everything off. A box on whole pixels needs no second clip, which keeps exports exact.
  if(Math.abs(page.x)>.01||Math.abs(page.y)>.01||Math.abs(page.w-w)>.01||Math.abs(page.h-h)>.01||view[1]){ctx.setTransform(...view);ctx.beginPath();ctx.rect(0,0,design.w,design.h);ctx.clip()}
  if(background&&design.background){ctx.setTransform(...view);ctx.fillStyle=design.background;ctx.fillRect(0,0,design.w,design.h)}
  this.list(ctx,job,'',0);ctx.restore()
 }
 clean(ctx,job){ctx.setTransform(...still);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(job.part.x,job.part.y,job.part.w,job.part.h)}
 // Draws on a sheet of its own first, then puts that down once with the opacity and blending.
 apart(ctx,job,depth,opacity,blend,paint){
  const s=spare(depth,job.w,job.h),x=s.getContext('2d');x.save();x.setTransform(...still);x.beginPath();x.rect(job.part.x,job.part.y,job.part.w,job.part.h);x.clip();this.clean(x,job);paint(x)
  x.restore();const p=job.part;ctx.save();ctx.setTransform(...still);ctx.globalAlpha=opacity;ctx.globalCompositeOperation=blend==='normal'?'source-over':blend;ctx.drawImage(s,p.x,p.y,p.w,p.h,p.x,p.y,p.w,p.h);ctx.restore()
 }
 list(ctx,job,parent,depth){
  for(const l of job.kids.get(parent)||[]){
   if(!l.visible||l.opacity<=0||l.id===job.skip||job.only&&l.type!=='group'&&!job.only.has(l.id))continue
   if(l.type!=='group'){this.layer(ctx,job,l,depth);continue}
   if(!job.kids.has(l.id))continue
   if(l.blend!=='through')this.apart(ctx,job,depth,l.opacity,l.blend,x=>this.list(x,job,l.id,depth+1))
   else if(l.opacity===1)this.list(ctx,job,l.id,depth)
   else{
    // Seen through: the layers mix with what is below the group, and then that result is faded against the picture before it.
    const p=job.part,s=spare(depth,job.w,job.h),x=s.getContext('2d');x.save();x.setTransform(...still);x.beginPath();x.rect(p.x,p.y,p.w,p.h);x.clip();this.clean(x,job);x.drawImage(ctx.canvas,p.x,p.y,p.w,p.h,p.x,p.y,p.w,p.h);this.list(x,job,l.id,depth+1);x.restore()
    ctx.save();ctx.setTransform(...still);ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=l.opacity;ctx.fillStyle='#000';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.globalCompositeOperation='lighter';ctx.drawImage(s,p.x,p.y,p.w,p.h,p.x,p.y,p.w,p.h);ctx.restore()
   }
  }
 }
 layer(ctx,job,l,depth){
  const plain=l.blend==='normal',set=x=>{x.globalAlpha=l.opacity;x.globalCompositeOperation=plain?'source-over':l.blend}
  if(l.type==='fill'){ctx.save();set(ctx);ctx.setTransform(...job.view);ctx.fillStyle=l.color;ctx.fillRect(0,0,job.design.w,job.design.h);ctx.restore();return}
  const m=mul(job.view,l.m),k=sizeOf(m)
  if(l.type==='image'){
   // Shrinking to less than half looks noisy, so a smaller copy is used.
   const got=this.sources.image(l.art,Math.max(0,Math.floor(Math.log2(1/k)+.01)));if(!got){this.missing++;return}
   const i=got.source,full=this.sources.image(l.art).source,w=full.naturalWidth||full.width,h=full.naturalHeight||full.height
   ctx.save();set(ctx);ctx.setTransform(...m);ctx.imageSmoothingEnabled=k<4;ctx.imageSmoothingQuality='high';ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();return
  }
  if(l.type==='paint'){
   const s=this.live?.layer===l.id?this.live.surface:this.sources.surface(l.art);if(!s){if(l.art)this.missing++;return}
   const level=Math.min(6,Math.max(0,Math.floor(Math.log2(1/k)+.01))),unit=1<<level
   const seen=meet(s.box,grow(boxOf(corners(invert(m),job.part)),unit*2));if(!seen)return
   // The tiles are joined on whole pixels first. Drawn one by one at an odd size, their edges would show as thin lines.
   const x0=Math.floor(seen.x/TILE)*TILE,y0=Math.floor(seen.y/TILE)*TILE,area={x:Math.max(x0,Math.floor(seen.x/unit)*unit),y:Math.max(y0,Math.floor(seen.y/unit)*unit)};area.w=Math.ceil((seen.x+seen.w-area.x)/unit)*unit;area.h=Math.ceil((seen.y+seen.h-area.y)/unit)*unit
   const w=area.w/unit,h=area.h/unit;sheet||=canvasOf(w,h);if(sheet.width<w||sheet.height<h){sheet.width=Math.max(sheet.width,w);sheet.height=Math.max(sheet.height,h)}
   const x=sheet.getContext('2d');x.clearRect(0,0,Math.min(sheet.width,w+2),Math.min(sheet.height,h+2));s.lay(x,area,level)
   ctx.save();set(ctx);ctx.setTransform(...mul(m,mul(move(area.x,area.y),scale(unit))));ctx.imageSmoothingEnabled=k<4;ctx.imageSmoothingQuality='high';ctx.drawImage(sheet,0,0,w,h,0,0,w,h);ctx.restore();return
  }
  const paint=x=>{x.save();x.setTransform(...m);if(l.type==='shape')drawShape(x,l);else{const {w,h}=textSize(l.text);x.translate(-w/2,-h/2);drawText(x,l.text,w,h)}x.restore()}
  // Letters and outlines overlap themselves, so fading or blending has to happen to the finished layer.
  if(l.opacity<1||!plain)this.apart(ctx,job,depth,l.opacity,l.blend,paint);else paint(ctx)
 }
 // The whole artboard on a new canvas of at most `most` pixels wide or high.
 picture(design,most,options){const k=Math.min(1,most/Math.max(design.w,design.h)),c=canvasOf(design.w*k,design.h*k);this.draw(c.getContext('2d'),design,[c.width/design.w,0,0,c.height/design.h,0,0],options);return c}
 // The color at one pixel of the artboard, or of a few layers.
 pixel(design,x,y,only=null){
  const c=this.dot||=canvasOf(1),ctx=c.getContext('2d',{willReadFrequently:true});ctx.setTransform(...still);ctx.clearRect(0,0,1,1);this.draw(ctx,design,move(-Math.floor(x),-Math.floor(y)),{only,background:!only});return ctx.getImageData(0,0,1,1).data
 }
}
export const fontsOf=designs=>Promise.all([...new Set(designs.flatMap(d=>d.layers.filter(l=>l.text).map(l=>l.text.font)))].map(loadFont))
