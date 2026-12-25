// Private review links. A designer picks finished pictures and sends a link to a client. The client looks at them, puts notes on them and
// approves or asks for changes, without an account. Only these pictures are shared: never the project, its layers or its files.
import {existsSync,mkdirSync,readFileSync,readdirSync,renameSync,rmSync,writeFileSync} from 'node:fs'
import {randomBytes,randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {isId,text} from './mockup-core.mjs'
import {mayPublish} from './accounts.mjs'
import {connectionOf,roomFor,spend} from './limits.mjs'
import {departed,suspended} from './moderation.mjs'
import {lookup} from './studio.mjs'

const dir='data/reviews/',picDir=dir+'pictures/',day=86400000
export const reviewLimits={links:40,pictures:30,rounds:12,bytes:12e6,ownerBytes:5e8,notes:1000,answers:100,days:[7,30,90,0]}
mkdirSync(picDir,{recursive:true})
const write=(file,data)=>{const draft=file+'.'+randomUUID()+'.part';writeFileSync(draft,data,{mode:0o600});renameSync(draft,file)}
const reviews=new Map(),keys=new Map()
for(const f of readdirSync(dir)){if(f.endsWith('.part'))rmSync(dir+f);else if(f.endsWith('.json'))try{const r=JSON.parse(readFileSync(dir+f,'utf8'));reviews.set(r.id,r);keys.set(r.key,r)}catch{console.error('Could not read '+dir+f)}}
const keep=r=>write(dir+r.id+'.json',JSON.stringify(r)),own=owner=>[...reviews.values()].filter(r=>r.owner===owner)
const files=r=>r.pictures.flatMap(p=>p.rounds),dropFile=id=>rmSync(picDir+id,{force:true})
const drop=r=>{for(const f of files(r))dropFile(f.id);reviews.delete(r.id);keys.delete(r.key);rmSync(dir+r.id+'.json',{force:true})}
// Pictures without a link are left over from a crash.
{const used=new Set([...reviews.values()].flatMap(r=>files(r).map(f=>f.id)));for(const f of readdirSync(picDir))if(!used.has(f))dropFile(f)}
const json=(send,value,code=200)=>send(code,JSON.stringify(value),'application/json')
const line=(v,max)=>text(v,max).replace(/\s+/g,' ').trim(),long=(v,max)=>text(v,max).replace(/\n{3,}/g,'\n\n').trim()
const over=r=>r.closed||r.until&&r.until<Date.now(),newKey=()=>randomBytes(24).toString('base64url')
const untilOf=days=>{const n=reviewLimits.days.includes(days)?days:30;return n?Date.now()+n*day:0}
const nameOf=owner=>lookup(owner)?.name||''
const brief=r=>({id:r.id,key:r.key,title:r.title,created:r.created,until:r.until,closed:!!r.closed,ended:!!over(r),pictures:r.pictures.length,cover:r.pictures[0]?.rounds.at(-1).id||'',names:r.pictures.map(p=>({id:p.id,name:p.name})),notes:r.notes.filter(n=>n.who==='client'&&!n.done).length,fresh:r.notes.filter(n=>n.who==='client'&&n.at>r.seen).length+r.answers.filter(a=>a.at>r.seen).length,answer:r.answers.at(-1)||null})
const shown=(r,mine,me)=>({title:r.title,message:r.message,from:nameOf(r.owner),mine,until:r.until,closed:!!r.closed,...(mine&&{id:r.id,seen:r.seen}),pictures:r.pictures,notes:r.notes.map(({me:by,...n})=>({...n,yours:!!me&&by===me})),answers:r.answers.map(({me:by,...a})=>a)})

// What the owner sees and does.
export function reviewList(visitor,send){return mayPublish(visitor)?json(send,{account:true,items:own(visitor.owner).sort((a,b)=>b.created-a.created).map(brief)}):json(send,{account:false,items:[]})}
export function reviewChange(method,visitor,input,send){
 const {owner}=visitor;if(!mayPublish(visitor))return send(401,'Log in to make a review link.')
 const r=input?.id&&reviews.get(input.id);if(input?.id&&r?.owner!==owner)return send(404,'This review link is no longer here.')
 if(method==='DELETE'){if(!r)return send(404,'This review link is no longer here.');drop(r);return json(send,{ok:true})}
 if(method!=='POST')return send(405,'Unsupported method')
 if(!roomFor(1e6))return send(507,'STAK is out of space right now. Please try again later.');if(!spend('reviewChanges',owner))return send(429,'Too many changes in a short time. Try again later.')
 if(!r){
  if(own(owner).length>=reviewLimits.links)return send(409,'You have '+reviewLimits.links+' review links. Delete an old one to make a new one.')
  const now=Date.now(),made={id:randomUUID(),key:newKey(),owner,title:line(input?.title,80)||'Review',message:long(input?.message,1000),created:now,until:untilOf(input?.days),closed:false,seen:now,pictures:[],notes:[],answers:[]}
  reviews.set(made.id,made);keys.set(made.key,made);keep(made);return json(send,{review:brief(made)})
 }
 if(input.title!==undefined)r.title=line(input.title,80)||r.title;if(input.message!==undefined)r.message=long(input.message,1000);if(input.days!==undefined)r.until=untilOf(input.days)
 if(typeof input.closed==='boolean')r.closed=input.closed;if(input.seen)r.seen=Date.now()
 // A new address makes the old one stop working at once.
 if(input.renew){keys.delete(r.key);r.key=newKey();keys.set(r.key,r)}
 if(input.remove){const p=r.pictures.find(x=>x.id===input.remove);if(p){for(const f of p.rounds)dropFile(f.id);r.pictures=r.pictures.filter(x=>x!==p);r.notes=r.notes.filter(n=>n.pic!==p.id)}}
 if(Array.isArray(input.order))r.pictures.sort((a,b)=>{const at=x=>{const i=input.order.indexOf(x.id);return i<0?1e3:i};return at(a)-at(b)})
 if(input.rename&&typeof input.name==='string'){const p=r.pictures.find(x=>x.id===input.rename);if(p)p.name=line(input.name,80)||p.name}
 keep(r);return json(send,{review:brief(r)})
}
// One finished picture. It is drawn again on the server, so nothing hidden in the file goes along.
export async function addReviewPicture(req,visitor,query,send){
 const {owner}=visitor,q=new URLSearchParams(query),r=reviews.get(q.get('review')),type=req.headers['content-type'],origin=process.env.SITE_URL?new URL(process.env.SITE_URL).origin:'http://'+req.headers.host
 if(req.headers.origin!==origin)return send(403,'Invalid origin');if(!mayPublish(visitor))return send(401,'Log in to make a review link.');if(!r||r.owner!==owner)return send(404,'This review link is no longer here.')
 if(!['image/png','image/jpeg','image/webp'].includes(type))return send(400,'Choose a PNG, JPG or WebP picture.');if(Number(req.headers['content-length'])>reviewLimits.bytes)return send(413,'Choose a picture under 12 MB.')
 const old=q.get('picture')?r.pictures.find(p=>p.id===q.get('picture')):null;if(q.get('picture')&&!old)return send(404,'This picture is no longer on the link.');if(!old&&r.pictures.length>=reviewLimits.pictures)return send(409,'One link holds up to '+reviewLimits.pictures+' pictures.')
 if(!spend('reviewPictures',owner))return send(429,'You added many pictures this hour. Try again later.')
 const chunks=[];let size=0;for await(const c of req){size+=c.length;if(size>reviewLimits.bytes)return send(413,'Choose a picture under 12 MB.');chunks.push(c)}
 if(own(owner).flatMap(files).reduce((n,f)=>n+f.size,0)+size>reviewLimits.ownerBytes)return send(409,'Your review links are full. Delete an old one to add more pictures.');if(!roomFor(size))return send(507,'STAK is out of space right now. Please try again later.')
 let made;try{made=await sharp(Buffer.concat(chunks),{limitInputPixels:6e7}).rotate().resize(2400,2400,{fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer({resolveWithObject:true})}catch{return send(400,'This picture could not be read. Choose a PNG, JPG or WebP picture.')}
 if(departed.has(owner)||!reviews.has(r.id))return send(404,'This review link is no longer here.')
 const f={id:randomUUID(),w:made.info.width,h:made.info.height,size:made.data.length,at:Date.now()};write(picDir+f.id,made.data)
 if(old){old.rounds.push(f);while(old.rounds.length>reviewLimits.rounds){const [first]=old.rounds.splice(0,1);dropFile(first.id);r.notes=r.notes.filter(n=>n.round!==first.id)}}else r.pictures.push({id:randomUUID(),name:line(q.get('name'),80)||'Picture',rounds:[f]})
 keep(r);return json(send,{review:brief(r)})
}
// What anyone with the link sees and does. A wrong, ended or deleted link all get the same answer.
const gone='This review link has ended or the address is not complete. Ask the designer for a new one.'
const openFor=(key,visitor)=>{const r=typeof key==='string'&&keys.get(key),mine=!!r&&r.owner===visitor.owner&&mayPublish(visitor);return r&&(mine||!over(r)&&!suspended(r.owner))?{r,mine}:null}
export function reviewShow(visitor,query,send){const q=new URLSearchParams(query),got=openFor(q.get('key'),visitor);return got?json(send,shown(got.r,got.mine,isId(q.get('me'))&&q.get('me'))):send(404,gone)}
export function reviewPicture(visitor,query,send){
 const q=new URLSearchParams(query),got=openFor(q.get('key'),visitor),id=q.get('id');if(!got||!files(got.r).some(f=>f.id===id)||!existsSync(picDir+id))return send(404,'Missing file');return send(200,readFileSync(picDir+id),'image/webp','private, max-age=600')
}
export function reviewSay(req,visitor,input,send){
 const got=openFor(input?.key,visitor);if(!got)return send(404,gone);const {r,mine}=got,me=isId(input.me)?input.me:'',name=mine?nameOf(r.owner)||'Designer':line(input.name,60),again=()=>{keep(r);return json(send,shown(r,mine,me))}
 if(!roomFor(1e6))return send(507,'STAK is out of space right now. Please try again later.');if(!spend('reviewNotes',connectionOf(req)))return send(429,'Too many notes in a short time. Try again in an hour.')
 if(input.action==='note'){
  const words=long(input.text,1500),p=r.pictures.find(x=>x.id===input.pic),to=input.to&&r.notes.find(n=>n.id===input.to&&!n.to);if(!words)return send(400,'Write something first.');if(!name)return send(400,'Add your name, so the designer knows who wrote this.');if(!p&&!to&&input.pic)return send(404,'This picture is no longer here.')
  if(input.to&&!to)return send(404,'This note is no longer here.');if(r.notes.length>=reviewLimits.notes)return send(409,'This link is full of notes.')
  const at=v=>typeof v==='number'&&v>=0&&v<=1?Math.round(v*1e4)/1e4:null,x=at(input.x),y=at(input.y);r.notes.push({id:randomUUID(),pic:to?to.pic:p?.id||'',round:to?to.round:p?.rounds.find(f=>f.id===input.round)?.id||p?.rounds.at(-1).id||'',...(!to&&p&&x!==null&&y!==null&&{x,y}),...(to&&{to:to.id}),who:mine?'owner':'client',name,text:words,at:Date.now(),done:false,me});if(to&&!mine)to.done=false;return again()
 }
 const n=r.notes.find(x=>x.id===input.id)
 if(input.action==='drop'){if(!n||!mine&&!(me&&n.me===me))return send(403,'Only the person who wrote this note can delete it.');r.notes=r.notes.filter(x=>x!==n&&x.to!==n.id);return again()}
 if(input.action==='done'){if(!mine||!n)return send(403,'Only the designer can do this.');n.done=!!input.on;return again()}
 if(input.action==='answer'){
  if(mine)return send(403,'This answer is for your client.');if(!['yes','changes'].includes(input.kind))return send(400,'Choose an answer.');if(!name)return send(400,'Add your name, so the designer knows who answered.');if(r.answers.length>=reviewLimits.answers)r.answers.shift()
  r.answers.push({kind:input.kind,name,text:long(input.text,1000),at:Date.now(),pictures:files(r).length?r.pictures.map(p=>p.rounds.at(-1).id):[],me});return again()
 }
 return send(400,'Unknown action')
}
export function eraseReviews(owner){for(const r of own(owner))drop(r)}
