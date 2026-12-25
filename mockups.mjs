// Design Studio projects and their artwork. Both are private: only the owner can open them, and nothing here has a public address.
import {existsSync,mkdirSync,readFileSync,readdirSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {cleanProject,cleanShelf,isId,limits,surplus,text,versionLimits} from './mockup-core.mjs'
import {mayPublish} from './accounts.mjs'
import {roomFor,spend} from './limits.mjs'
import {departed} from './moderation.mjs'

const dir='data/mockups/',artDir=dir+'art/',oldDir=dir+'versions/',day=86400000
mkdirSync(artDir,{recursive:true});mkdirSync(oldDir,{recursive:true})
const projects=new Map(),arts=new Map(),versions=new Map()
// Written next to the old file first, so a crash never leaves half a project.
const write=(file,data)=>{const draft=file+'.'+randomUUID()+'.part';writeFileSync(draft,data,{mode:0o600});renameSync(draft,file)}
const parts=(folder,into)=>{for(const f of readdirSync(folder)){if(f.endsWith('.part'))rmSync(folder+f);else if(f.endsWith('.json'))try{into(JSON.parse(readFileSync(folder+f,'utf8')))}catch{console.error('Could not read '+folder+f)}}}
const entry=x=>({id:x.project.id,owner:x.owner,rev:x.rev,name:x.project.name,garment:x.project.garment,created:x.project.created,updated:x.project.updated,published:x.project.published,layers:x.project.layers.length,art:Object.keys(x.project.art),paint:Object.keys(x.project.art).filter(id=>x.project.art[id].paint),designs:x.project.designs?.length||0,shelf:cleanShelf(x.shelf),thumb:x.thumb})
const versionEntry=x=>({id:x.id,project:x.project.id,owner:x.owner,name:x.name,auto:x.auto,at:x.at,art:Object.keys(x.project.art),thumb:x.thumb})
parts(dir,x=>projects.set(x.project.id,entry(x)))
parts(artDir,x=>arts.set(x.id,x))
parts(oldDir,x=>versions.set(x.id,versionEntry(x)))
const own=(map,owner)=>[...map.values()].filter(x=>x.owner===owner)
const dropArt=id=>{arts.delete(id);rmSync(artDir+id+'.json',{force:true});rmSync(artDir+id,{force:true})}
const dropVersion=id=>{versions.delete(id);rmSync(oldDir+id+'.json',{force:true})}
const versionsOf=id=>[...versions.values()].filter(v=>v.project===id).sort((a,b)=>b.at-a.at)
function keepVersion(saved,{name='',auto=false,at=Date.now()}){
 const v={id:randomUUID(),owner:saved.owner,name,auto,at,thumb:saved.thumb,project:saved.project};write(oldDir+v.id+'.json',JSON.stringify(v));versions.set(v.id,versionEntry(v));for(const x of surplus(versionsOf(saved.project.id)))dropVersion(x.id);return v
}
// Pictures that a project or one of its earlier versions still needs.
const artIn=owner=>new Set([...(owner?own(projects,owner):projects.values()),...(owner?own(versions,owner):versions.values())].flatMap(p=>p.art))
// Artwork that no project uses goes after a day, which leaves time to undo and save again.
function tidy(owner){
 const used=artIn(owner)
 for(const a of owner?own(arts,owner):[...arts.values()])if(!used.has(a.id)&&a.created<Date.now()-day)dropArt(a.id)
}
tidy()
setInterval(tidy,day).unref()
const json=(send,value,code=200)=>send(code,JSON.stringify(value),'application/json')

export function mockupList(visitor,query,send){
 if(!mayPublish(visitor))return json(send,{account:false,items:[]})
 const id=new URLSearchParams(query).get('id')
 if(id===null)return json(send,{account:true,login:!!visitor.email,items:own(projects,visitor.owner).map(({owner,art,paint,...p})=>p).sort((a,b)=>b.updated-a.updated)})
 const p=projects.get(id)
 if(!p||p.owner!==visitor.owner)return send(404,'This project is no longer here.')
 const q=new URLSearchParams(query);if(q.has('versions'))return json(send,{items:versionsOf(id).map(brief)})
 if(q.has('version')){const v=versions.get(q.get('version'));return v?.project===id?json(send,{project:JSON.parse(readFileSync(oldDir+v.id+'.json','utf8')).project}):send(404,'This version is no longer here.')}
 const {project,rev}=JSON.parse(readFileSync(dir+id+'.json','utf8'))
 return json(send,{project,rev})
}
const brief=({owner,project,art,...v})=>v
export function mockupChange(method,visitor,input,send){
 const {owner}=visitor
 if(!mayPublish(visitor))return send(401,'Log in to save projects to your account.')
 if(method==='DELETE'){
  const p=projects.get(input?.id)
  if(!p||p.owner!==owner)return send(404,'This project is no longer here.')
  if(input.version){if(versions.get(input.version)?.project!==p.id)return send(404,'This version is no longer here.');dropVersion(input.version);return json(send,{ok:true})}
  projects.delete(p.id);rmSync(dir+p.id+'.json',{force:true});for(const v of versionsOf(p.id))dropVersion(v.id)
  return json(send,{ok:true})
 }
 if(method!=='POST')return send(405,'Unsupported method')
 // Sorting on the dashboard, or keeping the saved state as a version. Neither changes the project itself.
 if(!input?.project){
  const p=projects.get(input?.id);if(!p||p.owner!==owner)return send(404,'This project is no longer here.')
  if(!roomFor(1e6))return send(507,'STAK is out of space right now. Please try again later.');if(!spend('mockupSaves',owner))return send(429,'Too many changes in a short time. Try again later.')
  const saved=JSON.parse(readFileSync(dir+p.id+'.json','utf8'));if(typeof input.keep==='string'){const v=keepVersion(saved,{name:text(input.keep,60).trim()||'Version'});return json(send,{version:brief(versionEntry(v))})}
  saved.shelf=cleanShelf(input.shelf);write(dir+p.id+'.json',JSON.stringify(saved));projects.set(p.id,entry(saved));return json(send,{shelf:saved.shelf})
 }
 const project=cleanProject(input?.project),old=project&&projects.get(project.id)
 if(!project||JSON.stringify(project).length>limits.projectBytes)return send(400,'This project could not be read.')
 // Someone else's id gets the same answer as a wrong one.
 if(old&&old.owner!==owner)return send(404,'This project is no longer here.')
 if(!old&&own(projects,owner).length>=limits.projects)return send(409,'You have '+limits.projects+' projects. Delete an old one to save this one.')
 for(const [id,a] of Object.entries(project.art))if(!a.src&&arts.get(id)?.owner!==owner)return json(send,{missing:id},422)
 // Another tab or computer saved after this one opened the project.
 if(old&&input.rev!==old.rev&&!input.force)return json(send,{conflict:true,rev:old.rev,updated:old.updated},409)
 if(!roomFor(1e6))return send(507,'STAK is out of space right now. Please try again later.')
 if(!spend('mockupSaves',owner))return send(429,'Too many saves in a short time. Your work is kept in this browser.')
 const thumb=typeof input.thumb==='string'&&input.thumb.length<200000&&/^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(input.thumb)?input.thumb:old?.thumb||'',saved={owner,rev:(old?.rev||0)+1,thumb,project,shelf:old?.shelf||cleanShelf(input.shelf)}
 // Before a new state takes its place, the last one is kept now and then.
 if(old&&old.updated!==project.updated&&Date.now()-(versionsOf(project.id).find(v=>v.auto)?.at||0)>versionLimits.gap)keepVersion(JSON.parse(readFileSync(dir+project.id+'.json','utf8')),{auto:true})
 write(dir+project.id+'.json',JSON.stringify(saved));projects.set(project.id,entry(saved))
 // Every brush stroke replaces the file of its layer, so the one before it goes right away. The editor still has it for undo and sends it again when needed.
 const used=artIn(owner);for(const id of old?.paint||[])if(!used.has(id))dropArt(id)
 return json(send,{rev:saved.rev})
}
export function mockupArt(visitor,query,send){
 const a=arts.get(new URLSearchParams(query).get('id'))
 if(!a||a.owner!==visitor.owner||!mayPublish(visitor)||!existsSync(artDir+a.id))return send(404,'Missing file')
 return send(200,readFileSync(artDir+a.id),a.type,'private, max-age=86400')
}
// The original file, exactly as it was sent. It is checked by reading it as a picture, not by its name.
export async function addMockupArt(req,visitor,query,send){
 const {owner}=visitor,id=new URLSearchParams(query).get('id'),type=req.headers['content-type']
 const origin=process.env.SITE_URL?new URL(process.env.SITE_URL).origin:'http://'+req.headers.host
 if(req.headers.origin!==origin)return send(403,'Invalid origin')
 if(!mayPublish(visitor))return send(401,'Log in to save projects to your account.')
 if(!isId(id)||!['image/png','image/jpeg','image/webp'].includes(type))return send(400,'Choose a PNG, JPG or WebP picture.')
 if(arts.has(id))return arts.get(id).owner===owner?json(send,{ok:true}):send(409,'Choose the file again.')
 // A painted layer can cover a whole print, so its file may be larger than one that was uploaded.
 const painted=new URLSearchParams(query).has('paint')&&type==='image/png',most=painted?limits.paintBytes:limits.artBytes,big=painted?'This layer is too large to save. Split it into smaller layers.':'Choose a picture under 25 MB.'
 if(Number(req.headers['content-length'])>most)return send(413,big)
 if(!spend(painted?'mockupPaint':'mockupArt',owner))return send(429,'You added many pictures this hour. Try again later.')
 const chunks=[];let size=0
 for await(const c of req){size+=c.length;if(size>most)return send(413,big);chunks.push(c)}
 if(own(arts,owner).reduce((n,a)=>n+a.size,0)+size>limits.ownerBytes)return send(409,'Your projects use all of their 1 GB. Delete an old one to add more artwork.')
 if(!roomFor(size))return send(507,'STAK is out of space right now. Please try again later.')
 const data=Buffer.concat(chunks);let info
 try{info=await sharp(data,{limitInputPixels:limits.artPixels}).metadata();await sharp(data,{limitInputPixels:limits.artPixels}).resize(16,16).raw().toBuffer()}catch{return send(400,'This picture could not be read. Choose a PNG, JPG or WebP picture.')}
 if('image/'+info.format!==type||info.width*info.height>limits.artPixels)return send(400,'This picture could not be read. Choose a PNG, JPG or WebP picture.')
 if(departed.has(owner))return send(401,'This account was deleted.')
 const a={id,owner,type,size,w:info.width,h:info.height,created:Date.now()}
 write(artDir+id,data);write(artDir+id+'.json',JSON.stringify(a));arts.set(id,a)
 return json(send,{ok:true})
}
export function eraseMockups(owner){
 for(const p of own(projects,owner)){projects.delete(p.id);rmSync(dir+p.id+'.json',{force:true})}
 for(const v of own(versions,owner))dropVersion(v.id)
 for(const a of own(arts,owner))dropArt(a.id)
}
