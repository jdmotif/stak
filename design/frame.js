// What an artboard really holds: the box around everything that can be seen, and an artboard that fits it.
import {designLimits,masksOf} from '../design-core.mjs'
import {fxKinds} from '../design-fx.mjs'
import {canvasOf} from '../mockup/noise.js'
import {button,choice,dialog,h,note,toggle} from '../mockup/ui.js'
import {save} from '../mockup/export.js'
import {artFile} from './dialogs.js'
import * as E from './edit.js'
import {fontsOf} from './painter.js'
import {join,move,mul} from './matrix.js'

const ctx=c=>c.getContext('2d',{willReadFrequently:true})
// The same artwork on an artboard with other edges. Nothing in the project changes.
export function framed(d,{x,y,w,h}){
 const q=structuredClone(d),by=move(-x,-y);for(const l of q.layers){if(l.m){l.m=mul(by,l.m);E.settle(l)}for(const m of masksOf(l))m.m=mul(by,m.m)}return Object.assign(q,{w,h})
}
// How far effects such as borders and shadows can reach past a layer.
const reach=l=>(l.fx||[]).reduce((n,f)=>{const g=f.on&&fxKinds[f.kind].grow;return n+(typeof g==='function'?g(f.set):typeof g==='string'?f.set[g]:g||0)},0)
// The box around every pixel that can be seen, in pixels of the artboard. `past` also looks beyond its edges.
export function inkBox(app,d,{past=false,faint=8}={}){
 const plain={...d,background:null},shown=d.layers.filter(l=>E.isShown(d,l)&&l.type!=='group'&&l.type!=='adjust');if(!shown.length)return null;let u={x:0,y:0,w:d.w,h:d.h}
 if(past)for(const l of shown){if(l.type==='fill'||!l.m)continue;const b=E.boundsOf(app,d,[l.id]);if(!b)continue;const g=reach(l)+E.whole(d,l.id).reduce((n,x)=>Math.max(n,x===l?0:reach(x)),0)+d.layers.filter(x=>x.type==='group'&&E.below(d,x.id).includes(l.id)).reduce((n,x)=>n+reach(x),0)+2;u=join(u,{x:b.x-g,y:b.y-g,w:b.w+g*2,h:b.h+g*2})}
 u={x:Math.floor(u.x),y:Math.floor(u.y),w:Math.ceil(u.w)+1,h:Math.ceil(u.h)+1};const most=designLimits.side;if(u.w>most*2||u.h>most*2)u={x:0,y:0,w:d.w,h:d.h}
 const q=u.x||u.y||u.w!==d.w||u.h!==d.h?framed(plain,u):plain,look=(bx,by,w,h,k)=>{const c=canvasOf(Math.max(1,Math.ceil(w*k)),Math.max(1,Math.ceil(h*k)));app.painter.draw(ctx(c),q,[k,0,0,k,-bx*k,-by*k],{background:false});const p=ctx(c).getImageData(0,0,c.width,c.height).data;let l=1/0,t=1/0,r=-1,b=-1;for(let y=0,i=3;y<c.height;y++)for(let x=0;x<c.width;x++,i+=4)if(p[i]>faint){if(x<l)l=x;if(x>r)r=x;if(y<t)t=y;b=y}c.width=1;return r<0?null:{l:l/k+bx,t:t/k+by,r:(r+1)/k+bx,b:(b+1)/k+by}}
 const k=Math.min(1,1100/Math.max(u.w,u.h)),a=look(0,0,u.w,u.h,k);if(!a)return null;if(k===1)return {x:a.l+u.x,y:a.t+u.y,w:a.r-a.l,h:a.b-a.t}
 // The small look says roughly where the edges are. A thin strip at full size along each of them says it to the pixel.
 const s=Math.ceil(2/k)+2,inX=v=>Math.max(0,Math.min(u.w,Math.floor(v))),inY=v=>Math.max(0,Math.min(u.h,Math.floor(v))),L=look(inX(a.l-s),inY(a.t-s),s*2,a.b-a.t+s*2,1),R=look(inX(a.r-s),inY(a.t-s),s*2,a.b-a.t+s*2,1),T=look(inX(a.l-s),inY(a.t-s),a.r-a.l+s*2,s*2,1),B=look(inX(a.l-s),inY(a.b-s),a.r-a.l+s*2,s*2,1)
 const l=L?L.l:a.l,r=Math.min(u.w,R?R.r:a.r),t=T?T.t:a.t,b=Math.min(u.h,B?B.b:a.b);return {x:l+u.x,y:t+u.y,w:r-l,h:b-t}
}
// ----- Trim: takes the empty edge off, or leaves as much of it as wanted.
export async function trim(app){
 const s=app.state,d=s.design;if(!d)return app.tell('Open an artboard first.',true);if(!d.layers.length)return app.tell('This artboard is still empty.',true);await Promise.all([app.sources.all([d]),fontsOf([d])])
 const ink=inkBox(app,d,{past:true});if(!ink)return app.tell('There is nothing to see on this artboard, so there is nothing to trim.',true)
 const set=app.space.set.trim||{},o={left:true,right:true,top:true,bottom:true,room:set.room||0,unit:set.unit||'px'},cm=d.ppi/2.54,per=()=>({px:1,cm,mm:cm/10,in:d.ppi})[o.unit],view=canvasOf(1),info=h('p.note',{role:'status'}),pic=app.painter.picture({...d,background:null},700,{background:false})
 // Only the artboard itself is trimmed at the sides that are chosen. Artwork that reaches past an edge gets room there.
 const frame=()=>{const r=Math.round(o.room*per()),x0=o.left?Math.floor(ink.x)-r:0,y0=o.top?Math.floor(ink.y)-r:0,x1=o.right?Math.ceil(ink.x+ink.w)+r:d.w,y1=o.bottom?Math.ceil(ink.y+ink.h)+r:d.h;return {x:x0,y:y0,w:x1-x0,h:y1-y0}}
 const inCm=v=>(v/cm).toFixed(1),paint=()=>{
  const f=frame(),u=join({x:0,y:0,w:d.w,h:d.h},f),k=440/Math.max(u.w,u.h),x=ctx(view);view.width=Math.ceil(u.w*k);view.height=Math.ceil(u.h*k);x.drawImage(pic,-u.x*k,-u.y*k,d.w*k,d.h*k);x.fillStyle='#0b0c0ea8';x.beginPath();x.rect(0,0,view.width,view.height);x.rect((f.x-u.x)*k,(f.y-u.y)*k,f.w*k,f.h*k);x.fill('evenodd');x.strokeStyle='#2f93ff';x.lineWidth=2;x.strokeRect((f.x-u.x)*k+1,(f.y-u.y)*k+1,f.w*k-2,f.h*k-2)
  const same=!f.x&&!f.y&&f.w===d.w&&f.h===d.h,big=f.w>designLimits.side||f.h>designLimits.side||f.w<1||f.h<1;go.disabled=same||big;info.textContent=big?'That is larger than an artboard can be. Use less room.':same?'The artboard already fits.':'From '+d.w+' × '+d.h+' to '+f.w+' × '+f.h+' px. In print '+inCm(f.w)+' × '+inCm(f.h)+' cm. The artwork itself keeps its size and its pixels.'
 }
 const room=h('input',{type:'text',inputmode:'decimal','aria-label':'Room around the artwork',value:String(o.room)});room.oninput=()=>{const v=parseFloat(room.value.replace(',','.'));o.room=Number.isFinite(v)?Math.max(0,v):0;paint()}
 const units=h('select',{'aria-label':'Unit'},['px','mm','cm','in'].map(u=>h('option',{value:u},u)));units.value=o.unit;units.onchange=()=>{const px=o.room*per();o.unit=units.value;o.room=+(px/per()).toFixed(2);room.value=String(o.room);paint()}
 const side=k=>toggle({left:'Left',right:'Right',top:'Top',bottom:'Bottom'}[k],{get:()=>o[k],set:v=>{o[k]=v;paint()}})
 const go=button('Trim',()=>{const f=frame();app.space.keep({trim:{room:o.room,unit:o.unit}});win.close();E.frameDesign(app,f,'Trim transparent pixels');app.space.desk.reset();app.tell('Trimmed to '+f.w+' × '+f.h+' px. Undo brings the empty edge back.')},{cls:'primary'})
 const save=button('Only export it trimmed',async()=>{const f=frame();win.close();await trimmedPng(app,f)},{cls:'outline',name:'download',title:'Saves a transparent PNG cut to this frame and leaves the artboard as it is'})
 const win=dialog('Trim transparent pixels',h('div.trimBox',{},h('figure.checks',{},view),h('div',{},h('h4',{},'Sides'),h('div.sidesOf',{},['left','right','top','bottom'].map(side)),h('h4',{},'Leave some room'),h('div.pair',{},h('label.number',{},h('span',{},'Room'),room),units),info,note('Only empty space is taken away, never a part of your artwork.'))),{cls:'slim',actions:[button('Cancel',()=>win.close(),{cls:'link'}),save,go]});paint()
}
export async function trimmedPng(app,f=null){
 const d=app.state.design;if(!d?.layers.length)return app.tell('This artboard is still empty.',true);await Promise.all([app.sources.all([d]),fontsOf([d])]);const b=f||inkBox(app,d);if(!b)return app.tell('There is nothing to see on this artboard.',true)
 const at={x:Math.floor(b.x),y:Math.floor(b.y),w:Math.ceil(b.x+b.w)-Math.floor(b.x),h:Math.ceil(b.y+b.h)-Math.floor(b.y)};app.tell('Making the PNG');try{const x=await artFile(app,{...framed({...d,background:null},f||at)},{kind:'png'});x.name=x.name.replace('.png','-trimmed.png');save(x);app.lastExport=x;app.tell('Saved as '+x.name+', '+(f||at).w+' × '+(f||at).h+' px without a background.')}catch(e){console.error(e);app.tell(e.message||'The PNG could not be made.',true)}
}
