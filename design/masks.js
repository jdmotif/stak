// Working on a mask: a bar that says so, three ways to look at the mask, and showing or hiding everything at once.
import {uid} from '../mockup-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {ask,button,choice,collect,h,icon} from '../mockup/ui.js'
import * as C from './craft.js'
import {boxOf,corners,mul,scale} from './matrix.js'

const $=id=>document.getElementById(id)
export const maskTo=(app,all)=>C.changeMask(app,all?'Hide all with the mask':'Show all again',m=>{m.kind='paint';delete m.path;m.art=null;m.show=all;m.m=[1,0,0,1,0,0];m.on=true})
export async function applyMask(app){
 const l=app.state.picked[0];if(!l?.mask)return;if(await ask('Apply the mask for good?','The hidden parts of “'+l.name+'” are deleted, and it becomes a paint layer. Its effects are painted in too. Undo brings the mask back.',{yes:'Apply mask'}))await app.space.flatten()
}
// The mask as a sheet over the artwork: hidden parts in red, or the mask itself in black and white.
export function maskSheet(desk,x){
 const {app}=desk,view=app.maskView,d=desk.design,l=view&&d.layers.find(q=>q.id===app.state.ui.mask);if(!l?.mask)return;const k=.5,w=Math.ceil(desk.w*k),t=Math.ceil(desk.h*k),live=!!app.painter.live?.mask,key=JSON.stringify([view,desk.matrix,w,t,l.mask,l.id]);let e=desk.veil
 if(e?.key!==key||live||e.live){
  const c=e?.c?.width===w&&e.c.height===t?e.c:canvasOf(w,t),y=c.getContext('2d');y.setTransform(1,0,0,1,0,0);y.clearRect(0,0,w,t);const fill=(color,mask)=>({id:mask?l.id:uid(),type:'fill',name:'',visible:true,opacity:1,blend:'normal',parent:null,color,...(mask&&{mask:{...l.mask,on:true,...mask}})}),m=mul(scale(k),desk.matrix)
  app.painter.draw(y,{...d,background:null,layers:view==='mask'?[fill('#000000'),fill('#ffffff',{})]:[fill('#ff2d55',{show:!l.mask.show})]},m,{background:false});e=desk.veil={key,c,live}
 }
 const b=boxOf(corners(desk.matrix,{x:0,y:0,w:d.w,h:d.h}));x.save();x.beginPath();x.rect(b.x,b.y,b.w,b.h);x.clip();x.globalAlpha=view==='mask'?1:.5;x.drawImage(e.c,0,0,w,t,0,0,w/k,t/k);x.restore()
}
let host=null,shown=''
export function maskBar(app){
 const s=app.state,l=s.design?.layers.find(x=>x.id===s.ui.mask),on=!!l?.mask&&s.ui.space!=='mockup'&&s.ui.side!=='booth',{space}=app,key=on?[l.id,l.name,l.mask.kind,l.mask.show,l.mask.on,space.tool,app.maskView].join():'';if(key===shown&&host)return;shown=key
 if(!host)$('desk').append(host=h('div.maskBar',{hidden:true,role:'group','aria-label':'Mask'}));host.hidden=!on;document.body.toggleAttribute('data-masking',on);if(!on){if(app.maskView){app.maskView='';space.desk.draw('all')}return}
 const use=(tool,name,i)=>button(name,()=>space.use(tool),{name:i,cls:'outline','aria-pressed':String(space.tool===tool)}),view=v=>{app.maskView=v;space.desk.draw('all');maskBar(app)}
 host.replaceChildren(...[h('b',{},icon('mask'),h('span',{},'Editing the mask of “'+l.name+'”')),l.mask.kind==='paint'&&[use('eraser','Hide','hidden'),use('brush','Show','eye')],...collect(()=>[choice('View',[['','Artwork'],['overlay','Overlay'],['mask','Mask']],{get:()=>app.maskView||'',set:view})]).node,button('Show all',()=>maskTo(app,false),{cls:'outline',title:'Brings the whole original back'}),button('Done',()=>{s.set({mask:''});space.use('select')},{cls:'primary'})].flat().filter(Boolean))
}
