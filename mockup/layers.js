// What can be done with layers. Sizes and places are in centimeters.
import {cleanLayer,defaultEffect,defaultText,garmentParts,uid} from '../mockup-core.mjs'
import {effectPresets} from './effects.js'
import {nameOf} from './colors.js'
import {garments} from './garments.js'
import {loadFont,textSize} from './type.js'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
export const areaOf=(project,panel)=>garments[project.garment].panels[panel].area
const freeName=(layers,name)=>{let n=name,i=2;while(layers.some(l=>l.name===n))n=name+' '+i++;return n}
export function add(state,name,layer){
 const l=cleanLayer({id:uid(),effect:defaultEffect,...layer},state.project.garment)
 state.edit('Add '+name,p=>{l.name=freeName(p.layers,layer.name||name);p.layers.push(l)});state.select([l.id]);return l
}
export const fitIn=(ratio,w,h)=>ratio>w/h?{w,h:w/ratio}:{w:h*ratio,h}
// Where something new goes: the middle of the area on the side that is in view.
export function roomOn(state,ratio){
 const face=state.ui.face,g=garments[state.project.garment],place=g.places.find(p=>p.panel===face)
 return {panel:face,x:place.x,y:place.y,...fitIn(ratio,place.w,place.h)}
}
export const addArt=(state,id,art)=>add(state,'artwork',{type:'art',art:id,name:art.name.replace(/\.\w+$/,''),...roomOn(state,art.w/art.h)})
export async function addText(state,text={}){
 const t={...defaultText,...text};await loadFont(t.font)
 const {w,h}=textSize(t),area=areaOf(state.project,state.ui.face),k=Math.min(1,area.w*.9/w)
 t.size*=k;const place=roomOn(state,w/h)
 return add(state,'text',{type:'text',text:t,name:t.value.slice(0,24),...place,w:w*k,h:h*k})
}
// Text keeps its stretch when the words or the letters change.
export function retype(layer,change){
 const before=textSize(layer.text),sx=layer.w/before.w,sy=layer.h/before.h;Object.assign(layer.text,change);const after=textSize(layer.text)
 layer.w=clamp(after.w*sx,.2,300);layer.h=clamp(after.h*sy,.2,300)
}
export function resize(layer,w,h){
 w=clamp(w,.5,200);h=clamp(h,.5,200)
 if(layer.type==='text'){const k=Math.sqrt(w/layer.w*(h/layer.h));layer.text.size=clamp(layer.text.size*k,.3,80)}
 layer.w=w;layer.h=h
}
const each=(state,fn)=>p=>{for(const l of p.layers)if(state.sel.includes(l.id)&&!l.locked)fn(l)}
export const change=(state,name,fn,merge)=>state.edit(name,each(state,fn),{merge:merge&&merge+state.sel.join()})
export function duplicate(state){
 const made=[],groups=new Map()
 state.edit('Duplicate',p=>{for(const l of [...p.layers])if(state.sel.includes(l.id)){
  if(l.group&&!groups.has(l.group)){const g=uid();groups.set(l.group,g);p.groups[g]={...p.groups[l.group],name:p.groups[l.group].name+' copy'}}
  const c={...structuredClone(l),id:uid(),x:l.x+1.5,y:l.y-1.5,locked:false,group:groups.get(l.group)||null,name:freeName(p.layers,l.name.replace(/ copy( \d+)?$/,'')+' copy')};made.push(c.id);p.layers.splice(p.layers.indexOf(l)+1,0,c)
  for(const cw of p.colorways)if(cw.over[l.id])cw.over[c.id]={...cw.over[l.id]}
 }})
 state.select(made)
}
export const remove=state=>{const ids=state.layers.filter(l=>!l.locked).map(l=>l.id);if(ids.length)state.edit('Delete',p=>{p.layers=p.layers.filter(l=>!ids.includes(l.id));for(const c of p.colorways)for(const id of ids)delete c.over[id]});return state.sel.length}
export function order(state,by){
 state.edit('Reorder',p=>{
  const list=p.layers,ids=state.sel
  if(by==='front'||by==='back'){const mine=list.filter(l=>ids.includes(l.id)),rest=list.filter(l=>!ids.includes(l.id));p.layers=by==='front'?[...rest,...mine]:[...mine,...rest];return}
  const idx=list.map((l,i)=>ids.includes(l.id)?i:-1).filter(i=>i>=0);if(by>0)idx.reverse()
  for(const i of idx){let j=i+by;while(list[j]&&list[j].panel!==list[i].panel)j+=by;if(list[j]&&!ids.includes(list[j].id)){const [l]=list.splice(i,1);list.splice(j,0,l)}}
 })
}
export function group(state){
 if(state.sel.length<2)return
 const id=uid();state.edit('Group',p=>{p.groups[id]={name:freeName(Object.values(p.groups),'Group'),closed:false};const mine=p.layers.filter(l=>state.sel.includes(l.id)),top=p.layers.indexOf(mine.at(-1));for(const l of mine)l.group=id;const rest=p.layers.filter(l=>!mine.includes(l));rest.splice(top-mine.length+1,0,...mine);p.layers=rest})
}
export const ungroup=state=>state.edit('Ungroup',p=>{const ids=new Set(p.layers.filter(l=>state.sel.includes(l.id)).map(l=>l.group));for(const l of p.layers)if(l.group&&ids.has(l.group))l.group=null;for(const id of ids)delete p.groups[id]})
export const extent=l=>{const a=l.r*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));return {w:l.w*c+l.h*s,h:l.w*s+l.h*c}}
// One layer lines up with the print area. Several line up with each other.
export function align(state,to){
 const mine=state.layers;if(!mine.length)return
 const area=areaOf(state.project,mine[0].panel);let x0=area.x-area.w/2,x1=area.x+area.w/2,y0=area.y-area.h/2,y1=area.y+area.h/2
 if(mine.length>1){const e=mine.map(l=>({l,...extent(l)}));x0=Math.min(...e.map(v=>v.l.x-v.w/2));x1=Math.max(...e.map(v=>v.l.x+v.w/2));y0=Math.min(...e.map(v=>v.l.y-v.h/2));y1=Math.max(...e.map(v=>v.l.y+v.h/2))}
 change(state,'Align',l=>{const e=extent(l);if(to==='left')l.x=x0+e.w/2;if(to==='right')l.x=x1-e.w/2;if(to==='center')l.x=(x0+x1)/2;if(to==='top')l.y=y1-e.h/2;if(to==='bottom')l.y=y0+e.h/2;if(to==='middle')l.y=(y0+y1)/2})
}
export function distribute(state,axis){
 const mine=state.layers.sort((a,b)=>a[axis]-b[axis]);if(mine.length<3)return
 const side=axis==='x'?'w':'h',sizes=mine.map(l=>extent(l)[side]),from=mine[0][axis]-sizes[0]/2,to=mine.at(-1)[axis]+sizes.at(-1)/2,gap=(to-from-sizes.reduce((a,b)=>a+b))/(mine.length-1),at=new Map();let pos=from
 mine.forEach((l,i)=>{at.set(l.id,pos+sizes[i]/2);pos+=sizes[i]+gap});change(state,'Space evenly',l=>{l[axis]=at.get(l.id)})
}
export function putAt(state,placeId){
 const place=garments[state.project.garment].places.find(p=>p.id===placeId)
 change(state,'Place at '+place.name.toLowerCase(),l=>{const f=fitIn(l.w/l.h,place.w,place.h);resize(l,f.w,f.h);Object.assign(l,{panel:place.panel,x:place.x,y:place.y,r:0})});state.ui.face=place.panel;return place
}
export const setEffect=(state,type)=>change(state,'Print effect',l=>{l.effect={...defaultEffect,...effectPresets[type],type}})
// The color of the whole garment. Parts with a color of their own, such as metal buttons, keep it. A colorway with a standard name is renamed too.
export const colorsOn=(garment,colors,c)=>{const {own={}}=garmentParts[garment];return Object.fromEntries(Object.entries(colors).map(([k,v])=>[k,own[k]?v:c]))}
export const dye=(state,c,name='',finish='')=>state.edit('Garment color',p=>{const way=p.colorways.find(x=>x.id===p.active),old=nameOf(way.colors[garmentParts[p.garment].parts[0]]);way.colors=colorsOn(p.garment,way.colors,c);if(name&&(way.name===old||/^(Colorway|#)/.test(way.name)))way.name=name;if(finish)way.finish=finish},{merge:'cloth'})
// Moves a design onto another garment and keeps every layer in the same relative place.
export function switchGarment(state,to){
 const from=state.project.garment;if(from===to)return 0
 // A layer goes to the piece with the same name, or to the one that is seen from the same side.
 const A=garments[from].panels,Z=garments[to].panels,turn=v=>Math.atan2(Math.sin(v.yaw),Math.cos(v.yaw)),apart=(a,b)=>1-Math.cos(turn(a.view)-turn(b.view)),target=id=>Z[id]?id:Object.keys(Z).reduce((a,b)=>apart(A[id],Z[b])<apart(A[id],Z[a])-.01?b:a);let moved=0
 state.edit('Change garment',p=>{
  p.garment=to;p.garmentVersion=garments[to].version
  for(const l of p.layers){
   const a=A[l.panel].area,to=target(l.panel);if(to!==l.panel){l.panel=to;moved++}
   const b=Z[l.panel].area,k=Math.min(1,b.w/a.w*1.08,b.h/a.h*1.08);l.x=b.x+(l.x-a.x)*b.w/a.w;l.y=b.y+(l.y-a.y)*b.h/a.h
   if(l.w>b.w||l.h>b.h)resize(l,l.w*k,l.h*k)
  }
  for(const c of p.colorways){const old=c.colors;c.colors=Object.fromEntries(garmentParts[to].parts.map(k=>[k,garmentParts[to].own?.[k]||old[k]||(k==='cuffs'||k==='waistband'?old.collar:k==='collar'?old.cuffs:null)||old.front||old[garmentParts[from].parts[0]]]));if([garments[from].fabric].includes(c.fabric))c.fabric=garments[to].fabric}
 })
 state.ui.face=garmentParts[to].panels[0];return moved
}
// Is this place on the print inside the layer?
export function holds(l,x,y,slack=0){const a=l.r*Math.PI/180,dx=x-l.x,dy=y-l.y,u=dx*Math.cos(a)-dy*Math.sin(a),v=dx*Math.sin(a)+dy*Math.cos(a);return Math.abs(u)<=l.w/2+slack&&Math.abs(v)<=l.h/2+slack}
// From the layer's own axes (right, up) to the print.
export const turn=(l,u,v)=>{const a=l.r*Math.PI/180;return [l.x+u*Math.cos(a)+v*Math.sin(a),l.y-u*Math.sin(a)+v*Math.cos(a)]}
