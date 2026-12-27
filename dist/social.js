// Likes, reposts and the bar on design pages. discussion.js, boards.js and requests.js hold the larger pieces.
let mySocial={signedIn:false,name:null,boards:[],lists:[],following:[],briefs:[],unread:0}
const glyphs={
 heart:'M12 20.5L4 12.6A5.2 5.2 0 0 1 12 6A5.2 5.2 0 0 1 20 12.6Z',
 repost:'M17 2L21 6L17 10M3 12V6H21M7 22L3 18L7 14M21 12V18H3',
 comment:'M3 4H21V17H12L7 21.5V17H3Z',
 board:'M5 2H19V22L12 17L5 22Z',
 lock:'M5 11H19V21H5ZM8 11V7A4 4 0 0 1 16 7V11',
 globe:'M12 2A10 10 0 0 1 12 22A10 10 0 0 1 12 2ZM2 12H22M12 2Q18 12 12 22Q6 12 12 2',
 close:'M5 5L19 19M5 19L19 5',plus:'M12 4V20M4 12H20',check:'M4 12L10 18L20 6',
 go:'M5 12H19M13 6L19 12L13 18'
}
const glyph=name=>icon(glyphs[name]).replace('<svg','<svg aria-hidden="true"')
const compact=new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1})
const plural=(n,word)=>n+' '+word+(n===1?'':'s')
// The prototype's label also owns the sample designs under its name.
const ownDesign=d=>!!d.mine||prototypeMode&&designerView&&d.artist===demoProfile.artist
const everyDesign=()=>[...posts,...samples]
const designById=id=>everyDesign().find(d=>d.id===id)

async function socialRead(view,params={}){
 if(prototypeMode)return demoSocial.read(view,params)
 const res=await fetch('/api/social?'+new URLSearchParams({view,...params}))
 if(!res.ok)throw Object.assign(Error(await res.text()),{status:res.status})
 return res.json()
}
async function socialAct(action,input={}){
 if(prototypeMode)return demoSocial.act(action,input)
 let res
 try{res=await fetch('/api/social',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...input})})}
 catch{throw Error('You seem to be offline. Nothing was saved.')}
 if(!res.ok)throw Object.assign(Error(await res.text()),{status:res.status})
 return res.json()
}
let toastTimer
// "act" is an optional [label, function] for a button next to the text.
function toast(text,act){
 const box=$('toast')
 box.textContent=text
 if(act){
  const button=document.createElement('button')
  button.textContent=act[0]
  button.onclick=()=>{box.hidden=true;box.hidePopover?.();act[1]()}
  box.append(button)
 }
 box.hidden=false
 // A modal dialog sits above the page, so the message has to join that layer.
 if(box.showPopover){box.hidePopover();box.showPopover()}
 clearTimeout(toastTimer)
 toastTimer=setTimeout(()=>{box.hidden=true;if(box.showPopover)box.hidePopover()},act?7000:4200)
}
function setSocial(next){
 mySocial={...mySocial,...next}
 paintAdminLink()
 saved.clear()
 const local=mySocial.signedIn&&!prototypeMode?[]:JSON.parse(preferences.stakSaved||'[]')
 for(const id of [...local,...mySocial.boards.flatMap(b=>b.designs)])saved.add(id)
 setPeople()
 paintBell()
}
// Designs saved in this browser before logging in move to the account. The browser copy goes only once the server has them.
async function importSaves(){
 if(prototypeMode||!mySocial.signedIn)return
 const local=JSON.parse(preferences.stakSaved||'[]')
 if(!local.length)return
 const me=await socialAct('import',{designs:local}).catch(()=>null)
 if(!me)return
 preferences.stakSavedBackup=JSON.stringify(local)
 delete preferences.stakSaved
 setSocial(me)
 if(['saved','explore'].includes(routeKey().split('/')[0]))render()
}
// Returns true, and opens the login box, when an action needs an account.
function needsLogin(reason,after){
 if(mySocial.signedIn)return false
 if(!prototypeMode&&!account.enabled)toast('Connect to the STAK server to do this.')
 else openAccount(false,{reason,after})
 return true
}
function avatar(by){
 const face=portrait(by)
 return by.artist?`<a href="#artist/${by.artist}" tabindex="-1" aria-hidden="true">${face}</a>`:face
}
function ago(at){
 const s=Math.max(0,(Date.now()-at)/1000)
 for(const [span,unit] of [[86400,'d'],[3600,'h'],[60,'m']])if(s>=span){
  if(unit==='d'&&s>30*86400)return new Date(at).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})
  return Math.floor(s/span)+unit+' ago'
 }
 return 'Just now'
}
const when=at=>`<time datetime="${new Date(at).toISOString()}" title="${esc(new Date(at).toLocaleString())}">${ago(at)}</time>`

function socialBar(d){
 const button=(kind,shape,label,count=true)=>`<button data-social="${kind}" class="act" aria-label="${label}" title="${label}">${glyph(shape)}<span class="${count?'count">–':'word">Save'}</span></button>`
 return `<div class="socialBar" id="socialBar" role="group" aria-label="React to this design"><div class="acts">
 ${button('like','heart','Like')}${button('repost','repost','Repost')}${button('comments','comment','Comments')}${button('board','board','Save to moodboard',false)}</div>
 ${ownDesign(d)?`<a class="collabCta" href="#studio/requests">Collaboration requests ${glyph('go')}</a>`:`${sampleNote(d)}<button class="collabCta" id="requestCollab">Request collaboration ${glyph('go')}</button>`}</div>`
}
let refreshBar=()=>{}
function mountSocial(d){
 const bar=$('socialBar')
 const at=kind=>bar.querySelector('[data-social='+kind+']')
 let state={likes:0,reposts:0,comments:0,liked:false,reposted:false,mine:ownDesign(d)},ready=false
 const busy={}
 const count=(button,n)=>{button.querySelector('.count').textContent=compact.format(n)}
 function paint(){
  for(const [kind,on,n,word] of [['like',state.liked,state.likes,'like'],['repost',state.reposted,state.reposts,'repost']]){
   const button=at(kind)
   count(button,n)
   button.disabled=state.mine
   button.setAttribute('aria-pressed',String(on))
   const label=word[0].toUpperCase()+word.slice(1)+', '+plural(n,word)
   button.setAttribute('aria-label',label)
   button.title=state.mine?plural(n,word)+' on your design':on?'Undo '+word:label
  }
  count(at('comments'),state.comments)
  at('comments').setAttribute('aria-label','Comments, '+state.comments)
  const kept=mySocial.boards.some(b=>b.designs.includes(d.id))||saved.has(d.id)
  at('board').classList.toggle('kept',kept)
  at('board').querySelector('.word').textContent=kept?'Saved':'Save'
  at('board').title=kept?'Saved. Change boards':'Save to moodboard'
  at('board').setAttribute('aria-label',at('board').title)
 }
 // Fast clicks only change what is wanted. One request runs at a time until the server agrees.
 async function settle(kind){
  if(busy[kind])return
  busy[kind]=true
  const on=kind==='like'?'liked':'reposted',n=kind+'s'
  let known=!state[on]
  try{
   while(state[on]!==known){
    const want=state[on],next=await socialAct(kind,{design:d.id,on:want})
    known=want
    // Only this count: another button may still be on its way.
    if(state[on]===want)state[n]=next[n]
   }
  }catch(err){
   if(state[on]!==known){state[on]=known;state[n]=Math.max(0,state[n]+(known?1:-1))}
   toast(err.message)
  }finally{busy[kind]=false;if(bar.isConnected)paint()}
 }
 function flip(kind){
  if(!ready||state.mine)return
  if(needsLogin('to '+kind+' this design',()=>{const next=$('socialBar');if(next)next.querySelector('[data-social='+kind+']').focus()}))return
  const on=kind==='like'?'liked':'reposted',n=kind+'s'
  state[on]=!state[on]
  state[n]=Math.max(0,state[n]+(state[on]?1:-1))
  paint()
  const button=at(kind)
  button.classList.remove('pop')
  if(state[on]){void button.offsetWidth;button.classList.add('pop')}
  if(kind==='repost'&&state[on])toast(me?'Reposted to your profile. '+d.name+' keeps the credit.':'Reposted. Create a designer profile to show your reposts there.')
  settle(kind)
 }
 at('like').onclick=()=>flip('like')
 at('repost').onclick=()=>flip('repost')
 at('comments').onclick=()=>{
  const title=$('discussionTitle')
  title.focus({preventScroll:true})
  siteDepth.go($('discussion'))
 }
 at('board').onclick=()=>openBoards(d)
 if($('requestCollab'))$('requestCollab').onclick=()=>openCollab(d,d)
 refreshBar=async counts=>{
  if(!bar.isConnected)return
  if(counts){Object.assign(state,counts);return paint()}
  try{
   const next=await socialRead('design',{id:d.id})
   if(!busy.like&&!busy.repost&&bar.isConnected){state=next;ready=true;paint()}
  }catch{if(!ready)bar.querySelectorAll('.count').forEach(el=>{el.textContent='–';el.title='Counts unavailable'})}
 }
 paint()
 bar.querySelectorAll('.count').forEach(el=>{el.textContent='–'})
 return refreshBar()
}

// Reposts on designer profiles. A repost is only a link to the original page.
const repostCards=list=>list.map(r=>designById(r.design)).filter(Boolean).map(d=>`<article data-post="${d.id}">${coverLink(d)}<span class="repostTag">${glyph('repost')}Repost</span><strong><a href="#design/${d.id}">${esc(d.title)}</a></strong><p>Designed by</p>${by(d)}</article>`).join('')
async function showReposts(root,artist){
 root.innerHTML='<p role="status">Loading reposts…</p>'
 try{
  const list=await socialRead('reposts',{artist})
  root.innerHTML=repostCards(list)||'<p>No reposts yet. Designs that this label shares from other designers appear here.</p>'
  root.querySelectorAll('article').forEach(el=>observer.observe(el))
  if(!prototypeMode)updatePage()
 }catch{root.innerHTML='<p>Reposts did not load. Please refresh.</p>'}
}
let profileTab='designs'
function profileTabs(artist){
 $('heading').insertAdjacentHTML('beforeend',`<div class="shopNav row profileTabs"><button aria-pressed="${profileTab==='designs'}">Designs</button><button aria-pressed="${profileTab==='reposts'}">Reposts</button></div>`)
 const tabs=$('heading').querySelectorAll('.profileTabs button')
 tabs.forEach((b,i)=>b.onclick=()=>{
  profileTab=i?'reposts':'designs'
  render()
  $('heading').querySelectorAll('.profileTabs button')[i].focus({preventScroll:true})
 })
 if(profileTab!=='reposts')return
 for(const el of document.querySelectorAll('.tools,#more,#browseBar'))el.hidden=true
 observer.disconnect()
 showReposts($('grid'),artist)
}

// Notifications
const bell=document.getElementById('bell'),notices=document.getElementById('notices')
function paintBell(){
 const n=mySocial.unread
 bell.querySelector('b').textContent=n>99?'99+':n||''
 bell.setAttribute('aria-label',n?'Notifications, '+n+' unread':'Notifications')
}
const noticeText={
 like:()=>'liked',repost:()=>'reposted',comment:()=>'commented on',reply:()=>'replied to you on',collab:()=>'wants to collaborate:',
 left:()=>'The designer closed their account, so this request is closed:',briefLeft:()=>'The brand closed its account, so this brief is gone:',briefQuit:()=>'A designer closed their account and left your brief:',
 answer:n=>n.accepted?'accepted your request:':'declined your request:',
 briefReply:n=>n.count>1?'and '+(n.count-1)+' more applied to your brief:':'applied to your brief:',briefSent:()=>'received your application:',
 briefBack:n=>n.count>1?'and '+(n.count-1)+' more withdrew from your brief:':'withdrew from your brief:',briefShort:()=>'put you on the shortlist:',briefYes:()=>'accepted your application:',briefNo:()=>'declined your application:',
 briefOver:()=>'stopped taking applications:',briefTalk:n=>n.count>1?'sent you '+n.count+' messages about':'wrote to you about',briefAnswered:n=>n.count>1?'sent '+n.count+' messages about your brief:':'answered about your brief:',
 briefInvite:()=>'invited you to apply:',briefPass:n=>n.count>1?'and '+(n.count-1)+' more declined your invitation:':'declined your invitation:',briefChange:n=>'changed the '+(n.detail||'details')+' of',
 briefSoon:()=>'closes a brief you saved soon:',briefPast:()=>'Applications have closed for your brief:',briefEnds:()=>'Applications close soon for your brief:',briefMatch:n=>n.count>1?n.count+' new briefs fit your profile. The first one:':'A new brief fits your profile:',
 campaignAsk:()=>'says you drew a print in',campaignYes:()=>'confirmed the credit in',campaignNo:()=>'said they did not draw the print in',campaignLive:()=>'Your campaign is live:',campaignBack:()=>'STAK asked for a change to your campaign:'
}
const noticeGlyph={like:'heart',repost:'repost',comment:'comment',reply:'comment',collab:'go',answer:'check',left:'close',briefLeft:'close',briefQuit:'close',briefReply:'go',briefSent:'check',briefBack:'close',briefShort:'board',briefYes:'check',briefNo:'close',briefOver:'lock',briefTalk:'comment',briefAnswered:'comment',briefInvite:'go',briefPass:'close',briefChange:'repost',briefSoon:'board',briefPast:'lock',briefEnds:'board',briefMatch:'go',campaignAsk:'go',campaignYes:'check',campaignNo:'close',campaignLive:'check',campaignBack:'repost'}
// Where a notification leads. News about an application opens that application.
function noticeLink(n){
 if(['collab','answer','left'].includes(n.kind))return '#studio/requests'
 if(n.kind.startsWith('campaign'))return n.campaign?'#campaign/'+n.campaign:'#campaigns'
 if(!n.kind.startsWith('brief'))return '#design/'+n.design
 if(!n.brief)return n.kind==='briefMatch'?'#briefs?tab=foryou':'#briefs?tab=applied'
 if(['briefReply','briefBack','briefQuit','briefAnswered','briefPass'].includes(n.kind))return '#applicants/'+n.brief
 return '#brief/'+n.brief+(['briefSent','briefShort','briefYes','briefNo','briefTalk','briefOver'].includes(n.kind)?'?application':'')
}
const noticeInvite=n=>n.invite?`<span class="noticeInvite"><b>${esc(n.invite.brand)}</b><span>${n.invite.budget} · ${n.invite.open?'apply by '+calendarDay(n.invite.deadline):'closed'}</span>${n.invite.message?`<q>${esc(n.invite.message)}</q>`:''}</span>`:''
let noticeRows=[],jumpTo=null
function paintNotices(state){
 const unread=noticeRows.some(n=>!n.read)
 notices.innerHTML=`<div class="split row"><h2 id="noticesTitle">Notifications</h2><button class="iconOnly" id="closeNotices" aria-label="Close notifications">${glyph('close')}</button></div>
 ${unread?'<button class="textAct" id="readAll">Mark all as read</button>':''}
 <ul>${noticeRows.map((n,i)=>`<li class="${n.read?'':'unread'}"><a data-notice="${i}" href="${noticeLink(n)}">
 <span class="noticeIcon">${glyph(n.kind==='answer'&&!n.accepted?'close':noticeGlyph[n.kind])}</span>
 <span>${n.by?`<strong>${esc(n.by.name)}</strong> `:''}${noticeText[n.kind](n)} <em>${esc(n.title)}</em>${n.excerpt?`<q>${esc(n.excerpt)}</q>`:''}${noticeInvite(n)}${when(n.at)}${n.read?'':'<span class="srOnly">Unread</span>'}</span></a>
 ${n.invite?.waiting?`<div class="noticeActs"><a class="mini" data-notice="${i}" href="${noticeLink(n)}">View Brief</a><button class="mini" data-dismiss="${i}">Dismiss</button></div>`:''}
 ${n.read?'':`<button class="iconOnly" data-read="${i}" aria-label="Mark as read" title="Mark as read">${glyph('check')}</button>`}</li>`).join('')}</ul>
 ${state?`<p role="status">${state}</p>`:noticeRows.length?'':'<p class="quiet">Nothing yet. Likes, reposts, comments, collaboration requests and news about briefs and campaigns show up here.</p>'}`
}
async function markRead(i){
 const rows=i===undefined?noticeRows.filter(n=>!n.read):[noticeRows[i]].filter(n=>!n.read)
 if(!rows.length)return
 const before=mySocial.unread
 rows.forEach(n=>{n.read=true})
 mySocial.unread=Math.max(0,before-rows.length)
 paintBell()
 try{Object.assign(mySocial,await socialAct('read',i===undefined?{}:{id:noticeRows[i].id}))}
 catch(err){rows.forEach(n=>{n.read=false});mySocial.unread=before;toast(err.message)}
 paintBell()
}
bell.onclick=async()=>{
 if(notices.matches(':popover-open'))return notices.hidePopover()
 if(needsLogin('to see your notifications',()=>bell.click()))return
 const box=bell.getBoundingClientRect()
 notices.style.setProperty('--top',Math.max(8,box.bottom+10)+'px')
 notices.style.setProperty('--right',Math.max(8,document.documentElement.clientWidth-box.right)+'px')
 noticeRows=[]
 paintNotices('Loading…')
 notices.showPopover()
 $('closeNotices').focus()
 try{
  noticeRows=await socialRead('notices')
  mySocial.unread=noticeRows.filter(n=>!n.read).length
  paintNotices();paintBell()
  $('closeNotices').focus()
 }catch{paintNotices('Notifications did not load. Please try again.')}
}
// A press on the bell closes an open panel before the click arrives. Without this the click would open it again.
bell.onpointerdown=e=>{if(notices.matches(':popover-open')){e.preventDefault();bell.addEventListener('click',ev=>{ev.stopImmediatePropagation();notices.hidePopover()},{once:true,capture:true})}}
notices.addEventListener('toggle',e=>bell.setAttribute('aria-expanded',String(e.newState==='open')))
notices.onclick=async e=>{
 if(e.target.closest('#closeNotices')){notices.hidePopover();return bell.focus()}
 if(e.target.closest('#readAll')){const done=markRead();paintNotices();$('closeNotices').focus();await done;return paintNotices()}
 const one=e.target.closest('[data-read]')
 if(one){const done=markRead(Number(one.dataset.read));paintNotices();$('closeNotices').focus();await done;return paintNotices()}
 const gone=e.target.closest('[data-dismiss]')
 if(gone){
  const n=noticeRows[gone.dataset.dismiss]
  try{await socialAct('briefInviteAnswer',{id:n.brief,answer:'dismissed'})}catch(err){return toast(err.message)}
  if(!n.read)mySocial.unread=Math.max(0,mySocial.unread-1)
  noticeRows.splice(noticeRows.indexOf(n),1)
  paintNotices();paintBell();$('closeNotices').focus()
  return toast('Dismissed. The invitation stays on the page of the brief.')
 }
 const link=e.target.closest('[data-notice]')
 if(!link)return
 const n=noticeRows[link.dataset.notice]
 markRead(Number(link.dataset.notice))
 notices.hidePopover()
 if(n.kind.startsWith('brief'))hub.stale()
 jumpTo=n.comment?{design:n.design,comment:n.comment}:null
 // Already on that page, so no route change will follow.
 if(routeKey()===link.hash.slice(1).split('?')[0]&&!prototypeMode||location.hash===link.hash){e.preventDefault();route()}
}
async function heartbeat(){
 if(document.hidden||prototypeMode||!online)return
 refreshBar()
 if(!mySocial.signedIn)return
 try{
  const {unread}=await socialRead('me')
  if(!notices.matches(':popover-open')){mySocial.unread=unread;paintBell()}
 }catch{}
}
setInterval(heartbeat,45000)
document.addEventListener('visibilitychange',heartbeat)

// Dialogs that become bottom sheets on phones.
function openSheet(title,body){
 modal.innerHTML=`<div class="sheet"><div class="split row sheetTop"><h2 id="sheetTitle">${title}</h2><button type="button" class="iconOnly" id="closeSheet" aria-label="Close">${glyph('close')}</button></div>${body}</div>`
 modal.setAttribute('aria-labelledby','sheetTitle')
 $('closeSheet').onclick=()=>modal.close()
 if(!modal.open)modal.showModal()
}
const nameField=()=>me||mySocial.name?'':'<label>Your display name<input name="displayName" maxlength="42" required autocomplete="nickname"></label>'
async function saveName(form){
 const field=form.elements.displayName
 if(!field||mySocial.name)return
 await socialAct('name',{name:field.value})
 mySocial.name=field.value.trim()
}
