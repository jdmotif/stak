// What people can do with briefs: post them, apply, answer applicants, save, invite and get told about it.
// social-core.js hands over its tables, so the server and the prototype follow the same rules.
globalThis.briefStore=({all,put,drop,tables,refuse,cleanText,wholeDollars,contactEmail,spend,face,notify,unnotify,now,blocked,withheldBrief,campaigns})=>{
 const R=globalThis.briefRules,T=globalThis.talent
 const pageSize=12,most={open:20,drafts:20,invites:30,talk:100,saves:500}
 const defaults={match:true,saved:true,invite:true,brand:true,least:null,kinds:[]}
 const row=id=>{const b=all('brief').get(id);return b&&R.modern(b)}
 const every=()=>[...all('brief').values()].map(R.modern)
 const shown=b=>b.state!=='draft'&&!blocked(b.owner)&&!withheldBrief(b.id)
 const openNow=()=>every().filter(b=>shown(b)&&R.isOpen(b,now()))
 const applications=id=>[...all('briefReply',id).values()].filter(r=>!blocked(r.owner)).map(jobRow)
 const live=r=>r.status!=='withdrawn'
 // Replies from before applications had a status count as submitted.
 function jobRow(r){return {status:'submitted',intro:'',budget:null,days:null,availability:'',notes:'',talk:[],short:false,...r}}
 const prefsOf=actor=>({...defaults,...all('briefPref').get(actor)})
 // A link names a brief by its id or by the last eight characters of its address.
 function locate(id){
  if(typeof id!=='string')return null
  if(all('brief').has(id))return row(id)
  const end=/(?:^|-)([\da-f]{8})$/.exec(id)?.[1],key=end&&[...all('brief').keys()].find(k=>k.startsWith(end))
  return key?row(key):null
 }
 function findBrief({actor,admin},id){
  const b=locate(id)
  if(!b||b.owner!==actor&&!(admin&&b.state!=='draft')&&!shown(b))refuse(404,'This brief is no longer available.')
  return b
 }
 function ownBrief(context,id){
  const b=findBrief(context,id)
  if(b.owner!==context.actor)refuse(403,'Only the brand that posted this brief can do this.')
  return b
 }
 const ownJob=({actor},b)=>{const r=all('briefReply',b.id).get(actor);return r&&jobRow(r)}

 // What a designer likes to work on, from their profile, their designs and what they did with briefs.
 function tasteOf({actor,directory}){
  const person=directory.person(actor),works=directory.owned(actor),prefs=prefsOf(actor)
  const saved=[...all('briefSave',actor).keys()].map(row).filter(Boolean),mine=[...tables().briefReply||[]].filter(([,people])=>people.has(actor)).map(([id,people])=>[row(id),jobRow(people.get(actor))]).filter(([b])=>b)
  const asked=mine.map(([,r])=>r.budget).filter(Boolean).sort((a,b)=>a-b)
  return {specialties:person?.styles||[],services:person?.services||[],garments:[...new Set([...person?.garments||[],...works.map(d=>d.category)])],
   styles:[...new Set(works.map(d=>T.styleName(d.style)))],saved,applied:mine.map(([b])=>b),asked:asked[Math.floor(asked.length/2)]||null,least:prefs.least,kinds:prefs.kinds}
 }
 function matcher(context){
  if(!context.signedIn)return ()=>({score:0,reasons:[]})
  const taste=tasteOf(context),known=new Map()
  return b=>known.get(b.id)||known.set(b.id,R.match(b,taste)).get(b.id)
 }
 // What everyone may see. Applications are only counted.
 function shape(b,context){
  const {owner,featured,...rest}=b,{actor}=context
  return {...rest,slug:R.slugOf(b),status:R.statusOf(b,now()),open:R.isOpen(b,now()),hidden:withheldBrief(b.id),mine:owner===actor,verified:!!context.directory.person(owner)?.verified,artist:context.directory.person(owner)?.artist||null,
   applications:applications(b.id).filter(live).length,saved:all('briefSave',actor).has(b.id),applied:!!ownJob(context,b)&&live(ownJob(context,b))}
 }
 // A list needs less than a page.
 function card(b,context,match){
  const {concept,inspiration,look,include,avoid,deliver,dimensions,terms,colors,refs,intro,audience,site,social,...rest}=shape(b,context)
  const reasons=match&&b.owner!==context.actor?match(b).reasons.slice(0,2):[]
  return {...rest,cover:b.cover||refs[0]?.image||'',description:[...b.description].slice(0,260).join(''),reasons}
 }
 // Where an application stands for the designer.
 const standing=(b,r)=>['accepted','declined','withdrawn'].includes(r.status)?r.status:!b||['closed','selected'].includes(b.state)?'over':r.status==='contacted'?'contacted':r.short?'shortlisted':r.status
 const jobShape=({owner,...r},b,context)=>({...r,standing:standing(b,r),designs:r.designs.filter(id=>context.directory.design(id)),canEdit:r.status==='submitted'&&!r.short&&R.isOpen(b,now()),talk:r.talk.map(({by,...m})=>({...m,mine:by===context.actor}))})
 function applicant(r,b,context){
  const person=context.directory.person(r.owner),works=context.directory.owned(r.owner)
  // Relevant experience: published designs in the styles or for the garments of this brief.
  const fit=works.filter(d=>b.styles.includes(T.styleName(d.style))||b.garments.includes(d.category)).length
  const base={...jobShape(r,b,context),canEdit:undefined,who:{...face(r.owner,context),place:[person?.city,person?.country].filter(Boolean).join(', '),styles:(person?.styles?.length?person.styles:[...new Set(works.map(d=>T.styleName(d.style)))]).slice(0,3)},fit}
  // Someone who withdraws takes their words back too.
  return live(r)?base:{...base,intro:'',message:'',notes:'',email:null,designs:[],budget:null,days:null,availability:'',talk:[]}
 }
 function statsOf(b){
  const seen=[...all('briefSeen',b.id)],jobs=applications(b.id).filter(live),invites=[...all('briefInvite',b.id).values()]
  const looked=new Set(seen.map(([who])=>who)),from=jobs.filter(r=>looked.has(r.owner)).length
  let saves=0
  for(const [who,list] of tables().briefSave||[])if(list.has(b.id)&&!blocked(who))saves++
  return {views:seen.reduce((n,[,s])=>n+s.n,0),visitors:seen.length,saves,applications:jobs.length,shortlisted:jobs.filter(r=>r.short).length,
   invited:invites.length,answered:invites.filter(i=>['applied','declined'].includes(i.status)).length,conversion:seen.length?Math.round(from/seen.length*100):null,daysLeft:R.isOpen(b,now())?Math.max(0,R.daysLeft(b,now())):null}
 }
 const inviteOf=(actor,b)=>all('briefInvite',b.id).get(actor)
 const pageOf=(list,skip)=>{const from=Math.max(0,Math.floor(Number(skip))||0);return {total:list.length,more:list.length>from+pageSize,items:list.slice(from,from+pageSize)}}

 const views={
  // The opportunities page. "search" is the part of its address after the question mark.
  briefs(context,{search='',skip=0}){
   const {actor,signedIn}=context,state=R.read(search),at=now(),open=openNow(),match=matcher(context)
   const mine=signedIn?every().filter(b=>b.owner===actor):[],jobs=signedIn?[...tables().briefReply||[]].filter(([,people])=>people.has(actor)).map(([id,people])=>[row(id),jobRow(people.get(actor))]).filter(([b])=>b):[]
   const others=open.filter(b=>b.owner!==actor),fits=signedIn?others.filter(b=>match(b).score>0):[]
   const result={signedIn,facts:{open:open.length,fresh:open.filter(b=>at-b.at<R.weekDays*R.day).length,closing:open.filter(b=>R.daysLeft(b,at)<=R.soonDays).length},
    counts:{all:open.length,foryou:fits.length,recent:open.filter(b=>at-b.at<R.weekDays*R.day).length,closing:open.filter(b=>R.daysLeft(b,at)<=R.soonDays).length,saved:signedIn?all('briefSave',actor).size:0,applied:jobs.length,mine:mine.length},featured:[],soon:[],options:{}}
   if(['saved','applied','mine'].includes(state.tab)&&!signedIn)return {...result,guest:true,total:0,more:false,items:[]}
   if(state.tab==='saved'){
    const list=[...all('briefSave',actor)].sort((a,b)=>b[1].at-a[1].at).map(([id,s])=>{
     const b=row(id)
     return b&&(shown(b)||b.owner===actor)?{...card(b,context),reminder:R.isOpen(b,at)&&R.daysLeft(b,at)<=R.soonDays&&!all('briefReply',id).has(actor)}:{id,title:s.title,brand:s.brand,missing:true,saved:true}
    })
    return {...result,...pageOf(list,skip)}
   }
   if(state.tab==='applied'){
    const list=jobs.sort((a,b)=>b[1].at-a[1].at).map(([b,r])=>({brief:shown(b)?card(b,context):{id:b.id,title:b.title,brand:b.brand,missing:true},...jobShape(r,shown(b)?b:{...b,state:'closed'},context)}))
    const sent=jobs.map(([,r])=>r).filter(live),answered=sent.filter(r=>r.short||['contacted','accepted','declined'].includes(r.status)).length
    return {...result,...pageOf(list,skip),stats:{submitted:sent.length,shortlisted:sent.filter(r=>r.short).length,accepted:sent.filter(r=>r.status==='accepted').length,response:sent.length?Math.round(answered/sent.length*100):null,active:list.filter(r=>['submitted','review','shortlisted','contacted'].includes(r.standing)).length}}
   }
   if(state.tab==='mine'){
    const list=mine.sort((a,b)=>Number(b.state==='draft')-Number(a.state==='draft')||(b.edited||b.at)-(a.edited||a.at)).map(b=>({...card(b,context),fresh:applications(b.id).filter(r=>r.status==='submitted').length,stats:statsOf(b)}))
    return {...result,...pageOf(list,skip)}
   }
   let pool=state.tab==='foryou'?others:open,look={now:at,match},plain=null
   if(state.tab==='foryou'&&!fits.length){
    // Nothing to go on yet, so the same order everyone gets, and the page says so.
    result.fallback=true
    plain={...state,tab:'all'}
   }
   const list=R.browse(pool,plain||state,look)
   if(state.tab==='all'&&!R.active(state)&&!Number(skip)){
    result.featured=R.featured(open,at).map(b=>card(b,context,match))
    result.soon=R.closing(open,at).map(b=>card(b,context))
   }
   return {...result,options:R.options(pool,plain||state,at),...pageOf(list.map(b=>card(b,context,match)),skip)}
  },
  brief(context,{id}){
   const b=findBrief(context,id),own=ownJob(context,b),match=matcher(context),invite=inviteOf(context.actor,b)
   return {...shape(b,context),brandWork:context.directory.person(b.owner)?.artist||null,reasons:b.owner===context.actor?[]:match(b).reasons.slice(0,3),application:own?jobShape(own,b,context):null,
    invite:invite&&b.owner!==context.actor?{message:invite.message,status:invite.status,at:invite.at}:null,
    stats:b.owner===context.actor&&b.state!=='draft'?statsOf(b):null,fresh:b.owner===context.actor?applications(b.id).filter(r=>r.status==='submitted').length:0,
    related:R.related(b,openNow().filter(o=>o.owner!==context.actor),{now:now(),match}).map(o=>card(o,context))}
  },
  // Only the brand gets the applications. Designers never learn who else applied.
  briefApplicants(context,{id}){
   const b=ownBrief(context,id)
   return {brief:{...shape(b,context),stats:statsOf(b)},items:applications(b.id).sort((x,y)=>y.at-x.at).map(r=>applicant(r,b,context)),
    invites:[...all('briefInvite',b.id)].sort((x,y)=>y[1].at-x[1].at).map(([who,i])=>({artist:context.directory.person(who)?.artist||null,name:face(who,context).name,at:i.at,status:i.status==='dismissed'?'sent':i.status}))}
  },
  // My Studio: what to look at next, for both sides.
  briefStudio(context){
   const {actor}=context,match=matcher(context),applied=views.briefs(context,{search:'?tab=applied'}),saved=views.briefs(context,{search:'?tab=saved'}),mine=views.briefs(context,{search:'?tab=mine'})
   const good=openNow().filter(b=>b.owner!==actor&&!all('briefReply',b.id).has(actor)&&match(b).score>0).sort((a,b)=>match(b).score-match(a).score||b.at-a.at)
   return {recommended:good.slice(0,3).map(b=>card(b,context,match)),saved:saved.items.slice(0,4),applied:applied.items.filter(r=>['submitted','review','shortlisted','contacted'].includes(r.standing)).slice(0,4),mine:mine.items.slice(0,4),counts:applied.counts}
  },
  briefPrefs({actor,...context}){
   return {...prefsOf(actor),muted:[...all('briefMute',actor)].map(([,m])=>({id:m.id,name:m.name}))}
  }
 }

 function checked(context,input,old){
  const fields=R.tidy(input,image=>context.ownImage?context.ownImage(image):all('briefFile').get(image)?.owner===context.actor)
  const ended=!!old&&old.state!=='draft'&&(!R.isOpen(old,now())&&old.deadline===fields.deadline)
  const [problem]=R.check(fields,{now:now(),ended})
  if(problem)refuse(400,problem.text)
  fields.site=R.webAddress(fields.site)
  fields.social=R.webAddress(fields.social)
  return fields
 }
 // One notification per subject. A second one before the first is read adds to its count.
 function gather(to,by,key,note){
  if(!to||to===by)return
  const old=all('notice',to).get(key)
  if(!old)return notify(to,by,key,note)
  put('notice',to,key,{...old,...note,by,at:now(),read:false,count:old.read?1:(old.count||1)+1})
 }
 // The reminder about a saved brief goes when it is no longer saved, or once they applied.
 const calm=(actor,id)=>{for(const [key,n] of all('notice',actor))if(key.startsWith('briefSoon:'+id)&&!n.read)drop('notice',actor,key)}
 const applicants=b=>applications(b.id).filter(r=>!['withdrawn','declined'].includes(r.status))
 // Tells whoever is still waiting that the project went on without them.
 function finish(b){
  for(const r of applicants(b))if(r.status!=='accepted')gather(r.owner,b.owner,'briefOver:'+b.id,{kind:'briefOver',brief:b.id,title:b.title})
 }
 function dropBrief(id){
  for(const table of ['briefReply','briefInvite','briefSeen'])for(const who of all(table,id).keys())drop(table,id,who)
  for(const [to,box] of tables().notice||[])for(const [key,n] of box)if(n.brief===id)drop('notice',to,key)
  drop('brief','',id)
 }
 // Someone deletes their account. The rows with their own id are gone already.
 function leave(owner){
  for(const b of every())if(b.owner===owner){
   const waiting=applicants(b)
   dropBrief(b.id)
   for(const who of (tables().briefSave||new Map()).keys())drop('briefSave',who,b.id)
   if(b.state!=='draft')for(const r of waiting)notify(r.owner,'','briefGone:'+b.id,{kind:'briefLeft',title:b.title})
  }else{
   // A brand that already dealt with an application should know why it is missing.
   const r=all('briefReply',b.id).get(owner)
   if(r&&live(jobRow(r))&&(jobRow(r).short||!['submitted','declined'].includes(jobRow(r).status)))notify(b.owner,'','briefQuit:'+r.id,{kind:'briefQuit',brief:b.id,title:b.title})
  }
 }
 // What applicants and people who saved a brief should hear about.
 const matters={budget:['min','max','negotiable'],'application deadline':['deadline'],'delivery deadline':['delivery'],deliverables:['count','outputs','formats'],'project type':['kind'],usage:['usage']}
 const changesOf=(a,b)=>Object.entries(matters).filter(([,keys])=>keys.some(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))).map(([name])=>name)
 function jobFields({actor,directory},input){
  const mine=new Set(directory.owned(actor).map(d=>d.id)),designs=Array.isArray(input.designs)?[...new Set(input.designs)]:[]
  const optional=(value,max,label)=>value===undefined||!String(value).trim()?'':cleanText(value,max,label,true)
  const intro=optional(input.intro,300,'the introduction'),message=cleanText(input.message,1500,'your proposal',true)
  if([...message].length<30)refuse(400,'Say a little more in your proposal. Use at least 30 characters.')
  if(!designs.length||designs.length>6||!designs.every(id=>mine.has(id)))refuse(400,'Choose one to six of your own designs.')
  const budget=wholeDollars(input.budget)||refuse(400,'Enter your proposed budget in US dollars.')
  const days=/^\d{1,3}$/.test(String(input.days??'').trim())?Number(input.days):0
  if(days<1||days>365)refuse(400,'Enter your delivery time in days, from 1 to 365.')
  return {intro,message,designs,budget,days,availability:optional(input.availability,120,'your availability'),notes:optional(input.notes,600,'the notes'),email:contactEmail(input.email)}
 }
 function theJob(context,input){
  const b=ownBrief(context,input.id),r=applications(b.id).find(r=>r.id===input.job)
  if(!r||!live(r))refuse(404,'This application is no longer available.')
  return {b,r}
 }
 const answered=(b,r,next)=>put('briefReply',b.id,r.owner,{...r,...next,updated:now()})

 const actions={
  // Keeps an unfinished brief. Only its owner ever sees it.
  briefDraft(context,input){
   const {actor}=context,old=input.id?ownBrief(context,input.id):null
   if(old&&old.state!=='draft')refuse(409,'This brief is already published.')
   if(!old&&every().filter(b=>b.owner===actor&&b.state==='draft').length>=most.drafts)refuse(409,'You have '+most.drafts+' drafts. Delete one to start another.')
   spend('briefDraft',actor)
   const fields=R.tidy(input,image=>context.ownImage?context.ownImage(image):all('briefFile').get(image)?.owner===actor),id=old?.id||crypto.randomUUID()
   put('brief','',id,{...fields,id,owner:actor,state:'draft',step:Math.min(R.steps.length-1,Math.max(0,Math.floor(Number(input.step))||0)),at:old?.at||now(),edited:now()})
   return ()=>({id})
  },
  briefPost(context,input){
   const {actor}=context,old=input.id?ownBrief(context,input.id):null
   if(old&&old.state!=='draft')refuse(409,'This brief is already published.')
   const fields=checked(context,input),own=every().filter(b=>b.owner===actor&&b.state!=='draft'&&R.isOpen(b,now()))
   if(own.some(b=>b.title===fields.title&&b.description===fields.description))refuse(409,'You already posted this brief.')
   if(own.length>=most.open)refuse(409,'You have '+most.open+' open briefs. Close one to post another.')
   spend('brief',actor)
   const id=old?.id||crypto.randomUUID()
   put('brief','',id,{...fields,id,owner:actor,state:'open',at:now()})
   return ()=>views.brief(context,{id})
  },
  briefEdit(context,input){
   const b=ownBrief(context,input.id)
   if(b.state==='draft')refuse(409,'Publish this draft first.')
   const fields=checked(context,input,b),changes=changesOf(b,fields)
   spend('board',context.actor)
   put('brief','',b.id,{...b,...fields,edited:now()})
   if(changes.length&&shown(b)){
    const people=new Set(applicants(b).map(r=>r.owner))
    for(const [who,list] of tables().briefSave||[])if(list.has(b.id)&&prefsOf(who).saved)people.add(who)
    for(const who of people)gather(who,b.owner,'briefChange:'+b.id,{kind:'briefChange',brief:b.id,title:b.title,detail:changes.slice(0,3).join(', ')})
   }
   return ()=>views.brief(context,{id:b.id})
  },
  briefState(context,{id,state}){
   const b=ownBrief(context,id)
   if(b.state==='draft'||!['open','review','selected','closed'].includes(state))refuse(400,'Unknown choice.')
   if(state==='open'&&!R.isOpen({...b,state},now()))refuse(409,'The deadline has passed. Edit the brief and choose a later one first.')
   spend('board',context.actor)
   put('brief','',b.id,{...b,state})
   if(['closed','selected'].includes(state)&&!['closed','selected'].includes(b.state))finish(b)
   return ()=>views.brief(context,{id:b.id})
  },
  briefDelete(context,input){
   const b=ownBrief(context,input.id),waiting=applicants(b)
   dropBrief(b.id)
   for(const r of waiting)notify(r.owner,b.owner,'briefGone:'+b.id,{kind:'briefOver',title:b.title})
  },
  briefSave(context,{id,on}){
   const {actor}=context
   if(typeof on!=='boolean')refuse(400,'Unknown choice.')
   spend('board',actor)
   if(!on){
    // A brief that is gone can still be taken off the list.
    const key=locate(id)?.id||id
    drop('briefSave',actor,key)
    calm(actor,key)
    return ()=>({saved:false,total:all('briefSave',actor).size})
   }
   const b=findBrief(context,id)
   if(b.owner===actor)refuse(403,'This is your own brief.')
   if(b.state==='draft')refuse(404,'This brief is no longer available.')
   if(all('briefSave',actor).size>=most.saves)refuse(409,'You saved '+most.saves+' briefs. Remove one first.')
   if(!all('briefSave',actor).has(b.id))put('briefSave',actor,b.id,{at:now(),title:b.title,brand:b.brand})
   return ()=>({saved:true,total:all('briefSave',actor).size})
  },
  // Counts a look at a brief: how often, and by how many people. Who they are never leaves this table.
  briefView(context,{id}){
   const b=findBrief(context,id),{actor}=context,old=all('briefSeen',b.id).get(actor)
   if(b.owner===actor||!shown(b)||context.admin)return
   if(!old||now()-old.at>1800000)put('briefSeen',b.id,actor,{n:(old?.n||0)+1,at:now()})
  },
  briefReply(context,input){
   const {actor,directory}=context,b=findBrief(context,input.id),old=ownJob(context,b)
   if(b.owner===actor)refuse(403,'You can’t apply to your own brief.')
   if(!shown(b)||!R.isOpen(b,now()))refuse(409,'This brief no longer takes applications.')
   if(!directory.person(actor))refuse(409,'Create your designer profile first.')
   if(old&&live(old))refuse(409,'You already applied to this brief.')
   const fields=jobFields(context,input)
   spend('briefReply',actor)
   const id=crypto.randomUUID()
   put('briefReply',b.id,actor,{id,owner:actor,...fields,status:'submitted',short:false,talk:[],at:now()})
   gather(b.owner,actor,'briefReply:'+b.id,{kind:'briefReply',brief:b.id,title:b.title})
   // A receipt, so the application can be found again from the notifications.
   notify(actor,b.owner,'briefSent:'+id,{kind:'briefSent',brief:b.id,title:b.title})
   const invite=inviteOf(actor,b)
   if(invite)put('briefInvite',b.id,actor,{...invite,status:'applied',updated:now()})
   calm(actor,b.id)
   return ()=>views.brief(context,{id:b.id})
  },
  briefReplyEdit(context,input){
   const b=findBrief(context,input.id),r=ownJob(context,b)
   if(!r||!live(r))refuse(404,'You have not applied to this brief.')
   if(r.status!=='submitted'||r.short)refuse(409,'The brand is already reviewing your application, so it can’t change anymore.')
   if(!R.isOpen(b,now()))refuse(409,'This brief no longer takes applications.')
   const fields=jobFields(context,input)
   spend('board',context.actor)
   put('briefReply',b.id,context.actor,{...r,...fields,edited:now()})
   return ()=>views.brief(context,{id:b.id})
  },
  briefWithdraw(context,input){
   const {actor}=context,b=findBrief(context,input.id),r=ownJob(context,b)
   if(!r||!live(r))refuse(404,'You have not applied to this brief.')
   spend('board',actor)
   put('briefReply',b.id,actor,{...r,status:'withdrawn',short:false,updated:now()})
   const key='briefReply:'+b.id,note=all('notice',b.owner).get(key)
   // The brand only hears about it when it could have seen the application.
   if(r.status==='submitted'&&note&&!note.read)note.count>1?put('notice',b.owner,key,{...note,count:note.count-1}):drop('notice',b.owner,key)
   else gather(b.owner,actor,'briefBack:'+b.id,{kind:'briefBack',brief:b.id,title:b.title})
   return ()=>views.brief(context,{id:b.id})
  },
  // The brand's answer to one application.
  briefAnswer(context,input){
   const {b,r}=theJob(context,input),{answer}=input,{actor}=context,tell=(kind,extra)=>gather(r.owner,actor,kind+':'+r.id,{kind,brief:b.id,title:b.title,...extra})
   if(!['review','shortlist','unlist','accepted','declined'].includes(answer))refuse(400,'Unknown choice.')
   if(answer==='review'){
    if(r.status==='submitted'||r.status==='declined')answered(b,r,{status:r.talk.length?'contacted':'review'})
   }else if(answer==='shortlist'||answer==='unlist'){
    if(answer==='shortlist'&&['accepted','declined'].includes(r.status))refuse(409,'You already answered this application.')
    const on=answer==='shortlist'
    if(on===r.short)return ()=>views.briefApplicants(context,{id:b.id})
    answered(b,r,{short:on,status:r.status==='submitted'?'review':r.status})
    if(on)tell('briefShort')
    else unnotify(r.owner,'briefShort:'+r.id)
   }else{
    if(r.status===answer)refuse(409,'This application was already '+answer+'.')
    spend('board',actor)
    answered(b,r,{status:answer})
    tell(answer==='accepted'?'briefYes':'briefNo')
    // Accepting can end the search in the same step.
    if(answer==='accepted'&&input.select===true&&b.state!=='selected'){
     put('brief','',b.id,{...b,state:'selected'})
     for(const o of applicants(b))if(o.id!==r.id&&o.status!=='accepted')gather(o.owner,actor,'briefOver:'+b.id,{kind:'briefOver',brief:b.id,title:b.title})
    }
   }
   return ()=>views.briefApplicants(context,{id:b.id})
  },
  // Messages about one application. The brand starts, then both can write.
  briefTalk(context,input){
   const {actor}=context,b=findBrief(context,input.id),brand=b.owner===actor,r=brand?theJob(context,input).r:ownJob(context,b)
   if(!r||!live(r))refuse(404,'This application is no longer available.')
   if(!brand&&!r.talk.length)refuse(403,'The brand starts the conversation.')
   if(r.talk.length>=most.talk)refuse(409,'This conversation is full. Continue by email.')
   const body=cleanText(input.body,1500,'a message',true)
   if(r.talk.at(-1)?.body===body)refuse(409,'You already sent this message.')
   spend('briefTalk',actor)
   answered(b,r,{talk:[...r.talk,{by:actor,body,at:now()}],status:brand&&['submitted','review'].includes(r.status)?'contacted':r.status})
   gather(brand?r.owner:b.owner,actor,'briefTalk:'+r.id,{kind:brand?'briefTalk':'briefAnswered',brief:b.id,title:b.title,job:r.id})
   return ()=>brand?views.briefApplicants(context,{id:b.id}):views.brief(context,{id:b.id})
  },
  briefInvite(context,input){
   const {actor,directory}=context,b=ownBrief(context,input.id),to=directory.owner(input.artist),person=to&&directory.person(to)
   if(!to&&directory.sample(input.artist)||directory.sample(input.artist)&&!context.demo)refuse(409,'This is a sample label, so nobody would receive your invitation.')
   if(!person)refuse(404,'This designer is no longer available.')
   if(to===actor)refuse(403,'This is your own profile.')
   if(!shown(b)||!R.isOpen(b,now()))refuse(409,'Only an open brief can invite designers.')
   if(all('briefInvite',b.id).has(to))refuse(409,'You already invited this designer to this brief.')
   if(all('briefReply',b.id).has(to))refuse(409,'This designer already applied to this brief.')
   if(person.availability==='closed')refuse(409,'This designer is currently unavailable for new projects.')
   if(!prefsOf(to).invite||[...all('briefMute',to).keys()].includes(actor))refuse(409,'This designer does not take invitations right now.')
   if(all('briefInvite',b.id).size>=most.invites)refuse(409,'You invited '+most.invites+' designers to this brief already.')
   const message=String(input.message??'').trim()?cleanText(input.message,500,'the message',true):''
   spend('briefInvite',actor)
   const id=crypto.randomUUID()
   put('briefInvite',b.id,to,{id,message,status:'sent',at:now()})
   notify(to,actor,'briefInvite:'+id,{kind:'briefInvite',brief:b.id,title:b.title})
   return ()=>({invited:input.artist})
  },
  briefInviteAnswer(context,{id,answer,mute}){
   const {actor}=context,b=findBrief(context,id),i=inviteOf(actor,b)
   if(!i)refuse(404,'This invitation is no longer available.')
   if(!['declined','dismissed'].includes(answer))refuse(400,'Unknown choice.')
   if(['applied','declined'].includes(i.status))refuse(409,'You already answered this invitation.')
   spend('board',actor)
   put('briefInvite',b.id,actor,{...i,status:answer,updated:now()})
   drop('notice',actor,'briefInvite:'+i.id)
   if(mute===true)put('briefMute',actor,b.owner,{id:crypto.randomUUID(),name:b.brand,at:now()})
   if(answer==='declined')gather(b.owner,actor,'briefPass:'+b.id,{kind:'briefPass',brief:b.id,title:b.title})
   return ()=>views.brief(context,{id:b.id})
  },
  briefPrefs(context,input){
   const {actor}=context,old=prefsOf(actor),next={}
   for(const key of ['match','saved','invite','brand']){
    next[key]=input[key]===undefined?old[key]:input[key]
    if(typeof next[key]!=='boolean')refuse(400,'Unknown choice.')
   }
   next.least=input.least===undefined?old.least:wholeDollars(input.least)
   next.kinds=input.kinds===undefined?old.kinds:Array.isArray(input.kinds)?R.kinds.filter(k=>input.kinds.includes(k)):refuse(400,'Unknown choice.')
   if(input.unmute!==undefined){
    const muted=[...all('briefMute',actor)].find(([,m])=>m.id===input.unmute)
    if(muted)drop('briefMute',actor,muted[0])
   }
   spend('board',actor)
   put('briefPref','',actor,next)
   return ()=>views.briefPrefs(context)
  }
 }

 // Things that become true as time passes. They are looked at when someone opens STAK, a few minutes apart.
 const looked=new Map()
 function due(context){
  const {actor,signedIn,directory}=context,at=now()
  if(!signedIn||at-(looked.get(actor)||-Infinity)<300000)return
  if(looked.size>5000)looked.clear()
  looked.set(actor,at)
  const prefs=prefsOf(actor)
  if(prefs.saved)for(const id of all('briefSave',actor).keys()){
   const b=row(id)
   if(b&&shown(b)&&R.isOpen(b,at)&&R.daysLeft(b,at)<=R.soonDays&&!all('briefReply',id).has(actor))notify(actor,b.owner,'briefSoon:'+id+':'+b.deadline,{kind:'briefSoon',brief:id,title:b.title})
  }
  if(prefs.brand)for(const b of every())if(b.owner===actor&&b.state==='open'){
   if(R.closesAt(b)<=at){if(at-R.closesAt(b)<14*R.day)notify(actor,'','briefPast:'+b.id+':'+b.deadline,{kind:'briefPast',brief:b.id,title:b.title})}
   else if(R.daysLeft(b,at)<=2)notify(actor,'','briefEnds:'+b.id+':'+b.deadline,{kind:'briefEnds',brief:b.id,title:b.title})
  }
  // New briefs that fit come together, once a day at most.
  if(prefs.match&&directory.person(actor)){
   const last=all('briefAlert').get(actor)
   if(!last)put('briefAlert','',actor,{at})
   else if(at-last.at>=R.day){
    const taste=tasteOf(context),found=openNow().filter(b=>b.owner!==actor&&b.at>last.at&&!all('briefReply',b.id).has(actor)).map(b=>[b,R.match(b,taste).score]).filter(([,n])=>n>=3).sort((x,y)=>y[1]-x[1])
    put('briefAlert','',actor,{at})
    if(found.length)notify(actor,'','briefMatch:'+Math.floor(at/R.day),{kind:'briefMatch',brief:found.length===1?found[0][0].id:null,title:found[0][0].title,count:found.length})
   }
  }
 }
 // What a notification about a brief adds to its line.
 function noticeMore(n,context){
  const b=n.brief&&row(n.brief),i=n.kind==='briefInvite'&&b&&inviteOf(context.actor,b)
  return {...(b&&n.by===b.owner&&{by:{...face(n.by,context),name:b.brand}}),count:n.count||1,detail:n.detail||'',job:n.job||null,...(i&&{invite:{brand:b.brand,budget:R.budgetText(b),deadline:b.deadline,message:i.message,open:R.isOpen(b,now()),waiting:i.status==='sent'}})}
 }
 // Own open briefs, for the invite buttons on portfolios.
 const forMe=({actor})=>every().filter(b=>b.owner===actor&&shown(b)&&R.isOpen(b,now())).sort((a,b)=>b.at-a.at).map(b=>({id:b.id,title:b.title}))
 return {views,actions,due,noticeMore,forMe,dropBrief,leave,row,
  list:()=>every().sort((a,b)=>b.at-a.at),
  open:()=>openNow(),
  applications:()=>[...all('brief').keys()].flatMap(id=>[...all('briefReply',id).values()].map(r=>({...jobRow(r),brief:id}))).filter(live),
  dropApplication(id){
   for(const [brief,people] of tables().briefReply||[])for(const [who,r] of people)if(r.id===id)return drop('briefReply',brief,who)
   refuse(404,'This application is no longer available.')
  },
  feature(id,on){
   const b=row(id)||refuse(404,'This brief is no longer available.')
   if(on&&!(shown(b)&&R.isOpen(b,now())&&(b.cover||b.refs.length)))refuse(409,'Only an open brief with a picture can be featured.')
   put('brief','',id,{...b,featured:on})
  },
  // For campaigns: the designers a brand accepted, and how many applied.
  shown,
  chosen:id=>applications(id).filter(r=>r.status==='accepted').map(r=>r.owner),
  countOf:id=>applications(id).filter(live).length,
  // Pictures: who uploaded each one, who may see it, and which ones no brief and no campaign uses.
  addFile:(owner,name)=>put('briefFile','',name,{owner,at:now()}),
  filesOf:owner=>[...all('briefFile').values()].filter(f=>f.owner===owner).length,
  fileOpen(name,{owner,admin}){
   const f=all('briefFile').get(name)
   return !!f&&(admin||f.owner===owner||every().some(b=>shown(b)&&usesOf(b).includes(name))||campaigns().usesPicture(name))
  },
  dropUnused(age){
   const used=new Set([...every().flatMap(usesOf),...campaigns().pictures()]),old=[...all('briefFile')].filter(([name,f])=>!used.has(name)&&now()-f.at>age).map(([name])=>name)
   for(const name of old)drop('briefFile','',name)
   return old
  }}
 function usesOf(b){return [b.cover,b.logo,...b.refs.map(r=>r.image)].filter(Boolean)}
}
