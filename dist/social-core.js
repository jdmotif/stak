// Rules for likes, reposts, comments, moodboards, collaboration requests and notifications. Briefs are in brief-store.js, campaigns in campaign-store.js.
// social.mjs runs them on the server and keeps the rows in SQLite. The prototype runs them in memory.
// A request asks for one of the services designers offer in the directory, or for something wider.
const collabKinds=[...globalThis.talent.services,'Brand collaboration','Freelance opportunity','Other']
const reportReasons=['Spam or advertising','Harassment or hate','Stolen artwork','Something else']
const socialLimits={react:[80,60000],comment:[6,60000],board:[80,60000],report:[10,3600000],collab:[5,3600000],brief:[5,3600000],briefReply:[20,3600000],briefDraft:[900,3600000],briefTalk:[30,3600000],briefInvite:[10,3600000],campaign:[5,3600000]}
const limitText={collab:'You sent several requests this hour. Try again later.',brief:'You posted several briefs this hour. Try again later.',briefReply:'You sent many applications this hour. Try again later.',
 briefTalk:'You sent many messages this hour. Try again later.',briefInvite:'You sent several invitations this hour. Try again later.',campaign:'You published several campaigns this hour. Try again later.'}

function refuse(status,message){throw Object.assign(Error(message),{status})}
// Keeps plain text only: no control characters, and none that reorder or hide text.
function cleanText(value,max,label,lines=false){
 let text=typeof value==='string'?value.normalize('NFC').replace(/\r\n?/g,'\n').replace(/[\u200b\u200e\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g,''):''
 text=text.replace(lines?/[^\P{Cc}\n]/gu:/\p{Cc}/gu,' ')
 text=(lines?text.replace(/\n{3,}/g,'\n\n'):text.replace(/\s+/g,' ')).trim()
 if(!text)refuse(400,'Enter '+label+'.')
 if([...text].length>max)refuse(400,'Keep '+label+' under '+max+' characters.')
 return text
}
const dayLength=86400000
function wholeDollars(value){
 const amount=String(value??'').trim()
 if(amount&&(!/^\d{1,7}$/.test(amount)||!Number(amount)))refuse(400,'Enter the budget in whole US dollars.')
 return amount?Number(amount):null
}
function futureDay(value,now){
 const day=String(value??'')
 if(!day)return null
 const at=/^\d{4}-\d\d-\d\d$/.test(day)?Date.parse(day+'T00:00:00Z'):NaN
 if(Number.isNaN(at)||new Date(at).toISOString().slice(0,10)!==day)refuse(400,'Enter a valid deadline.')
 if(at<now-2*dayLength||at>now+3660*dayLength)refuse(400,'Choose a deadline in the future.')
 return day
}
function contactEmail(value){
 const email=cleanText(value,254,'a contact email')
 if(!/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(email))refuse(400,'Enter a valid contact email.')
 return email
}

// Rows live in tables of groups, for example like → design → owner. Each key exists once, so nobody can like twice.
function socialStore({rows=[],save=()=>{},now=Date.now,blocked=()=>false,withheldBrief=()=>false,withheldCampaign=()=>false}){
 let tables={}
 let pending=[]
 const spent=new Map()
 function apply([table,group,key,row]){
  const groups=tables[table]??=new Map()
  if(row){
   if(!groups.has(group))groups.set(group,new Map())
   groups.get(group).set(key,row)
  }else if(groups.get(group)?.delete(key)&&!groups.get(group).size)groups.delete(group)
 }
 function load(next){tables={};next.forEach(apply)}
 load(rows)
 const none=new Map()
 const all=(table,group='')=>tables[table]?.get(group)||none
 const put=(table,group,key,row)=>pending.push([table,group,key,row])
 const drop=(table,group,key)=>pending.push([table,group,key,null])
 function commit(){
  const changes=pending
  pending=[]
  if(!changes.length)return
  save(changes)
  changes.forEach(apply)
 }
 function spend(kind,actor){
  const [most,span]=socialLimits[kind],id=kind+actor,at=now()
  if(spent.size>5000)for(const [k,times] of spent)if(at-times.at(-1)>3600000)spent.delete(k)
  const times=(spent.get(id)||[]).filter(t=>at-t<span)
  if(times.length>=most)refuse(429,limitText[kind]||'You’re going fast. Wait a moment, then try again.')
  spent.set(id,[...times,at])
 }
 function face(owner,{actor,directory}){
  const person=directory.person(owner)
  return {name:person?.name||all('name').get(owner)?.name||'STAK member',artist:person?.artist||null,picture:directory.picture(owner),verified:!!person?.verified,me:owner===actor}
 }
 // Comments of a suspended person read as removed until the account is active again.
 const gone=c=>!!c.gone||blocked(c.owner)
 const visible=design=>[...all('comment',design).values()].filter(c=>!gone(c))
 const boardsOf=owner=>[...all('board').values()].filter(b=>b.owner===owner)
 const quickOf=owner=>boardsOf(owner).find(b=>b.quick)
 const itemsOf=(board,directory)=>[...all('item',board)].filter(([id])=>directory.design(id)).sort((a,b)=>b[1].at-a[1].at).map(([id])=>id)
 const boardShape=(b,directory)=>({id:b.id,name:b.name,public:!!b.public,quick:!!b.quick,designs:itemsOf(b.id,directory)})
 function notify(to,by,key,row){
  if(!to||to===by)return
  const box=all('notice',to)
  if(box.has(key))return
  if(box.size>=200)drop('notice',to,[...box].sort((a,b)=>a[1].at-b[1].at)[0][0])
  put('notice',to,key,{...row,by,at:now(),read:false})
 }
 // Someone who takes a like back also takes the unread notification back.
 function unnotify(to,key){
  if(to&&all('notice',to).get(key)?.read===false)drop('notice',to,key)
 }
 function dropComment(design,c,owner){
  drop('comment',design,c.id)
  for(const who of all('commentLike',c.id).keys())drop('commentLike',c.id,who)
  for(const who of all('report',c.id).keys())drop('report',c.id,who)
  for(const [to,box] of tables.notice||[])if(box.has('comment:'+c.id))drop('notice',to,'comment:'+c.id)
 }
 function shape(c,design,context){
  const reported=all('report',c.id).has(context.actor)
  const to=c.to&&all('comment',design.id).get(c.to)
  return {id:c.id,parent:c.parent||null,at:c.at,edited:c.edited||null,gone:gone(c),reported,
   body:gone(c)||reported?'':c.body,by:gone(c)?null:face(c.owner,context),to:to&&!gone(to)?face(to.owner,context).name:null,
   creator:!gone(c)&&!!design.owner&&c.owner===design.owner,mine:c.owner===context.actor&&!gone(c),
   likes:all('commentLike',c.id).size,liked:all('commentLike',c.id).has(context.actor)}
 }
 const repliesTo=(design,id)=>visible(design).filter(c=>c.parent===id).sort((a,b)=>a.at-b.at)
 // A designer someone can follow or save: a real profile that is not suspended, or a sample label.
 const designerThere=(directory,artist)=>typeof artist==='string'&&(!!directory.sample?.(artist)||!!directory.person(directory.owner(artist)))
 const listsOf=owner=>[...all('talent').values()].filter(l=>l.owner===owner)
 const listShape=(l,directory)=>({id:l.id,name:l.name,quick:!!l.quick,designers:[...all('talentItem',l.id)].filter(([artist])=>designerThere(directory,artist)).sort((a,b)=>b[1].at-a[1].at).map(([artist])=>artist)})
 const followedBy=(owner,directory)=>[...tables.follow||[]].filter(([artist,people])=>people.has(owner)&&designerThere(directory,artist)).map(([artist])=>artist)
 // Saves of a design, one per person however many boards they put it on.
 function savesOf(ids){
  const first=new Map(ids.map(id=>[id,new Map()]))
  for(const b of all('board').values())for(const [design,{at}] of all('item',b.id)){
   const people=first.get(design)
   if(people&&!(people.get(b.owner)<=at))people.set(b.owner,at)
  }
  return first
 }

 const briefs=globalThis.briefStore({all,put,drop,tables:()=>tables,refuse,cleanText,wholeDollars,contactEmail,spend,face,notify,unnotify,now,blocked,withheldBrief,campaigns:()=>campaigns})
 const campaigns=globalThis.campaignStore({all,put,drop,tables:()=>tables,refuse,spend,face,notify,unnotify,now,blocked,withheldCampaign,briefs})

 const views={
  ...briefs.views,
  ...campaigns.views,
  me({actor,admin,signedIn,directory}){
   if(!signedIn)return {signedIn:false,name:null,boards:[],lists:[],following:[],briefs:[],unread:0}
   return {signedIn:true,name:directory.person(actor)?.name||all('name').get(actor)?.name||null,
    boards:boardsOf(actor).sort((a,b)=>Number(!!b.quick)-Number(!!a.quick)||b.at-a.at).map(b=>boardShape(b,directory)),
    lists:listsOf(actor).sort((a,b)=>Number(!!b.quick)-Number(!!a.quick)||b.at-a.at).map(l=>listShape(l,directory)),following:followedBy(actor,directory),briefs:briefs.forMe({actor}),...(admin&&{toCheck:campaigns.toCheck()}),
    unread:[...all('notice',actor).values()].filter(n=>!n.read).length}
  },
  design({actor,directory},{id}){
   const d=directory.design(id)||refuse(404,'This design is no longer available.')
   return {likes:all('like',id).size,reposts:all('repost',id).size,comments:visible(id).length,
    liked:all('like',id).has(actor),reposted:all('repost',id).has(actor),mine:d.owner===actor,reachable:!!d.owner}
  },
  comments(context,{id,sort,skip=0}){
   const d=context.directory.design(id)||refuse(404,'This design is no longer available.')
   const replied=new Set(visible(id).map(c=>c.parent))
   const roots=[...all('comment',id).values()].filter(c=>!c.parent&&(!gone(c)||replied.has(c.id)))
   const likes=c=>gone(c)?-1:all('commentLike',c.id).size
   roots.sort((a,b)=>(sort==='top'?likes(b)-likes(a):0)||b.at-a.at)
   const from=Math.max(0,Number(skip)||0),page=roots.slice(from,from+8)
   return {total:visible(id).length,more:roots.length>from+page.length,items:page.map(c=>{
    const replies=repliesTo(id,c.id)
    return {...shape(c,d,context),replies:replies.slice(0,3).map(r=>shape(r,d,context)),replyCount:replies.length}
   })}
  },
  replies(context,{id,parent}){
   const d=context.directory.design(id)||refuse(404,'This design is no longer available.')
   return repliesTo(id,parent).map(r=>shape(r,d,context))
  },
  reposts({directory},{artist}){
   const owner=directory.owner(artist),list=[]
   if(owner)for(const [id,people] of tables.repost||[])if(people.has(owner)&&directory.design(id))list.push({design:id,at:people.get(owner).at})
   return list.sort((a,b)=>b.at-a.at)
  },
  board(context,{id}){
   const b=all('board').get(id)
   if(!b||blocked(b.owner)||(!b.public&&(b.owner!==context.actor||!context.signedIn)))refuse(404,'This moodboard is private or no longer exists.')
   return {...boardShape(b,context.directory),mine:b.owner===context.actor,by:face(b.owner,context)}
  },
  notices(context){
   return [...all('notice',context.actor)].sort((a,b)=>b[1].at-a[1].at).slice(0,60).map(([key,n])=>{
    const d=n.design&&context.directory.design(n.design)
    const c=n.comment&&all('comment',n.design).get(n.comment)
    return {id:key,kind:n.kind,at:n.at,read:n.read,by:n.by?face(n.by,context):null,design:n.design||null,title:n.title||d?.title||'',comment:n.comment||null,brief:n.brief||null,
     excerpt:c&&!gone(c)?[...c.body].slice(0,90).join(''):'',accepted:n.accepted,...(n.kind.startsWith('brief')&&briefs.noticeMore(n,context)),...(n.kind.startsWith('campaign')&&campaigns.noticeMore(n,context))}
   })
  },
  collabs(context){
   const {actor}=context,incoming=[],outgoing=[]
   for(const r of all('collab').values()){
    if(r.from!==actor&&r.to!==actor)continue
    const {from,to,email,...rest}=r
    if(to===actor)incoming.push({...rest,who:face(from,context),email:['pending','accepted'].includes(r.status)?email:null})
    else outgoing.push({...rest,who:face(to,context),email})
   }
   const order=(a,b)=>Number(b.status==='pending')-Number(a.status==='pending')||b.at-a.at
   return {incoming:incoming.sort(order),outgoing:outgoing.sort(order)}
  },
  // Counts only. Board names, savers and request details never leave this function.
  analytics({actor,directory},{days}){
   const span=[7,30,90].includes(Number(days))?Number(days):7
   const day=at=>new Date(at).toISOString().slice(0,10)
   const dates=Array.from({length:span},(_,i)=>day(now()-(span-i-1)*86400000)),recent=new Set(dates)
   const daily=Object.fromEntries(dates.map(date=>[date,{like:0,repost:0,comment:0,save:0}]))
   const total={like:0,repost:0,comment:0,save:0,collab:0},period={...total},engaged=new Set()
   const mine=directory.owned(actor),saves=savesOf(mine.map(d=>d.id))
   const designs=mine.map(d=>{
    const row={id:d.id,title:d.title,like:0,repost:0,comment:0,save:0}
    const count=(kind,who,at)=>{
     if(who===actor)return
     row[kind]++;total[kind]++
     if(!recent.has(day(at)))return
     period[kind]++;daily[day(at)][kind]++;engaged.add(d.id+who)
    }
    for(const [who,{at}] of all('like',d.id))count('like',who,at)
    for(const [who,{at}] of all('repost',d.id))count('repost',who,at)
    for(const c of visible(d.id))count('comment',c.owner,c.at)
    for(const [who,at] of saves.get(d.id))count('save',who,at)
    return {...row,all:row.like+row.repost+row.comment+row.save}
   }).sort((a,b)=>b.all-a.all)
   for(const r of all('collab').values())if(r.to===actor){total.collab++;if(recent.has(day(r.at)))period.collab++}
   return {total,period,engaged:engaged.size,designs,daily:dates.map(date=>({date,...daily[date]}))}
  }
 }

 function react(table,{actor,directory},{design,on}){
  const d=directory.design(design)||refuse(404,'This design is no longer available.')
  if(d.owner===actor)refuse(403,'You can’t '+table+' your own design.')
  if(typeof on!=='boolean')refuse(400,'Unknown choice.')
  spend('react',actor)
  const key=table+':'+design+':'+actor
  if(on&&!all(table,design).has(actor)){
   put(table,design,actor,{at:now()})
   notify(d.owner,actor,key,{kind:table,design})
  }else if(!on&&all(table,design).has(actor)){
   drop(table,design,actor)
   unnotify(d.owner,key)
  }
  return ()=>views.design({actor,directory},{id:design})
 }
 function findComment({directory},{design,id}){
  const d=directory.design(design)
  const c=d&&all('comment',design).get(id)
  if(!c||gone(c))refuse(404,'This comment is no longer available.')
  return {d,c}
 }
 function ownBoard({actor},id){
  if(id==='quick')return quickOf(actor)||{fresh:true,id:crypto.randomUUID(),owner:actor,name:'Saved designs',quick:true,public:false,at:now()}
  const b=all('board').get(id)
  if(!b||b.owner!==actor)refuse(404,'This moodboard is no longer available.')
  return b
 }
 function keep({fresh,...board}){if(fresh)put('board','',board.id,board)}
 function boardName({actor},value,own){
  const name=cleanText(value,60,'a board name')
  if(boardsOf(actor).some(b=>b.id!==own&&b.name.toLowerCase()===name.toLowerCase()))refuse(409,'You already have a board with this name.')
  return name
 }
 // Shortlists of designers work like moodboards, but only their owner ever sees them.
 function ownList({actor},id){
  if(id==='quick')return listsOf(actor).find(l=>l.quick)||{fresh:true,id:crypto.randomUUID(),owner:actor,name:'Saved designers',quick:true,at:now()}
  const l=all('talent').get(id)
  if(!l||l.owner!==actor)refuse(404,'This shortlist is no longer available.')
  return l
 }
 function listName({actor},value,own){
  const name=cleanText(value,60,'a shortlist name')
  if(listsOf(actor).some(l=>l.id!==own&&l.name.toLowerCase()===name.toLowerCase()))refuse(409,'You already have a shortlist with this name.')
  return name
 }
 function enlist({fresh,...list},{actor,directory},artist){
  if(!designerThere(directory,artist))refuse(404,'This designer is no longer available.')
  if(directory.owner(artist)===actor)refuse(403,'This is your own profile.')
  const have=all('talentItem',list.id)
  if(have.has(artist))return
  if(have.size>=300)refuse(409,'This shortlist is full. Start another one.')
  if(fresh)put('talent','',list.id,list)
  put('talentItem',list.id,artist,{at:now()})
 }
 // Follows and saved designers that someone made in this browser before logging in.
 function bringDesigners(context,artists,add){
  if(!Array.isArray(artists)||artists.length>2000)refuse(400,'Nothing to import.')
  for(const artist of new Set(artists))if(designerThere(context.directory,artist)&&context.directory.owner(artist)!==context.actor)add(artist)
 }
 function place(board,context,design){
  if(!context.directory.design(design))refuse(404,'This design is no longer available.')
  if(all('item',board.id).has(design))return
  if(all('item',board.id).size>=500)refuse(409,'This board is full. Start another one.')
  keep(board)
  put('item',board.id,design,{at:now()})
 }

 const actions={
  ...briefs.actions,
  ...campaigns.actions,
  like:(context,input)=>react('like',context,input),
  repost:(context,input)=>react('repost',context,input),
  name({actor,directory},input){
   if(directory.person(actor))refuse(409,'Change your name in your designer profile.')
   const name=cleanText(input.name,42,'a display name')
   const key=name.toLowerCase()
   if(key==='stak member'||directory.taken(actor,name)||[...all('name')].some(([owner,n])=>owner!==actor&&n.name.toLowerCase()===key))refuse(409,'This name is taken. Try another.')
   put('name','',actor,{name})
  },
  comment(context,{design,body,to}){
   const {actor,directory}=context
   const d=directory.design(design)||refuse(404,'This design is no longer available.')
   if(!directory.person(actor)&&!all('name').has(actor))refuse(409,'Choose a display name first.')
   const text=cleanText(body,1000,'a comment',true)
   if((text.match(/https?:\/\/|www\./gi)||[]).length>2)refuse(400,'Use two links at most.')
   const target=to&&findComment(context,{design,id:to}).c
   const latest=[...all('comment',design).values()].some(c=>c.owner===actor&&c.body===text&&now()-c.at<600000)
   if(latest)refuse(409,'You already posted this comment.')
   spend('comment',actor)
   const c={id:crypto.randomUUID(),owner:actor,body:text,at:now(),...(target&&{parent:target.parent||target.id,to:target.id})}
   put('comment',design,c.id,c)
   const note={design,comment:c.id}
   if(target)notify(target.owner,actor,'comment:'+c.id,{...note,kind:'reply'})
   if(target?.owner!==d.owner)notify(d.owner,actor,'comment:'+c.id,{...note,kind:'comment'})
   return ()=>({...shape(c,d,context),replies:[],replyCount:0})
  },
  commentEdit(context,input){
   const {d,c}=findComment(context,input)
   if(c.owner!==context.actor)refuse(403,'Only the author can edit this comment.')
   const body=cleanText(input.body,1000,'a comment',true)
   if((body.match(/https?:\/\/|www\./gi)||[]).length>2)refuse(400,'Use two links at most.')
   spend('comment',context.actor)
   const next={...c,body,edited:now()}
   put('comment',d.id,c.id,next)
   return ()=>shape(next,d,context)
  },
  commentDelete(context,input){
   const {d,c}=findComment(context,input)
   if(c.owner!==context.actor)refuse(403,'Only the author can delete this comment.')
   const replies=repliesTo(d.id,c.id).length
   dropComment(d.id,c)
   // The replies stay under a placeholder that keeps nothing the author wrote.
   if(replies)put('comment',d.id,c.id,{id:c.id,owner:'',body:'',at:c.at,gone:true})
   const parent=c.parent&&all('comment',d.id).get(c.parent)
   if(parent?.gone&&repliesTo(d.id,parent.id).length===1)drop('comment',d.id,parent.id)
  },
  commentLike(context,input){
   const {d,c}=findComment(context,input),{actor}=context
   if(c.owner===actor)refuse(403,'You can’t like your own comment.')
   if(typeof input.on!=='boolean')refuse(400,'Unknown choice.')
   spend('react',actor)
   if(input.on)put('commentLike',c.id,actor,{at:now()})
   else drop('commentLike',c.id,actor)
   return ()=>shape(c,d,context)
  },
  report(context,input){
   const {d,c}=findComment(context,input)
   if(c.owner===context.actor)refuse(403,'You can delete your own comment instead.')
   if(!reportReasons.includes(input.reason))refuse(400,'Choose a reason.')
   spend('report',context.actor)
   put('report',c.id,context.actor,{reason:input.reason,design:d.id,at:now()})
  },
  boardCreate(context,input){
   spend('board',context.actor)
   if(boardsOf(context.actor).length>=100)refuse(409,'You have 100 boards. Delete one to add another.')
   const board={id:crypto.randomUUID(),owner:context.actor,name:boardName(context,input.name),public:input.public===true,at:now()}
   if(input.design!==undefined)place(board,context,input.design)
   put('board','',board.id,board)
   return ()=>({id:board.id,...views.me(context)})
  },
  boardEdit(context,input){
   const board=ownBoard(context,input.board)
   if(board.quick)refuse(400,'Saved designs is always private. Make a new board to share.')
   spend('board',context.actor)
   put('board','',board.id,{...board,name:boardName(context,input.name,board.id),public:input.public===true})
   return ()=>views.me(context)
  },
  boardDelete(context,input){
   const board=ownBoard(context,input.board)
   if(board.quick)refuse(400,'Saved designs can’t be deleted.')
   for(const id of all('item',board.id).keys())drop('item',board.id,id)
   drop('board','',board.id)
   return ()=>views.me(context)
  },
  boardSave(context,{board:id,design,on}){
   const board=ownBoard(context,id)
   if(typeof on!=='boolean')refuse(400,'Unknown choice.')
   spend('board',context.actor)
   if(on)place(board,context,design)
   else drop('item',board.id,design)
   return ()=>views.me(context)
  },
  follow(context,{artist,on}){
   const {actor,directory}=context
   if(!designerThere(directory,artist))refuse(404,'This designer is no longer available.')
   if(directory.owner(artist)===actor)refuse(403,'You can’t follow yourself.')
   if(typeof on!=='boolean')refuse(400,'Unknown choice.')
   spend('react',actor)
   if(on&&!all('follow',artist).has(actor))put('follow',artist,actor,{at:now()})
   else if(!on)drop('follow',artist,actor)
   return ()=>views.me(context)
  },
  listCreate(context,input){
   spend('board',context.actor)
   if(listsOf(context.actor).length>=100)refuse(409,'You have 100 shortlists. Delete one to add another.')
   const list={id:crypto.randomUUID(),owner:context.actor,name:listName(context,input.name),at:now()}
   put('talent','',list.id,list)
   if(input.artist!==undefined)enlist(list,context,input.artist)
   return ()=>({id:list.id,...views.me(context)})
  },
  listEdit(context,input){
   const list=ownList(context,input.list)
   if(list.quick)refuse(400,'Saved designers keeps its name. Make a new shortlist instead.')
   spend('board',context.actor)
   put('talent','',list.id,{...list,name:listName(context,input.name,list.id)})
   return ()=>views.me(context)
  },
  listDelete(context,input){
   const list=ownList(context,input.list)
   if(list.quick)refuse(400,'Saved designers can’t be deleted.')
   for(const artist of all('talentItem',list.id).keys())drop('talentItem',list.id,artist)
   drop('talent','',list.id)
   return ()=>views.me(context)
  },
  listSave(context,{list:id,artist,on}){
   const list=ownList(context,id)
   if(typeof on!=='boolean')refuse(400,'Unknown choice.')
   spend('board',context.actor)
   if(on)enlist(list,context,artist)
   else drop('talentItem',list.id,artist)
   return ()=>views.me(context)
  },
  importDesigners(context,{saved=[],following=[]}){
   const list=ownList(context,'quick'),have=new Set(all('talentItem',list.id).keys())
   let first=!!list.fresh,n=0
   const {fresh,...row}=list
   bringDesigners(context,saved,artist=>{
    if(have.has(artist)||have.size>=300)return
    if(first){put('talent','',row.id,row);first=false}
    have.add(artist)
    put('talentItem',row.id,artist,{at:now()+n++})
   })
   bringDesigners(context,following,artist=>{if(!all('follow',artist).has(context.actor))put('follow',artist,context.actor,{at:now()})})
   return ()=>views.me(context)
  },
  // Designs saved in a browser before this person logged in.
  import(context,{designs}){
   if(!Array.isArray(designs)||designs.length>2000)refuse(400,'Nothing to import.')
   const board=ownBoard(context,'quick'),have=all('item',board.id)
   const add=[...new Set(designs)].filter(id=>typeof id==='string'&&context.directory.design(id)&&!have.has(id)).slice(0,500-have.size)
   if(add.length)keep(board)
   add.forEach((id,i)=>put('item',board.id,id,{at:now()+i}))
   return ()=>views.me(context)
  },
  collab(context,input){
   const {actor,directory}=context
   // A request names a design, or only the designer when it starts from a portfolio.
   const d=input.design?directory.design(input.design)||refuse(404,'This design is no longer available.'):null
   const to=d?d.owner:directory.owner(input.artist)
   if(!to&&(d||directory.sample(input.artist)))refuse(409,'This is a sample label, so nobody would receive your request.')
   if(!to||!directory.person(to))refuse(404,'This designer is no longer available.')
   if(to===actor)refuse(403,'You can’t send a request to yourself.')
   const title=cleanText(input.title,100,'a project title')
   if(!collabKinds.includes(input.kind))refuse(400,'Choose a collaboration type.')
   const description=cleanText(input.description,3000,'a project description',true)
   const budget=wholeDollars(input.budget),deadline=futureDay(input.deadline,now()),email=contactEmail(input.email)
   if([...all('collab').values()].some(r=>r.from===actor&&r.to===to&&r.design===(d?.id||null)&&r.status==='pending'))refuse(409,'Your request for this '+(d?'design':'designer')+' is still waiting for an answer.')
   spend('collab',actor)
   const id=crypto.randomUUID()
   put('collab','',id,{id,from:actor,to,design:d?.id||null,designTitle:d?.title||'',title,kind:input.kind,description,budget,deadline,email,status:'pending',at:now()})
   notify(to,actor,'collab:'+id,{kind:'collab',title})
   return ()=>views.collabs(context)
  },
  collabAnswer(context,{id,status}){
   const r=all('collab').get(id),{actor}=context
   if(!r||(r.from!==actor&&r.to!==actor))refuse(404,'This request is no longer available.')
   if(!(status==='withdrawn'?r.from===actor:['accepted','declined'].includes(status)&&r.to===actor))refuse(403,'You can’t change this request.')
   if(r.status!=='pending')refuse(409,'This request was already '+r.status+'.')
   put('collab','',id,{...r,status,updated:now()})
   if(status==='withdrawn')unnotify(r.to,'collab:'+id)
   else notify(r.from,actor,'answer:'+id,{kind:'answer',title:r.title,accepted:status==='accepted'})
   return ()=>views.collabs(context)
  },
  read(context,{id}){
   for(const [key,n] of all('notice',context.actor))if(!n.read&&(id===undefined||key===id))put('notice',context.actor,key,{...n,read:true})
   return ()=>({unread:views.me(context).unread})
  }
 }
 const personal=['notices','collabs','analytics','briefApplicants','briefStudio','briefPrefs','campaignSources']
 // Takes the text away and leaves a placeholder, so replies keep their place.
 function strike(design,c){
  dropComment(design,c)
  put('comment',design,c.id,{id:c.id,owner:'',body:'',at:c.at,gone:true,...(c.parent&&{parent:c.parent,to:c.to})})
 }
 function change(run){
  pending=[]
  const result=run()
  commit()
  return result
 }
 return {
  load,
  read(view,context,params={}){
   if(!Object.hasOwn(views,view))refuse(404,'Unknown view.')
   if(personal.includes(view)&&!context.signedIn)refuse(401,'Log in first.')
   if(['me','notices'].includes(view)){
    pending=[]
    briefs.due(context)
    commit()
   }
   return views[view](context,params)
  },
  act(action,context,input={}){
   if(!Object.hasOwn(actions,action))refuse(400,'Unknown action.')
   if(!context.signedIn&&!['briefView','campaignSignal'].includes(action))refuse(401,'Log in first.')
   pending=[]
   const answer=actions[action](context,input)
   commit()
   return answer?answer():{}
  },
  // A design that its owner removes takes its likes, comments and saves along. Requests stay with both people.
  forget(design){
   pending=[]
   for(const c of all('comment',design).values())dropComment(design,c)
   for(const table of ['like','repost'])for(const who of all(table,design).keys())drop(table,design,who)
   for(const [board,items] of tables.item||[])if(items.has(design))drop('item',board,design)
   for(const [to,box] of tables.notice||[])for(const [key,n] of box)if(n.design===design)drop('notice',to,key)
   campaigns.forget(design)
   commit()
  },
  // Someone who deletes their account takes everything they did along. Their designs are removed first, with forget.
  erase:(owner,artist)=>change(()=>{
   const comments=[...tables.comment||[]].flatMap(([design,list])=>[...list.values()].filter(c=>c.owner===owner).map(c=>({design,c})))
   const reports=[...tables.report||[]].filter(([,people])=>people.has(owner)).map(([id,people])=>[id,people.get(owner)])
   const sent=[...all('collab').values()].filter(r=>r.to===owner&&r.from!==owner)
   for(const b of boardsOf(owner))for(const id of all('item',b.id).keys())drop('item',b.id,id)
   for(const l of listsOf(owner))for(const id of all('talentItem',l.id).keys())drop('talentItem',l.id,id)
   // Any table that names this person, as the key of a group or a row or as its author.
   for(const [table,groups] of Object.entries(tables))for(const [group,people] of groups)for(const [key,row] of people)
    if([group,key,row.owner,row.by,row.from].includes(owner)||artist&&(table==='follow'&&group===artist||table==='talentItem'&&key===artist))drop(table,group,key)
   // From here on rows are written again, so this has to follow the sweep.
   for(const [id,report] of reports)put('report',id,crypto.randomUUID(),report)
   const mine=new Set(comments.map(({c})=>c.id))
   for(const {design,c} of comments){
    const others=id=>[...all('comment',design).values()].some(r=>r.parent===id&&!r.gone&&!mine.has(r.id))
    // Replies by other people stay under a placeholder that keeps nothing this person wrote.
    if(!c.parent&&others(c.id))strike(design,c)
    else dropComment(design,c)
    if(c.parent&&all('comment',design).get(c.parent)?.gone&&!others(c.parent))drop('comment',design,c.parent)
   }
   // Requests other people wrote stay theirs, but nobody is left to answer them.
   for(const r of sent){
    const open=['pending','accepted'].includes(r.status)
    put('collab','',r.id,{...r,to:'',status:open?'closed':r.status,updated:now()})
    if(open)notify(r.from,'','left:'+r.id,{kind:'left',title:r.title})
   }
   briefs.leave(owner)
   campaigns.leave(owner)
  }),
  // Every comment with its author, for the admin area.
  comments(){
   return [...tables.comment||[]].flatMap(([design,list])=>[...list.values()].filter(c=>!c.gone).map(c=>({id:c.id,design,owner:c.owner,name:all('name').get(c.owner)?.name||'',body:c.body,at:c.at}))).sort((a,b)=>b.at-a.at)
  },
  // Followers and saves per designer. Each person counts once, and suspended people don't count.
  talentCounts(){
   const people=new Map(),count=pairs=>new Map([...pairs].map(([artist,who])=>[artist,who.size]))
   for(const l of all('talent').values())if(!blocked(l.owner))for(const artist of all('talentItem',l.id).keys()){
    if(!people.has(artist))people.set(artist,new Set())
    people.get(artist).add(l.owner)
   }
   return {saves:count(people),followers:count([...tables.follow||[]].map(([artist,by])=>[artist,new Set([...by.keys()].filter(who=>!blocked(who)))]))}
  },
  // Briefs and applications for the admin area, the sitemap and uploads.
  briefs:briefs.list,
  openBriefs:briefs.open,
  campaigns:campaigns.list,
  liveCampaigns:campaigns.live,
  removeCampaign:id=>change(()=>campaigns.list().some(c=>c.id===id)?campaigns.dropCampaign(id):refuse(404,'This campaign is no longer available.')),
  briefApplications:briefs.applications,
  removeBrief:id=>change(()=>briefs.row(id)?briefs.dropBrief(id):refuse(404,'This brief is no longer available.')),
  removeApplication:id=>change(()=>briefs.dropApplication(id)),
  featureBrief:(id,on)=>change(()=>briefs.feature(id,on)),
  addBriefFile:(owner,name)=>change(()=>briefs.addFile(owner,name)),
  briefFilesOf:briefs.filesOf,
  briefFileOpen:briefs.fileOpen,
  dropUnusedFiles:age=>change(()=>briefs.dropUnused(age)),
  removeComment(id){
   pending=[]
   for(const [design,list] of tables.comment||[]){
    const c=list.get(id)
    if(!c||c.gone)continue
    strike(design,c)
    return commit()
   }
   refuse(404,'This comment is no longer available.')
  },
  // Open reports for moderate.mjs and the admin area.
  reports(){
   return [...tables.report||[]].map(([id,people])=>{
    const reports=[...people.values()],c=all('comment',reports[0].design).get(id)
    return c&&!c.gone?{id,design:reports[0].design,owner:c.owner,body:c.body,at:Math.max(...reports.map(r=>r.at)),reasons:reports.map(r=>r.reason)}:null
   }).filter(Boolean)
  },
  moderate(id,remove){
   pending=[]
   const [first]=all('report',id).values()
   const c=first&&all('comment',first.design).get(id)
   if(!c)refuse(404,'No open report has this id.')
   if(remove)strike(first.design,c)
   else for(const who of all('report',id).keys())drop('report',id,who)
   commit()
  }
 }
}
globalThis.socialTools={socialStore,collabKinds,reportReasons}
