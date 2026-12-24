import {existsSync, readFileSync, writeFileSync, renameSync, unlinkSync} from 'node:fs'
import {randomUUID,createHash} from 'node:crypto'
import {hidden,suspended} from './moderation.mjs'

const file='data/studio.json'
const verified=new Set(existsSync('data/verified.json')?JSON.parse(readFileSync('data/verified.json')):[])
const state=existsSync(file)?JSON.parse(readFileSync(file)):{profiles:[],events:[]}
const {profiles,events}=state
state.pictures??={}
export {profiles}
// Pictures belong to the person, so someone without a designer profile can have one next to their comments.
export const pictureOf=owner=>state.pictures[owner]?'/'+state.pictures[owner]:''
function persist(){
  writeFileSync(file+'.tmp',JSON.stringify(state))
  renameSync(file+'.tmp',file)
}
export function lookup(owner){
  return profiles.find(p=>p.owner===owner)
}
export function taken(owner,name,designs){
  const key=name.trim().toLowerCase()
  return ['riot supply','void studio','sora ink','thorn works','fieldwork'].includes(key)||
    [...profiles,...designs].some(p=>p.owner!==owner&&p.name.toLowerCase()===key)
}
export function edit(owner,input,designs){
  const old=lookup(owner)||designs.find(d=>d.owner===owner)
  const profile={owner,artist:old?.artist||randomUUID(),available:!!input.available}
  for(const [key,max] of Object.entries({name:42,city:60,country:50,bio:450,social:150,social2:150,social3:150,social4:150,social5:150,link:150,cover:36})){
    const value=(input[key]||'').trim()
    if(value.length>max)return 'Please shorten '+key
    profile[key]=value
  }
  if(!profile.name||taken(owner,profile.name,designs))return 'Choose a unique designer name'
  if(profile.cover&&!designs.some(d=>d.owner===owner&&d.id===profile.cover))return 'Select your own design'
  for(const url of [profile.link,profile.social,profile.social2,profile.social3,profile.social4,profile.social5]){
    if(url&&new URL(url).protocol!=='https:')return 'Use HTTPS links'
  }
  if(lookup(owner))Object.assign(lookup(owner),profile)
  else profiles.push(profile)
  persist()
}
export function setPicture(owner,image){
  const old=state.pictures[owner]
  if(image){
    const file=randomUUID()+'.webp'
    writeFileSync('data/'+file,image)
    state.pictures[owner]=file
  }else delete state.pictures[owner]
  persist()
  if(old&&existsSync('data/'+old))unlinkSync('data/'+old)
}
// Only for profiles the admin made that no designer took over yet.
export function removeProfile(owner){
  setPicture(owner,null)
  profiles.splice(0,profiles.length,...profiles.filter(p=>p.owner!==owner))
  persist()
}
// Country and city are public on a designer profile, so the account page changes them there too.
export function place(owner,changes,designs){
  const old=lookup(owner)||designs.find(d=>d.owner===owner)
  if(!old||!('city' in changes||'country' in changes))return
  return edit(owner,{...old,...changes},designs)
}
export function record(owner,input,designs){
  const {kind,id}=input
  if(!['visit','impression','open','save','follow','click'].includes(kind))return
  const post=designs.find(d=>d.id===id)
  const target=post||profiles.find(p=>p.artist===id)||designs.find(d=>d.artist===id)
  if(!target||target.owner===owner)return
  const date=new Date().toISOString().slice(0,10)
  const viewer=createHash('sha256').update(owner+target.artist+date).digest('hex')
  if(events.some(e=>e.viewer===viewer&&e.kind===kind&&e.id===id))return
  const country=kind==='visit'?(lookup(owner)?.country||''):''
  events.push({artist:target.artist,date,viewer,id,kind,country})
  persist()
}
export function publicProfile(p,owner){
  if(!p)return null
  const {owner:key,artist,name,city,link,bio,country,social,social2,social3,social4,social5,available,cover}=p
  return {picture:pictureOf(key),verified:verified.has(artist),artist,name,city,link,bio,country,social,social2,social3,social4,social5,available,cover,mine:key===owner}
}
export function gallery(owner,designs){
  const week=new Date(Date.now()-6*86400000).toISOString().slice(0,10)
  const recent=events.filter(e=>e.date>=week)
  const me=lookup(owner)||designs.find(d=>d.owner===owner)
  const posts=designs.map(({owner:key,...d})=>{
    const activity=recent.filter(e=>e.id===d.id)
    const score=activity.reduce((n,e)=>n+({open:1,save:3}[e.kind]||0),0)
    // The address changes with the watermark, so a browser never shows the version it saw before.
    const version=d.watermark?'?marked':''
    return {...d,image:d.image+version,images:(d.images||[d.image]).map(file=>'/'+file+version),picture:pictureOf(key),...publicProfile(lookup(key),owner),mine:owner===key,hidden:hidden('design',d.id)||undefined,score,reach:activity.filter(e=>e.kind==='impression').length}
  })
  // Only expose ordering to the gallery, keeping actual counts private.
  for(const key of ['score','reach']){
    const values=[...new Set(posts.map(d=>d[key]))].sort((a,b)=>a-b)
    for(const d of posts)d[key]=values.indexOf(d[key])
  }
  return {posts,me:publicProfile(me,owner),profiles:profiles.filter(p=>p.owner===owner||!suspended(p.owner)).map(p=>publicProfile(p,owner))}
}
export function analytics(owner,designs){
  const me=lookup(owner)||designs.find(d=>d.owner===owner)
  const result={}
  for(const e of events){
    if(!me||e.artist!==me.artist)continue
    const key=JSON.stringify([e.date,e.kind,e.id,e.country])
    result[key]??={date:e.date,kind:e.kind,id:e.id,country:e.country,count:0}
    result[key].count++
  }
  return Object.values(result)
}

