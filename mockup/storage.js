// Where projects live. Everything is kept in this browser first; with an account it is saved to STAK as well.
// This file is also used by the main site, so it must stay free of 3D code.
import {cleanShelf,limits,renamePictures,surplus,uid,versionLimits} from '../mockup-core.mjs'
const NAME='stak-mockups'
let opening=null
function open(){
 return opening||=new Promise((resolve,reject)=>{
  const r=indexedDB.open(NAME,1)
  r.onupgradeneeded=()=>{for(const s of ['projects','art','handoff'])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s)}
  r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();opening=null};resolve(r.result)}
  r.onerror=()=>{opening=null;reject(r.error)}
 })
}
const run=async(store,mode,act)=>{const db=await open();return new Promise((resolve,reject)=>{const t=db.transaction(store,mode),q=act(t.objectStore(store));t.oncomplete=()=>resolve(q?.result);t.onerror=t.onabort=()=>reject(t.error||Error('Storage failed'))})}
export const local={
 get:(store,key)=>run(store,'readonly',s=>s.get(key)),put:(store,key,value)=>run(store,'readwrite',s=>s.put(value,key)),drop:(store,key)=>run(store,'readwrite',s=>s.delete(key)),
 all:store=>run(store,'readonly',s=>s.getAll()),keys:store=>run(store,'readonly',s=>s.getAllKeys())
}
// Earlier versions and the files that a project was made from. They are in a place of their own, so older tabs of the studio keep working.
let more=null
const second=()=>more||=new Promise((resolve,reject)=>{const r=indexedDB.open('stak-mockups-more',1);r.onupgradeneeded=()=>{for(const s of ['versions','originals'])if(!r.result.objectStoreNames.contains(s))r.result.createObjectStore(s)};r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();more=null};resolve(r.result)};r.onerror=()=>{more=null;reject(r.error)}})
const run2=async(store,mode,act)=>{const db=await second();return new Promise((resolve,reject)=>{const t=db.transaction(store,mode),q=act(t.objectStore(store));t.oncomplete=()=>resolve(q?.result);t.onerror=t.onabort=()=>reject(t.error||Error('Storage failed'))})}
export const attic={get:(store,key)=>run2(store,'readonly',s=>s.get(key)),put:(store,key,value)=>run2(store,'readwrite',s=>s.put(value,key)),drop:(store,key)=>run2(store,'readwrite',s=>s.delete(key)),all:store=>run2(store,'readonly',s=>s.getAll())}
// Pictures that an earlier version on this device still needs.
let needed=null
export const versionArt=async()=>needed||=new Set((await attic.all('versions').catch(()=>[])).flatMap(v=>Object.keys(v.data.art)))
const versionsHere=async id=>(await attic.all('versions').catch(()=>[])).filter(v=>v.project===id).sort((a,b)=>b.at-a.at)
async function keepHere(record,{name='',auto=false}={}){
 const v={id:uid(),project:record.project.id,name,auto,at:Date.now(),thumb:record.thumb||'',data:record.project};await attic.put('versions',v.id,v);needed=null;for(const x of surplus(await versionsHere(v.project)))await attic.drop('versions',x.id);return v
}
export const versions={
 async list(id,rev){const here=(await versionsHere(id)).map(({data,...v})=>v),there=rev?(await server.versions(id)).items:[];return [...there.map(v=>({...v,account:true})),...here].sort((a,b)=>b.at-a.at)},
 load:(id,v)=>v.account?server.version(id,v.id).then(r=>r.project):attic.get('versions',v.id).then(r=>r.data),
 // The last saved state gets a name and stays.
 async keep(id,name,rev){if(rev)return server.keep(id,name);const r=await local.get('projects',id);if(!r)throw new SaveError('Save the project first.');return keepHere(r,{name})},
 drop:(id,v)=>v.account?server.dropVersion(id,v.id):attic.drop('versions',v.id).then(()=>{needed=null;return tidyArt()})
}
export const originals={
 list:async id=>(await attic.all('originals').catch(()=>[])).filter(o=>o.project===id),
 keep:(project,file)=>{const id=uid();return attic.put('originals',id,{id,project,name:file.name,at:Date.now(),blob:file})},drop:id=>attic.drop('originals',id)
}
export class SaveError extends Error{constructor(message,info={}){super(message);Object.assign(this,info)}}
async function call(path,options={}){
 let r
 try{r=await fetch(path,options)}catch{throw new SaveError('STAK can’t be reached. Your work is kept in this browser.',{offline:true})}
 const type=r.headers.get('content-type')||''
 if(r.ok)return type.includes('json')?r.json():r.blob()
 const body=type.includes('json')?await r.json():{message:await r.text()}
 throw new SaveError(body.message||'Could not save.',{status:r.status,...body})
}
const send=(method,body)=>call('/api/mockups',{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
export const server={
 list:()=>call('/api/mockups'),load:id=>call('/api/mockups?id='+id),save:body=>send('POST',body),remove:id=>send('DELETE',{id}),shelve:(id,shelf)=>send('POST',{id,shelf}),keep:(id,name)=>send('POST',{id,keep:name}),versions:id=>call('/api/mockups?versions&id='+id),version:(id,v)=>call('/api/mockups?id='+id+'&version='+v),dropVersion:(id,version)=>send('DELETE',{id,version}),
 art:id=>call('/api/mockup-art?id='+id),
 addArt:(id,blob,paint)=>call('/api/mockup-art?id='+id+(paint?'&paint':''),{method:'POST',headers:{'Content-Type':blob.type},body:blob})
}
// Private review links for clients. They hold finished pictures only.
const post=body=>call('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
export const reviews={
 list:()=>call('/api/reviews'),change:body=>post(body).then(a=>a.review),remove:id=>call('/api/reviews',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id})}),
 add:(review,name,blob,picture)=>call('/api/review-picture?'+new URLSearchParams({review,name,...(picture&&{picture})}),{method:'POST',headers:{'Content-Type':blob.type},body:blob}).then(a=>a.review),link:r=>location.origin+'/review/'+r.key
}
// Every project on this device and in the account, newest first. A project in both places appears once.
export async function allProjects(){
 const [mine,account]=await Promise.all([local.all('projects').catch(()=>[]),server.list().catch(()=>({account:false,items:[]}))]),found=new Map()
 for(const p of account.items)found.set(p.id,{...p,place:'account'})
 for(const r of mine){
  const p=r.project,old=found.get(p.id)
  // A copy of a project that was saved to another account, or deleted there, is not shown to whoever is here now.
  if(!old&&r.rev&&account.account)continue
  if(!old||r.dirty&&p.updated>old.updated)found.set(p.id,{id:p.id,name:p.name,garment:p.garment,created:p.created,updated:p.updated,published:p.published,layers:p.layers.length,thumb:r.thumb||old?.thumb||'',shelf:old?.shelf||cleanShelf(r.shelf),rev:r.rev||0,place:old?'account':'browser'})
 }
 return {account:account.account,login:!!account.login,items:[...found.values()].sort((a,b)=>b.updated-a.updated)}
}
export async function loadProject(id){
 const mine=await local.get('projects',id).catch(()=>null)
 let theirs=null,failure=null
 try{theirs=await server.load(id)}catch(e){failure=e}
 if(!mine&&!theirs)throw new SaveError(failure?.offline?failure.message:'This project is no longer here.',{status:404})
 if(!theirs)return {project:mine.project,rev:mine.rev||0,dirty:!!mine.dirty}
 // Work that never reached the account is kept, unless the account has something newer.
 if(mine?.dirty){
  if((mine.rev||0)===theirs.rev)return {project:mine.project,rev:theirs.rev,dirty:true,recovered:true}
  return {project:mine.project,rev:mine.rev||0,dirty:true,theirs}
 }
 return {project:theirs.project,rev:theirs.rev,dirty:false}
}
export async function artBlob(id){
 const kept=await local.get('art',id).catch(()=>null)
 if(kept)return kept
 const blob=await server.art(id)
 local.put('art',id,blob).catch(()=>{})
 return blob
}
export async function removeProject(id,rev){
 if(rev)await server.remove(id).catch(e=>{if(e.status!==404)throw e})
 await local.drop('projects',id);await dropMore(id)
 tidyArt()
}
async function dropMore(id){for(const s of ['versions','originals'])for(const x of await attic.all(s).catch(()=>[]))if(x.project===id)await attic.drop(s,x.id);needed=null}
// Puts a project in a folder, among the favorites, away, or in the bin. The project itself does not change.
export async function shelveProject(id,change,rev){
 const mine=await local.get('projects',id).catch(()=>null);let now=mine?.shelf
 if(rev){const p=(await server.list()).items.find(x=>x.id===id);now=p?.shelf}
 const shelf=cleanShelf({...now,...change});if(rev)await server.shelve(id,shelf);if(mine)await local.put('projects',id,{...mine,shelf})
}
export async function renameProject(id,name){
 const {project,rev,dirty,theirs}=await loadProject(id),old=await local.get('projects',id).catch(()=>null);if(theirs)throw new SaveError('This project was changed on another device too. Open it first and choose which one to keep.')
 project.name=name.trim().slice(0,limits.name)||project.name;project.updated=Date.now();let next=rev,late=true;if(rev&&!dirty){next=(await server.save({project,rev})).rev;late=false}
 await local.put('projects',id,{...old,project,thumb:old?.thumb||'',rev:next,dirty:late})
}
// Pictures that no project on this device uses anymore.
export async function tidyArt(keep=[]){
 try{
  const used=new Set([...keep,...await versionArt(),...(await local.all('projects')).flatMap(r=>Object.keys(r.project.art))])
  for(const id of await local.keys('art'))if(!used.has(id))await local.drop('art',id)
 }catch{}
}
// After logging out, this browser keeps only what never reached the account. After deleting the account it keeps nothing.
export async function forget(everything){
 for(const r of await local.all('projects'))if(everything||r.rev&&!r.dirty){await local.drop('projects',r.project.id);await dropMore(r.project.id)}
 if(everything)for(const k of await local.keys('handoff'))await local.drop('handoff',k)
 await tidyArt()
}
export async function copyProject(id,name=''){
 const {project}=await loadProject(id),now=Date.now(),copy={...structuredClone(project),id:crypto.randomUUID(),name:(name||project.name+' copy').slice(0,80),created:now,updated:now,published:[]},old=await local.get('projects',id).catch(()=>null)
 // Its pictures get their own place, so deleting one project never affects the other.
 const names=new Map()
 for(const [key,a] of Object.entries(copy.art)){const next=crypto.randomUUID();names.set(key,next);if(!a.src)await local.put('art',next,await artBlob(key))}
 renamePictures(copy,id=>names.get(id))
 let thumb=old?.thumb||'';if(!thumb)thumb=(await server.list().catch(()=>({items:[]}))).items.find(p=>p.id===id)?.thumb||''
 await local.put('projects',copy.id,{project:copy,thumb,rev:0,dirty:true})
 return copy.id
}
// Saves one after another, and always the newest version.
export class Saver{
 constructor({read,onState,before,after,rev=0,dirty=false}){Object.assign(this,{read,onState,before,after,rev,dirty,timer:0,working:null,again:false,account:null})}
 // Whether somebody is logged in. Without accounts on this server, projects still go to it, but nobody is told that they are in an account.
 async who(){let down=false;const r=await server.list().catch(e=>{down=!!e.offline;return null});this.account=r?r.account:null;this.login=!!r?.login;this.down=down;return this.login}
 state(name,detail=''){this.now=name;this.onState(name,detail)}
 touch(){this.dirty=true;if(this.now!=='conflict')this.state('unsaved');clearTimeout(this.timer);this.timer=setTimeout(()=>this.save(),1600)}
 async save(force=false){
  clearTimeout(this.timer)
  if(this.working){this.again=true;return this.working}
  this.working=this.write(force).finally(()=>{this.working=null;if(this.again){this.again=false;this.save()}})
  return this.working
 }
 async write(force){
  // Painted layers need a file of their own before the project can name them.
  await this.before?.()
  const {project,thumb,blobs}=this.read(),stamp=project.updated
  this.state('saving')
  let kept=false;const before=await local.get('projects',project.id).catch(()=>null),shelf=before?.shelf
  try{await local.put('projects',project.id,{project,thumb,rev:this.rev,dirty:true,...(shelf&&{shelf})});kept=true}catch{}
  if(this.account===null)await this.who()
  if(!this.account){
   if(kept&&before&&before.project.updated!==stamp&&Date.now()-(this.lastAuto??=(await versionsHere(project.id)).find(v=>v.auto)?.at||0)>versionLimits.gap){this.lastAuto=Date.now();await keepHere(before,{auto:true}).catch(()=>{})}
   this.dirty=!kept;if(kept)this.after?.()
   return this.state(kept?this.down&&this.rev?'offline':'browser':'failed',kept?'':'This browser blocks storage. Download the project file to keep your work.')
  }
  try{
   for(let tries=0;tries<=limits.arts;tries++){
    try{const r=await server.save({project,thumb,rev:this.rev,force,...(shelf&&!this.rev&&{shelf})});this.rev=r.rev;break}
    catch(e){
     if(e.status!==422||!e.missing)throw e
     const blob=blobs.get(e.missing)||await artBlob(e.missing);await server.addArt(e.missing,blob,project.art[e.missing]?.paint)
    }
   }
   const same=this.read().project.updated===stamp
   await local.put('projects',project.id,{project,thumb,rev:this.rev,dirty:false,...(shelf&&{shelf})}).catch(()=>{})
   if(same)this.dirty=false
   this.state(same?this.login?'saved':'browser':'unsaved');if(!same)this.touch();this.after?.()
  }catch(e){
   if(e.conflict)return this.state('conflict',e)
   if(e.status===401)this.account=null
   this.state(kept?e.offline?'offline':'kept':'failed',e.message)
  }
 }
}
