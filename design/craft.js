// Work with selections, masks, paths and reusable artwork. Each function is one step in the history.
import {limits,uid} from '../mockup-core.mjs'
import {designLimits,reaches} from '../design-core.mjs'
import * as A from './area.js'
import * as E from './edit.js'
import {bodyBox,frameOf} from './painter.js'
import {movePath,pathBox} from './paths.js'
import {pathOfShape} from './shapes.js'
import {Surface,TILE} from './surface.js'
import {invert,move,mul,scale,still} from './matrix.js'

// Keeps a painted sheet under a name of its own, so a layer or a mask can point to it.
export function record(app,p,surface,name='Paint'){
 if(!surface?.tiles.size)return null;const id=uid(),b=surface.box;app.sources.surfaces.set(id,surface);p.art[id]={name,type:'image/png',w:b.w,h:b.h,size:0,alpha:true,paint:true,ox:b.x,oy:b.y};return id
}
const room=(app,n=1)=>Object.keys(app.state.project.art).length+n<=limits.arts||(app.space.full(),false)
const one=app=>app.state.picked.length===1?app.state.picked[0]:null
const open=(app,l)=>{if(!l)return false;if(E.isLocked(app.state.design,l)){app.tell('This layer is locked. Unlock it first.',true);return false}return true}
// ----- Selections
export const select=(app,name,make,how='new')=>{const {state}=app,d=state.design,s=make(d);state.mark(name,A.combine(state.area,s,how))}
export const reshape=(app,name,fn)=>{const {state}=app;if(state.area)state.mark(name,fn(state.design,state.area))}
export const selectAll=app=>app.state.mark('Select all',A.all(app.state.design))
export const selectNone=app=>app.state.mark('Deselect',null)
export const selectInverse=app=>app.state.mark('Invert selection',A.invert(app.state.design,app.state.area))
// What the chosen layers paint, or the clear part around it.
export async function selectLayers(app,clear=false){
 const {state}=app,d=state.design,ids=new Set(E.leaves(d,state.pick).map(l=>l.id));if(!ids.size)return;await app.sources.all([d])
 const s=A.covered(A.picture(app.painter,soloOf(d,state.pick)));state.mark(clear?'Select what is clear':'Select layer',clear?A.combine(A.all(d),s,'cut'):s)
}
// The chosen layers alone, without what their groups or the layer below do to them.
export function soloOf(d,ids){
 const all=new Set(ids.flatMap(id=>E.below(d,id))),layers=d.layers.filter(l=>all.has(l.id)).map(l=>all.has(l.parent)?l:{...l,parent:null,visible:true});if(layers.length){const base=layers.findIndex(l=>!l.parent);layers[base]={...layers[base],clip:undefined}}
 return {...d,background:null,layers}
}
export function keepSelection(app,name){
 const {state}=app,s=state.area;if(!s||!room(app))return;if((state.design.saved?.length||0)>=designLimits.saved)return app.tell('An artboard can keep up to '+designLimits.saved+' selections.',true)
 E.edit(app,'Keep selection',(d,p)=>{(d.saved||=[]).push({id:uid(),name,art:record(app,p,s,name)})})
}
export function useSelection(app,id,how='new'){const {state}=app,s=state.design.saved?.find(x=>x.id===id),sheet=s&&app.sources.surface(s.art);if(sheet)state.mark('Use “'+s.name+'”',A.combine(state.area,sheet,how));else if(s)app.tell('This selection is still loading. Try again in a moment.')}
export const dropSelection=(app,id)=>E.edit(app,'Forget selection',(d,p)=>{d.saved=d.saved.filter(x=>x.id!==id);if(!d.saved.length)delete d.saved;E.sweep(p)})
// ----- Pixels inside a selection
export async function lift(app,cut=false){
 const {state}=app,d=state.design,area=state.area;if(!area)return null;await app.sources.all([d]);const ids=state.pick.length?state.pick:E.kids(d,null).map(l=>l.id)
 const s=A.only(A.picture(app.painter,soloOf(d,ids),null,false,area.box),area,still);if(!s.tiles.size){app.tell('Nothing is painted inside the selection.',true);return null}
 return {s,cut}
}
export async function liftLayer(app,cut=false){
 const got=await lift(app);if(!got||!room(app))return;const {state}=app,id=uid(),{area}=state,l=one(app)
 if(cut&&!open(app,l))return
 E.edit(app,cut?'Cut to a layer':'Copy to a layer',(d,p)=>{
  if(cut)hide(app,d,p,d.layers.find(x=>x.id===l.id),area)
  const at=Math.max(-1,...state.pick.flatMap(i=>E.below(d,i)).map(i=>d.layers.findIndex(x=>x.id===i)));d.layers.splice(at<0?d.layers.length:at+1,0,{id,type:'paint',name:l?l.name.slice(0,50)+' part':'Part',visible:true,locked:false,fixed:false,opacity:1,blend:'normal',parent:l?.parent||null,tag:'',m:still,art:record(app,p,got.s),alphaLock:false})
 },{zone:null});state.choose([id]);return id
}
// What was copied out of a selection comes back as a layer of its own, in the same place.
export function pastePart(app,s){
 if(!room(app))return;const {state}=app,[l]=E.insert(app,'Paste',[{type:'paint',name:'Part'}]);if(!l)return;E.edit(app,'',(d,p)=>{d.layers.find(x=>x.id===l.id).art=record(app,p,s)},{quiet:true,zone:null});return l
}
// Takes the selected part out of one layer: painted pixels are cleared, and everything else gets a mask, so nothing is lost.
function hide(app,d,p,l,area){
 if(l.type==='paint'&&!l.warp&&l.art){const s=app.sources.surface(l.art);if(!s)return false;l.art=record(app,p,A.only(s,area,invert(l.m),true),l.name);return true}
 const old=l.mask?.kind==='paint'?app.sources.surface(l.mask.art):null
 if(l.mask?.kind==='path'||l.mask&&!l.mask.show&&l.mask.art&&!old)return false
 if(!l.mask)l.mask={kind:'paint',show:false,m:still,art:null,density:1,feather:0,on:true,linked:true}
 const m=l.mask,lay=m.m.every((v,i)=>v===still[i])?area:moved(area,invert(m.m));m.art=record(app,p,A.combine(old,lay,m.show?'cut':'add')||new Surface(),'Mask');return true
}
// A sheet under a matrix, without an artboard around it.
export function moved(s,m){
 const n=80*TILE,d={w:n*2,h:n*2},off=move(n,n),t=A.transform(d,s,mul(off,m)),out=new Map();for(const [k,v] of t.tiles){const [x,y]=k.split(',').map(Number);out.set((x-80)+','+(y-80),v)}return new Surface(out)
}
export function clear(app){
 const {state}=app,{area}=state,list=state.picked;if(!area||!list.length)return app.tell('Choose the layer to clear first.',true)
 E.edit(app,'Clear selection',(d,p)=>{let n=0;for(const x of list){const l=d.layers.find(y=>y.id===x.id);if(!E.isLocked(d,l)&&hide(app,d,p,l,area))n++}E.sweep(p);return n>0})
}
// Fills the selection, or the whole artboard, with the color in hand.
export function fill(app,area=app.state.area,name='Fill',behind=false){
 const {state}=app,l=one(app),d=state.design,{ink}=app.space;area||=A.all(d);if(!area.tiles.size||!room(app))return
 const paint=l?.type==='paint'&&!l.warp;if(paint&&!open(app,l))return;if(paint&&l.art&&!app.sources.surface(l.art))return
 const base=paint?app.sources.surface(l.art):null,into=paint?invert(l.m):still,shape=paint&&!into.every((v,i)=>v===still[i])?moved(area,into):area,tiles=new Map(base?.tiles)
 for(const [k,t] of shape.tiles){const c=A.tint(t,ink),old=tiles.get(k);if(old){const y=A.copy(old),q=y.getContext('2d');q.globalCompositeOperation=l.alphaLock?'source-atop':'source-over';q.drawImage(c,0,0);tiles.set(k,A.tile(y))}else if(!l?.alphaLock||!paint)tiles.set(k,A.tile(c))}
 const s=new Surface(tiles);if(paint)return app.space.keepPaint(l.id,s,name)
 const id=uid();E.edit(app,name,(q,p)=>{const at=behind?-1:l?Math.max(...E.below(q,l.id).map(i=>q.layers.findIndex(x=>x.id===i))):q.layers.length-1;q.layers.splice(at+1,0,{id,type:'paint',name:behind?'Background color':E.nextLayer(q),visible:true,locked:false,fixed:false,opacity:1,blend:'normal',parent:!behind&&l?.parent||null,tag:'',m:still,art:record(app,p,s),alphaLock:false})});state.choose([id])
}
// One color behind everything, gaps and edges included.
export const groundLayer=color=>E.clean({id:uid(),type:'fill',name:'Background color',color,visible:true,locked:false,fixed:false,opacity:1,blend:'normal',parent:null,tag:'',m:still})
export function ground(app,color=app.space.ink,instead=''){const l=groundLayer(color);E.edit(app,'Background color',q=>{q.layers=[l,...q.layers.filter(x=>x.id!==instead)]});app.state.choose([l.id])}
// ----- Masks
export function addMask(app,{hide=false}={}){
 const {state}=app,l=one(app),{area}=state;if(!open(app,l)||area&&!room(app))return
 if(l.mask)return state.set({mask:l.id})
 E.edit(app,'Add mask',(d,p)=>{d.layers.find(x=>x.id===l.id).mask={kind:'paint',show:!hide&&!!area,m:still,art:area?record(app,p,area,'Mask'):null,density:1,feather:0,on:true,linked:true}},{zone:null});state.set({mask:l.id})
}
export const changeMask=(app,name,fn,merge)=>{const l=one(app);if(l?.mask&&open(app,l))E.edit(app,name,(d,p)=>{const x=d.layers.find(y=>y.id===l.id);fn(x.mask,x,p);E.sweep(p)},{merge:merge&&merge+l.id})}
export const dropMask=app=>{changeMask(app,'Delete mask',(m,l)=>{delete l.mask});app.state.set({mask:''})}
export function maskToSelection(app,how='new'){
 const l=one(app);if(!l?.mask)return;const d=app.state.design;app.state.mark('Select mask',A.combine(app.state.area,A.ofMask(app.painter,d,l),how))
}
// A path or shape cuts out the layer below it.
export function maskFromShape(app){
 const {state}=app,list=state.design.layers.filter(l=>state.pick.includes(l.id)),s=list.findLast(l=>l.type==='path'||l.type==='shape'),l=list.find(x=>x!==s);if(list.length!==2||!s||!l||!open(app,l))return app.tell('Select a shape and the layer it should cut out.',true)
 E.edit(app,'Mask with shape',(d,p)=>{d.layers.find(x=>x.id===l.id).mask={kind:'path',show:true,m:still,path:movePath(pathOfShape(s),s.m),density:1,feather:0,on:true,linked:true};d.layers=d.layers.filter(x=>x.id!==s.id);E.sweep(p)});state.choose([l.id])
}
export function clipTo(app,on){
 const {state}=app;E.edit(app,on?'Clip to layer below':'Stop clipping',d=>{let n=0;for(const id of state.pick){const l=d.layers.find(x=>x.id===id),side=E.kids(d,l.parent),i=side.indexOf(l);if(on){if(!i||l.clip||side[i-1].type==='adjust'&&!side[i-1].clip)continue;l.clip=true;n++}else if(l.clip){delete l.clip;n++}}return n>0})
}
export const adjustLayer=(app,kind,set={},name)=>{const {state}=app,{area}=state;if(area&&!room(app))return;const [l]=E.insert(app,'Add '+name.toLowerCase(),[{type:'adjust',adjust:kind,set,name}]);if(l&&area)E.edit(app,'',(d,p)=>{d.layers.find(x=>x.id===l.id).mask={kind:'paint',show:true,m:still,art:record(app,p,area,'Mask'),density:1,feather:0,on:true,linked:true}},{quiet:true,zone:null})}
// ----- Paths
export const vector=()=>import('/design-vector.js')
const lined=l=>({fill:l.fill,stroke:l.stroke,strokeWidth:l.strokeWidth,side:l.side,cap:l.cap,join:l.join,dash:l.dash})
const asPath=(app,l)=>l.type==='shape'||l.type==='path'?movePath(pathOfShape(l),l.m):null
export function toPath(app){
 const {state}=app;E.edit(app,'Turn into a path',d=>{let n=0;for(const id of state.pick){const i=d.layers.findIndex(l=>l.id===id),l=d.layers[i];if(l.type!=='shape'||E.isLocked(d,l))continue;const {shape,w,h,radius,sides,inner,...rest}=l;d.layers[i]={...rest,type:'path',path:pathOfShape(l)};n++}return n>0})
}
export async function combine(app,way){
 const {state}=app,d=state.design,list=d.layers.filter(l=>state.pick.includes(l.id)&&(l.type==='shape'||l.type==='path')&&!E.isLocked(d,l));if(list.length<2)return app.tell('Select two or more shapes or paths first.',true)
 const V=await vector();let path;try{path=V.combine(list.map(l=>asPath(app,l)),way,list.map(l=>l.rule))}catch(e){console.warn(e);return app.tell('These shapes could not be combined. Move one of them a little and try again.',true)}
 if(!path.length)return app.tell('Nothing would be left.',true);const id=uid(),ids=new Set(list.map(l=>l.id)),look=lined(way==='subtract'?list[0]:list.at(-1))
 E.edit(app,V.ways[way],q=>{const top=q.layers.findIndex(l=>l.id===(way==='subtract'?list[0]:list.at(-1)).id),{parent}=q.layers[top];q.layers.splice(top+1,0,E.clean({...look,id,type:'path',name:list[0].name,parent,path,m:still}));q.layers=q.layers.filter(l=>!ids.has(l.id))});state.choose([id])
}
export async function rework(app,name,fn){
 const {state}=app,l=one(app);if(!l||l.type!=='shape'&&l.type!=='path'||!open(app,l))return app.tell('Select one shape or path first.',true);const V=await vector();let next;try{next=fn(V,pathOfShape(l),l)}catch(e){console.warn(e);next=null}
 if(!next?.path.length)return app.tell('That is not possible with this path.',true)
 E.edit(app,name,d=>{const i=d.layers.findIndex(x=>x.id===l.id);if(i<0)return false;d.layers[i]=E.clean({...d.layers[i],type:'path',...next})})
}
export const offset=(app,by)=>rework(app,'Offset path',(V,path,l)=>({path:V.offset(path,by,l.join||'miter',l.rule)}))
export const expand=app=>rework(app,'Outline to shape',(V,path,l)=>l.stroke?{path:V.expand(path,l.strokeWidth,l),fill:l.stroke,stroke:null}:null)
export const simplify=(app,by)=>rework(app,'Simplify path',(V,path)=>({path:V.simplify(path,by)}))
// Several paths in one, where one can cut a hole into the other.
export function compound(app){
 const {state}=app,d=state.design,list=d.layers.filter(l=>state.pick.includes(l.id)&&(l.type==='shape'||l.type==='path'));if(list.length<2)return app.tell('Select two or more shapes or paths first.',true)
 const id=uid(),ids=new Set(list.map(l=>l.id));E.edit(app,'Compound path',q=>{const i=q.layers.findIndex(l=>l.id===list[0].id);q.layers.splice(i,0,E.clean({...lined(list[0]),id,type:'path',name:list[0].name,parent:list[0].parent,path:list.flatMap(l=>asPath(app,l)),m:still}));q.layers=q.layers.filter(l=>!ids.has(l.id))});state.choose([id])
}
export const selectPath=(app,how='new')=>{const {state}=app,list=state.picked.filter(l=>l.type==='shape'||l.type==='path');if(!list.length)return;select(app,'Select path',d=>{const path=list.flatMap(l=>asPath(app,l));return A.draw(d,pathBox(path),x=>{A.traceInto(x,path);x.fill('evenodd')})},how)}
// Words follow a path of their own from now on. The path goes into the text, so it can still be changed.
export function textOnPath(app){
 const {state}=app,t=state.picked.find(l=>l.type==='text'),s=state.picked.find(l=>l.type==='path'||l.type==='shape');if(state.pick.length!==2||!t||!s||!open(app,t))return app.tell('Select a text and the path or shape it should follow.',true)
 E.edit(app,'Text on path',d=>{const l=d.layers.find(x=>x.id===t.id),k=1/l.text.size,path=movePath(asPath(app,s),scale(k));l.text.along=[path[0]];l.text.shape='none';delete l.text.box;const b=E.layoutOf(l.text);l.m=[1,0,0,1,(b.x+b.w/2)*l.text.size,(b.y+b.h/2)*l.text.size];d.layers=d.layers.filter(x=>x.id!==s.id)});state.choose([t.id])
}
// ----- Reusable artwork
export function toReusable(app){
 const {state}=app,d=state.design,ids=state.pick.filter(id=>{const l=d.layers.find(x=>x.id===id);return l&&!state.pick.includes(l.parent)});if(!ids.length)return
 if(state.project.designs.length>=designLimits.designs)return app.tell('A project can have up to '+designLimits.designs+' artboards.',true)
 const solo=soloOf(d,ids),ink=ids.some(id=>E.leaves(d,[id]).some(l=>l.type==='fill'||l.type==='adjust')),b=ink?{x:0,y:0,w:d.w,h:d.h}:E.boundsOf(app,d,ids);if(!b?.w)return app.tell('These layers are still empty.',true)
 const pad=ink?0:Math.ceil(Math.max(2,...E.leaves(d,ids).map(l=>l.stroke?l.strokeWidth*2:0))),x=Math.floor(b.x)-pad,y=Math.floor(b.y)-pad;let w=Math.max(16,Math.ceil(b.x+b.w)+pad-x),h=Math.max(16,Math.ceil(b.y+b.h)+pad-y),k=Math.min(1,designLimits.side/Math.max(w,h),Math.sqrt(designLimits.pixels/(w*h)));w=Math.max(16,Math.floor(w*k));h=Math.max(16,Math.floor(h*k))
 const top=d.layers.filter(l=>ids.includes(l.id)).at(-1),board=uid(),id=uid(),name=top.name.slice(0,60),into=mul(scale(k),move(-x,-y)),all=new Set(solo.layers.map(l=>l.id))
 E.edit(app,'Make reusable',(q,p)=>{
  const layers=structuredClone(solo.layers);for(const l of layers){E.shift(l,into);if(l.mask&&!l.mask.linked)l.mask.m=mul(into,l.mask.m)}p.designs.push({id:board,name,w,h,ppi:d.ppi,background:null,layers,part:true})
  const at=q.layers.findIndex(l=>l.id===top.id);q.layers.splice(at+1,0,E.clean({id,type:'linked',design:board,name,parent:top.parent,clip:solo.layers.length&&d.layers.find(l=>l.id===ids[0]).clip,m:mul(move(x,y),mul(scale(1/k),move(w/2,h/2)))}));q.layers=q.layers.filter(l=>!all.has(l.id))
 });state.choose([id]);app.tell('Now reusable. Place it as often as you like: a change to the original shows everywhere.')
}
export function placeReusable(app,id){
 const {state}=app,s=state.project.designs.find(x=>x.id===id),d=state.design;if(!s||!d)return;if(reaches(state.project.designs,id,d.id))return app.tell('An artwork can’t be placed inside itself.',true)
 const k=Math.min(1,d.w*.9/s.w,d.h*.9/s.h);return E.insert(app,'Place “'+s.name+'”',[{type:'linked',design:id,name:s.name,m:mul(move(d.w/2,d.h/2),scale(k))}])[0]
}
export function swapReusable(app,id){
 const {state}=app,l=one(app),s=state.project.designs.find(x=>x.id===id),old=l&&state.project.designs.find(x=>x.id===l.design);if(!s||l?.type!=='linked')return;if(reaches(state.project.designs,id,state.design.id))return app.tell('An artwork can’t be placed inside itself.',true)
 E.edit(app,'Replace artwork',d=>{const x=d.layers.find(y=>y.id===l.id);x.design=id;x.m=mul(x.m,scale(Math.sqrt(old.w*old.h/(s.w*s.h))))})
}
// The copy in this place gets layers of its own. Others keep following the original.
export function unlink(app){
 const {state}=app,l=one(app),s=l&&state.project.designs.find(x=>x.id===l.design);if(l?.type!=='linked'||!s||!open(app,l))return;if(l.warp)return app.tell('Take the bend off first, or make it paintable.',true)
 const d=state.design;if(d.layers.length+s.layers.length+2>designLimits.layers)return app.tell('An artboard can have up to '+designLimits.layers+' layers.',true)
 const into=mul(l.m,move(-s.w/2,-s.h/2)),list=E.cloned({layers:s.layers},s.layers.map(x=>x.id)),id=uid()
 E.edit(app,'Detach artwork',q=>{const {type,design,m,warp,...rest}=l,i=q.layers.findIndex(x=>x.id===l.id);for(const x of list){E.shift(x,into);if(x.mask&&!x.mask.linked)x.mask.m=mul(into,x.mask.m);E.settle(x);if(!x.parent)x.parent=id}
  if(s.background){list.unshift(E.clean({id:uid(),type:'shape',shape:'rect',name:'Background',w:s.w,h:s.h,fill:s.background,m:l.m,parent:id}))}q.layers.splice(i,1,E.clean({...rest,id,type:'group',blend:l.blend==='normal'?'normal':l.blend}),...list)});state.choose([id])
}
// ----- Bending
export const canBend=l=>l?.m&&l.type!=='fill'
export const setWarp=(app,warp,merge)=>E.change(app,warp?'Bend':'Stop bending',l=>{if(!canBend(l))return;if(warp)l.warp={...l.warp,...warp};else delete l.warp;const c=E.clean(l);if(c?.warp)l.warp=c.warp},merge)
export const bodyOf=(app,l)=>bodyBox(l,app.sources,app.state.project.art)
export const frame=(app,l)=>frameOf(l,app.sources,app.state.project.art)
