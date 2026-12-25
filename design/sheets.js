// The link between artboards and the 3D garment. The garment prints an ordinary picture, and this keeps one per artboard that is
// always up to date. It redraws only the part that changed, and at a size the garment can show.
import {canvasOf} from '../mockup/noise.js'
import {drawAway} from './away.js'
import {reaches} from '../design-core.mjs'
import {join} from './matrix.js'

export class Sheets{
 constructor(app){this.app=app;this.map=new Map();this.size=app.low?1024:2048;this.stamps=0}
 // Something in a picture arrived or changed, so everything has to be drawn again.
 stale(){for(const s of this.map.values()){s.full=true;s.stamp=++this.stamps}}
 // Someone is painting: only this box of the artboard is different. Artboards that show this one are drawn again as a whole.
 touch(id,box){
  for(const [k,v] of this.map)if(k!==id&&!v.full&&reaches(this.app.state.project.designs||[],k,id)){v.full=true;v.stamp=++this.stamps}
  const s=this.map.get(id);if(s){s.dirty=join(s.dirty,box);s.stamp=++this.stamps}}
 // A finished stroke is saved under a new name, but it already is in the picture.
 adopt(id){const s=this.map.get(id),d=this.app.state.project.designs?.find(x=>x.id===id);if(s&&d&&!s.full){s.design=d;s.all=this.app.state.project.designs;s.key=this.app.sources.boardKey(d)}}
 sharp(on){const size=on?4096:this.app.low?1024:2048;if(size!==this.size){this.size=size;this.stale()}}
 entry(id){
  const d=this.app.state.project.designs?.find(x=>x.id===id);if(!d)return null
  const k=Math.min(1,this.size/Math.max(d.w,d.h)),w=Math.max(1,Math.round(d.w*k)),h=Math.max(1,Math.round(d.h*k));let s=this.map.get(id)
  if(!s||s.canvas.width!==w||s.canvas.height!==h)this.map.set(id,s={canvas:canvasOf(w,h),key:'',stamp:0,dirty:null,full:true})
  if(s.design!==d||s.all!==this.app.state.project.designs){s.design=d;s.all=this.app.state.project.designs;const key=this.app.sources.boardKey(d);if(key!==s.key){s.key=key;s.full=true;s.stamp=++this.stamps}}
  return s
 }
 stamp=id=>this.entry(id)?.stamp||0
 get=id=>{
  const s=this.entry(id);if(!s)return null
  if(!s.full&&!s.dirty)return s.canvas
  const c=s.canvas,x=c.getContext('2d'),view=[c.width/s.design.w,0,0,c.height/s.design.h,0,0],d=s.dirty,clip=s.full?null:{x:Math.floor(d.x*view[0])-1,y:Math.floor(d.y*view[3])-1,w:Math.ceil(d.w*view[0])+3,h:Math.ceil(d.h*view[3])+3}
  x.setTransform(1,0,0,1,0,0);clip?x.clearRect(clip.x,clip.y,clip.w,clip.h):x.clearRect(0,0,c.width,c.height)
  this.app.painter.draw(x,s.design,view,{clip});s.full=false;s.dirty=null;return c
 }
 // For a file: a large artboard is drawn by a worker, with the same code. Where that can't be, `get` draws it here.
 async ahead(d){
  const s=this.entry(d.id);if(!s||!s.full)return;const {width:w,height:h}=s.canvas,pic=await drawAway(this.app,d,{scale:w/d.w,size:[w,h]});if(!pic)return
  if(s.full&&s.design===d&&s.canvas.width===w&&s.canvas.height===h){const x=s.canvas.getContext('2d');x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,h);x.drawImage(pic,0,0);s.full=false;s.dirty=null}pic.close()
 }
 forget(){const ids=new Set((this.app.state.project.designs||[]).map(d=>d.id));for(const id of this.map.keys())if(!ids.has(id))this.map.delete(id)}
}
