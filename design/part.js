// Saves only the selected layers, as a transparent PNG that is as large as they are.
import {save,slug} from '../mockup/export.js'
import {canvasOf} from '../mockup/noise.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {fontsOf} from './painter.js'
import {writePNG} from './png.js'

// The edges of what the layers really paint, effects included.
export function inked(app,d){
 const k=Math.min(1,1400/Math.max(d.w,d.h)),w=Math.max(1,Math.ceil(d.w*k)),t=Math.max(1,Math.ceil(d.h*k)),c=canvasOf(w,t),x=c.getContext('2d',{willReadFrequently:true});app.painter.draw(x,d,[k,0,0,k,0,0],{background:false});const p=x.getImageData(0,0,w,t).data
 let a=w,b=t,r=-1,z=-1;for(let j=0,i=3;j<t;j++)for(let q=0;q<w;q++,i+=4)if(p[i]>2){if(q<a)a=q;if(q>r)r=q;if(j<b)b=j;if(j>z)z=j}
 if(r<0)return null;const x0=Math.max(0,Math.floor((a-1)/k)),y0=Math.max(0,Math.floor((b-1)/k));return {x:x0,y:y0,w:Math.min(d.w,Math.ceil((r+2)/k))-x0,h:Math.min(d.h,Math.ceil((z+2)/k))-y0}
}
export async function pngOf(app,d,{box,step}={}){
 await Promise.all([app.sources.all([d]),fontsOf([d])]);const b=box||inked(app,d);if(!b)return null
 const c=canvasOf(b.w,256),x=c.getContext('2d',{willReadFrequently:true});return {box:b,blob:await writePNG({width:b.w,height:b.h,ppi:d.ppi,step,strip:(y,h)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,b.w,256);app.painter.draw(x,d,[1,0,0,1,-b.x,-b.y-y],{exact:true,background:false});if(app.painter.missing)throw Error('A picture in this selection is missing. Replace or delete that layer first.');return x.getImageData(0,0,b.w,h).data}})}
}
export async function exportPart(app){
 const s=app.state;if(!s.pick.length)return app.tell('Select the layers to export first.',true);const {busy}=document.body.dataset;if(busy)return
 try{app.tell('Making the PNG');const made=await pngOf(app,C.soloOf(s.design,s.pick));if(!made)return app.tell('These layers are still empty.',true)
  const file={name:slug(s.pick.length>1?s.design.name+' part':s.picked[0].name)+'.png',blob:made.blob};save(file);app.lastExport=file;app.tell('Saved as '+file.name+', '+made.box.w+' × '+made.box.h+' px with a transparent background.')
 }catch(e){console.error(e);app.tell(e.message,true)}
}
