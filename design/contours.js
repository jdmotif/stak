// Contour: borders around the shape of artwork, one after the other from the inside out. Each stays a setting of the layer, so it can
// change, move or go at any time, and the artwork is never touched.
import {uid} from '../mockup-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {cleanFx,fxStart} from '../design-core.mjs'
import {fxLimit} from '../design-fx.mjs'
import {button,choice,follow,h,icon,note,slider,tool} from '../mockup/ui.js'
import * as E from './edit.js'
import {controls,picture} from './fxside.js'
import {around,move,mul,scale} from './matrix.js'
import {menu} from './menu.js'
import {plainInk} from './shapes.js'
import {askText,fold} from './sides.js'
import {peekAt} from './folds.js'
import {words} from './touch.js'

const W='#f5f5f7',K='#1d1d1f',B='#007aff',one=(ink,width,more={})=>({ink,width,...more})
// Widths fit artwork that fills an artboard of about 4500 pixels. All of these were made for STAK.
const metal={kind:'linear',angle:90,stops:[[0,'#f7f9fc',1],[.28,'#8d97a6',1],[.46,'#eef2f7',1],[.54,'#4c5563',1],[.78,'#c9d0da',1],[1,'#6e7786',1]]}
export const contourSets=[
 {id:'white',name:'Clean White Outline',use:'Makes any graphic stand out on a dark garment',list:[one(W,38)]},
 {id:'black',name:'Clean Black Outline',use:'A dark edge for light garments',list:[one(K,38)]},
 {id:'double',name:'Double Contrast',use:'White, then black',list:[one(W,34),one(K,34)]},
 {id:'heavy',name:'Heavy Streetwear',use:'A thick black block with a white rim',list:[one(K,110,{holes:'fill',corner:'bevel'}),one(W,26)]},
 {id:'racing',name:'Motorsport Triple Outline',use:'Three quick lines',list:[one(W,20,{corner:'sharp'}),one(K,42,{corner:'sharp'}),one(B,20,{corner:'sharp'})]},
 {id:'varsity',name:'Varsity Outline',use:'Cream, then a wide dark blue with corners',list:[one('#f3e2c7',30,{corner:'sharp'}),one('#10204a',52,{corner:'sharp'})]},
 {id:'vintage',name:'Vintage Offset',use:'A thin line with a gap',list:[one('#f3e2c7',22,{gap:34,holes:'none'})]},
 {id:'sticker',name:'Sticker Cut',use:'One smooth white shape behind everything',list:[one(W,86,{holes:'fill',smooth:130})]},
 {id:'number',name:'Racing Number',use:'A white rim, then a dark block that leans to one side',list:[one(W,30,{corner:'sharp'}),one(K,30,{corner:'sharp',push:70,turn:40,holes:'none'})]},
 {id:'patch',name:'Embroidered Patch',use:'Cloth and a stitched edge',list:[one('#f3e2c7',80,{holes:'fill',smooth:160}),one('#10204a',74,{look:'satin'})]},
 {id:'chrome',name:'Chrome Edge',use:'Polished metal with a dark line on both sides',list:[one(K,12),one(metal,46),one(K,12)]},
 {id:'comic',name:'Comic Illustration',use:'A bold black line and a flat shadow',list:[one(K,30),one('#c9ccd3',10,{push:80,turn:45,holes:'none'})]},
 {id:'glow',name:'Soft Glow Border',use:'Light around the artwork. Soft edges need a printer that can print them',list:[one('#6fb7ff',70,{soft:90})]},
 {id:'thin',name:'Minimal Thin Line',use:'A hairline at a small distance',list:[one(W,9,{gap:18})]},
 {id:'reverse',name:'Reverse Outline',use:'A line inside the edge, so the artwork does not grow',list:[one(W,18,{side:'inside',gap:22})]},
 {id:'dtf',name:'DTF White Edge',use:'A thin white rim that hides small shifts in the print',list:[one('#ffffff',14,{holes:'both'})]}
]
const open={id:'',sets:true,all:false},units={px:['px',()=>1,1],mm:['mm',d=>d.ppi/25.4,2],in:['in',d=>d.ppi,3]}
const wears=l=>l&&l.type!=='adjust',mine=l=>(l?.fx||[]).filter(f=>f.kind==='contour')
// Small artwork gets a thinner border than artwork that fills the board.
const fit=(app,l)=>{const d=app.state.design,b=E.boundsOf(app,d,[l.id]);return b?Math.min(1.1,Math.max(.22,Math.max(b.w,b.h)/(Math.max(d.w,d.h)*.62))):1}
const make=(app,l,set,k=fit(app,l))=>{const d=app.state.design,px=['width','gap','smooth','soft','push','least'];return cleanFx([{id:uid(),kind:'contour',on:true,opacity:1,blend:'normal',set:fxStart('contour',d,Object.fromEntries(Object.entries(set).map(([n,v])=>[n,px.includes(n)?v*k:v])))}])[0]}
// White around dark artwork, black around light artwork.
function firstInk(app,l){const p=picture(app,[l.id],true,160);let sum=0,n=0;for(let i=0;i<p.length;i+=4)if(p[i+3]>127){sum+=p[i]*.3+p[i+1]*.59+p[i+2]*.11;n++}return n&&sum/n>176?K:W}
export function addContour(app,set,name='Add contour'){
 const s=app.state;let last='';E.change(app,name,l=>{if(!wears(l))return;if((l.fx?.length||0)>=fxLimit)return app.tell('A layer can wear up to '+fxLimit+' effects.',true);const old=mine(l).at(-1),dark=old&&plainInk(old.set.ink),f=make(app,l,set||{ink:!old?firstInk(app,l):dark===W||dark==='#ffffff'?K:W,width:old?old.set.width/fit(app,l)*4500/Math.max(s.design.w,s.design.h):38});const at=l.fx?l.fx.findLastIndex(x=>x.kind==='contour')+1:0;(l.fx||=[]).splice(at||l.fx.length,0,f);last=f.id});if(!last)return
 open.id=last;show(app)
}
export function wearContours(app,preset){
 E.change(app,'Contour “'+preset.name+'”',l=>{if(!wears(l))return;const rest=(l.fx||[]).filter(f=>f.kind!=='contour'),k=preset.base?Math.max(app.state.design.w,app.state.design.h)/preset.base*4500/Math.max(app.state.design.w,app.state.design.h):fit(app,l);l.fx=[...preset.list.map(x=>make(app,l,x,k)),...rest].slice(0,fxLimit)});open.id='';stopTrying(app);show(app)
}
const stopTrying=app=>{if(app.space.desk?.tried)app.space.desk.tryOn(null)},scaled=(app,l,p)=>p.base?Math.max(app.state.design.w,app.state.design.h)/p.base*4500/Math.max(app.state.design.w,app.state.design.h):fit(app,l),dressIn=(app,p)=>l=>({...l,fx:[...p.list.map(x=>make(app,l,x,scaled(app,l,p))),...(l.fx||[]).filter(f=>f.kind!=='contour')].slice(0,fxLimit)})
// Small pictures of the selected artwork itself, with every set of borders. The lines are drawn wider, or nobody would see them so small.
const pics=new Map();async function tiles(app,l,jobs,alive){
 const d=app.state.design,b=E.boundsOf(app,d,[l.id]),key=JSON.stringify([l.id,l.art,l.text,l.fill,l.shape,l.path?.length,l.mask?.art,l.w,l.h,l.type==='group'?E.below(d,l.id).length:0]);if(!b)return;await app.sources.all([d]);const size=Math.round(92*Math.min(2,devicePixelRatio||1)),all=E.whole(d,l.id),plain=x=>({...x,opacity:1,blend:'normal',visible:true,parent:null,clip:undefined}),put=(c,z,X,Y,look)=>app.painter.draw(c.getContext('2d',{willReadFrequently:true}),{...d,background:null,layers:all.map(x=>x.id===l.id?look(plain(x)):x)},[z,0,0,z,c.width/2-X*z,c.height/2-Y*z],{background:false});if(pics.size>90)pics.clear()
 // What can really be seen of it, without the empty room around it.
 const look=canvasOf(96),q=96/Math.max(b.w,b.h);put(look,q,b.x+b.w/2,b.y+b.h/2,x=>({...x,fx:(x.fx||[]).filter(f=>f.kind!=='contour')}));const a=look.getContext('2d').getImageData(0,0,96,96).data;let x0=96,y0=96,x1=-1,y1=-1;for(let i=0;i<9216;i++)if(a[i*4+3]>20){const x=i%96,y=i/96|0;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}if(x1<0)return;const cx=b.x+b.w/2+((x0+x1+1)/2-48)/q,cy=b.y+b.h/2+((y0+y1+1)/2-48)/q,z=size/(Math.max(x1-x0+1,y1-y0+1)/q*1.34)
 for(const [host,p] of jobs){if(!alive())return;const id=key+(p.key||p.id);let c=pics.get(id);if(!c){c=canvasOf(size);const boost=Math.max(1,size*.05/(38*fit(app,l)*z)),wide={...p,list:p.list.map(x=>Object.fromEntries(Object.entries(x).map(([n,v])=>[n,['width','gap','smooth','soft','push'].includes(n)?v*boost:v])))};put(c,z,cx,cy,dressIn(app,wide));pics.set(id,c)}const o=canvasOf(size);o.getContext('2d').drawImage(c,0,0);host.replaceChildren(o);await new Promise(q=>setTimeout(q))}
}
const show=app=>{peekAt('Contour',app.state.pick.join());app.space.panels(true);requestAnimationFrame(()=>requestAnimationFrame(()=>{const b=document.querySelector('#look .contours');b?.closest('details').scrollIntoView({block:'start'});b?.querySelector('li[data-on]')?.scrollIntoView({block:'nearest'})}))}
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
 const d=app.state.design,b=E.boundsOf(app,d,[l.id]);if(!b)return null;let r=0;for(const f of mine(l))if(f.on&&f.set.side!=='inside')r+=f.set.gap+f.set.width/(f.set.side==='center'?2:1)+(f.set.push||0);const over=Math.max(r-b.x,r-b.y,b.x+b.w+r-d.w,b.y+b.h+r-d.h);return over>.5?{b,r,over:{left:r-b.x,top:r-b.y,right:b.x+b.w+r-d.w,bottom:b.y+b.h+r-d.h}}:null
}
export const contourKey=(app,l)=>{const m=mine(l);return m.length?[m.map(f=>[f.id,f.on]),open.id,open.sets,open.all,!!tooFar(app,l),app.space.set.contourUnit,app.space.set.contours?.length]:0}
export function contourSide(app,l,first,ch){
 const list=mine(first);if(!list.length)return null
 const {space}=app,d=app.state.design,unit=space.set.contourUnit||'px',[name,per]=units[unit],k=per(d),by=(id,fn)=>x=>{const f=x.fx?.find(f=>f.id===id);if(f)fn(f,x)}
 const swap=(i,to)=>ch('Reorder contours',x=>{const at=x.fx.map((f,n)=>f.kind==='contour'?n:-1).filter(n=>n>=0),a=x.fx[at[i]];x.fx[at[i]]=x.fx[at[to]];x.fx[at[to]]=a})
 // Pull a contour by its grip. A line shows where it will go.
 const place=(i,to)=>{if(to===i)return;ch('Reorder contours',x=>{const at=x.fx.map((f,n)=>f.kind==='contour'?n:-1).filter(n=>n>=0),all=at.map(n=>x.fx[n]),[f]=all.splice(i,1);all.splice(to,0,f);at.forEach((n,j)=>{x.fx[n]=all[j]})})}
 const lift=(e,i)=>{e.preventDefault();const li=e.currentTarget.closest('li'),ol=li.parentNode,grip=e.currentTarget;let to=i;try{grip.setPointerCapture(e.pointerId)}catch{}li.classList.add('drag');const mark=()=>[...ol.children].forEach((x,n)=>{x.toggleAttribute('data-before',to<i&&n===to);x.toggleAttribute('data-after',to>i&&n===to)});grip.onpointermove=q=>{const rows=[...ol.children];to=rows.findIndex(x=>q.clientY<x.getBoundingClientRect().bottom);if(to<0)to=rows.length-1;mark()};grip.onpointerup=()=>{grip.onpointermove=grip.onpointerup=null;li.classList.remove('drag');const n=to;to=i;mark();place(i,n)};grip.onpointercancel=()=>{to=i;mark();li.classList.remove('drag');grip.onpointermove=grip.onpointerup=null}}
 const now=f=>()=>l().fx?.find(x=>x.id===f.id)||f,row=(f,i)=>{
  const on=open.id===f.id,get=now(f),put=(n,v)=>ch('Contour '+n,by(f.id,q=>{q.set[n]=v}),'contour'+f.id+n),dot=h('i.dot'),wide=h('small');follow(()=>{const {ink,width}=get().set;dot.style.background=plainInk(ink);wide.textContent=+(width/k).toFixed(units[unit][2])+' '+name})
  return h('li',{'data-on':on||null,'data-off':f.on?null:'','data-row':i},h('div.fxHead',{},list.length>1&&h('button.tool.fxGrip',{type:'button',title:'Drag to change the order','aria-label':'Drag contour '+(i+1)+' to another place',onpointerdown:e=>lift(e,i)},icon('grip')),tool(f.on?'eye':'hidden',(f.on?'Turn off':'Turn on')+' contour '+(i+1),()=>ch(f.on?'Contour off':'Contour on',by(f.id,q=>{q.on=!q.on}))),h('button.fxName',{type:'button','aria-expanded':String(on),onclick:()=>{open.id=on?'':f.id;space.panels(true)}},h('span',{},dot,'Contour '+(i+1),wide),icon(on?'down1':'right1')),tool('up','Move contour '+(i+1)+' closer to the artwork',()=>swap(i,i-1),{disabled:!i}),tool('down','Move contour '+(i+1)+' further out',()=>swap(i,i+1),{disabled:i===list.length-1}),tool('copy','Duplicate contour '+(i+1),()=>ch('Duplicate contour',x=>{const at=x.fx.findIndex(q=>q.id===f.id);if(x.fx.length>=fxLimit)return app.tell('A layer can wear up to '+fxLimit+' effects.',true);x.fx.splice(at+1,0,{...structuredClone(x.fx[at]),id:uid()})})),tool('trash','Remove contour '+(i+1),()=>ch('Remove contour',x=>{x.fx=x.fx.filter(q=>q.id!==f.id);if(!x.fx.length)delete x.fx}))),
   on&&h('div.fxBody',{},controls(app,l,f,ch,{per:k,unit:name,after:{width:slider('Opacity',{base:1,get:()=>get().opacity,set:v=>ch('Contour opacity',by(f.id,q=>{q.opacity=v}),'contouro'+f.id)})}})))
 }
 const far=tooFar(app,first),warn=far&&h('div.careful',{},icon('info'),h('p',{},'The border reaches past the edge of the artboard. That part will be missing in your print file.'),button('Expand canvas to fit',()=>{E.growDesign(app,far.over);app.space.desk.reset();space.panels(true)},{cls:'outline'}),button('Shrink to fit',()=>{const {b,r}=far,to=Math.min((d.w-r*2)/b.w,(d.h-r*2)/b.h,1);if(to<=.05)return app.tell('This border is too wide for the artboard. Make it thinner first.',true);const w=b.w*to,t=b.h*to,x0=b.x+(b.w-w)/2,y0=b.y+(b.h-t)/2;E.transform(app,'Fit with contour',mul(move(Math.min(Math.max(x0,r),d.w-r-w)-x0,Math.min(Math.max(y0,r),d.h-r-t)-y0),around(scale(to),b.x+b.w/2,b.y+b.h/2)));space.panels(true)},{cls:'outline'}))
 const own=space.set.contours||[],jobs=[],grid=h('div.setGrid.live',{onpointerleave:()=>stopTrying(app)},(open.all?[...own,...contourSets]:[...own,...contourSets].slice(0,6)).map(p=>{const host=h('i.fxPic');jobs.push([host,p]);return h('div.fxCell',{},h('button',{type:'button',title:p.use||'',onpointerenter:e=>e.pointerType==='mouse'&&app.space.desk.tryOn(app.state.pick,dressIn(app,p)),onfocus:e=>e.currentTarget.matches(':focus-visible')&&app.space.desk.tryOn(app.state.pick,dressIn(app,p)),onblur:()=>stopTrying(app),onclick:()=>wearContours(app,p)},host,h('b',{},p.name)),p.key&&tool('trash','Forget “'+p.name+'”',()=>space.keep({contours:own.filter(q=>q.key!==p.key)})))}))
 if(open.sets)setTimeout(()=>tiles(app,first,jobs,()=>grid.isConnected),30)
 // Held down, the artwork shows without any border.
 const bare=button('Hold to see it without',null,{name:'eye',cls:'outline wide',title:'Shows the artwork without its contours',onpointerdown:e=>{e.preventDefault();const stop=()=>{removeEventListener('pointerup',stop);removeEventListener('pointercancel',stop);stopTrying(app)};addEventListener('pointerup',stop);addEventListener('pointercancel',stop);app.space.desk.tryOn(app.state.pick,l=>({...l,fx:(l.fx||[]).filter(f=>f.kind!=='contour')}))},onkeydown:e=>{if(e.key===' '||e.key==='Enter')app.space.desk.tryOn(app.state.pick,l=>({...l,fx:(l.fx||[]).filter(f=>f.kind!=='contour')}))},onkeyup:()=>stopTrying(app)})
 return fold('Contour',h('div.contours',{},h('div.setsHead',{},h('b',{},'Contour sets'),button(open.sets?'Hide':'Show',()=>{open.sets=!open.sets;space.panels(true)},{cls:'link','aria-expanded':String(open.sets),'aria-label':(open.sets?'Hide':'Show')+' contour sets'})),open.sets&&h('small.tryHint',{},words('Point at one to try it on, click to use it.','Tap one to use it. Undo takes it back.')),open.sets&&grid,open.sets&&button(open.all?'Show fewer':'Show all '+(own.length+contourSets.length),()=>{open.all=!open.all;space.panels(true)},{cls:'link'}),h('ol.fxList',{},list.map(row)),bare,warn,button('Add another contour',()=>addContour(app),{name:'plus',cls:'outline wide'}),
  button('Save preset',async()=>{const n=await askText('Save contour preset','Name','My contour '+(own.length+1));if(n){const z=4500/Math.max(d.w,d.h);space.keep({contours:[{key:uid(),name:n,base:4500,list:list.map(({set})=>({...structuredClone(set),width:set.width*z,gap:set.gap*z,smooth:set.smooth*z,soft:set.soft*z,push:(set.push||0)*z,least:(set.least||0)*z}))},...own].slice(0,40)});app.tell('Saved. Your presets stay in this browser.')}},{name:'star',cls:'outline wide'}),choice('Measure in',Object.entries(units).map(([v,[n]])=>[v,n]),{get:()=>unit,set:v=>space.keep({contourUnit:v})}),note('A contour is part of the artwork and prints in its own color. The white ink that a printer puts under a print is something else. You make that with “Separate inks”.')))
}
