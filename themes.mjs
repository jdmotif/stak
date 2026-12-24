import './dist/theme.js'
import sharp from 'sharp'
import {departed,suspended} from './moderation.mjs'
import {quota,roomFor,spend} from './limits.mjs'
import {randomUUID} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,mkdirSync,renameSync,rmSync} from 'node:fs'
const root='data/themes/'
mkdirSync(root,{recursive:true})
const db=root+'state.json'
let state=existsSync(db)?JSON.parse(readFileSync(db)):{}
function commit(actor,next){
 const updated={...state,[actor]:next}
 writeFileSync(db+'.tmp',JSON.stringify(updated))
 renameSync(db+'.tmp',db)
 state=updated
}
export function removeTheme(actor){
 const {[actor]:gone,...rest}=state
 if(!gone)return
 writeFileSync(db+'.tmp',JSON.stringify(rest))
 renameSync(db+'.tmp',db)
 state=rest
 for(const id of gone.media)rmSync(root+id+'.webp',{force:true})
}
export function storefronts(){
 return Object.entries(state).filter(([owner,s])=>s.published&&!suspended(owner)).map(([,{artist,published}])=>({artist,theme:published}))
}
export function readTheme(req,send,actor){
 const id=new URL(req.url,'http://localhost').searchParams.get('media')
 if(id!==null){
  if(!/^[a-f0-9-]{36}$/.test(id))return send(404,'Missing')
  const visible=state[actor]?.media.includes(id)||storefronts().some(({theme})=>[theme.global,...Object.values(theme.sections)].some(v=>v.logo===id||v.image===id))
  if(!visible)return send(404,'Missing')
  return send(200,readFileSync(root+id+'.webp'),'image/webp')
 }
 const {revision=0,draft,published,previous}=state[actor]||{}
 return send(200,JSON.stringify({revision,draft,published,previous}),'application/json')
}
export async function saveTheme(req,send,actor,person,input){
 if(!person||req.method!=='POST')return send(403,'Create a profile first.')
 const current=()=>state[actor]||{revision:0,artist:person.artist,media:[]}
 const s=current()
 if(input.action==='media'){
  const found=/^data:image\/(png|jpeg|webp);base64,/.exec(input.data)
  if(!found)return send(400,'Use PNG, JPG or WebP.')
  if(s.media.length>=quota.storeImages)return send(409,'Your portfolio holds '+quota.storeImages+' uploaded images, the most it can. Contact us to clear old ones.')
  if(!roomFor())return send(507,'STAK is out of space right now. Please try again later.')
  if(!spend('storeImages',actor))return send(429,'You uploaded many images this hour. Try again later.')
  const bytes=Buffer.from(input.data.slice(found[0].length),'base64')
  if(bytes.length>5e6)return send(413,'Maximum file size is 5 MB.')
  const image=sharp(bytes,{limitInputPixels:40000000})
  const meta=await image.metadata()
  if(meta.format!==found[1]||meta.width<1||meta.height<1)return send(400,'Invalid image.')
  const file=await image.rotate().resize(2400,2400,{fit:'inside',withoutEnlargement:true}).webp({quality:90}).toBuffer()
  if(departed.has(actor))return send(401,'This account was deleted.')
  const id=randomUUID()
  writeFileSync(root+id+'.webp',file)
  const latest=current()
  commit(actor,{...latest,media:[...latest.media,id]})
  return send(201,JSON.stringify({id}),'application/json')
 }
 if(input.revision!==s.revision)return send(409,'Another tab saved changes. Reopen the editor to load them.')
 if(!['draft','publish'].includes(input.action)||!globalThis.shopSchema.validateTheme(input.theme,id=>s.media.includes(id)))return send(400,'Invalid settings. Check the address and uploaded files.')
 const next={...s,draft:input.theme,revision:s.revision+1}
 if(input.action==='publish'){
  if(Object.entries(state).some(([key,x])=>key!==actor&&x.published?.slug===input.theme.slug))return send(409,'This portfolio address is taken.')
  next.previous=s.published
  next.published=input.theme
 }
 commit(actor,next)
 return readTheme(req,send,actor)
}
