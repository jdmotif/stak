// Draws the layers of one piece of fabric into a picture. The 3D garment, the flat view and the exports all print this picture.
import {swapInks} from './inks.js'
import {canvasOf,wearTile} from './noise.js'
import {applyEffect} from './effects.js'
import {drawText} from './type.js'

const star=(n,inner,turn=-Math.PI/2)=>c=>{for(let i=0;i<n*2;i++){const r=i%2?inner:1,a=turn+i*Math.PI/n;c.lineTo(.5+Math.cos(a)*r/2,.5+Math.sin(a)*r/2)}}
const poly=points=>c=>points.forEach(([x,y])=>c.lineTo(x,y))
export const shapeLooks={
 rect:['Rectangle',c=>c.rect(0,0,1,1)],round:['Rounded',(c,w,h)=>{const r=Math.min(w,h)*.18;c.roundRect(0,0,1,1,[{x:r/w,y:r/h}])}],ellipse:['Ellipse',c=>c.ellipse(.5,.5,.5,.5,0,0,7)],triangle:['Triangle',poly([[.5,0],[1,1],[0,1]])],
 star:['Star',star(5,.42)],burst:['Burst',star(16,.72)],line:['Line',c=>c.rect(0,0,1,1)],ring:['Ring',c=>{c.ellipse(.5,.5,.5,.5,0,0,Math.PI*2);c.moveTo(.92,.5);c.ellipse(.5,.5,.42,.42,0,0,Math.PI*2,true)}],
 bolt:['Bolt',poly([[.62,0],[.08,.58],[.44,.58],[.34,1],[.92,.38],[.54,.38]])],
 sigil:['Sigil',c=>{const p=[];for(let i=0;i<8;i++){const a=i*Math.PI/4-Math.PI/2,b=a+Math.PI/8,long=i%2?.6:1;p.push([a-.09,.34],[a,long],[a+.09,.34],[b,.16])}for(const [a,r] of p)c.lineTo(.5+Math.cos(a)*r/2,.5+Math.sin(a)*r/2)}]
}
function shape(ctx,layer,w,h){
 ctx.save();ctx.scale(w,h);ctx.beginPath();shapeLooks[layer.shape][1](ctx,w,h);ctx.closePath();ctx.fillStyle=layer.color;ctx.fill('evenodd');ctx.restore()
}
export const textureLooks={halftone:'Halftone',grain:'Grain',stripes:'Stripes',checker:'Checker',grid:'Grid',scratches:'Scratches'}
function texture(ctx,layer,w,h,ppcm){
 const s=layer.scale*ppcm
 ctx.fillStyle=ctx.strokeStyle=layer.color
 if(layer.texture==='halftone'){
  const step=Math.max(2,s*.5);ctx.beginPath()
  for(let row=0,y=step/2;y<h+step;y+=step*.866,row++)for(let x=row%2?step/2:0;x<w+step;x+=step){const r=step*.62*Math.min(1,Math.max(0,y/h*1.05));if(r>.2){ctx.moveTo(x+r,y);ctx.arc(x,y,r,0,7)}}
  ctx.fill()
 }else if(layer.texture==='stripes')for(let y=0;y<h;y+=s*2)ctx.fillRect(0,y,w,s)
 else if(layer.texture==='checker'){for(let y=0,j=0;y<h;y+=s,j++)for(let x=j%2?s:0;x<w;x+=s*2)ctx.fillRect(x,y,s,s)}
 else if(layer.texture==='grid'){const t=Math.max(1,s*.06);for(let x=0;x<=w;x+=s)ctx.fillRect(x,0,t,h);for(let y=0;y<=h;y+=s)ctx.fillRect(0,y,w,t)}
 else{
  const p=ctx.createPattern(wearTile(layer.texture==='grain'?'grain':'crack',layer.texture==='grain'?.5:.35),'repeat'),k=(layer.texture==='grain'?5:14)*s/512
  p.setTransform(new DOMMatrix(layer.texture==='grain'?[k,0,0,k,0,0]:[k*.12,0,k*.3,k*2.4,0,0]))
  ctx.fillStyle=p;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-in';ctx.fillStyle=layer.color;ctx.fillRect(0,0,w,h)
 }
}
const cache=new Map();let held=0
const look=layer=>{const {x,y,r,opacity,blend,visible,locked,group,name,panel,flipX,flipY,ratio,id,...rest}=layer;return JSON.stringify(rest)}
export function layerPicture(layer,ppcm,pictures,most=4096){
 const fit=Math.min(1,most/(layer.w*ppcm),most/(layer.h*ppcm)),w=Math.max(1,Math.round(layer.w*ppcm*fit)),h=Math.max(1,Math.round(layer.h*ppcm*fit))
 let source=null
 if(layer.type==='art'&&!(source=pictures(layer.art)))return null
 // An artboard changes while it is on the garment. Only its newest picture is kept.
 const board=layer.type==='design',stamp=board?pictures.stamp?.(layer.design):0
 if(board&&!(source=pictures(layer.design)))return null
 const key=look(layer)+'|'+w+'|'+h
 let out=cache.get(key)
 if(out&&out.stamp!==stamp){cache.delete(key);held-=out.art.width*out.art.height;out=null}
 if(out){cache.delete(key);cache.set(key,out);return out}
 const art=canvasOf(w,h),ctx=art.getContext('2d',{willReadFrequently:['embroidery','puff','metallic','reflective','chenille','patch','flock','applique','wornstitch'].includes(layer.effect.type)||!!layer.inks})
 ctx.imageSmoothingQuality='high'
 if(layer.type==='art'||board){
  // Large reductions go in halves, so fine detail does not turn to noise.
  let from=source,fw=source.width,fh=source.height
  while(fw>w*2&&fh>h*2){const half=canvasOf(fw/2,fh/2),c=half.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(from,0,0,half.width,half.height);from=half;fw=half.width;fh=half.height}
  ctx.drawImage(from,0,0,w,h)
  if(layer.inks)swapInks(ctx,w,h,layer.inks)
  if(layer.tint){ctx.globalCompositeOperation='source-in';ctx.fillStyle=layer.tint;ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'}
 }else if(layer.type==='text')drawText(ctx,layer.text,w,h)
 else if(layer.type==='shape')shape(ctx,layer,w,h)
 else if(layer.type==='fill'){ctx.fillStyle=layer.color;ctx.fillRect(0,0,w,h)}
 else texture(ctx,layer,w,h,w/layer.w)
 out={...applyEffect(art,layer.effect,w/layer.w),stamp}
 cache.set(key,out);held+=w*h
 for(const [k,v] of cache){if(held<4e7||k===key)break;cache.delete(k);held-=v.art.width*v.art.height}
 return out
}
export const clearPictures=()=>{cache.clear();held=0}
// The part of the piece that holds artwork, in centimeters.
export function reach(layers){
 let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9
 for(const l of layers){const a=l.r*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a)),w=(l.w*c+l.h*s)/2,h=(l.w*s+l.h*c)/2;x0=Math.min(x0,l.x-w);x1=Math.max(x1,l.x+w);y0=Math.min(y0,l.y-h);y1=Math.max(y1,l.y+h)}
 return {x0,y0,x1,y1}
}
const steps=[4,6,8,10,13,16,20,25,32,40,50,64,80,100,128,160,200]
// Chooses which area the picture covers and how sharp it is.
export function frameFor(layers,box,size){
 const r=reach(layers),x0=Math.max(box.x0,r.x0)-.3,x1=Math.min(box.x1,r.x1)+.3,y0=Math.max(box.y0,r.y0)-.3,y1=Math.min(box.y1,r.y1)+.3
 if(x1<=x0+.6||y1<=y0+.6)return null
 const most=size/Math.max(x1-x0,y1-y0),ppcm=steps.filter(s=>s<=most).at(-1)||steps[0]
 return {ppcm,x0:Math.floor(x0*ppcm)/ppcm,y1:Math.ceil(y1*ppcm)/ppcm}
}
let spare=null
// Draws every layer in order. Colors that blend are mixed with the cloth below them first.
export function drawPanel(art,fx,layers,frame,cloth,pictures){
 const a=art.getContext('2d'),f=fx?.getContext('2d'),{ppcm}=frame,W=art.width,H=art.height
 a.setTransform(1,0,0,1,0,0);a.clearRect(0,0,W,H)
 if(f){f.setTransform(1,0,0,1,0,0);f.globalAlpha=1;f.fillStyle='#000';f.fillRect(0,0,W,H)}
 let missing=0
 for(const l of layers){
  const p=layerPicture(l,ppcm,pictures)
  if(!p){missing++;continue}
  const put=(c,image)=>{c.save();c.setTransform(1,0,0,1,(l.x-frame.x0)*ppcm,(frame.y1-l.y)*ppcm);c.rotate(l.r*Math.PI/180);c.scale(l.flipX?-1:1,l.flipY?-1:1);c.imageSmoothingQuality='high';c.drawImage(image,-l.w*ppcm/2,-l.h*ppcm/2,l.w*ppcm,l.h*ppcm);c.restore()}
  if(l.blend==='normal'){a.globalAlpha=l.opacity;put(a,p.art);a.globalAlpha=1}
  else{
   if(!spare||spare.width!==W||spare.height!==H)spare=canvasOf(W,H)
   const s=spare.getContext('2d');s.setTransform(1,0,0,1,0,0);s.globalCompositeOperation='source-over';s.globalAlpha=1;s.fillStyle=cloth;s.fillRect(0,0,W,H);s.drawImage(art,0,0)
   s.globalCompositeOperation=l.blend;put(s,p.art);s.globalCompositeOperation='destination-in';put(s,p.art);s.globalCompositeOperation='source-over'
   a.globalAlpha=l.opacity;a.drawImage(spare,0,0);a.globalAlpha=1
  }
  if(f){f.globalAlpha=l.opacity;put(f,p.fx);f.globalAlpha=1}
 }
 return missing
}
