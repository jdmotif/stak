// What can be done with artboards and their layers. Every change goes through State.edit with a name, so it can be undone and listed.
import {cleanFx,fxStart} from '../design-core.mjs'
import {uid,wearsOf} from '../mockup-core.mjs'
import {artOf,cleanDesign,cleanDesignLayer,cmOf,designLimits,designText,masksOf,reaches} from '../design-core.mjs'
import {fxKinds} from '../design-fx.mjs'
import {garments} from '../mockup/garments.js'
import {layout,loadFont,textSize} from '../mockup/type.js'
import {frameOf} from './painter.js'
import {shapeNames} from './shapes.js'
import {movePath} from './paths.js'
import {around,at,boxOf,corners,join,move,mul,read,rotate,scale,sizeOf} from './matrix.js'

export {sizeOf}
export const kids=(d,id)=>d.layers.filter(l=>l.parent===(id||null))
// Effects keep their looks when the whole artwork changes size.
export function growFx(l,k){for(const f of l.fx||[])for(const [n,r] of Object.entries(fxKinds[f.kind].set))if(r.unit==='px')f.set[n]=Math.min(r.max,Math.max(r.min,f.set[n]*k))}
// Moves a layer and, when they belong together, its mask.
export function shift(l,t){if(l.m)l.m=mul(t,l.m);for(const m of masksOf(l))if(m.linked)m.m=mul(t,m.m)}
// A layer with everything inside it.
export const below=(d,id)=>[id,...kids(d,id).flatMap(l=>below(d,l.id))]
export const whole=(d,id)=>{const all=new Set(below(d,id));return d.layers.filter(l=>all.has(l.id))}
export const leaves=(d,ids)=>{const all=new Set(ids.flatMap(id=>below(d,id)));return d.layers.filter(l=>all.has(l.id)&&l.type!=='group')}
const parentsOf=(d,l)=>{const out=[];for(let up=d.layers.find(x=>x.id===l.parent);up;up=d.layers.find(x=>x.id===up.parent))out.push(up);return out}
export const topOf=(d,l)=>parentsOf(d,l).at(-1)||l
export const isLocked=(d,l)=>l.locked||parentsOf(d,l).some(g=>g.locked)
export const isShown=(d,l)=>l.visible&&parentsOf(d,l).every(g=>g.visible)
// Selected layers without those whose group is selected too.
export const roots=(d,ids)=>ids.filter(id=>{const l=d.layers.find(x=>x.id===id);return l&&!parentsOf(d,l).some(g=>ids.includes(g.id))})
// Empty layers count on: Layer 1, Layer 2, and never a number twice.
const freeName=(d,name)=>{if(name==='Layer')return 'Layer '+(Math.max(0,...d.layers.map(l=>+(l.name.match(/^Layer (\d+)$/)?.[1]||0)))+1);let n=name,i=2;while(d.layers.some(l=>l.name===n))n=name+' '+i++;return n}
export const cornersOf=(app,l)=>{const f=l.type==='fill'?null:frameOf(l,app.sources,app.state.project.art);return f&&f.w?corners(l.m,f):[]}
export const boundsOf=(app,d,ids)=>{const all=leaves(d,ids).flatMap(l=>cornersOf(app,l));return all.length?boxOf(all):null}
// The pictures of the open project, for checking layers.
let artNow=()=>({})
export const knowArt=fn=>{artNow=fn}
// The open artboard inside the project that is being changed.
export function edit(app,name,fn,options={}){
 const id=app.state.ui.design
 app.state.edit(name,p=>{const d=p.designs?.find(x=>x.id===id);return d?fn(d,p):false},options)
}
const each=(app,fn)=>d=>{const all=new Set(app.state.pick.flatMap(id=>below(d,id)));let n=0;for(const l of d.layers)if(all.has(l.id)&&!isLocked(d,l)&&(l.m||l.mask)){fn(l,d);n++}return n>0}
export const change=(app,name,fn,merge)=>edit(app,name,(d,p)=>{let n=0;for(const l of d.layers)if(app.state.pick.includes(l.id)&&!isLocked(d,l)){fn(l,d);n++}if(n)sweep(p);return n>0},{merge:merge&&merge+app.state.pick.join()})
// Shapes and letters keep their own size instead of being stretched, so corners and outlines stay as they were set.
export function settle(l){
 if(l.type!=='shape'&&l.type!=='text'&&l.type!=='path')return l
 const {sx,sy,skew}=read(l.m);if(l.type==='path'){if(Math.abs(skew)<1e-6&&Math.abs(sx-1)+Math.abs(Math.abs(sy)-1)>1e-9){l.path=movePath(l.path,scale(sx,Math.abs(sy)));l.m=mul(l.m,scale(1/sx,1/Math.abs(sy)))}}
 else if(l.type==='shape'){if(Math.abs(skew)<1e-6){l.w=Math.max(.5,l.w*sx);l.h=Math.max(.5,l.h*Math.abs(sy));l.m=mul(l.m,scale(1/sx,1/Math.abs(sy)))}}
 else{const k=sizeOf(l.m),size=Math.min(8000,Math.max(4,l.text.size*k)),real=size/l.text.size;l.text.size=size;l.m=mul(l.m,scale(1/real))}
 return l
}
// The last move is remembered, so it can be done again. Small steps of one kind count as one.
export function transform(app,name,matrix,merge){const old=app.did;app.did={name,merge,t:merge&&old?.merge===merge?mul(matrix,old.t):matrix};shiftAll(app,name,matrix,merge)}
export function again(app,copy=false){const {did}=app;if(!did)return app.tell('Move, turn or resize something first.');if(copy)duplicate(app);shiftAll(app,did.name,did.t);if(copy){const {past}=app.state,last=past.pop();past.at(-1).name='Copy and '+last.name.toLowerCase()}}
const shiftAll=(app,name,matrix,merge)=>edit(app,name,each(app,l=>{if(!l.fixed){shift(l,matrix);settle(l)}}),{merge})
export function insert(app,name,layers){
 const {state}=app,d=state.design;if(!d)return []
 if(d.layers.length+layers.length>designLimits.layers){app.tell('An artboard can have up to '+designLimits.layers+' layers.',true);return []}
 const made=layers.map(l=>cleanDesignLayer({...l,id:l.id||uid()},state.project.art)).filter(Boolean)
 edit(app,name,q=>{
  // New layers go above the selected one, in the same group.
  const near=q.layers.find(l=>l.id===state.pick.at(-1)),place=near?near.type==='group'&&!near.closed?near.id:near.parent:null
  for(const l of made){l.name=freeName(q,l.name);if(!l.parent)l.parent=place}
  let last=near?Math.max(...below(q,near.id).map(id=>q.layers.findIndex(l=>l.id===id))):q.layers.length-1
  // Layers that are clipped to the selected one stay right above it.
  if(near&&!near.clip&&!made[0].clip&&place===near.parent){const side=kids(q,near.parent);for(let i=side.indexOf(near)+1;side[i]?.clip;i++)last=Math.max(...below(q,side[i].id).map(id=>q.layers.findIndex(l=>l.id===id)))}
  q.layers.splice(last+1,0,...made)
 });state.choose(made.filter(l=>!made.some(g=>g.id===l.parent)).map(l=>l.id));return made
}
export function remove(app){
 const {state}=app,d=state.design,ids=roots(d,state.pick).filter(id=>!isLocked(d,d.layers.find(l=>l.id===id)));if(!ids.length)return
 const all=new Set(ids.flatMap(id=>below(d,id)));edit(app,'Delete',(q,p)=>{q.layers=q.layers.filter(l=>!all.has(l.id));sweep(p)})
}
// Pictures that nothing in the project shows anymore are let go. Undo brings them back.
export function sweep(p){
 const used=new Set([p.scene.background.image,...wearsOf(p).flatMap(w=>w.layers.map(l=>l.art)),...(p.designs||[]).flatMap(artOf)])
 for(const id of Object.keys(p.art))if(!used.has(id)&&p.art[id].paint)delete p.art[id]
}
export const clean=l=>cleanDesignLayer(l,artNow())
export const layoutOf=layout
export function cloned(d,ids){
 const names=new Map(),list=[]
 for(const l of d.layers)if(ids.includes(l.id)){const id=uid();names.set(l.id,id);list.push({...structuredClone(l),id})}
 for(const l of list)if(names.has(l.parent))l.parent=names.get(l.parent)
 return list
}
export function duplicate(app){
 const {state}=app,d=state.design,made=[];if(!state.pick.length)return
 edit(app,'Duplicate',q=>{for(const id of roots(q,state.pick)){
  const mine=below(q,id),copy=cloned(q,mine),first=copy.find(l=>!copy.some(g=>g.id===l.parent));first.name=freeName(q,first.name.replace(/ copy( \d+)?$/,'')+' copy');first.locked=false
  if(q.layers.length+copy.length>designLimits.layers)return
  const last=Math.max(...mine.map(k=>q.layers.findIndex(l=>l.id===k)));q.layers.splice(last+1,0,...copy);made.push(first.id)
 }});if(made.length)state.choose(made)
}
export const copyOf=app=>{const d=app.state.design;return structuredClone(d.layers.filter(l=>roots(d,app.state.pick).flatMap(id=>below(d,id)).includes(l.id)))}
export function paste(app,layers){
 const fake={layers},list=cloned(fake,layers.map(l=>l.id));for(const l of list){if(!list.some(g=>g.id===l.parent))l.parent=null;shift(l,move(40,40))}
 return insert(app,'Paste',list.filter(l=>(!l.art||app.state.project.art[l.art])&&(!l.design||app.state.project.designs.some(x=>x.id===l.design)&&!reaches(app.state.project.designs,l.design,app.state.ui.design))))
}
export function group(app){
 const {state}=app,ids=roots(state.design,state.pick);if(!ids.length)return
 const id=uid();edit(app,'Group',d=>{
  const all=new Set(ids.flatMap(i=>below(d,i))),mine=d.layers.filter(l=>all.has(l.id)),top=mine.at(-1),at=d.layers.indexOf(top),rest=d.layers.filter(l=>!all.has(l.id)),n=at-mine.length+1,parent=d.layers.find(l=>l.id===ids.at(-1)).parent
  for(const l of mine)if(ids.includes(l.id))l.parent=id
  rest.splice(n,0,cleanDesignLayer({id,type:'group',name:freeName(d,'Group'),parent}),...mine);d.layers=rest
 });state.choose([id])
}
export function ungroup(app){
 const {state}=app,ids=state.picked.filter(l=>l.type==='group').map(l=>l.id);if(!ids.length)return
 const freed=[];edit(app,'Ungroup',d=>{for(const id of ids){const g=d.layers.find(l=>l.id===id);for(const l of d.layers)if(l.parent===id){l.parent=g.parent;freed.push(l.id)}d.layers=d.layers.filter(l=>l.id!==id)}});state.choose(freed)
}
// Puts a layer above or below another one, or into a group.
export function place(app,id,target,where){
 edit(app,'Reorder',d=>{
  if(id===target||below(d,id).includes(target))return false
  const all=below(d,id),mine=d.layers.filter(l=>all.includes(l.id)),rest=d.layers.filter(l=>!all.includes(l.id)),t=rest.find(l=>l.id===target),into=where==='into'&&t.type==='group'
  d.layers.find(l=>l.id===id).parent=into?target:t.parent
  const spots=below({layers:rest},target).map(k=>rest.findIndex(l=>l.id===k));rest.splice(where==='below'?Math.min(...spots):Math.max(...spots)+1,0,...mine);d.layers=rest
 })
}
export function order(app,by){
 const {state}=app,d=state.design,ids=roots(d,state.pick);if(!ids.length)return
 edit(app,by>0?'Bring forward':'Send backward',q=>{
  let moved=false;for(const id of by>0?[...ids].reverse():ids){
   const l=q.layers.find(x=>x.id===id),side=kids(q,l.parent),i=side.indexOf(l),next=side[i+by];if(!next||ids.includes(next.id))continue
   const all=below(q,id),mine=q.layers.filter(x=>all.includes(x.id)),rest=q.layers.filter(x=>!all.includes(x.id)),spots=below({layers:rest},next.id).map(k=>rest.findIndex(x=>x.id===k));rest.splice(by>0?Math.max(...spots)+1:Math.min(...spots),0,...mine);q.layers=rest;moved=true
  }return moved
 })
}
// All the way up or down, inside the same group.
export function toEnd(app,by){
 const {state}=app,ids=roots(state.design,state.pick);if(!ids.length)return
 edit(app,by>0?'Bring to front':'Send to back',q=>{const was=q.layers.map(l=>l.id).join();for(const p of new Set(ids.map(id=>q.layers.find(l=>l.id===id).parent))){const mine=new Set(ids.filter(id=>q.layers.find(l=>l.id===id).parent===p).flatMap(id=>below(q,id))),a=q.layers.filter(l=>mine.has(l.id)),rest=q.layers.filter(l=>!mine.has(l.id)),side=rest.filter(l=>l.parent===p).flatMap(l=>below({layers:rest},l.id)).map(k=>rest.findIndex(l=>l.id===k));if(!side.length)continue;rest.splice(by>0?Math.max(...side)+1:Math.min(...side),0,...a);q.layers=rest}return q.layers.map(l=>l.id).join()!==was})
}
export const canPick=app=>app.state.pick.length>0
export const lowest=app=>{const d=app.state.design,l=app.state.picked[0];return !l||kids(d,l.parent)[0]===l}
export const nextLayer=d=>freeName(d,'Layer')
export function flip(app,axis){const b=boundsOf(app,app.state.design,app.state.pick);if(b)transform(app,'Flip',around(axis==='x'?scale(-1,1):scale(1,-1),b.x+b.w/2,b.y+b.h/2))}
export function turn(app,deg){const b=boundsOf(app,app.state.design,app.state.pick);if(b)transform(app,'Rotate',around(rotate(deg),b.x+b.w/2,b.y+b.h/2))}
// One layer lines up with the artboard. Several line up with each other.
// To what things line up is given as a box. With `key` one of the layers stays where it is and the others come to it.
export function align(app,to,ref){
 const {state}=app,d=state.design,boxes=new Map(roots(d,state.pick).map(id=>[id,boundsOf(app,d,[id])]).filter(x=>x[1]));if(!boxes.size)return
 const b=ref?.box||(boxes.size>1?[...boxes.values()].reduce(join):{x:0,y:0,w:d.w,h:d.h})
 edit(app,'Align',q=>{for(const [id,o] of boxes){if(id===ref?.key)continue
  const dx=to==='left'?b.x-o.x:to==='right'?b.x+b.w-o.x-o.w:to==='center'?b.x+b.w/2-o.x-o.w/2:0,dy=to==='top'?b.y-o.y:to==='bottom'?b.y+b.h-o.y-o.h:to==='middle'?b.y+b.h/2-o.y-o.h/2:0
  for(const l of whole(q,id))if(!l.fixed&&!isLocked(q,l))shift(l,move(dx,dy))
 }})
}
// The same space between all of them: what fits between the outer two, or an exact number of pixels from the first one on.
export function spread(app,axis,exact){
 const {state}=app,d=state.design,side=axis==='x'?'w':'h',list=roots(d,state.pick).map(id=>({id,b:boundsOf(app,d,[id])})).filter(x=>x.b).sort((a,b)=>a.b[axis]-b.b[axis]),fixed=Number.isFinite(exact);if(list.length<(fixed?2:3))return
 const from=list[0].b[axis],end=list.at(-1).b,gap=fixed?exact:(end[axis]+end[side]-from-list.reduce((n,x)=>n+x.b[side],0))/(list.length-1);let pos=from
 edit(app,fixed?'Set the space between':'Space evenly',q=>{for(const {id,b} of list){const d=pos-b[axis];for(const l of whole(q,id))if(!l.fixed&&!isLocked(q,l))shift(l,axis==='x'?move(d,0):move(0,d));pos+=b[side]+gap}})
}
// Text stays where its first letter is, or its middle or last, depending on how it is lined up.
export function retype(l,next){
 const from=layout(l.text),was=textSize(l.text);Object.assign(l.text,next);for(const k in l.text)if(l.text[k]===undefined)delete l.text[k];const now=textSize(l.text),to=layout(l.text)
 // On a line of its own, the line stays where it is.
 if(l.text.along){const s=l.text.size;l.m=mul(l.m,move((to.x+to.w/2-from.x-from.w/2)*s,(to.y+to.h/2-from.y-from.h/2)*s));return}
 const side=l.text.shape==='none'?{left:1,right:-1}[l.text.align]||0:0,top=l.text.shape==='none'?1:0
 l.m=mul(l.m,move((now.w-was.w)/2*side,(now.h-was.h)/2*top))
}
// Words with a look of their own keep it when letters are added or taken away before, inside or after them.
export function keepParts(t,value){
 if(!t.parts&&!t.kerns)return {};const a=[...t.value],b=[...value];let from=0,end=0;while(from<Math.min(a.length,b.length)&&a[from]===b[from])from++;while(end<Math.min(a.length,b.length)-from&&a[a.length-1-end]===b[b.length-1-end])end++
 const by=b.length-a.length,stop=a.length-end,go=i=>i<=from?i:i>=stop?i+by:Math.min(i,from+Math.max(0,stop-from+by)),parts=t.parts?.map(p=>({...p,from:go(p.from),to:go(p.to)})).filter(p=>p.to>p.from),kerns=t.kerns&&Object.fromEntries(Object.entries(t.kerns).filter(([i])=>+i<from||+i>=stop).map(([i,n])=>[+i<from?+i:+i+by,n]))
 return {parts:parts?.length?parts:undefined,kerns:kerns&&Object.keys(kerns).length?kerns:undefined}
}
export async function addText(app,text,x,y,width=0){
 const t={...designText,...text};await loadFont(t.font);const s=textSize(t),d=app.state.design;if(!text.size)t.size*=Math.min(1,(width||d.w*.72)/s.w)
 return insert(app,'Add text',[{type:'text',text:t,name:t.value.split('\n')[0].slice(0,24),m:move(x??d.w/2,y??d.h/2)}])[0]
}
export const addShape=(app,shape,box,look)=>insert(app,'Add shape',[{type:'shape',shape,name:shapeNames[shape],w:box.w,h:box.h,m:move(box.x+box.w/2,box.y+box.h/2),...look}])[0]
export function addImage(app,id,info,point){
 const d=app.state.design,k=Math.min(1,d.w*.9/info.w,d.h*.9/info.h),near=app.state.picked[0],side=near&&!near.parent&&near.type!=='group'?kids(d,null):[],X=point?.x??d.w/2,Y=point?.y??d.h/2,w=info.w*k,t=info.h*k
 // A new picture goes above the selected layer, unless something further up would hide it. Then it goes on top.
 if(side.slice(side.indexOf(near)+1).some(l=>{const b=isShown(d,l)&&boundsOf(app,d,[l.id]);return b&&b.x<X+w/2&&b.x+b.w>X-w/2&&b.y<Y+t/2&&b.y+b.h>Y-t/2}))app.state.choose([side.at(-1).id])
 app.state.edit('Import '+info.name,p=>{p.art[id]=info})
 const made=insert(app,'Import '+info.name,[{type:'image',art:id,name:info.name.replace(/\.\w+$/,''),m:mul(move(point?.x??d.w/2,point?.y??d.h/2),scale(k))}])
 // The file and its layer are one step.
 app.state.past.pop();return made[0]
}
// ----- Artboards
export function placeOnGarment(app,p,design,placeId){
 const g=garments[p.garment],place=g.places.find(x=>x.id===placeId)||g.places.find(x=>x.panel===placeId)||g.places[0],w=cmOf(design.w,design.ppi),h=cmOf(design.h,design.ppi),area=g.panels[place.panel].area,small=place.w<area.w*.6
 // Its real size, unless the print area is smaller. A chest or sleeve spot has a size of its own.
 const k=Math.min(1,(small?place.w:area.w)/w,(small?place.h:area.h)/h),l={id:uid(),type:'design',design:design.id,panel:place.panel,name:design.name,x:place.x,y:h*k>area.h*.9?area.y:Math.min(place.y,area.y+(area.h-h*k)/2),w:w*k,h:h*k}
 p.layers.push(app.cleanLayer(l,p.garment));return l
}
export function newDesign(app,{name='Artboard',w,h,ppi=300,background=null,layers=[],place='',garment=''},more){
 const {state}=app,d=cleanDesign({id:uid(),name,w,h,ppi,background,layers},{...state.project.art,...more?.art});if(!d)return null
 if((state.project.designs?.length||0)>=designLimits.designs){app.tell('A project can have up to '+designLimits.designs+' artboards.',true);return null}
 state.edit('New artboard',p=>{let n=d.name,i=2;while(p.designs?.some(x=>x.name===n))n=d.name+' '+i++;d.name=n;Object.assign(p.art,more?.art);(p.designs||=[]).push(d);if(place)placeOnGarment(app,p,d,place)})
 state.pick=[];state.set({design:d.id});return d
}
export function copyDesign(app){
 const {state}=app,d=state.design,list=cloned(d,d.layers.map(l=>l.id));return newDesign(app,{...d,name:d.name.replace(/ copy( \d+)?$/,'')+' copy',layers:list})
}
export function dropDesign(app,id){
 app.state.edit('Delete artboard',p=>{p.designs=p.designs.filter(d=>d.id!==id);for(const d of p.designs)d.layers=d.layers.filter(l=>l.design!==id);for(const w of wearsOf(p))w.layers=w.layers.filter(l=>l.design!==id);if(!p.designs.length)delete p.designs;sweep(p)})
}
// Adds room at the sides that need it. Everything keeps its place in the artwork, and the print keeps its size on the garment.
export function growDesign(app,{left=0,top=0,right=0,bottom=0},name='Expand canvas'){
 const up=v=>Math.max(0,Math.ceil(v)),a=up(left),b=up(top),c=up(right),e=up(bottom);if(!(a+b+c+e))return;const {w,h}=app.state.design;if(w+a+c>designLimits.side||h+b+e>designLimits.side)return app.tell('The artboard can’t get larger than '+designLimits.side+' pixels. Make the artwork smaller instead.',true)
 frameDesign(app,{x:-a,y:-b,w:w+a+c,h:h+b+e},name)
}
// The artboard becomes this frame of itself, larger or smaller.
export function frameDesign(app,{x,y,w,h},name){
 edit(app,name,(d,p)=>{
  const by=move(-x,-y);for(const l of d.layers){if(l.m){l.m=mul(by,l.m);settle(l)}for(const m of masksOf(l))m.m=mul(by,m.m)}
  for(const l of wearsOf(p).flatMap(v=>v.layers))if(l.design===d.id){const k=l.w/d.w,q=l.r*Math.PI/180,u=(x+w/2-d.w/2)*k*(l.flipX?-1:1),v=(y+h/2-d.h/2)*k*(l.flipY?-1:1);l.x+=u*Math.cos(q)-v*Math.sin(q);l.y-=u*Math.sin(q)+v*Math.cos(q);l.w=w*k;l.h=h*k}Object.assign(d,{w,h})
 })
}
// Changes the size of the artboard. The layers stay the same size, or grow with it.
export function resizeDesign(app,{w,h,ppi,stretch}){
 edit(app,stretch?'Resize artwork':'Resize artboard',(d,p)=>{
  const k=stretch?Math.min(w/d.w,h/d.h):1,moved=mul(move(w/2,h/2),mul(scale(k),move(-d.w/2,-d.h/2)));for(const l of d.layers){if(l.m){l.m=mul(moved,l.m);settle(l)}for(const m of masksOf(l)){m.m=mul(moved,m.m);m.feather*=k}if(k!==1)growFx(l,k)}
  // On the garment the print keeps its scale, so a wider artboard is a wider print.
  for(const l of wearsOf(p).flatMap(w=>w.layers))if(l.design===d.id){const cm=l.w/cmOf(d.w,d.ppi);if(stretch){const s=Math.sqrt(l.w*l.h/(w*h));l.w=w*s;l.h=h*s}else{l.w=cmOf(w,ppi)*cm;l.h=cmOf(h,ppi)*cm}}
  Object.assign(d,{w,h,ppi})
 })
}

// The sheet that the pattern brush lets through: a fill that is only a pattern.
export const patternLayer=(o,color)=>({id:'pattern-brush',type:'fill',visible:true,opacity:1,blend:'normal',parent:null,color,solid:0,fx:cleanFx([{id:uid(),kind:'pattern',on:true,opacity:1,blend:'normal',set:fxStart('pattern',1,{look:o.look,color,size:o.scale})}])})
