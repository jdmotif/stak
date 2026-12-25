// One project on several garments. The artboards are shared, so a change to the artwork shows on every garment at once. Where the artwork
// sits and which colors the garment comes in belong to each garment.
import {garmentParts,limits,uid} from '../mockup-core.mjs'
import {garments} from './garments.js'
import {switchGarment} from './layers.js'
import {loadGarment} from './engine.js'
import {renderShot} from './export.js'
import {fontsOf} from '../design/painter.js'
import {camerasOf} from './people.js'

const keys=['garment','garmentVersion','layers','groups','colorways','active']
const packed=p=>({id:uid(),...Object.fromEntries(keys.map(k=>[k,structuredClone(p[k])]))})
// Puts another garment next to the open one, with the same artwork in the matching places, and opens it.
export function addGarment(state,id){
 const p=state.project;if((p.others?.length||0)>=limits.others)return false
 state.edit('Add garment',q=>{
  (q.others||=[]).push(packed(q))
  const names=new Map(q.layers.map(l=>[l.id,uid()])),ways=new Map(q.colorways.map(c=>[c.id,uid()]));for(const l of q.layers)l.id=names.get(l.id)
  for(const c of q.colorways){c.over=Object.fromEntries(Object.entries(c.over).map(([k,v])=>[names.get(k),v]));c.id=ways.get(c.id)}q.active=ways.get(q.active)
 });const step=state.past.at(-1);if(garments[id].id!==p.garment){switchGarment(state,id);state.past.pop();state.past[state.past.length-1]=step}state.select([]);return true
}
// Opens one of the other garments. The one that was open takes its place in the list.
export function openGarment(state,id){
 const p=state.project,i=p.others?.findIndex(o=>o.id===id)??-1;if(i<0)return
 state.edit('Open garment',q=>{const mine=packed(q),o=q.others[i];q.others[i]=mine;for(const k of keys)q[k]=o[k];if(q.scene.person)q.scene.person=''},{quiet:true})
 state.ui.face=garmentParts[state.project.garment].panels[0];state.select([])
}
export function dropGarment(state,id){state.edit('Remove garment',q=>{q.others=q.others.filter(o=>o.id!==id);if(!q.others.length)delete q.others})}
// Gives every garment the main color of the open one, or copies all of its colorways by color and name.
export function shareColors(state,all=false){
 state.edit('Same colors on all garments',q=>{
  const mine=q.colorways,now=mine.find(c=>c.id===q.active)||mine[0],first=garmentParts[q.garment].parts[0],design=(w,l)=>w.layers.find(x=>x.id===l)?.design
  for(const o of q.others||[]){
   const make=(c,base)=>{const own=garmentParts[o.garment].own||{},out=structuredClone(base);out.id=uid();out.name=c.name;for(const k of garmentParts[o.garment].parts)out.colors[k]=own[k]||c.colors[k]||c.colors[first];out.finish=c.finish;out.finishAmount=c.finishAmount
    // New inks follow the artwork, wherever it sits on the other garment.
    out.over={};for(const [id,v] of Object.entries(c.over)){const d=design(q,id);if(d)for(const l of o.layers)if(l.design===d)out.over[l.id]=structuredClone(v)}return out}
   if(all){const base=o.colorways.find(c=>c.id===o.active)||o.colorways[0],i=mine.indexOf(now);o.colorways=mine.map(c=>make(c,base));o.active=o.colorways[i].id}
   else{const i=Math.max(0,o.colorways.findIndex(c=>c.id===o.active)),c=make(now,o.colorways[i]);c.id=o.colorways[i].id;o.colorways[i]=c}
  }
 })
}
// The project as if one of its garments was the open one, for making pictures.
export const asOpen=(project,id)=>{const o=project.others?.find(x=>x.id===id);return o?{...project,...Object.fromEntries(keys.map(k=>[k,o[k]])),scene:{...project.scene,person:''}}:project}
// Draws every garment of the project with one picture for each wanted view. The garment on screen waits and comes back afterwards.
export async function renderRange(app,{ids,width,height,view='angle',views=[view],every=false,clear=false,signal},each){
 const {stage,state}=app,p=state.project,{engine}=stage,all=['',...(p.others||[]).map(o=>o.id)].filter(id=>!ids||ids.includes(id)),boards=p.designs||[]
 stage.hold=app.busy=true
 try{
  await Promise.all([app.sources.all(boards),fontsOf(boards),app.ready()]);await app.pictures.all([...new Set((p.others||[]).flatMap(o=>o.layers.map(l=>l.art)))].filter(Boolean))
  for(const id of all){
   const q=asOpen(p,id);if(id){await loadGarment(q.garment);await engine.setGarment(q.garment)}
   const ways=every?q.colorways:[q.colorways.find(c=>c.id===q.active)||q.colorways[0]]
   for(const c of ways)for(const v of views){if(signal?.aborted)return;const cam=camerasOf(q).find(x=>x[0]===v)||camerasOf(q)[0];each(id,garments[q.garment].name,await renderShot(engine,q,{colorway:c,view:cam[2],width,height,clear,mode:'single',backdrop:app.backdrop(q.scene.background),signal}),{colorway:c,view:cam,garment:q.garment})}
  }
 }finally{engine.model=null;stage.hold=false;await stage.garment();app.relax()}
}
