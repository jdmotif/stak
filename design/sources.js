// The pictures inside artboards. Original pixels are kept whole, and smaller copies are made for looking from further away.
import {masksOf} from '../design-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {Surface,Surfaces} from './surface.js'
import {writePNG} from './png.js'

export class Sources{
 // `pictures` finds the files, `ready` is called when something that was missing has arrived.
 constructor(pictures,ready,designs=()=>[]){this.pictures=pictures;this.designs=designs;this.ready=ready;this.images=new Map();this.surfaces=new Surfaces();this.waiting=new Map();this.failed=new Set();this.stored=new Set();this.saving=new Map()}
 // An original picture at 1, 1/2, 1/4 and so on of its size, or null while it loads.
 image(id,level=0){
  const list=this.images.get(id);if(!list){this.load(id);return null}
  for(let n=1;n<=level;n++)if(!list[n]){const from=list[n-1],w=from.naturalWidth||from.width,h=from.naturalHeight||from.height;if(Math.min(w,h)<4)return {source:from,level:n-1};const c=canvasOf(w/2,h/2),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(from,0,0,c.width,c.height);list[n]=c}
  return {source:list[level],level}
 }
 // Another artboard that a reusable layer shows.
 design(id){return this.designs().find(d=>d.id===id)||null}
 // Everything that decides how a layer looks, apart from where it is.
 keyOf(l){const {name,visible,locked,fixed,parent,tag,m,opacity,blend,mask,warp,clip,fx,solid,...rest}=l;return JSON.stringify(rest)+(l.type==='linked'?this.boardKey(this.design(l.design)):'')}
 boardKey(d,deep=0){return !d||deep>8?'':JSON.stringify([d.w,d.h,d.background,d.layers])+d.layers.filter(l=>l.type==='linked').map(l=>this.boardKey(this.design(l.design),deep+1)).join()}
 // An artboard with all the artboards that can be seen in it.
 inside(designs,seen=new Set()){for(const d of designs)if(d&&!seen.has(d)){seen.add(d);this.inside(d.layers.filter(l=>l.type==='linked').map(l=>this.design(l.design)),seen)}return [...seen]}
 surface(id){const s=this.surfaces.get(id);if(!s&&id)this.load(id,true);return s}
 load(id,painted=false){
  if(this.waiting.has(id))return this.waiting.get(id)
  if(this.failed.has(id))return Promise.resolve()
  const wait=(async()=>{
   try{
    const blob=await this.pictures.source(id)
    if(painted){
     const {ox=0,oy=0}=this.pictures.info[id]||{},bits=await createImageBitmap(blob),moved=new Map()
     // The file starts on a tile, so its tiles only have to be renamed.
     for(const [k,t] of Surface.from(bits).tiles){const [x,y]=k.split(',').map(Number);moved.set((x+ox/256)+','+(y+oy/256),t)}
     bits.close();this.surfaces.set(id,new Surface(moved));this.stored.add(id)
    }else if(typeof Image==='undefined'){const i=await createImageBitmap(blob);this.images.set(id,[Object.assign(i,{naturalWidth:i.width,naturalHeight:i.height})])}
    else{const url=URL.createObjectURL(blob),i=new Image();i.src=url;try{await i.decode()}finally{URL.revokeObjectURL(url)}this.images.set(id,[i])}
   }catch(e){console.warn(e);this.failed.add(id);this.ready(id,true);return}finally{this.waiting.delete(id)}
   this.ready(id)
  })()
  this.waiting.set(id,wait);return wait
 }
 all(designs){return Promise.all(this.inside(designs).flatMap(d=>d.layers.flatMap(l=>[l.type==='image'&&!this.images.has(l.art)?this.load(l.art):0,...[l.type==='paint'&&l.art,...masksOf(l).map(m=>m.art)].map(id=>id&&!this.surfaces.get(id)?this.load(id,true):0)])))}
 // Writes painted layers to files before the project that names them is saved. One surface is written once.
 async store(ids,keep){
  for(const id of ids){
   if(this.stored.has(id)||!this.surfaces.get(id))continue
   if(!this.saving.has(id))this.saving.set(id,(async()=>{
    const s=this.surfaces.get(id),b=s.box,line=canvasOf(b.w,256),x=line.getContext('2d',{willReadFrequently:true})
    const blob=await writePNG({width:b.w,height:b.h,strip:(y,h)=>{x.clearRect(0,0,b.w,256);s.lay(x,{x:b.x,y:b.y+y,w:b.w,h},0);return x.getImageData(0,0,b.w,h).data},step:()=>new Promise(r=>setTimeout(r))})
    await keep(id,blob);this.stored.add(id)
   })().finally(()=>this.saving.delete(id)))
   await this.saving.get(id)
  }
 }
 unsaved(ids){return [...ids].some(id=>this.surfaces.get(id)&&!this.stored.has(id))}
 // After a change: `now` is what the project shows, `kept` is what undo can still bring back.
 tidy(now,kept,gone){
  const had=[...this.surfaces.map.keys()],bytes=this.surfaces.tidy(now,kept)
  for(const id of had)if(!this.surfaces.get(id)&&this.stored.delete(id))gone(id)
  for(const id of this.images.keys())if(!now.has(id)&&!kept.has(id))this.images.delete(id)
  return bytes
 }
}
