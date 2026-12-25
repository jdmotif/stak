// Working on a mask: a bar that says so, three ways to look at the mask, and showing or hiding everything at once.
import {uid} from '../mockup-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {ask,button,choice,collect,follow,h,icon,number,slider,toggle} from '../mockup/ui.js'
import * as A from './area.js'
import * as C from './craft.js'
import {menu} from './menu.js'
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
// The mask as it was when the designer started on it, so that everything done since can be taken back at once.
let begun={id:'',mask:''}
const begin=l=>{if(begun.id!==l?.id)begun={id:l?.id||'',mask:l?JSON.stringify(l.mask):''}}
export const maskBack=app=>{const l=app.state.picked[0];if(l?.mask&&begun.id===l.id)C.changeMask(app,'Restore the mask',m=>{for(const k of Object.keys(m))delete m[k];Object.assign(m,JSON.parse(begun.mask))})}
// Works out the edge again, from what the mask shows now. Softness that was a setting stays one.
export function reshapeMask(app,name,fn){
 const l=app.state.picked[0];if(!l?.mask)return;const d=app.state.design,area=A.ofMask(app.painter,d,{...l,mask:{...l.mask,density:1,feather:0}});let next;try{next=fn(d,area)}catch(e){console.warn(e);return app.tell('This mask is too large to change in this browser.',true)}
 C.changeMask(app,name+' mask',(m,x,p)=>{m.kind='paint';delete m.path;m.show=true;m.m=[1,0,0,1,0,0];m.art=C.record(app,p,next,'Mask')})
}
let by=0
// What the panel on the right shows while a mask is in hand.
export function maskPanel(app,l,{artThumb,maskThumb}){
 const s=app.state,{space}=app,m=()=>s.picked[0]?.mask||l.mask,change=(n,fn,merge)=>C.changeMask(app,n,fn,merge),d=s.design,step=Math.max(1,Math.round(Math.max(d.w,d.h)/500)),paint=l.mask.kind==='paint',raw=v=>v
 by||=step;const face=(on,name,pic,run)=>h('button',{type:'button','aria-pressed':String(on),onclick:run},h('i.pic',{},pic),h('span',{},name)),mode=(id,n,i,about)=>button(n,()=>space.use(id),{name:i,cls:'outline',title:about,'aria-pressed':String(space.tool===id)})
 return h('div.maskPanel',{},h('h3',{},icon('mask'),'Editing mask'),
  h('div.faces',{role:'group','aria-label':'What you are working on'},face(false,'Artwork',artThumb(app,l),()=>s.set({mask:''})),face(true,'Mask',maskThumb(app,l),()=>{})),
  h('small.fine',{},paint?'White shows the artwork, black hides it. Nothing is deleted.':'This mask is a shape. Its points can be moved with the pen.'),
  paint?h('div.maskModes',{role:'group','aria-label':'What the brush does'},mode('brush','Reveal','eye','Paint to bring the artwork back'),mode('eraser','Hide','hidden','Paint to hide the artwork'),button('Restore',()=>maskBack(app),{name:'undo',cls:'outline',title:'Puts the mask back to how it was when you started on it'})):button('Edit points',()=>space.use('pen'),{name:'pen',cls:'outline wide'}),
  slider('Density',{get:()=>m().density,set:v=>change('Mask strength',x=>{x.density=v},'density')}),slider('Feather',{get:()=>m().feather,set:v=>change('Soft mask',x=>{x.feather=v},'feather'),min:0,max:200,step:1,show:raw,read:raw,unit:'px'}),
  h('div.maskGrow',{},number('Edge by',{get:()=>by,set:v=>{by=Math.min(400,Math.max(1,Math.round(v)))},unit:()=>'px',places:0}),button('Expand',()=>reshapeMask(app,'Expand',(d,a)=>A.grow(d,a,by)),{name:'plus',cls:'outline'}),button('Contract',()=>reshapeMask(app,'Contract',(d,a)=>A.grow(d,a,-by)),{name:'minus',cls:'outline'})),
  h('div.pair',{},button('Refine edges',e=>menu([{name:'Smooth the edge',about:'Takes out steps and small teeth',icon:'curve',run:()=>reshapeMask(app,'Smooth',(d,a)=>A.smooth(d,a,by*2))},{name:'Soften the edge',icon:'round',run:()=>reshapeMask(app,'Soften',(d,a)=>A.feather(d,a,by*2))}],{at:e.currentTarget,label:'Refine edges'}),{name:'wand',cls:'outline'}),button('Invert',()=>change('Invert mask',x=>{x.show=!x.show}),{name:'invert',cls:'outline'}),button('Show all',()=>maskTo(app,false),{cls:'outline',title:'Brings the whole original back'}),button('Hide all',()=>maskTo(app,true),{cls:'outline',title:'Then paint with Reveal what should show'}),button('To selection',()=>C.maskToSelection(app),{name:'area',cls:'outline'})),
  toggle('Mask on',{get:()=>m().on,set:v=>change('Mask on or off',x=>{x.on=v})},'Off shows the whole artwork, and the mask is kept'),toggle('Moves with the layer',{get:()=>m().linked,set:v=>change('Link mask',x=>{x.linked=v})}),
  h('div.pair.tail',{},button('Apply mask',()=>applyMask(app),{cls:'outline',title:'Deletes the hidden parts for good'}),button('Delete mask',()=>C.dropMask(app),{name:'trash',cls:'outline'})),
  button('Done',()=>{s.set({mask:''});space.use('select')},{cls:'primary wide'}))
}
let host=null,shown=''
export function maskBar(app){
 const s=app.state,l=s.design?.layers.find(x=>x.id===s.ui.mask),on=!!l?.mask&&s.ui.space!=='mockup'&&s.ui.side!=='booth',{space}=app,key=on?[l.id,l.name,l.mask.kind,l.mask.show,l.mask.on,space.tool,app.maskView].join():'';if(key===shown&&host)return;shown=key;begin(on?l:null)
 if(!host)$('desk').append(host=h('div.maskBar',{hidden:true,role:'group','aria-label':'Mask'}));host.hidden=!on;document.body.toggleAttribute('data-masking',on);if(!on){if(app.maskView){app.maskView='';space.desk.draw('all')}return}
 const use=(tool,name,i)=>button(name,()=>space.use(tool),{name:i,cls:'outline','aria-pressed':String(space.tool===tool)}),view=v=>{app.maskView=v;space.desk.draw('all');maskBar(app)}
 host.replaceChildren(...[h('b',{},icon('mask'),h('span',{},'Editing mask: '+l.name)),l.mask.kind==='paint'&&[use('brush','Reveal','eye'),use('eraser','Hide','hidden'),button('Restore',()=>maskBack(app),{name:'undo',cls:'outline',title:'Puts the mask back to how it was when you started on it'})],...collect(()=>[choice('View',[['','Artwork'],['overlay','Overlay'],['mask','Mask']],{get:()=>app.maskView||'',set:view})]).node,button('Done',()=>{s.set({mask:''});space.use('select')},{cls:'primary'})].flat().filter(Boolean))
}
