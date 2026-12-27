// The admin area behind /api/admin. Every call here needs an admin account.
import {randomUUID} from 'node:crypto'
import {allDesigns,publishDesign,removeDesign} from './designs.mjs'
import {allListings,removeListing} from './market.mjs'
import {badEmail,cleanEmail,createClaim,dropClaim,endSessions,listAccounts,listClaims,renewClaim,squarePicture} from './accounts.mjs'
import {closeReports,hidden,openReports,setHidden,setSuspended,suspended} from './moderation.mjs'
import {edit,lookup,pictureOf,profiles,removeProfile,setPicture,setWatched,watched} from './studio.mjs'
import {briefApplications,briefs,campaigns,commentReports,comments,featureBrief,keepComment,removeApplication,removeBrief,removeCampaign,removeComment} from './social.mjs'

const pageSize=40
const day=86400000
// Owner ids open a profile when it has no login, so they stay on the server. The admin area uses account and artist ids.
async function everyone(){
 const [accounts,claims]=await Promise.all([listAccounts(),listClaims()])
 const people=new Map()
 const add=owner=>people.get(owner)||people.set(owner,{owner,designs:0,assets:0}).get(owner)
 for(const a of accounts)Object.assign(add(a.owner),{account:a.id,email:a.email,fullName:a.name,city:a.city,country:a.country,joined:+a.created,admin:a.admin})
 for(const c of claims)Object.assign(add(c.owner),{waiting:true,email:c.email,joined:+c.created,expires:+c.expires})
 for(const p of [...allDesigns(),...profiles])Object.assign(add(p.owner),{artist:p.artist,label:p.name,city:p.city,country:p.country??people.get(p.owner).country})
 for(const d of allDesigns()){
  const p=people.get(d.owner)
  p.designs++
  p.first=Math.min(p.first??Infinity,d.created)
 }
 for(const x of allListings())add(x.seller).assets++
 for(const p of people.values()){
  p.id=p.account||p.artist
  p.joined??=p.first??null
  p.status=suspended(p.owner)?'suspended':p.waiting?'waiting':p.account?'active':'nologin'
 }
 return [...people.values()].filter(p=>p.id).sort((a,b)=>(b.joined||0)-(a.joined||0))
}
const face=p=>p&&{id:p.id,name:p.label||p.fullName||p.email||'STAK member',label:p.label||'',artist:p.artist||null,picture:pictureOf(p.owner),email:p.email||'',city:p.city||'',country:p.country||'',joined:p.joined,status:p.status,admin:!!p.admin,designs:p.designs,assets:p.assets}
const designItem=d=>({kind:'design',id:d.id,title:d.title,about:d.category,image:'/'+d.image,at:d.created,hidden:hidden('design',d.id)})
const assetItem=x=>({kind:'asset',id:x.id,title:x.name,about:x.group+' · '+x.format+(x.cents?' · Not shown, has a price':''),image:'/api/market?id='+x.id+'&preview=1',at:null,hidden:hidden('asset',x.id)})
const titleOf=id=>allDesigns().find(d=>d.id===id)?.title||globalThis.catalog.samples.find(d=>d.id===id)?.title||'a design'
const commentItem=(c,name)=>({kind:'comment',id:c.id,title:c.body,about:'On '+titleOf(c.design),design:c.design,at:c.at,hidden:false,name})
const {budgetText,isOpen,slugOf,statusNames,statusOf}=globalThis.briefRules
const publishedBriefs=()=>briefs().filter(b=>b.state!=='draft')
const briefItem=b=>({kind:'brief',id:b.id,slug:slugOf(b),title:b.title,about:'Brief from '+b.brand+' · '+budgetText(b)+' · '+statusNames[statusOf(b)]+', due '+b.deadline,at:b.at,hidden:hidden('brief',b.id),featured:!!b.featured,canFeature:isOpen(b)&&!!(b.cover||b.refs.length)})
// Campaigns that wait for a check come first. Drafts stay with their brand.
const R=globalThis.campaignRules,publishedCampaigns=()=>campaigns().filter(c=>c.state!=='draft').sort((a,b)=>Number(b.state==='review')-Number(a.state==='review')||b.at-a.at)
const campaignItem=c=>({kind:'campaign',id:c.id,slug:R.slugOf(c),title:c.title,about:'Campaign by '+c.brand+' · '+R.statusNames[c.state],image:c.photos[0]?.image,at:c.at,check:c.state==='review',hidden:hidden('campaign',c.id)})
// The admin reads an application only here, after someone reported it.
const applicationItem=r=>({kind:'application',id:r.id,title:[r.intro,r.message,r.notes].filter(Boolean).join(' · '),about:'Application for '+(briefs().find(b=>b.id===r.brief)?.title||'a brief'),brief:r.brief,at:r.at,hidden:false})
function page(rows,params,test){
 const words=(params.get('q')||'').toLowerCase().split(/\s+/).filter(Boolean)
 const found=words.length?rows.filter(r=>{const text=test(r).join(' ').toLowerCase();return words.every(w=>text.includes(w))}):rows
 const skip=Math.max(0,Math.floor(Number(params.get('skip')))||0)
 return {total:found.length,items:found.slice(skip,skip+pageSize),more:found.length>skip+pageSize}
}
function reported(people){
 const by=new Map(people.map(p=>[p.owner,p]))
 const rows=openReports().map(({kind,id,reports})=>{
  const source=kind==='design'?allDesigns().find(d=>d.id===id):kind==='asset'?allListings().find(x=>x.id===id):kind==='brief'?publishedBriefs().find(b=>b.id===id):kind==='campaign'?publishedCampaigns().find(c=>c.id===id):kind==='application'?briefApplications().find(r=>r.id===id):people.find(p=>p.artist===id)
  if(!source)return null
  const item=kind==='design'?designItem(source):kind==='asset'?assetItem(source):kind==='brief'?briefItem(source):kind==='campaign'?campaignItem(source):kind==='application'?applicationItem(source):{kind,id,title:source.label,about:'Designer profile',image:pictureOf(source.owner),hidden:false}
  return {...item,by:face(by.get(source.seller||source.owner)),at:Math.max(...reports.map(r=>r.at)),
   reports:reports.map(({reporter,reason,note,at})=>({reason,note,at,from:by.get(reporter)?face(by.get(reporter)).name:'Someone without an account'}))}
 }).filter(Boolean)
 for(const c of commentReports())rows.push({...commentItem(c),by:face(by.get(c.owner)),reports:c.reasons.map(reason=>({reason,note:'',from:''}))})
 return rows.sort((a,b)=>b.at-a.at)
}
// The designer an admin is setting up, or undefined once someone took the profile over.
function waitingOwner(people,id){
 return people.find(p=>p.id===id&&p.waiting&&p.status!=='suspended')?.owner
}

const views={
 async overview(){
  const people=await everyone(),designs=allDesigns(),since=Date.now()-7*day
  const members=people.filter(p=>!p.waiting)
  return {users:members.length,signups:members.filter(p=>p.account&&p.joined>since).length,waiting:people.filter(p=>p.waiting).length,
   designs:designs.length,uploads:designs.filter(d=>d.created>since).length,assets:allListings().length,comments:comments().length,briefs:publishedBriefs().length,campaigns:publishedCampaigns().length,toCheck:publishedCampaigns().filter(c=>c.state==='review'&&!suspended(c.owner)).length,
   suspended:people.filter(p=>p.status==='suspended').length,reports:reported(people).length,latest:people.slice(0,5).map(face)}
 },
 async users(params){
  const status=params.get('status')
  const rows=(await everyone()).filter(p=>!status||p.status===status)
  const result=page(rows,params,p=>[p.label,p.fullName,p.email,p.city,p.country].map(v=>v||''))
  return {...result,items:result.items.map(face)}
 },
 async user(params){
  const p=(await everyone()).find(p=>p.id===params.get('id'))
  if(!p)return null
  const {artist,name,owner,...profile}=lookup(p.owner)||{}
  return {...face(p),watch:!!p.artist&&watched(p.artist),fullName:p.fullName||'',expires:p.expires||null,profile:lookup(p.owner)?{name,...profile}:null,
   works:[...allDesigns().filter(d=>d.owner===p.owner).map(designItem),...allListings().filter(x=>x.seller===p.owner).map(assetItem)]}
 },
 async content(params){
  const people=await everyone(),by=new Map(people.map(p=>[p.owner,p]))
  const kind=params.get('kind')
  const rows=kind==='comment'?comments().map(c=>({...commentItem(c),by:face(by.get(c.owner))||{name:c.name||'STAK member'}})):
   kind==='brief'?publishedBriefs().map(b=>({...briefItem(b),by:face(by.get(b.owner))||{name:b.brand}})):
   kind==='campaign'?publishedCampaigns().map(c=>({...campaignItem(c),by:face(by.get(c.owner))||{name:c.brand}})):
   kind==='asset'?allListings().map(x=>({...assetItem(x),by:face(by.get(x.seller))})):
   allDesigns().map(d=>({...designItem(d),by:face(by.get(d.owner))}))
  return page(rows,params,r=>[r.title,r.about,r.by?.name||''])
 },
 async reports(){return {items:reported(await everyone())}}
}
const fail=(status,message)=>{throw Object.assign(Error(message),{status})}
const actions={
 // Makes the profile now. The designer gets a login later, through the private link.
 async designerAdd(input){
  if(input.agreed!=='on')fail(400,'Confirm that the designer agreed to be on STAK.')
  const email=cleanEmail(input.email)
  if(email&&badEmail(email))fail(400,'Enter a valid email, or leave it empty.')
  if(email&&(await listAccounts()).some(a=>a.email===email))fail(409,'This email already has a STAK account, so this designer can log in and upload.')
  const owner=randomUUID()
  // The link comes first, so nobody can open the new profile without it.
  await createClaim(owner,{email})
  let problem
  try{problem=edit(owner,input,allDesigns())}catch{problem='Check the links. They need to start with https://'}
  if(problem){
   await dropClaim(owner)
   fail(400,problem)
  }
  return {id:lookup(owner).artist}
 },
 async designerEdit(input){
  const owner=waitingOwner(await everyone(),input.id)||fail(409,'The designer has taken over this profile, so only they can change it.')
  let problem
  try{problem=edit(owner,{...lookup(owner),...input},allDesigns())}catch{problem='Check the links. They need to start with https://'}
  if(problem)fail(400,problem)
 },
 async designerPicture(input){
  const owner=waitingOwner(await everyone(),input.id)||fail(409,'The designer has taken over this profile, so only they can change it.')
  const image=await squarePicture(input.photo)
  if(!image)fail(400,'This picture could not be read. Choose a JPG, PNG or WebP picture.')
  setPicture(owner,image)
 },
 async designerUpload(input){
  const owner=waitingOwner(await everyone(),input.id)||fail(409,'The designer has taken over this profile, so only they can add designs.')
  const person=lookup(owner)
  const problem=await publishDesign(owner,{...input,name:person.name,city:person.city,link:person.link})
  if(problem)fail(...problem)
 },
 async designerLink(input){
  const owner=waitingOwner(await everyone(),input.id),token=owner&&await renewClaim(owner)
  return token?{token}:fail(409,'The designer already has a login for this profile.')
 },
 async designerRemove(input){
  const person=(await everyone()).find(p=>p.id===input.id&&p.waiting)||fail(409,'The designer has taken over this profile, so it can only be suspended.')
  for(const d of allDesigns().filter(d=>d.owner===person.owner))removeDesign(d)
  if(person.artist)closeReports('profile',person.artist)
  setSuspended(person.owner,false)
  removeProfile(person.owner)
  await dropClaim(person.owner)
 },
 async suspend(input){
  const person=(await everyone()).find(p=>p.id===input.id)||fail(404,'This person is no longer on STAK.')
  if(person.admin)fail(403,'An admin account can’t be suspended.')
  if(typeof input.on!=='boolean')fail(400,'Unknown choice.')
  setSuspended(person.owner,input.on)
  if(input.on){
   await endSessions(person.owner)
   if(person.artist)closeReports('profile',person.artist)
  }
 },
 // Designers to watch in the directory. Without picks it takes turns by itself.
 async designerWatch(input){
  const person=(await everyone()).find(p=>p.id===input.id)||fail(404,'This person is no longer on STAK.')
  if(typeof input.on!=='boolean')fail(400,'Unknown choice.')
  if(input.on&&!person.designs)fail(409,'This designer has no designs yet.')
  setWatched(person.artist,input.on)
 },
 // A place under Featured opportunities. It can't be bought, and it ends when the brief does.
 feature({id,on}){
  if(typeof on!=='boolean')fail(400,'Unknown choice.')
  featureBrief(id,on)
 },
 hide({kind,id,on}){
  if(typeof on!=='boolean'||!find(kind,id))fail(404,'This is no longer on STAK.')
  setHidden(kind,id,on)
  if(on)closeReports(kind,id)
 },
 remove({kind,id}){
  if(kind==='comment')return removeComment(id)
  if(kind==='application')return removeApplication(id)
  const item=find(kind,id)||fail(404,'This is no longer on STAK.')
  if(kind==='design')removeDesign(item)
  else if(kind==='brief')removeBrief(id)
  else if(kind==='campaign')removeCampaign(id)
  else removeListing(id)
 },
 keep({kind,id}){
  if(kind==='comment')keepComment(id)
  else closeReports(kind,id)
 }
}
const find=(kind,id)=>(kind==='design'?allDesigns():kind==='asset'?allListings():kind==='brief'?publishedBriefs():kind==='campaign'?publishedCampaigns():[]).find(x=>x.id===id)

export async function adminRequest(req,send,visitor,input){
 // Everyone else gets the same answer as for a page that does not exist.
 if(!visitor.admin)return send(404,'Missing file')
 const json=value=>send(200,JSON.stringify(value??{}),'application/json')
 try{
  if(req.method==='GET'){
   const params=new URL(req.url,'http://localhost').searchParams,view=params.get('view')
   if(!Object.hasOwn(views,view))return send(404,'Unknown view.')
   const result=await views[view](params)
   return result?json(result):send(404,'This person is no longer on STAK.')
  }
  if(req.method!=='POST')return send(405,'POST required')
  if(!Object.hasOwn(actions,input.action))return send(400,'Unknown action.')
  return json(await actions[input.action](input))
 }catch(err){
  if(err.status)return send(err.status,err.message)
  console.error('Admin request failed:',err.message)
  return send(500,'Could not finish this. Please try again.')
 }
}
