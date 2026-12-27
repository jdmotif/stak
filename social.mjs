import './dist/talent.js'
import './dist/brief-core.js'
import './dist/brief-store.js'
import './dist/campaign-core.js'
import './dist/campaign-store.js'
import './dist/social-core.js'
import './dist/catalog.js'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync} from 'node:fs'
import {accountsEnabled} from './accounts.mjs'
import {forget,hidden,suspended} from './moderation.mjs'
import {lookup,pictureOf,profiles,publicProfile,taken} from './studio.mjs'

mkdirSync('data',{recursive:true})
const db=new DatabaseSync('data/social.db')
db.exec(`pragma journal_mode=wal;pragma busy_timeout=3000;pragma secure_delete=on;
 create table if not exists social(kind text not null,pile text not null,id text not null,body text not null,primary key(kind,pile,id)) without rowid`)
const write=db.prepare('insert into social(kind,pile,id,body) values(?,?,?,?) on conflict(kind,pile,id) do update set body=excluded.body')
const erase=db.prepare('delete from social where kind=? and pile=? and id=?')
const rows=()=>db.prepare('select kind,pile,id,body from social').all().map(r=>[r.kind,r.pile,r.id,JSON.parse(r.body)])
function save(changes){
 db.exec('begin immediate')
 try{
  for(const [table,group,key,row] of changes)row?write.run(table,group,key,JSON.stringify(row)):erase.run(table,group,key)
  db.exec('commit')
 }catch(err){db.exec('rollback');throw err}
}
export const social=globalThis.socialTools.socialStore({rows:rows(),save,blocked:suspended,withheldBrief:id=>hidden('brief',id),withheldCampaign:id=>hidden('campaign',id)})
// data_version moves when another process, such as moderate.mjs, changes the file.
const version=()=>db.prepare('pragma data_version').get().data_version
let seen=version()
function fresh(){
 const current=version()
 if(current!==seen){social.load(rows());seen=current}
 return social
}
const samples=new Map(globalThis.catalog.samples.map(d=>[d.id,d]))
function contextOf(visitor,designs){
 const by=new Map(designs.map(d=>[d.id,d]))
 const person=owner=>suspended(owner)?null:publicProfile(lookup(owner)||designs.find(d=>d.owner===owner),null)
 return {actor:visitor.owner,admin:!!visitor.admin,signedIn:!!visitor.owner&&(!accountsEnabled||!!visitor.email),directory:{
  design:id=>by.get(id)||samples.get(id),person,picture:owner=>suspended(owner)?'':pictureOf(owner),
  owner:artist=>(profiles.find(p=>p.artist===artist)||designs.find(d=>d.artist===artist))?.owner,
  sample:artist=>[...samples.values()].some(d=>d.artist===artist),
  owned:owner=>designs.filter(d=>d.owner===owner),
  taken:(owner,name)=>taken(owner,name,designs)
 }}
}
// For the admin area. Reads the file again first, because npm run reports can change it.
export const comments=()=>fresh().comments()
export const commentReports=()=>fresh().reports()
export const removeComment=id=>fresh().removeComment(id)
export const keepComment=id=>fresh().moderate(id,false)
// Followers and saves per designer, for the directory.
export const talentCounts=()=>fresh().talentCounts()
export const briefs=()=>fresh().briefs()
export const openBriefs=()=>fresh().openBriefs()
export const briefApplications=()=>fresh().briefApplications()
export const featureBrief=(id,on)=>fresh().featureBrief(id,on)
export function removeBrief(id){
 fresh().removeBrief(id)
 forget('brief',id)
}
export const campaigns=()=>fresh().campaigns()
export const liveCampaigns=()=>fresh().liveCampaigns()
export function removeCampaign(id){
 fresh().removeCampaign(id)
 forget('campaign',id)
}
export function removeApplication(id){
 fresh().removeApplication(id)
 forget('application',id)
}
// Everything one person did here. Reports on their briefs, applications and campaigns go too.
export function erasePerson(owner,artist){
 const store=fresh(),own=new Set(store.briefs().filter(b=>b.owner===owner).map(b=>b.id))
 const jobs=store.briefApplications().filter(r=>r.owner===owner||own.has(r.brief))
 const made=store.campaigns().filter(c=>c.owner===owner)
 store.erase(owner,artist)
 for(const c of made)forget('campaign',c.id)
 for(const id of own)forget('brief',id)
 for(const r of jobs)forget('application',r.id)
 // Without this the deleted rows could still be read in the write-ahead file.
 db.exec('pragma wal_checkpoint(truncate)')
}
export const addBriefFile=(owner,name)=>fresh().addBriefFile(owner,name)
export const briefFilesOf=owner=>fresh().briefFilesOf(owner)
export const briefFileOpen=(name,who)=>fresh().briefFileOpen(name,who)
export const dropUnusedFiles=age=>fresh().dropUnusedFiles(age)
export const socialMe=(visitor,designs)=>fresh().read('me',contextOf(visitor,designs))
export function sharedBoard(id,visitor,designs){
 try{return fresh().read('board',contextOf(visitor,designs),{id})}catch{return null}
}
export function sharedBrief(id,visitor,designs){
 try{return fresh().read('brief',contextOf(visitor,designs),{id})}catch{return null}
}
export function sharedCampaign(id,visitor,designs){
 try{return fresh().read('campaign',contextOf(visitor,designs),{id})}catch{return null}
}
export const campaignList=(visitor,designs)=>fresh().read('campaigns',contextOf(visitor,designs))
// The list in the page itself. The personal tabs load on their own, so until then everyone sees the open briefs.
export function briefList(search,visitor,designs){
 const {read,write}=globalThis.briefRules,state=read(search)
 if(!['all','recent','closing'].includes(state.tab))state.tab='all'
 return fresh().read('briefs',contextOf(visitor,designs),{search:write(state)})
}
export function socialRequest(req,send,visitor,designs,input){
 const context=contextOf(visitor,designs)
 try{
  let result
  if(req.method==='GET'){
   const {view,...params}=Object.fromEntries(new URL(req.url,'http://localhost').searchParams)
   result=fresh().read(view,context,params)
  }else if(req.method==='POST'){
   result=fresh().act(input?.action,context,input)
   if(input.action==='briefDelete')forget('brief',input.id)
   if(input.action==='campaignDelete')forget('campaign',input.id)
  }
  else return send(405,'POST required')
  return send(200,JSON.stringify(result),'application/json')
 }catch(err){
  if(err.status)return send(err.status,err.message)
  console.error('Social request failed:',err.message)
  return send(500,'Could not save this. Please try again.')
 }
}
