// Contour: borders around the shape of artwork, one after the other from the inside out. Each stays a setting of the layer, so it can
// change, move or go at any time, and the artwork is never touched.
import {uid} from '../mockup-core.mjs'
import {cleanFx,fxStart} from '../design-core.mjs'
import {fxLimit} from '../design-fx.mjs'
import {button,choice,follow,h,icon,note,slider,tool} from '../mockup/ui.js'
import * as E from './edit.js'
import {controls,picture,thumbOf} from './fxside.js'
import {around,move,mul,scale} from './matrix.js'
import {menu} from './menu.js'
import {plainInk} from './shapes.js'
import {askText,fold} from './sides.js'

const W='#f5f5f7',K='#1d1d1f',B='#007aff',one=(ink,width,more={})=>({ink,width,...more})
// Widths fit artwork that fills an artboard of about 4500 pixels.
export const contourSets=[
 {id:'white',name:'Clean white',use:'Makes any graphic stand out on a dark garment',list:[one(W,38)]},
 {id:'black',name:'Clean black',use:'A dark edge for light garments',list:[one(K,38)]},
 {id:'double',name:'Double',use:'White, then black',list:[one(W,34),one(K,34)]},
 {id:'sticker',name:'Sticker border',use:'One smooth white shape behind everything',list:[one(W,86,{holes:'fill',smooth:130})]},
 {id:'varsity',name:'Varsity',use:'Cream, then a wide dark blue with corners',list:[one('#f3e2c7',30,{corner:'sharp'}),one('#10204a',52,{corner:'sharp'})]},
 {id:'racing',name:'Racing',use:'Three quick lines',list:[one(W,20,{corner:'sharp'}),one(K,42,{corner:'sharp'}),one(B,20,{corner:'sharp'})]},
 {id:'patch',name:'Embroidered patch',use:'Cloth and a stitched edge',list:[one('#f3e2c7',80,{holes:'fill',smooth:160}),one('#10204a',74,{look:'satin'})]},
 {id:'vintage',name:'Vintage offset',use:'A thin line with a gap',list:[one('#f3e2c7',22,{gap:34,holes:'none'})]},
 {id:'heavy',name:'Heavy streetwear',use:'A thick black block with a white rim',list:[one(K,110,{holes:'fill',corner:'bevel'}),one(W,26)]},
 {id:'dtf',name:'DTF white edge',use:'A thin white rim that hides small shifts in the print',list:[one('#ffffff',14,{holes:'both'})]}
]
const open={id:'',sets:false},units={px:['px',()=>1,1],mm:['mm',d=>d.ppi/25.4,2],in:['in',d=>d.ppi,3]}
const wears=l=>l&&l.type!=='adjust',mine=l=>(l?.fx||[]).filter(f=>f.kind==='contour')
// Small artwork gets a thinner border than artwork that fills the board.
const fit=(app,l)=>{const d=app.state.design,b=E.boundsOf(app,d,[l.id]);return b?Math.min(1.1,Math.max(.22,Math.max(b.w,b.h)/(Math.max(d.w,d.h)*.62))):1}
const make=(app,l,set,k=fit(app,l))=>{const d=app.state.design,px=['width','gap','smooth','soft'];return cleanFx([{id:uid(),kind:'contour',on:true,opacity:1,blend:'normal',set:fxStart('contour',d,Object.fromEntries(Object.entries(set).map(([n,v])=>[n,px.includes(n)?v*k:v])))}])[0]}
// White around dark artwork, black around light artwork.
function firstInk(app,l){const p=picture(app,[l.id],true,160);let sum=0,n=0;for(let i=0;i<p.length;i+=4)if(p[i+3]>127){sum+=p[i]*.3+p[i+1]*.59+p[i+2]*.11;n++}return n&&sum/n>176?K:W}
export function addContour(app,set,name='Add contour'){
 const s=app.state;let last='';E.change(app,name,l=>{if(!wears(l))return;if((l.fx?.length||0)>=fxLimit)return app.tell('A layer can wear up to '+fxLimit+' effects.',true);const old=mine(l).at(-1),dark=old&&plainInk(old.set.ink),f=make(app,l,set||{ink:!old?firstInk(app,l):dark===W||dark==='#ffffff'?K:W,width:old?old.set.width/fit(app,l)*4500/Math.max(s.design.w,s.design.h):38});const at=l.fx?l.fx.findLastIndex(x=>x.kind==='contour')+1:0;(l.fx||=[]).splice(at||l.fx.length,0,f);last=f.id});if(!last)return
 open.id=last;show(app)
}
export function wearContours(app,preset){
 E.change(app,'Contour “'+preset.name+'”',l=>{if(!wears(l))return;const rest=(l.fx||[]).filter(f=>f.kind!=='contour'),k=preset.base?Math.max(app.state.design.w,app.state.design.h)/preset.base*4500/Math.max(app.state.design.w,app.state.design.h):fit(app,l);l.fx=[...preset.list.map(x=>make(app,l,x,k)),...rest].slice(0,fxLimit)});open.id='';open.sets=false;show(app)
}
const show=app=>{sessionStorage.setItem('stak.fold.Contour','1');app.space.panels(true);requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.querySelector('#look .contours');b?.closest('details').scrollIntoView({block:'start'});b?.querySelector('li[data-on]')?.scrollIntoView({block:'nearest'})}))}
// What the button, the menus and the search run.
export function contourTool(app,at){
 document.querySelector('.toast .link')?.closest('.toast').remove()
 const s=app.state,list=s.picked.filter(wears);if(!list.length)return app.tell('Select the artwork that should get a contour.',true)
 if(list.length>1)return menu([{name:'One border around all of it',icon:'group',about:'The layers become a group',run:()=>{E.group(app);addContour(app)}},{name:'A border around each one',icon:'contour',run:()=>addContour(app)}],{at:at?.isConnected?at:null,x:innerWidth/2-120,y:innerHeight/2-80,label:'Add contour',tell:t=>app.tell(t,true)})
 if(list[0].type==='fill')return app.tell('A color fill covers the whole artboard, so it has no shape to go around.',true)
 if(!mine(list[0]).length)return addContour(app);open.id=mine(list[0])[0].id;show(app);if(app.space.tool!=='select')app.space.use('select')
}
// How much of the artwork with its borders lies outside the artboard. The board cuts it off in every file.
function tooFar(app,l){
 const d=app.state.design,b=E.boundsOf(app,d,[l.id]);if(!b)return null;let r=0;for(const f of mine(l))if(f.on&&f.set.side!=='inside')r+=f.set.gap+f.set.width/(f.set.side==='center'?2:1);const over=Math.max(r-b.x,r-b.y,b.x+b.w+r-d.w,b.y+b.h+r-d.h);return over>.5?{b,r}:null
}
export const contourKey=(app,l)=>{const m=mine(l);return m.length?[m.map(f=>[f.id,f.on]),open.id,open.sets,!!tooFar(app,l),app.space.set.contourUnit,app.space.set.contours?.length]:0}
export function contourSide(app,l,first,ch){
 const list=mine(first);if(!list.length)return null
 const {space}=app,d=app.state.design,unit=space.set.contourUnit||'px',[name,per]=units[unit],k=per(d),by=(id,fn)=>x=>{const f=x.fx?.find(f=>f.id===id);if(f)fn(f,x)}
 const swap=(i,to)=>ch('Reorder contours',x=>{const at=x.fx.map((f,n)=>f.kind==='contour'?n:-1).filter(n=>n>=0),a=x.fx[at[i]];x.fx[at[i]]=x.fx[at[to]];x.fx[at[to]]=a})
 const now=f=>()=>l().fx?.find(x=>x.id===f.id)||f,row=(f,i)=>{
  const on=open.id===f.id,get=now(f),put=(n,v)=>ch('Contour '+n,by(f.id,q=>{q.set[n]=v}),'contour'+f.id+n),dot=h('i.dot'),wide=h('small');follow(()=>{const {ink,width}=get().set;dot.style.background=plainInk(ink);wide.textContent=+(width/k).toFixed(units[unit][2])+' '+name})
  return h('li',{'data-on':on||null,'data-off':f.on?null:''},h('div.fxHead',{},tool(f.on?'eye':'hidden',(f.on?'Turn off':'Turn on')+' contour '+(i+1),()=>ch(f.on?'Contour off':'Contour on',by(f.id,q=>{q.on=!q.on}))),h('button.fxName',{type:'button','aria-expanded':String(on),onclick:()=>{open.id=on?'':f.id;space.panels(true)}},h('span',{},dot,'Contour '+(i+1),wide),icon(on?'down1':'right1')),tool('up','Move contour '+(i+1)+' closer to the artwork',()=>swap(i,i-1),{disabled:!i}),tool('down','Move contour '+(i+1)+' further out',()=>swap(i,i+1),{disabled:i===list.length-1}),tool('trash','Remove contour '+(i+1),()=>ch('Remove contour',x=>{x.fx=x.fx.filter(q=>q.id!==f.id);if(!x.fx.length)delete x.fx}))),
   on&&h('div.fxBody',{},controls(app,l,f,ch,{per:k,unit:name,after:{width:slider('Opacity',{get:()=>get().opacity,set:v=>ch('Contour opacity',by(f.id,q=>{q.opacity=v}),'contouro'+f.id)})}})))
 }
 const far=tooFar(app,first),warn=far&&h('div.careful',{},icon('info'),h('p',{},'The border reaches past the edge of the artboard. That part will be missing in your print file.'),button('Shrink to fit',()=>{const {b,r}=far,to=Math.min((d.w-r*2)/b.w,(d.h-r*2)/b.h,1);if(to<=.05)return app.tell('This border is too wide for the artboard. Make it thinner first.',true);const w=b.w*to,t=b.h*to,x0=b.x+(b.w-w)/2,y0=b.y+(b.h-t)/2;E.transform(app,'Fit with contour',mul(move(Math.min(Math.max(x0,r),d.w-r-w)-x0,Math.min(Math.max(y0,r),d.h-r-t)-y0),around(scale(to),b.x+b.w/2,b.y+b.h/2)));space.panels(true)},{cls:'outline'}))
 const own=space.set.contours||[],pics=h('div.setGrid',{},[...own,...contourSets].map(p=>{const host=h('i.fxPic');thumbOf(app,'contour'+(p.key||p.id),()=>p.list.map(s=>({id:uid(),kind:'contour',on:true,opacity:1,blend:'normal',set:fxStart('contour',{w:1400,h:1400},{...s,...Object.fromEntries(['width','gap','smooth','soft'].filter(n=>s[n]).map(n=>[n,s[n]*2]))})}))).then(c=>{const o=c.cloneNode();o.getContext('2d').drawImage(c,0,0);host.replaceChildren(o)});return h('div.fxCell',{},h('button',{type:'button',title:p.use||'',onclick:()=>wearContours(app,p)},host,h('b',{},p.name)),p.key&&tool('trash','Forget “'+p.name+'”',()=>space.keep({contours:own.filter(q=>q.key!==p.key)})))}))
 return fold('Contour',h('div.contours',{},h('ol.fxList',{},list.map(row)),warn,button('Add another contour',()=>addContour(app),{name:'plus',cls:'outline wide'}),
  h('div.pair',{},button(open.sets?'Close presets':'Presets',()=>{open.sets=!open.sets;space.panels(true)},{name:'templates',cls:'outline','aria-expanded':String(open.sets)}),button('Save preset',async()=>{const n=await askText('Save contour preset','Name','My contour '+(own.length+1));if(n){const z=4500/Math.max(d.w,d.h);space.keep({contours:[{key:uid(),name:n,base:4500,list:list.map(({set})=>({...structuredClone(set),width:set.width*z,gap:set.gap*z,smooth:set.smooth*z,soft:set.soft*z}))},...own].slice(0,40)});app.tell('Saved. Your presets stay in this browser.')}},{name:'star',cls:'outline'})),
  open.sets&&pics,choice('Measure in',Object.entries(units).map(([v,[n]])=>[v,n]),{get:()=>unit,set:v=>space.keep({contourUnit:v})}),note('A contour is part of the artwork and prints in its own color. The white ink that a printer puts under a print is something else. You make that with “Separate inks”.')))
}
