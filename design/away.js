// Lets a worker draw a file where the browser can. Gives null where it can't, and then the page draws it itself.
import {masksOf} from '../design-core.mjs'
import {Stopped} from '../mockup/export.js'
import {local} from '../mockup/storage.js'
import {fonts,fontsIn} from '../mockup/type.js'

let able=typeof OffscreenCanvas!=='undefined'&&typeof Worker!=='undefined'&&!!OffscreenCanvas.prototype.convertToBlob
export const artIds=(sources,boards)=>new Set(sources.inside(boards).flatMap(d=>d.layers.flatMap(l=>[l.type==='image'&&l.art,l.type==='paint'&&l.art,...masksOf(l).map(m=>m.art)])).filter(Boolean))
export async function drawAway(app,d,{signal,step=()=>{},...options}){
 const {sources,pictures}=app,scale=options.scale||1;if(!able||d.w*d.h*scale*scale<2e6)return null
 const designs=sources.inside([d]),ids=[...artIds(sources,[d])],info=pictures.info||{};let size=0;for(const id of ids)size+=(info[id]?.w||0)*(info[id]?.h||0);if(size>(app.low?6e7:2.4e8))return null
 const blobs=new Map(),mine=[],names=new Set(designs.flatMap(b=>b.layers.filter(l=>l.text).flatMap(l=>fontsIn(l.text))).filter(n=>fonts.some(f=>f.own&&f.name===n)))
 try{
  if(sources.unsaved(ids))await app.space?.store?.()
  await Promise.all(ids.map(async id=>{const b=await pictures.source(id);if(!b)throw Error('missing');blobs.set(id,b)}));if(names.size)for(const f of await local.get('handoff','own-fonts')||[])if(names.has(f.name))mine.push(f)
 }catch{return null}
 if(signal?.aborted)throw new Stopped()
 return new Promise((done,fail)=>{
  let w;const end=(fn,v)=>{signal?.removeEventListener('abort',stop);w?.terminate();fn(v)},stop=()=>end(fail,new Stopped());signal?.addEventListener('abort',stop)
  try{w=new Worker('/design-export.js',{type:'module',name:'stak-export'})}catch{able=false;return end(done,null)}
  w.onerror=e=>{e.preventDefault?.();console.warn('export worker',e.message);able=false;end(done,null)}
  w.onmessage=({data})=>{if('p' in data)return step(data.p);if(data.f)return end(done,data.f);console.warn('export worker',data.error);end(done,null)}
  try{w.postMessage({d,designs,blobs,info:Object.fromEntries(ids.map(id=>[id,info[id]||{}])),fonts:mine,options:JSON.parse(JSON.stringify(options))})}catch(e){console.warn(e);end(done,null)}
 })
}
