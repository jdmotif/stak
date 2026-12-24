import {existsSync, readFileSync, writeFileSync, renameSync, unlinkSync} from 'node:fs'
import {randomUUID,createHash} from 'node:crypto'
import {hidden,suspended} from './moderation.mjs'
import './dist/catalog.js'
import './dist/address.js'
import './dist/networks.js'
import './dist/availability.js'
import './dist/talent.js'

const {plainAddress,cleanAddress,addressProblem,sampleAddresses,addressLength}=globalThis.addresses
const {socialKeys,readSocial}=globalThis.networks
const {availabilityStates,availabilityOf,takesWork}=globalThis.designerAvailability
const {settings,settingKeys}=globalThis.talent

const file='data/studio.json'
const verified=new Set(existsSync('data/verified.json')?JSON.parse(readFileSync('data/verified.json')):[])
const state=existsSync(file)?JSON.parse(readFileSync(file)):{profiles:[],events:[]}
const {profiles,events}=state
state.pictures??={}
// Each profile's addresses, newest first. Earlier ones stay theirs, so links they already shared keep working.
state.addresses??={}
// Designers an admin picked for Designers to watch.
state.watch??=[]
export {profiles}
// Pictures belong to the person, so someone without a designer profile can have one next to their comments.
export const pictureOf=owner=>state.pictures[owner]?'/'+state.pictures[owner]:''
function persist(){
  writeFileSync(file+'.tmp',JSON.stringify(state))
  renameSync(file+'.tmp',file)
}
export const artistAt=address=>Object.keys(state.addresses).find(artist=>state.addresses[artist].includes(address))
const addressTaken=(address,artist)=>sampleAddresses.has(address)||![undefined,artist].includes(artistAt(address))
// Everyone gets an address from their name the first time their profile is shown.
export function addressOf(artist,name){
  if(state.addresses[artist])return state.addresses[artist][0]
  let base=plainAddress(name)
  if(base.length<2)base='designer'+base
  let address=base
  for(let n=2;addressProblem(address)||addressTaken(address,artist);n++)address=base.slice(0,addressLength-String(n).length)+n
  state.addresses[artist]=[address]
  persist()
  return address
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
  if(input.availability&&!Object.hasOwn(availabilityStates,input.availability))return 'Choose your availability from the list'
  const availability=input.availability??availabilityOf(input)
  // "available" stays for profiles and tools from before the three states.
  const profile={owner,artist:old?.artist||randomUUID(),availability,available:takesWork(availability)}
  for(const [key,max] of Object.entries({name:42,city:60,country:50,bio:450,social:150,social2:150,social3:150,social4:150,social5:150,link:150,cover:36})){
    const value=(input[key]||'').trim()
    if(value.length>max)return 'Please shorten '+key
    profile[key]=value
  }
  if(!profile.name||taken(owner,profile.name,designs))return 'Choose a unique designer name'
  if(profile.cover&&!designs.some(d=>d.owner===owner&&d.id===profile.cover))return 'Select your own design'
  if(profile.link&&new URL(profile.link).protocol!=='https:')return 'Use HTTPS links'
  for(const key of socialKeys){
    // Links saved before these checks stay as they are until someone changes them.
    if(!profile[key]||profile[key]===old?.[key])continue
    const {url,problem}=readSocial(profile[key])
    if(problem)return problem
    profile[key]=url
  }
  const {next,problem:wrong}=settings(input,old,id=>designs.some(d=>d.owner===owner&&d.id===id))
  if(wrong)return wrong
  Object.assign(profile,next,{joined:lookup(owner)?lookup(owner).joined:Date.now(),updated:Date.now()})
  const address=input.address===undefined?'':cleanAddress(input.address)
  if(input.address!==undefined&&address!==state.addresses[profile.artist]?.[0]){
    const problem=addressProblem(address)||(addressTaken(address,profile.artist)?'The address /'+address+' is taken. Choose another one.':'')
    if(problem)return problem
    // Ten is plenty for a rename or two, and stops one person from collecting names.
    state.addresses[profile.artist]=[address,...(state.addresses[profile.artist]||[]).filter(a=>a!==address)].slice(0,10)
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
// Someone can have designs without a profile, so the artist id may come from a design.
export function removeProfile(owner,artist=lookup(owner)?.artist){
  setPicture(owner,null)
  delete state.addresses[artist]
  state.watch=state.watch.filter(id=>id!==artist)
  let kept=0
  for(const e of events)if(e.artist!==artist)events[kept++]=e
  events.length=kept
  profiles.splice(0,profiles.length,...profiles.filter(p=>p.owner!==owner))
  persist()
}
// Country and city are public on a designer profile, so the account page changes them there too.
export function place(owner,changes,designs){
  const old=lookup(owner)||designs.find(d=>d.owner===owner)
  if(!old||!('city' in changes||'country' in changes))return
  return edit(owner,{...old,...changes},designs)
}
// The availability switch and the directory card in My studio. Everything else on the profile stays as it is.
export function adjust(owner,input,designs){
  const old=lookup(owner)||designs.find(d=>d.owner===owner)
  if(!old)return 'Create your designer profile first'
  const changes=Object.fromEntries(['availability',...settingKeys].filter(key=>input[key]!==undefined).map(key=>[key,input[key]]))
  if(!Object.keys(changes).length||'availability' in changes&&!Object.hasOwn(availabilityStates,changes.availability))return 'Choose your availability from the list'
  return edit(owner,{...old,...changes},designs)
}
export const watched=artist=>state.watch.includes(artist)
export function setWatched(artist,on){
  state.watch=state.watch.filter(id=>id!==artist)
  if(on)state.watch.push(artist)
  persist()
}
// What the directory orders by. Each visitor counts once a day per designer, with the strongest thing they did,
// so opening every design of one designer weighs as much as opening one.
export function attention(days=14){
  const since=new Date(Date.now()-(days-1)*86400000).toISOString().slice(0,10),worth={open:1,visit:1,click:2,save:3,follow:3}
  const people=new Map(),seen=new Map()
  for(const e of events){
    if(e.date<since)continue
    if(e.kind==='impression')seen.set(e.artist,(seen.get(e.artist)||0)+1)
    else if(worth[e.kind]){
      if(!people.has(e.artist))people.set(e.artist,new Map())
      const strongest=people.get(e.artist)
      strongest.set(e.viewer,Math.max(strongest.get(e.viewer)||0,worth[e.kind]))
    }
  }
  return {trend:new Map([...people].map(([artist,by])=>[artist,[...by.values()].reduce((sum,n)=>sum+n,0)])),seen}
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
  const card=Object.fromEntries(settingKeys.map(k=>[k,p[k]]))
  const {owner:key,artist,name,city,link,bio,country,social,social2,social3,social4,social5,cover}=p,availability=availabilityOf(p)
  return {...card,picture:pictureOf(key),verified:verified.has(artist),artist,address:addressOf(artist,name),name,city,link,bio,country,social,social2,social3,social4,social5,availability,available:takesWork(availability),cover,mine:key===owner}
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
    return {...d,image:d.image+version,images:(d.images||[d.image]).map(file=>'/'+file+version),picture:pictureOf(key),...publicProfile(lookup(key),owner),address:addressOf(d.artist,d.name),mine:owner===key,hidden:hidden('design',d.id)||undefined,score,reach:activity.filter(e=>e.kind==='impression').length}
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

