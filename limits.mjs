// How often one person or one internet connection may do something. Counts are kept in memory and reset when STAK restarts.
import {statfsSync} from 'node:fs'
import {isIPv6} from 'node:net'

const minute=60000,hour=60*minute
const rules={
 // Per connection, because a new cookie or another email is easy to get.
 loginFailures:[30,15*minute],signup:[10,hour],reports:[20,hour],contact:[10,hour],ratings:[60,hour],events:[3000,hour],briefViews:[600,hour],reviewNotes:[300,hour],
 // Per person.
 password:[8,15*minute],designs:[40,hour],files:[20,24*hour],storeImages:[40,hour],briefImages:[60,hour],mockupSaves:[1500,hour],mockupArt:[200,hour],mockupPaint:[1500,hour],reviewChanges:[600,hour],reviewPictures:[200,hour]
}
export const quota={designs:500,storeImages:200,briefImages:300,fileBytes:5e9}
const spareBytes=1e9
const counts=new Map()
const keyOf=(kind,who)=>kind+' '+who
// Counts one use. False means the limit is reached.
export function spend(kind,who){
 const [most,span]=rules[kind],now=Date.now(),key=keyOf(kind,who)
 if(counts.size>5000)for(const [k,c] of counts)if(c.until<now)counts.delete(k)
 let entry=counts.get(key)
 if(!entry||entry.until<now)counts.set(key,entry={count:0,until:now+span})
 if(entry.count>=most)return false
 entry.count++
 return true
}
// Gives one use back, for example after a login that worked.
export function refund(kind,who){
 const entry=counts.get(keyOf(kind,who))
 if(entry?.count)entry.count--
}
export const reset=(kind,who)=>counts.delete(keyOf(kind,who))
// The connection a request comes from. Behind the HTTPS proxy every request has the proxy's own address,
// so the address the proxy adds last to X-Forwarded-For counts. Anything before it can be made up by the visitor.
export function connectionOf(req){
 const forwarded=process.env.SITE_URL?.startsWith('https:')&&req.headers['x-forwarded-for']?.split(',').at(-1).trim()
 const address=(forwarded||req.socket.remoteAddress||'').replace(/^::ffff:(?=\d+\.)/,'')
 if(!isIPv6(address))return address
 // One home or phone gets a whole block of IPv6 addresses, so the first half stands for all of them.
 const [head,tail]=address.split('%')[0].split('::'),parts=head?head.split(':'):[]
 if(tail!==undefined){
  const end=tail?tail.split(':'):[]
  while(parts.length+end.length<8)parts.push('0')
  parts.push(...end)
 }
 return parts.slice(0,4).map(p=>parseInt(p,16).toString(16)).join(':')
}
// Keeps some disk space free, so uploads can never stop the site or the database.
export function roomFor(bytes=0){
 const {bavail,bsize}=statfsSync('data')
 return bavail*bsize>bytes+spareBytes
}

// Public configuration is an origin, never a path, query or login URL.
export function publicOrigin(value){
 try{
  const url=new URL(value)
  return url.protocol==='https:'&&(value===url.origin||value===url.origin+'/')&&
   !['localhost','[::1]','0.0.0.0'].includes(url.hostname)&&!url.hostname.startsWith('127.')
 }catch{return false}
}
