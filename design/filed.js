// One artboard as a finished picture file. The same code runs in the page and in a worker, so both give the same pixels.
import {canvasOf} from '../mockup/noise.js'
import {kinds,slug,Stopped,toBlob} from '../mockup/export.js'
import {inkSwapper} from '../mockup/inks.js'
import {rgbOf} from './adjust.js'
import {fontsOf} from './painter.js'
import {writePNG} from './png.js'

// Colors of the artwork can become others on the way out: some inks, or one tint for everything.
export async function drawFile(app,d,{kind='png',scale=1,ground='#ffffff',quality=.92,inks,tint:one,hard,signal,step=()=>{}}={}){
 const flat=one&&rgbOf(one).map(v=>v*255),dye=flat?()=>flat:inks&&inkSwapper(inks),tint=data=>{if(dye)for(let i=0;i<data.length;i+=4)if(data[i+3]){const m=dye(data[i],data[i+1],data[i+2]);if(flat){data[i]=m[0];data[i+1]=m[1];data[i+2]=m[2]}else{data[i]+=m[0];data[i+1]+=m[1];data[i+2]+=m[2]}}return data}
 await Promise.all([app.sources.all([d]),fontsOf([d])]);const w=Math.max(1,Math.round(d.w*scale)),t=Math.max(1,Math.round(d.h*scale)),view=y=>[w/d.w,0,0,t/d.h,0,-y],art=kind==='png'||kind==='webp'?d:{...d,background:d.background||ground}
 // While somebody paints or drags, the file waits, so the hand never does.
 const probe=()=>{if(app.painter.missing)throw Error('A picture in “'+d.name+'” is missing. Replace or delete that layer first.')},pause=async p=>{step(p);do{await new Promise(r=>setTimeout(r,app.space?.busy?80:0));if(signal?.aborted)throw new Stopped()}while(app.space?.busy)}
 try{
  if(kind==='png'||kind==='solid'){
   const line=canvasOf(w,256),x=line.getContext('2d',{willReadFrequently:true}),draw=(y,n)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,256);app.painter.draw(x,art,view(y),{exact:true});probe();const q=tint(x.getImageData(0,0,w,n).data);if(hard)for(let i=3;i<q.length;i+=4)q[i]=q[i]<128?0:255;return q}
   const blob=await writePNG({width:w,height:t,ppi:d.ppi*scale,strip:draw,step:pause});line.width=1;return {name:slug(d.name)+'.png',blob}
  }
  const c=canvasOf(w,t),x=c.getContext('2d');for(let y=0;y<t;y+=1024){app.painter.draw(x,art,view(0),{clip:{x:0,y,w,h:Math.min(1024,t-y)},exact:true});probe();await pause(Math.min(.9,(y+1024)/t))}
  if(dye){const i=x.getImageData(0,0,w,t);tint(i.data);x.putImageData(i,0,0)}const blob=await toBlob(c,kind,quality);c.width=1;return {name:slug(d.name)+'.'+kinds[kind][2],blob}
 }finally{app.painter.release()}
}
