// Draws an artboard at any size, for the screen, the garment, thumbnails and exports alike. Everything on STAK that shows an artboard
// goes through here, so what is on the garment is what is in the file. Only the asked part is drawn.
import {canvasOf} from '../mockup/noise.js'
import {drawText,fontsIn,loadFont,textSize} from '../mockup/type.js'
import {adjust} from './adjust.js'
import {blur} from './blur.js'
import {growOf,wear} from './fx.js'
import {trace} from './paths.js'
import {boxOfShape,drawShape,inkStyle} from './shapes.js'
import {TILE} from './surface.js'
import {drawGrid,gridOf,gridSize,warpBox} from './warp.js'
import {boxOf,corners,grow,invert,join,meet,move,mul,scale,sizeOf,still} from './matrix.js'

const boxes=new WeakMap(),once=(l,k,make)=>{let o=boxes.get(l);if(!o)boxes.set(l,o={});return o[k]||=make()}
// The layer's own frame before it is bent, around its own middle, in its own pixels.
export function bodyBox(l,sources,art){
 if(l.type==='image'){const a=art?.[l.art],i=sources.image(l.art)?.source,w=i?.naturalWidth||a?.w||1,h=i?.naturalHeight||a?.h||1;return {x:-w/2,y:-h/2,w,h}}
 if(l.type==='paint')return sources.surface(l.art)?.edges||{x:0,y:0,w:0,h:0}
 if(l.type==='text'){const {w,h}=textSize(l.text);return {x:-w/2,y:-h/2,w,h}}
 if(l.type==='linked'){const d=sources.design(l.design);return d?{x:-d.w/2,y:-d.h/2,w:d.w,h:d.h}:{x:0,y:0,w:0,h:0}}
 if(l.type==='shape'||l.type==='path'){const b=boxOfShape(l);return l.warp&&l.stroke?grow(b,l.strokeWidth*(l.side==='outside'?1:l.side?0:.5)):b}
 return null
}
export function frameOf(l,sources,art){const b=bodyBox(l,sources,art);return l.warp&&b?.w>0&&b.h>0?once(l,'bent'+[b.x,b.y,b.w,b.h],()=>warpBox(l.warp,b)):b}
const whole=b=>{if(!b)return {x:0,y:0,w:0,h:0};const x=Math.floor(b.x+.001),y=Math.floor(b.y+.001);return {x,y,w:Math.ceil(b.x+b.w-.001)-x,h:Math.ceil(b.y+b.h-.001)-y}}
const room=(list,i,w,h,read)=>{let c=list[i];if(!c){c=list[i]=canvasOf(w,h);if(read)c.getContext('2d',{willReadFrequently:true})}if(c.width<w||c.height<h){c.width=Math.max(c.width,w);c.height=Math.max(c.height,h)}return c}
const spares=[],veils=[],pads=[],spare=(depth,w,h)=>room(spares,depth,w,h)
const bare=l=>({...l,opacity:1,blend:'normal',visible:true,mask:undefined,clip:undefined,fx:undefined,solid:undefined})
// How far the line around a shape reaches past its frame. Sharp corners reach further.
export const edgeOf=l=>l.stroke&&l.strokeWidth>0&&l.side!=='inside'&&!l.warp?l.strokeWidth*(l.side?1:.5)*(l.join&&l.join!=='miter'||['ellipse','ring'].includes(l.shape)?1:l.shape==='rect'?1.5:6)*(l.m?sizeOf(l.m):1):0
export const dressed=l=>l.solid<1||!!l.fx?.some(f=>f.on&&f.opacity>0)
let sheet=null
export class Painter{
 // `live` can stand in for the saved pixels of one layer while somebody is painting on it, or on its mask.
 constructor(sources){this.sources=sources;this.live=null;this.missing=0;this.bent=new Map();this.worn=new Map();this.wornBytes=0;this.held=new Map();this.settle=null}
 // `view` leads from the artboard to the pixels of `ctx`. `clip` is a box of those pixels.
 draw(ctx,design,view,{w=ctx.canvas.width,h=ctx.canvas.height,clip=null,skip='',background=true,only=null,exact=false}={}){
  const page=boxOf(corners(view,{x:0,y:0,w:design.w,h:design.h})),part=meet(whole(clip?meet(clip,page):page),{x:0,y:0,w,h})
  this.missing=0;if(part)this.page(ctx,{design,view,w,h,part,skip,only,background,nest:0,exact},0,page)
 }
 page(ctx,job,depth,page){
  const {design,view,part,w,h}=job,kids=job.kids=new Map();for(const l of design.layers){const k=l.parent||'';if(!kids.has(k))kids.set(k,[]);kids.get(k).push(l)}
  ctx.save();ctx.setTransform(...still);ctx.beginPath();ctx.rect(part.x,part.y,part.w,part.h);ctx.clip()
  // The edge of the artboard cuts everything off. A box on whole pixels needs no second clip, which keeps exports exact.
  if(Math.abs(page.x)>.01||Math.abs(page.y)>.01||Math.abs(page.w-w)>.01||Math.abs(page.h-h)>.01||view[1]){ctx.setTransform(...view);ctx.beginPath();ctx.rect(0,0,design.w,design.h);ctx.clip()}
  if(job.background&&design.background){ctx.setTransform(...view);ctx.fillStyle=design.background;ctx.fillRect(0,0,design.w,design.h)}
  this.list(ctx,job,'',depth);ctx.restore()
 }
 clean(ctx,job){ctx.setTransform(...still);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';ctx.clearRect(job.part.x,job.part.y,job.part.w,job.part.h)}
 // An empty sheet of its own, as large as the picture, that only takes the asked part.
 fresh(job,depth,paint){const s=spare(depth,job.w,job.h),x=s.getContext('2d'),{part:p}=job;x.save();x.setTransform(...still);x.beginPath();x.rect(p.x,p.y,p.w,p.h);x.clip();this.clean(x,job);paint(x);x.restore();return s}
 put(ctx,job,s,opacity=1,op='source-over'){const p=job.part;ctx.save();ctx.setTransform(...still);ctx.globalAlpha=opacity;ctx.globalCompositeOperation=op;ctx.drawImage(s,p.x,p.y,p.w,p.h,p.x,p.y,p.w,p.h);ctx.restore()}
 // Draws on a sheet of its own first, then puts that down once with the opacity and blending.
 apart(ctx,job,depth,opacity,blend,paint){this.put(ctx,job,this.fresh(job,depth,paint),opacity,blend==='normal'||blend==='through'?'source-over':blend)}
 shows(job,l){return l.visible&&l.opacity>0&&l.id!==job.skip}
 list(ctx,job,parent,depth){
  const all=job.kids.get(parent)||[]
  for(let i=0;i<all.length;i++){
   const l=all[i],on=[];if(l.type!=='adjust')while(all[i+1]?.clip)on.push(all[++i])
   if(!this.shows(job,l))continue
   const wanted=x=>this.shows(job,x)&&(!job.only||x.type==='group'||job.only.has(x.id)),up=on.filter(wanted);if(up.length)this.clipped(ctx,job,l,up,depth,wanted(l));else if(wanted(l))this.one(ctx,job,l,depth)
  }
 }
 // Layers that are cut out by the one below them. They mix with its colors, and where it is clear they are clear too.
 clipped(ctx,job,l,up,depth,own){
  const fx=!this.naked&&dressed(l);if(own&&fx)this.under(ctx,job,l,depth)
  const stencil=this.fresh(job,depth,x=>this.one(x,job,{...l,opacity:1,blend:'normal'},depth+2,fx))
  this.apart(ctx,job,depth+1,l.opacity,l.blend,x=>{
   // Drawn over itself, a soft edge fills up while its color stays. The stencil makes it soft again at the end.
   if(own){this.put(x,job,stencil);for(let i=0;i<7;i++)this.put(x,job,x.canvas)}
   for(const u of up)this.one(x,job,u,depth+2);this.put(x,job,stencil,1,'destination-in')
  })
 }
 one(ctx,job,l,depth,flat=false){
  if(l.type==='adjust')return this.tone(ctx,job,l,depth)
  if(!this.naked&&dressed(l)){const s=this.stage(job,l);if(s){if(!flat)this.under(ctx,job,l,depth);this.hang(ctx,job,l,s,s.art,l.opacity,l.blend==='through'?'normal':l.blend)}return}
  const mask=l.mask?.on?l.mask:null
  if(l.type==='group'){
   if(!job.kids.has(l.id))return
   if(l.blend!=='through')return this.apart(ctx,job,depth,l.opacity,l.blend,x=>{this.list(x,job,l.id,depth+1);if(mask)this.put(x,job,this.veil(job,l,mask),1,'destination-in')})
   if(l.opacity===1&&!mask)return this.list(ctx,job,l.id,depth)
   // Seen through: the layers mix with what is below the group, and then that result is faded against the picture before it.
   const s=this.fresh(job,depth,x=>{this.put(x,job,ctx.canvas);this.list(x,job,l.id,depth+1)}),v=mask&&this.veil(job,l,mask),p=job.part
   if(v){this.put(s.getContext('2d'),job,v,1,'destination-in');this.put(ctx,job,v,l.opacity,'destination-out')}else{ctx.save();ctx.setTransform(...still);ctx.globalCompositeOperation='destination-out';ctx.globalAlpha=l.opacity;ctx.fillStyle='#000';ctx.fillRect(p.x,p.y,p.w,p.h);ctx.restore()}
   return this.put(ctx,job,s,l.opacity,'lighter')
  }
  if(mask)return this.apart(ctx,job,depth,l.opacity,l.blend,x=>{this.body(x,job,bare(l),depth+1,l);this.put(x,job,this.veil(job,l,mask),1,'destination-in')})
  this.body(ctx,job,l,depth,l)
 }
 // ----- Effects. The layer is drawn alone on a stage, straight up and as large as it will be seen. There its effects change it.
 hang(ctx,job,l,s,c,opacity,blend){const {view:v}=job,m=mul(v,mul(move(s.x,s.y),scale(1/s.k)));if(!v[1]&&!v[2]&&v[0]>0&&v[3]>0&&Math.abs(m[0]-1)<.002&&Math.abs(m[3]-1)<.002){m[0]=m[3]=1;m[4]=Math.round(m[4]);m[5]=Math.round(m[5])}ctx.save();ctx.setTransform(...m);ctx.globalAlpha=opacity;ctx.globalCompositeOperation=blend==='normal'?'source-over':blend;ctx.imageSmoothingQuality='high';ctx.drawImage(c,0,0);ctx.restore()}
 under(ctx,job,l){const s=this.stage(job,l);if(s)for(const u of s.under)this.hang(ctx,job,l,s,u.c,u.opacity*l.opacity,u.blend)}
 // The frame of what a layer paints, along the sides of the artboard.
 reach(job,l){
  const {w,h}=job.design;if(l.type==='fill')return {x:0,y:0,w,h}
  if(l.type==='group'){let b=null;for(const k of job.kids.get(l.id)||[])if(k.visible&&k.type!=='adjust'){const r=this.reach(job,k);if(r)b=join(b,grow(r,edgeOf(k)+(dressed(k)?growOf(k.fx||[]):0)))}return b}
  const f=frameOf(l,this.sources,this.art?.());return f?.w>0&&f.h>0?boxOf(corners(l.m,f)):null
 }
 stage(job,l){
  const {design:d,view}=job,list=(l.fx||[]).filter(f=>f.on&&f.opacity>0),b=this.reach(job,l);if(!b)return null
  const pad=growOf(list)+3+edgeOf(l),far=meet(grow(b,pad),grow({x:0,y:0,w:d.w,h:d.h},pad));if(!far)return null
  const big=l.type==='group'||b.w*b.h>d.w*d.h*1.5,[ox,oy]=l.type==='fill'?[d.w/2,d.h/2]:l.type==='group'?[b.x+b.w/2,b.y+b.h/2]:[l.m[4],l.m[5]],box=big?far:grow(b,pad),want=sizeOf(view),live=this.live?.layer===l.id
  let k=job.exact?want:Math.min(1,2**(Math.ceil(Math.log2(want)*2-.02)/2));if(Math.abs(want-1)<1e-6)k=want
  k=Math.min(k,Math.sqrt((job.exact?66e6:20e6)/(box.w*box.h)),15000/Math.max(box.w,box.h))
  // Moving a layer changes nothing about its looks, so only the turn and size count.
  const near=m=>m&&[m.m[4]-ox,m.m[5]-oy].map(v=>Math.round(v*50)/50),kids=[];if(l.type==='group'){const go=id=>{for(const x of job.kids.get(id)||[]){kids.push(x);go(x.id)}};go(l.id)}
  const facts=()=>JSON.stringify([l.type==='group'?kids.map(x=>[this.sources.keyOf(x),x.m,x.opacity,x.blend,x.visible,x.warp,x.clip,x.mask,x.fx,x.solid,x.parent]):[this.sources.keyOf(l),l.m?.slice(0,4),l.warp],l.solid??1,list,l.mask,near(l.mask),list.map(f=>near(f.mask)),big&&[box.x,box.y,box.w,box.h],l.type==='fill'&&[d.w,d.h]].map(x=>x??0),(n,v)=>n==='m'&&Array.isArray(v)&&l.type!=='group'?v.slice(0,4):v)
  let key=once(l,'key'+[job.nest,Math.round(d.w),Math.round(d.h),l.type==='group'?this.stampOf(kids):0],facts);if(l.type==='linked')key+=this.sources.boardKey(this.sources.design(l.design));if(live)key+='live'+(this.beat=(this.beat||0)+1)
  const id=l.id+'/'+job.nest+'/'+(job.exact?k:Math.round(Math.log2(k)*2)),shelf=job.exact?this.held:this.worn,old=shelf.get(id);if(old?.key===key){shelf.delete(id);shelf.set(id,old);return {...old,x:old.dx+ox,y:old.dy+oy}}
  // While something is being dragged or painted, a rough version keeps up. The fine one follows when the hand rests.
  const now=performance.now(),hurry=!job.exact&&old&&(live||now-old.at<450)&&(old.full?old.cost:old.cost*4)>45,full=!hurry;if(hurry)k=Math.min(k,Math.sqrt(4e5/(box.w*box.h)))
  const x0=Math.floor((box.x-ox)*k)-1,y0=Math.floor((box.y-oy)*k)-1,W=Math.max(1,Math.ceil((box.x+box.w-ox)*k)+1-x0),H=Math.max(1,Math.ceil((box.y+box.h-oy)*k)+1-y0),V=[k,0,0,k,-ox*k-x0,-oy*k-y0]
  const c=canvasOf(W,H),x=c.getContext('2d',{willReadFrequently:true}),inner={design:d,view:V,w:W,h:H,part:{x:0,y:0,w:W,h:H},skip:'',only:null,background:false,kids:job.kids,nest:job.nest+1,exact:job.exact},lost=this.missing;this.missing=0
  const deep=10+job.nest*4,mask=l.mask?.on?l.mask:null;if(l.type==='group')this.list(x,inner,l.id,deep);else this.body(x,inner,bare(l),deep,l);if(mask)this.put(x,inner,this.veil(inner,l,mask),1,'destination-in')
  const gone=this.missing;this.missing=lost+gone
  const frame={x:(b.x-ox)*k-x0,y:(b.y-oy)*k-y0,w:b.w*k,h:b.h*k},made=wear(c,list,{k,x:x0,y:y0,box:frame,veil:m=>{const v=canvasOf(W,H);v.getContext('2d').drawImage(this.veil(inner,l,m),0,0,W,H,0,0,W,H);return v}},l.solid??1)
  if(spares.length>10)spares.length=10;for(const s of [veils,pads])for(let i=0;i<s.length;i++)if(s[i]&&s[i].width*s[i].height>12e6)s[i]=null
  const out={...made,k,key,full,dx:x0/k,dy:y0/k,at:performance.now(),cost:performance.now()-now,bytes:W*H*4*(1+made.under.length)}
  if(job.exact)this.held.set(id,out);else if(!gone){if(old)this.wornBytes-=old.bytes;this.worn.delete(id);this.worn.set(id,out);this.wornBytes+=out.bytes;for(const [q,o] of this.worn){if(this.wornBytes<=380e6||q===id)break;this.worn.delete(q);this.wornBytes-=o.bytes}}
  if(hurry){clearTimeout(this.resting);this.resting=setTimeout(()=>{for(const o of this.worn.values())if(!o.full)o.key='';this.settle?.()},260)}
  return {...out,x:out.dx+ox,y:out.dy+oy}
 }
 // Effects can reach further than the place that was painted, so then the whole artboard is drawn again.
 reaching(design,id,b){for(let l=design.layers.find(x=>x.id===id);l;l=design.layers.find(x=>x.id===l.parent))if(dressed(l))return {x:0,y:0,w:design.w,h:design.h};return b}
 forget(){this.worn.clear();this.held.clear();this.wornBytes=0;this.bent.clear()}
 // Files are drawn in strips, and until the last one every finished layer is kept.
 release(){this.held.clear()}
 // Layers are never changed in place, so their identity says whether anything in a group is different.
 stampOf(list){this.names||=new WeakMap();return list.map(l=>{if(!this.names.has(l))this.names.set(l,this.count=(this.count||0)+1);return this.names.get(l)}).join()}
 // The visible part of a layer as a sheet: full where it can be seen, clear where the mask hides it.
 veil(job,l,mask){
  const {part:p,view}=job,m=mul(view,mask.m),c=room(veils,0,job.w,job.h,true),x=c.getContext('2d'),soft=mask.feather*sizeOf(view)/2,live=this.live?.mask&&this.live.layer===l.id
  const shape=(x,m,part)=>{if(mask.kind==='path'){x.save();x.setTransform(...m);x.beginPath();trace(x,mask.path);x.fillStyle='#000';x.fill('evenodd');x.restore();return}const s=live?this.live.surface:this.sources.surface(mask.art);if(s)this.tiles(x,s,m,part);else if(mask.art)this.missing++}
  let from=null,dx=0,dy=0;if(soft>=.3){const f=2**Math.max(0,Math.floor(Math.log2(soft/8))),pad=Math.ceil(soft*3)+2;dx=Math.floor((p.x-pad)/f)*f;dy=Math.floor((p.y-pad)/f)*f;const w=p.x+p.w+pad-dx,h=p.y+p.h+pad-dy;from=room(pads,0,w,h);const y=from.getContext('2d');y.setTransform(...still);y.clearRect(0,0,from.width,from.height);shape(y,mul(move(-dx,-dy),m),{x:0,y:0,w,h});blur(from,w,h,soft)}
  x.save();x.setTransform(...still);x.beginPath();x.rect(p.x,p.y,p.w,p.h);x.clip();this.clean(x,job);x.fillStyle='#000'
  if(!mask.show){x.fillRect(p.x,p.y,p.w,p.h);x.globalCompositeOperation='destination-out';x.globalAlpha=mask.density}
  // Shapes overlap themselves, so with less than full strength they go through a sheet of their own.
  if(!from&&(mask.kind==='path'||mask.density<1)){from=room(pads,0,job.w,job.h);const y=from.getContext('2d');y.setTransform(...still);y.clearRect(0,0,from.width,from.height);shape(y,m,p)}
  if(from){x.setTransform(...still);x.drawImage(from,dx,dy)}else shape(x,m,p)
  if(mask.show&&mask.density<1){x.setTransform(...still);x.globalAlpha=1-mask.density;x.globalCompositeOperation='destination-over';x.fillRect(p.x,p.y,p.w,p.h)}
  x.restore();return c
 }
 // An adjustment changes the colors of everything that is already there.
 tone(ctx,job,l){
  const p=job.part,mask=l.mask?.on?l.mask:null;let weight=null;if(mask){const v=this.veil(job,l,mask).getContext('2d').getImageData(p.x,p.y,p.w,p.h).data;weight=new Uint8Array(p.w*p.h);for(let i=0;i<weight.length;i++)weight[i]=v[i*4+3]}
  const d=ctx.getImageData(p.x,p.y,p.w,p.h);adjust(d.data,l.adjust,l.set,l.opacity,weight);ctx.putImageData(d,p.x,p.y)
 }
 // Painted tiles, joined on whole pixels first. Drawn one by one at an odd size, their edges would show as thin lines.
 tiles(ctx,s,m,part){
  const k=sizeOf(m),level=Math.min(6,Math.max(0,Math.floor(Math.log2(1/k)+.01))),unit=1<<level
  const seen=meet(s.box,grow(boxOf(corners(invert(m),part)),unit*2));if(!seen)return
  const x0=Math.floor(seen.x/TILE)*TILE,y0=Math.floor(seen.y/TILE)*TILE,area={x:Math.max(x0,Math.floor(seen.x/unit)*unit),y:Math.max(y0,Math.floor(seen.y/unit)*unit)};area.w=Math.ceil((seen.x+seen.w-area.x)/unit)*unit;area.h=Math.ceil((seen.y+seen.h-area.y)/unit)*unit
  const w=area.w/unit,h=area.h/unit;sheet||=canvasOf(w,h);if(sheet.width<w||sheet.height<h){sheet.width=Math.max(sheet.width,w);sheet.height=Math.max(sheet.height,h)}
  const x=sheet.getContext('2d');x.clearRect(0,0,Math.min(sheet.width,w+2),Math.min(sheet.height,h+2));s.lay(x,area,level)
  ctx.save();ctx.setTransform(...mul(m,mul(move(area.x,area.y),scale(unit))));ctx.imageSmoothingEnabled=k<4;ctx.imageSmoothingQuality='high';ctx.drawImage(sheet,0,0,w,h,0,0,w,h);ctx.restore()
 }
 // The pixels of one layer with its opacity and blending, without its mask. `own` is the layer as it is in the artboard.
 body(ctx,job,l,depth,own=l){
  const plain=l.blend==='normal',set=x=>{x.globalAlpha=l.opacity;x.globalCompositeOperation=plain?'source-over':l.blend}
  if(l.type==='fill'){ctx.save();set(ctx);ctx.setTransform(...job.view);ctx.fillStyle=inkStyle(ctx,l.color,{x:0,y:0,w:job.design.w,h:job.design.h});ctx.fillRect(0,0,job.design.w,job.design.h);ctx.restore();return}
  const m=mul(job.view,l.m),k=sizeOf(m)
  if(l.warp)return this.bend(ctx,job,l,m,k,set,own)
  if(l.type==='image'){
   // Shrinking to less than half looks noisy, so a smaller copy is used.
   const got=this.sources.image(l.art,Math.max(0,Math.floor(Math.log2(1/k)+.01)));if(!got){this.missing++;return}
   const i=got.source,full=this.sources.image(l.art).source,w=full.naturalWidth||full.width,h=full.naturalHeight||full.height
   ctx.save();set(ctx);ctx.setTransform(...m);ctx.imageSmoothingEnabled=k<4&&!(l.crisp&&k>1);ctx.imageSmoothingQuality='high';ctx.drawImage(i,-w/2,-h/2,w,h);ctx.restore();return
  }
  if(l.type==='paint'){const s=this.live&&!this.live.mask&&this.live.layer===l.id?this.live.surface:this.sources.surface(l.art);if(!s){if(l.art)this.missing++;return}ctx.save();set(ctx);this.tiles(ctx,s,m,job.part);ctx.restore();return}
  if(l.type==='linked')return this.apart(ctx,job,depth,l.opacity,l.blend,x=>this.inner(x,job,l,m,depth+1))
  const paint=x=>{x.save();x.setTransform(...m);if(l.type==='text'){const {w,h}=textSize(l.text);x.translate(-w/2,-h/2);drawText(x,l.text,w,h)}else drawShape(x,l);x.restore()}
  // Letters and outlines overlap themselves, so fading or blending has to happen to the finished layer.
  if(l.opacity<1||!plain)this.apart(ctx,job,depth,l.opacity,l.blend,paint);else paint(ctx)
 }
 // Reusable artwork: another artboard, drawn at the size it has here.
 inner(ctx,job,l,m,depth){
  const d=this.sources.design(l.design);if(!d||job.nest>8)return
  const view=mul(m,move(-d.w/2,-d.h/2)),page=boxOf(corners(view,{x:0,y:0,w:d.w,h:d.h})),part=meet(whole(page),job.part);if(part)this.page(ctx,{design:d,view,w:job.w,h:job.h,part,skip:'',only:null,background:true,nest:job.nest+1},depth,page)
 }
 // A bent layer is drawn flat first, about as large as it will be seen, and then pulled into its shape.
 bend(ctx,job,l,m,k,set,own){
  const b=bodyBox(l,this.sources,null);if(!(b?.w>0&&b.h>0))return
  const soft=l.type==='image'||l.type==='paint',want=Math.min(soft?1:64,2**(Math.ceil(Math.log2(k)*4-.01)/4)),s=Math.min(want,Math.sqrt(26e6/(b.w*b.h)),7990/Math.max(b.w,b.h)),W=Math.max(1,Math.ceil(b.w*s))+4,H=Math.max(1,Math.ceil(b.h*s))+4
  const key=this.sources.keyOf(l)+s;let flat=this.bent.get(l.id+job.nest);if(flat?.key!==key){
   const c=canvasOf(W,H),x=c.getContext('2d',{willReadFrequently:true}),lost=this.missing;const f=bare({...l,warp:undefined,m:still});this.body(x,{...job,design:{w:1,h:1,layers:[]},view:mul(move(2,2),mul(scale((W-4)/b.w,(H-4)/b.h),move(-b.x,-b.y))),w:W,h:H,part:{x:0,y:0,w:W,h:H},nest:job.nest+1},f,9)
   spares.length=Math.min(spares.length,9);if(this.missing>lost)return;flat={key,data:x.getImageData(0,0,W,H).data,W,H};c.width=1;if(this.bent.size>5)this.bent.delete(this.bent.keys().next().value);this.bent.set(l.id+job.nest,flat)
  }
  const n=gridSize(l.warp),pu=2/(W-4),pv=2/(H-4),g=gridOf(l.warp,b,n,pu,pv);let x0=1/0,y0=1/0,x1=-1/0,y1=-1/0
  for(let i=0;i<g.length;i+=4){const x=m[0]*g[i]+m[2]*g[i+1]+m[4],y=m[1]*g[i]+m[3]*g[i+1]+m[5];g[i]=x;g[i+1]=y;g[i+2]=(g[i+2]+pu)/(1+pu*2);g[i+3]=(g[i+3]+pv)/(1+pv*2);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
  const part=meet(whole({x:x0,y:y0,w:x1-x0,h:y1-y0}),job.part);if(!part)return
  for(let i=0;i<g.length;i+=4){g[i]-=part.x;g[i+1]-=part.y}
  const out=new ImageData(part.w,part.h);drawGrid({data:flat.data,w:flat.W,h:flat.H},{data:out.data,w:part.w,h:part.h},g,n)
  const c=room(pads,1,part.w,part.h);c.getContext('2d').putImageData(out,0,0);ctx.save();set(ctx);ctx.setTransform(...still);ctx.drawImage(c,0,0,part.w,part.h,part.x,part.y,part.w,part.h);ctx.restore()
 }
 // The whole artboard on a new canvas of at most `most` pixels wide or high.
 picture(design,most,options){const k=Math.min(1,most/Math.max(design.w,design.h)),c=canvasOf(design.w*k,design.h*k);this.draw(c.getContext('2d'),design,[c.width/design.w,0,0,c.height/design.h,0,0],options);return c}
 // The color at one pixel of the artboard, or of a few layers.
 pixel(design,x,y,only=null){
  const c=this.dot||=canvasOf(1),ctx=c.getContext('2d',{willReadFrequently:true});ctx.setTransform(...still);ctx.clearRect(0,0,1,1);this.draw(ctx,design,move(-Math.floor(x),-Math.floor(y)),{only,background:!only});return ctx.getImageData(0,0,1,1).data
 }
}
export const fontsOf=designs=>Promise.all([...new Set(designs.flatMap(d=>d.layers.filter(l=>l.text).flatMap(l=>fontsIn(l.text))))].map(loadFont))
