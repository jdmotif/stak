// What people can do with campaigns: publish them, credit designers, confirm or refuse a credit.
// social-core.js hands over its tables, so the server and the prototype follow the same rules.
globalThis.campaignStore=({all,put,drop,tables,refuse,spend,face,notify,unnotify,now,blocked,withheldCampaign,briefs})=>{
 const R=globalThis.campaignRules,B=globalThis.briefRules
 const pageSize=12,most={live:60,drafts:20}
 const row=id=>all('campaign').get(id)||null
 const every=()=>[...all('campaign').values()]
 // A print whose designer said no keeps its place in the form, but not on the page.
 const standing=c=>c.prints.filter(R.named)
 const shown=c=>c.state==='live'&&!blocked(c.owner)&&!withheldCampaign(c.id)&&standing(c).length>0
 // Keep follows scoped to the publisher and label, even if a campaign is replaced.
 const label=c=>c.brand.trim().normalize('NFC').toLowerCase()
 const follows=(c,actor)=>all('brandFollow',c.owner).get(actor)?.labels.includes(label(c))||false
 const audience=c=>[...all('brandFollow',c.owner)].filter(([who,v])=>!blocked(who)&&v.labels.includes(label(c))).length
 const events=['view','print','profile','shop','request']
 function stats(c){
  const counts={view:0,print:0,profile:0,shop:0,request:0}
  for(const [who,data] of all('campaignSignal',c.id))if(!blocked(who))for(const event of events)if(data[event])counts[event]++
  return {...counts,saved:[...all('campaignSave',c.id).keys()].filter(who=>!blocked(who)).length}
 }
 const trusted=owner=>all('campaignTrust').has(owner)
 // The answer about one design in one campaign.
 const answerOf=(c,design)=>all('campaignCredit',c.id).get(design)?.status||'waiting'
 const usesOf=c=>c.photos.map(p=>p.image)
 // A link names a campaign by its id or by the last eight characters of its address.
 function locate(id){
  if(typeof id!=='string')return null
  if(row(id))return row(id)
  const end=/(?:^|-)([\da-f]{8})$/.exec(id)?.[1],key=end&&[...all('campaign').keys()].find(k=>k.startsWith(end))
  return key?row(key):null
 }
 function findCampaign({actor,admin},id){
  const c=locate(id)
  if(!c||c.owner!==actor&&!(admin&&c.state!=='draft')&&!shown(c))refuse(404,'This campaign is no longer available.')
  return c
 }
 function ownCampaign(context,id){
  const c=findCampaign(context,id)
  if(c.owner!==context.actor)refuse(403,'Only the brand that made this campaign can do this.')
  return c
 }
 // Own designs need no question. In the prototype sample labels can't answer, so they count as confirmed.
 const settled=(c,d,context)=>!!d&&(d.owner===c.owner||!!context.demo&&context.directory.sample(d.artist))
 // One print as the page shows it. The artwork and the link to the designer wait until the designer said yes.
 function printShape(p,c,context){
  const base={id:p.id,photo:p.photo,x:p.x,y:p.y},{directory,actor}=context
  if(!p.design)return {...base,status:'invited',name:p.name,...(c.owner===actor&&c.keys?.[p.id]&&{key:c.keys[p.id]})}
  const d=directory.design(p.design),person=d?.owner&&directory.person(d.owner)
  if(!d)return {...base,status:'gone',name:''}
  const status=settled(c,d,context)?'yes':answerOf(c,p.design),mine=!!d.owner&&d.owner===actor
  // The brand and the designer see which design it is about before anyone else does.
  const open=status==='yes'||mine||c.owner===actor||context.admin
  return {...base,status,name:person?.name||d.name,mine,...(open&&{design:d.id,artist:d.artist,...(p.art&&{art:p.art,artTitle:p.artTitle})})}
 }
 // Name of the work behind a finished brief: only what its page already showed, and who was chosen once they confirmed the credit.
 function storyOf(c,context){
  const b=c.brief&&briefs.row(c.brief)
  if(!b||b.owner!==c.owner||b.state==='draft')return null
  const accepted=briefs.chosen(b.id),open=briefs.shown(b)
  const pick=standing(c).map(p=>p.design&&context.directory.design(p.design)).find(d=>d&&accepted.includes(d.owner)&&(settled(c,d,context)||answerOf(c,d.id)==='yes'))
  return {title:b.title,slug:open?B.slugOf(b):'',cover:open?b.cover:'',applications:briefs.countOf(b.id),designer:pick?context.directory.person(pick.owner)?.name||null:null,design:pick?.id||null}
 }
 function shape(c,context){
  const {owner,keys,note,rights,consent,brief,...rest}=c,mine=owner===context.actor,person=context.directory.person(owner)
  return {...rest,slug:R.slugOf(c),mine,hidden:withheldCampaign(c.id),out:c.state==='live'&&!standing(c).length,verified:!!person?.verified,artist:person?.artist||null,
   prints:(mine?c.prints:standing(c)).map(p=>R.named(p)?printShape(p,c,context):{id:p.id,photo:p.photo,x:p.x,y:p.y,status:'no',name:''}),
   ...(mine&&{brief,rights,consent}),...((mine||context.admin)&&c.state==='back'&&{note})}
 }
 // A list needs less than a page.
 function card(c,context){
  const s=shape(c,context)
  return {id:s.id,slug:s.slug,state:s.state,title:s.title,brand:s.brand,city:s.city,country:s.country,cover:s.photos[0]?.image||'',ai:!!s.photos[0]?.ai,photos:s.photos.length,at:s.at,mine:s.mine,hidden:s.hidden,out:s.out,note:s.note,
   ...(s.mine&&{brandBio:s.brandBio,instagram:s.instagram}),designers:[...new Set(s.prints.map(p=>p.name).filter(Boolean))],waiting:s.mine?s.prints.filter(p=>['waiting','invited'].includes(p.status)).length:0}
 }
 const newest=list=>list.sort((a,b)=>b.at-a.at)
 const mineOf=(actor)=>every().filter(c=>c.owner===actor).sort((a,b)=>(b.edited||b.at)-(a.edited||a.at))

 const views={
  campaigns(context,{skip=0,feed}){
   const list=newest(every().filter(c=>shown(c)&&(feed==='following'?context.signedIn&&follows(c,context.actor):feed==='saved'?context.signedIn&&all('campaignSave',c.id).has(context.actor):true))),from=Math.max(0,Math.floor(Number(skip))||0)
   return {signedIn:context.signedIn,total:list.length,more:list.length>from+pageSize,items:list.slice(from,from+pageSize).map(c=>card(c,context)),
    mine:context.signedIn&&!from?mineOf(context.actor).map(c=>card(c,context)):[]}
  },
  campaign(context,{id,key}){
   const c=findCampaign(context,id),s=shape(c,context),artists=new Set(s.prints.map(p=>p.artist).filter(Boolean))
   const others=newest(every().filter(o=>o.id!==c.id&&shown(o))),near=o=>shape(o,context).prints.some(p=>p.artist&&artists.has(p.artist))
   const invited=typeof key==='string'&&key&&!s.mine?s.prints.find(p=>c.keys?.[p.id]===key):null
   return {...s,saved:context.signedIn&&all('campaignSave',c.id).has(context.actor),following:context.signedIn&&follows(c,context.actor),...(s.mine&&{stats:stats(c),followers:audience(c)}),story:storyOf(c,context),check:!!context.admin&&c.state==='review',first:!trusted(c.owner),invite:invited?{print:invited.id,name:invited.name}:null,
    related:[...others.filter(near),...others.filter(o=>!near(o))].slice(0,3).map(o=>card(o,context))}
  },
  // A published campaign identifies a label without exposing the account ID.
  brandProfile(context,{id}){
   const anchor=locate(id)
   if(!anchor||!shown(anchor))refuse(404,'This brand is no longer available.')
   const same=b=>b.owner===anchor.owner&&label(b)===label(anchor)
   const live=newest(every().filter(c=>shown(c)&&same(c))),latest=live[0]
   const people=new Map(),items=live.map(c=>{
    const names=new Set()
    for(const p of standing(c)){
     const credit=printShape(p,c,context)
     if(credit.status!=='yes'||!credit.artist)continue
     names.add(credit.name)
     if(!people.has(credit.artist))people.set(credit.artist,{artist:credit.artist,name:credit.name,design:credit.design,art:credit.art})
    }
    const {slug,title,brand,cover,ai}=card(c,context)
    return {slug,title,brand,cover,ai,designers:[...names]}
   })
   const jobs=briefs.list().filter(b=>briefs.shown(b)&&same(b)&&B.isOpen(b,now())).map(b=>({title:b.title,slug:B.slugOf(b)}))
   return {mine:context.actor===latest.owner,following:context.signedIn&&follows(latest,context.actor),followers:audience(latest),name:latest.brand,bio:latest.brandBio||'',instagram:(latest.instagram||'').replace(/^@/,''),city:latest.city,country:latest.country,shop:latest.shop,example:!!latest.example,items,people:[...people.values()],jobs}
  },
  // Campaigns where this designer confirmed the credit, for their portfolio.
  campaignsBy(context,{artist}){
   const by=c=>standing(c).some(p=>{const d=p.design&&context.directory.design(p.design);return d&&d.artist===artist&&(settled(c,d,context)||answerOf(c,d.id)==='yes')})
   return newest(every().filter(c=>shown(c)&&by(c))).slice(0,6).map(c=>card(c,context))
  },
  // What the form can start from: own briefs, with the designers this brand accepted.
  campaignSources(context){
   const {actor,directory}=context
   return {trusted:trusted(actor)||!!context.admin||!!context.demo,briefs:briefs.list().filter(b=>b.owner===actor&&b.state!=='draft').map(b=>({id:b.id,title:b.title,brand:b.brand,city:b.city,country:b.country,cover:b.cover,about:b.concept||b.description,
    designers:briefs.chosen(b.id).map(o=>directory.person(o)).filter(Boolean).map(p=>({artist:p.artist,name:p.name}))})).filter(b=>b.designers.length)}
  }
 }

 function fieldsOf(context,input){
  return R.tidy(input,image=>context.ownImage?context.ownImage(image):all('briefFile').get(image)?.owner===context.actor)
 }
 // Checks what only the server knows: which designs exist, and what their designers already answered.
 function checked(context,input,old){
  const fields=fieldsOf(context,input),[problem]=R.check(fields)
  if(problem)refuse(400,problem.text)
  for(const p of fields.prints)if(p.design){
   const d=context.directory.design(p.design)
   if(!d)refuse(400,'One of the designs is no longer on STAK. Choose another one.')
   if(!d.owner&&!context.demo)refuse(400,'“'+d.title+'” is a sample, so nobody could confirm it. Choose a design by a designer on STAK.')
   if(old&&answerOf(old,p.design)==='no')refuse(409,'The designer said that “'+d.title+'” is not in this campaign. Choose another design.')
  }
  if(fields.brief&&briefs.row(fields.brief)?.owner!==context.actor)fields.brief=''
  if(fields.shop)fields.shop=B.webAddress(fields.shop)
  // Someone who is not on STAK gets a private link that only the brand sees.
  fields.keys={}
  for(const p of fields.prints)if(!p.design)fields.keys[p.id]=old?.keys?.[p.id]||crypto.randomUUID()
  return fields
 }
 // Asks every credited designer once, as soon as the campaign can be seen. A credit that is gone takes its question along.
 function ask(c,context){
  const named=new Set(c.prints.map(p=>p.design).filter(Boolean))
  for(const [design,credit] of all('campaignCredit',c.id))if(!named.has(design)&&credit.status!=='no'){
   drop('campaignCredit',c.id,design)
   unnotify(credit.owner,'campaignAsk:'+c.id+':'+design)
  }
  if(c.state!=='live')return
  for(const design of named){
   const d=context.directory.design(design)
   if(!d?.owner||settled(c,d,context)||all('campaignCredit',c.id).has(design))continue
   put('campaignCredit',c.id,design,{owner:d.owner,status:'waiting',at:now()})
   notify(d.owner,c.owner,'campaignAsk:'+c.id+':'+design,{kind:'campaignAsk',campaign:c.id,design,title:c.title})
  }
 }
 function dropCampaign(id){
  for(const kind of ['campaignSave','campaignSignal'])for(const who of all(kind,id).keys())drop(kind,id,who)
  for(const design of all('campaignCredit',id).keys())drop('campaignCredit',id,design)
  for(const [to,box] of tables().notice||[])for(const [key,n] of box)if(n.campaign===id)drop('notice',to,key)
  drop('campaign','',id)
 }

 function publicCampaign(id){
  const c=locate(id)
  if(!c||!shown(c))refuse(404,'This campaign is no longer available.')
  return c
 }
 const actions={
  brandFollow({actor},{id,on}){
   const c=publicCampaign(id)
   if(c.owner===actor||typeof on!=='boolean')refuse(400,'Choose another brand.')
   const labels=new Set(all('brandFollow',c.owner).get(actor)?.labels||[])
   spend('react',actor)
   if(on)labels.add(label(c));else labels.delete(label(c))
   if(labels.size)put('brandFollow',c.owner,actor,{labels:[...labels]})
   else drop('brandFollow',c.owner,actor)
   return ()=>({following:on,followers:audience(c)})
  },
  campaignSave({actor},{id,on}){
   const c=publicCampaign(id)
   if(typeof on!=='boolean'||c.owner===actor)refuse(400,'Choose another campaign.')
   spend('react',actor)
   if(on)put('campaignSave',c.id,actor,{at:now()})
   else drop('campaignSave',c.id,actor)
   return ()=>({saved:on})
  },
  // One flag per visitor and action. Never return individual visits or click histories.
  campaignSignal({actor,admin},{id,event}){
   const c=publicCampaign(id)
   if(!actor||admin||actor===c.owner||!events.includes(event)||event==='shop'&&!c.shop)return
   const old=all('campaignSignal',c.id).get(actor)||{}
   if(!old[event])put('campaignSignal',c.id,actor,{...old,view:true,[event]:true})
  },
  // Keeps an unfinished campaign. Only its owner ever sees it.
  campaignDraft(context,input){
   const {actor}=context,old=input.id?ownCampaign(context,input.id):null
   if(old&&old.state!=='draft')refuse(409,'This campaign is already published.')
   if(!old&&every().filter(c=>c.owner===actor&&c.state==='draft').length>=most.drafts)refuse(409,'You have '+most.drafts+' drafts. Delete one to start another.')
   spend('briefDraft',actor)
   const id=old?.id||crypto.randomUUID()
   put('campaign','',id,{...fieldsOf(context,input),id,owner:actor,state:'draft',at:old?.at||now(),edited:now()})
   return ()=>({id})
  },
  // Publishes a draft, and saves changes to a campaign that is out already.
  campaignPost(context,input){
   const {actor}=context,old=input.id?ownCampaign(context,input.id):null,fields=checked(context,input,old),fresh=!old||old.state==='draft'
   if(fresh&&every().filter(c=>c.owner===actor&&c.state!=='draft').length>=most.live)refuse(409,'You have '+most.live+' campaigns. Delete one to publish another.')
   spend(fresh?'campaign':'board',actor)
   // An admin looks at the first campaign of a brand. After that yes, the next ones are live at once.
   const live=trusted(actor)||!!context.admin||!!context.demo,id=old?.id||crypto.randomUUID()
   const next={...fields,id,owner:actor,state:live?'live':'review',at:old?.state==='live'?old.at:now(),...(!fresh&&{edited:now()})}
   put('campaign','',id,next)
   ask(next,context)
   return ()=>views.campaign(context,{id})
  },
  campaignDelete(context,input){
   dropCampaign(ownCampaign(context,input.id).id)
  },
  // The admin's look at a first campaign.
  campaignCheck(context,{id,ok,note}){
   if(!context.admin)refuse(404,'Unknown action.')
   const c=findCampaign(context,id)
   if(c.state!=='review')refuse(409,'This campaign is not waiting for a check anymore.')
   if(typeof ok!=='boolean')refuse(400,'Unknown choice.')
   const words=B.scrub(note,true)
   if(!ok&&!words)refuse(400,'Tell the brand what to change.')
   if([...words].length>500)refuse(400,'Keep the note under 500 characters.')
   const next={...c,state:ok?'live':'back',note:ok?'':words,...(ok&&{at:now()})}
   put('campaign','',c.id,next)
   if(ok)put('campaignTrust','',c.owner,{at:now()})
   for(const kind of ['campaignLive','campaignBack'])if(all('notice',c.owner).has(kind+':'+c.id))drop('notice',c.owner,kind+':'+c.id)
   const kind=ok?'campaignLive':'campaignBack'
   put('notice',c.owner,kind+':'+c.id,{kind,campaign:c.id,title:c.title,by:'',at:now(),read:false})
   ask(next,context)
   return ()=>views.campaign(context,{id:c.id})
  },
  // "Yes, I drew this" or "Not mine". No takes the name and the artwork off the page at once.
  campaignAnswer(context,{id,design,answer}){
   const {actor,directory}=context,c=findCampaign(context,id),credit=all('campaignCredit',c.id).get(design),d=directory.design(design)
   if(!d||d.owner!==actor||!credit||!c.prints.some(p=>p.design===design))refuse(404,'This credit is no longer available.')
   if(!['yes','no'].includes(answer))refuse(400,'Unknown choice.')
   if(credit.status===answer)refuse(409,'You already answered this.')
   spend('board',actor)
   put('campaignCredit',c.id,design,{...credit,status:answer,at:now()})
   if(answer==='no')put('campaign','',c.id,{...c,prints:c.prints.map(p=>p.design===design?{...p,design:''}:p)})
   // The question is answered, so it does not wait in the list of notifications.
   const key='campaignAsk:'+c.id+':'+design,asked=all('notice',actor).get(key)
   if(asked&&!asked.read)put('notice',actor,key,{...asked,read:true})
   for(const kind of ['campaignYes','campaignNo'])unnotify(c.owner,kind+':'+c.id+':'+design)
   const kind=answer==='yes'?'campaignYes':'campaignNo'
   notify(c.owner,actor,kind+':'+c.id+':'+design,{kind,campaign:c.id,title:c.title})
   return ()=>answer==='yes'||shown(row(c.id))?views.campaign(context,{id:c.id}):{gone:true}
  },
  // A designer who came with the brand's private link puts one of their own designs in place of the typed name.
  campaignClaim(context,{id,key,design}){
   const {actor,directory}=context,c=findCampaign(context,id),print=typeof key==='string'&&key&&c.prints.find(p=>!p.design&&c.keys?.[p.id]===key),d=directory.design(design)
   if(!print)refuse(404,'This invitation was already used or is no longer valid.')
   if(c.owner===actor)refuse(403,'This link is for the designer. Send it to them.')
   if(!d||d.owner!==actor)refuse(400,'Choose one of your own designs.')
   if(c.prints.some(p=>p.design===design))refuse(409,'This design is already in the campaign.')
   spend('board',actor)
   const {[print.id]:used,...keys}=c.keys
   put('campaign','',c.id,{...c,keys,prints:c.prints.map(p=>p===print?{...p,design,name:''}:p)})
   put('campaignCredit',c.id,design,{owner:actor,status:'yes',at:now()})
   notify(c.owner,actor,'campaignYes:'+c.id+':'+design,{kind:'campaignYes',campaign:c.id,title:c.title})
   return ()=>views.campaign(context,{id:c.id})
  }
 }
 // What a notification about a campaign adds to its line.
 function noticeMore(n,context){
  const c=n.campaign&&row(n.campaign)
  return {campaign:c?R.slugOf(c):null,...(c&&n.by===c.owner&&{by:{...face(n.by,context),name:c.brand}}),...(c&&n.kind==='campaignBack'&&c.state==='back'&&{excerpt:[...c.note||''].slice(0,140).join('')})}
 }
 return {views,actions,noticeMore,dropCampaign,shown,
  list:()=>newest(every()),
  live:()=>newest(every().filter(shown)),
  toCheck:()=>every().filter(c=>c.state==='review'&&!blocked(c.owner)).length,
  // Someone deletes their account. The rows with their own id are gone already.
  leave(owner){for(const c of every())if(c.owner===owner)dropCampaign(c.id)},
  // A design that is removed takes its credit along. The page then says that the designer is no longer on STAK.
  forget(design){
   for(const [id,credits] of tables().campaignCredit||[])if(credits.has(design))drop('campaignCredit',id,design)
   for(const c of every())if(c.prints.some(p=>p.design===design))put('campaign','',c.id,{...c,prints:c.prints.map(p=>p.design===design?{...p,design:'gone'}:p)})
  },
  usesPicture:name=>every().some(c=>shown(c)&&usesOf(c).includes(name)),
  pictures:()=>every().flatMap(usesOf)
 }
}
