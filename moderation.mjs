// What the admin hid, who is suspended, and open reports on designs, assets and profiles.
// Reported comments live in data/social.db with the comments.
import './dist/talent.js'
import './dist/brief-core.js'
import './dist/brief-store.js'
import './dist/campaign-core.js'
import './dist/campaign-store.js'
import './dist/social-core.js'
import {randomUUID} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,renameSync,writeFileSync} from 'node:fs'

mkdirSync('data',{recursive:true})
const file='data/moderation.json'
const state={suspended:{},hidden:{},reports:{},...(existsSync(file)?JSON.parse(readFileSync(file)):{})}
const reasons=globalThis.socialTools.reportReasons
const limit={each:10,span:3600000,perItem:50,items:2000}
const spent=new Map()
function persist(){
 writeFileSync(file+'.tmp',JSON.stringify(state))
 renameSync(file+'.tmp',file)
}
export const suspended=owner=>Object.hasOwn(state.suspended,owner)
// People who deleted their account since STAK started. A request that was still on its way must not bring anything back.
export const departed=new Set()
// Reports someone sent stay open for the admin, without a trace of who sent them.
export function forgetReporter(owner){
 for(const people of Object.values(state.reports))if(Object.hasOwn(people,owner)){
  people[randomUUID()]=people[owner]
  delete people[owner]
 }
 persist()
}
export const hidden=(kind,id)=>Object.hasOwn(state.hidden,kind+'/'+id)
// Hidden work and everything of a suspended person is out of sight for others.
export const withheld=(kind,id,owner)=>hidden(kind,id)||suspended(owner)
function mark(list,key,on){
 if(on)state[list][key]??={at:Date.now()}
 else delete state[list][key]
 persist()
}
export const setSuspended=(owner,on)=>mark('suspended',owner,on)
export const setHidden=(kind,id,on)=>mark('hidden',kind+'/'+id,on)
export function closeReports(kind,id){
 delete state.reports[kind+'/'+id]
 persist()
}
export function forget(kind,id){
 delete state.hidden[kind+'/'+id]
 closeReports(kind,id)
}
// Anyone can report, because an artist whose work was copied may not have an account.
export function report(kind,id,reporter,input,send){
 const note=typeof input.note==='string'?input.note.trim():''
 if(!reasons.includes(input.reason))return send(400,'Choose a reason.')
 if(note.length>500)return send(400,'Keep the details under 500 characters.')
 const now=Date.now(),recent=(spent.get(reporter)||[]).filter(at=>now-at<limit.span)
 if(recent.length>=limit.each)return send(429,'You sent several reports this hour. Try again later.')
 const key=kind+'/'+id,open=state.reports[key]||{}
 if(!Object.hasOwn(open,reporter)&&Object.keys(open).length>=limit.perItem||!state.reports[key]&&Object.keys(state.reports).length>=limit.items)return send(204,'')
 if(spent.size>5000)for(const [who,times] of spent)if(now-times.at(-1)>limit.span)spent.delete(who)
 spent.set(reporter,[...recent,now])
 state.reports[key]={...open,[reporter]:{reason:input.reason,note,at:now}}
 persist()
 return send(204,'')
}
export const openReports=()=>Object.entries(state.reports).map(([key,people])=>{
 const [kind,id]=key.split('/')
 return {kind,id,reports:Object.entries(people).map(([reporter,r])=>({reporter,...r}))}
})
