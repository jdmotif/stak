// Briefs: the opportunities page with its cards, tabs, search and filters.
// brief-core.js holds the rules. The address of the page holds the tab and the filters, so a link or the Back button brings them back.
const mailLink=email=>`<a href="mailto:${esc(encodeURIComponent(email).replace('%40','@'))}">${esc(email)}</a>`
const inputToday=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
// Uploaded pictures have a smaller copy on the server.
const briefPicture=(src,small=true)=>small&&src.startsWith('/brief-images/')?src+'?w=720':src
const shareGlyph=()=>icon('M8 12H4V21H20V12H16M12 15V3M7 8L12 3L17 8').replace('<svg','<svg aria-hidden="true"')
// Without a picture the cover is set in type: what kind of work, the title, and the outline of the garment.
function typeCover(b){
 const garment=categories.indexOf({Sweatshirts:'Hoodies',Sportswear:'T-Shirts','Full collection':'Tracksuits'}[b.garments[0]]||b.garments[0]),look=[...b.id].reduce((n,c)=>n+c.charCodeAt(0),0)%3,long=[...b.title].length
 return `<span class="typeCover look${look} ${long>48?'long':long<20?'short':''}" aria-hidden="true"><i>${icon(garments[garment>0?garment:0])}</i><span>${esc(b.kind)}</span><b>${esc(b.title)}</b><em>${esc(b.styles.slice(0,2).join(' / ')||b.brand)}</em></span>`
}
const briefCover=(b,{lazy=true,small=true}={})=>b.cover?`<img ${lazy?'loading="lazy"':'fetchpriority="high"'} decoding="async" src="${esc(briefPicture(b.cover,small))}" alt="Cover of ${esc(b.title)} by ${esc(b.brand)}">`:typeCover(b)
const brandMark=b=>b.logo?`<span class="brandMark"><img loading="lazy" src="${esc(briefPicture(b.logo))}" alt=""></span>`:`<b class="face" aria-hidden="true">${esc([...b.brand][0]||'?')}</b>`
const verifiedBrand=b=>b.verified?`<span class="verified" title="Verified by STAK">${glyph('check')}<span class="srOnly">Verified by STAK</span></span>`:''
const briefState=b=>`<span class="briefState ${b.status}">${briefRules.statusNames[b.status]}</span>`
const exampleMark=b=>b.example?'<span class="sampleMark">Example brief</span>':''
const briefLink=b=>'#brief/'+(b.slug||b.id)
const saveBriefButton=(b,words=false)=>b.mine||b.status==='draft'?'':`<button class="${words?'outline':'briefIcon'}" data-brief-save="${b.id}" aria-pressed="${!!b.saved}">${bookmark}<span class="${words?'':'srOnly'}">${b.saved?'Saved':'Save brief'}</span></button>`
const shareBriefButton=(b,words=false)=>`<button class="${words?'outline':'briefIcon'}" data-brief-share="${esc(b.slug)}" data-title="${esc(b.title)}">${shareGlyph()}<span class="${words?'':'srOnly'}">Share${words?'':' brief'}</span></button>`
// What someone can do next with a brief, depending on who they are.
function applyButton(b,kind='outline'){
 if(b.mine)return `<a class="${kind}" href="#applicants/${b.id}">Applicants${b.applications?' ('+b.applications+')':''}</a>`
 if(b.applied)return `<a class="${kind}" href="${briefLink(b)}">You applied ${glyph('check')}</a>`
 return b.open?`<button class="${kind}" data-brief-apply="${b.id}">Apply Now ${glyph('go')}</button>`:''
}
const briefDates=b=>b.open?`<b title="Apply by ${calendarDay(b.deadline)}">${esc(briefRules.timeLeft(b))}</b>`:b.status==='expired'?'Closed '+calendarDay(b.deadline):b.deadline?calendarDay(b.deadline):'Not set'
function briefCard(b,at=0){
 const tags=[...new Set([...b.styles.slice(0,3),...b.garments.slice(0,2)])]
 return `<article class="briefCard" data-brief-id="${b.id}" style="--turn:${Math.min(at,8)}">
 <div class="briefArt"><a class="briefMain" href="${briefLink(b)}" tabindex="-1" ${b.cover?'':'aria-hidden="true"'}>${briefCover(b)}</a>${briefState(b)}<div class="briefTools">${shareBriefButton(b)}${saveBriefButton(b)}</div></div>
 <div class="briefBrand">${brandMark(b)}<div><strong>${esc(b.brand)}${verifiedBrand(b)}</strong><p>${[esc(briefRules.place(b)),when(b.at)].filter(Boolean).join(' · ')}</p></div></div>
 <h3><a href="${briefLink(b)}">${esc(b.title)}</a></h3>
 <p class="briefTeaser">${esc(b.description)}</p>
 ${b.reasons?.length?`<p class="briefWhy">${glyph('check')}${b.reasons.map(esc).join('. ')}</p>`:''}
 <p class="talentTags">${tags.map(t=>`<span>${esc(t)}</span>`).join('')}</p>
 <dl class="briefFacts"><div><dt>Budget</dt><dd>${briefRules.budgetText(b)}${b.negotiable?'<small>Negotiable</small>':''}</dd></div><div><dt>Apply by</dt><dd>${briefDates(b)}</dd></div>
 <div><dt>Project</dt><dd>${esc(b.kind)}</dd></div><div><dt>Delivery</dt><dd>${b.delivery?calendarDay(b.delivery):'To be agreed'}</dd></div></dl>
 <p class="briefNote">${exampleMark(b)}${b.applications?`<span>${plural(b.applications,'application')}</span>`:''}</p>
 <div class="talentActs"><a class="talentOpen" href="${briefLink(b)}" aria-label="View brief ${esc(b.title)}">View Brief</a>${applyButton(b)}</div></article>`
}
// The same press works on every card, list and page.
document.addEventListener('click',async e=>{
 const at=mark=>e.target.closest('['+mark+']'),save=at('data-brief-save'),share=at('data-brief-share'),apply=at('data-brief-apply'),invite=at('data-brief-invite')
 if(share)shareBrief(share.dataset.briefShare,share.dataset.title)
 else if(apply)openApply(apply.dataset.briefApply)
 else if(invite)openInvite(invite.dataset.briefInvite)
 else if(save)saveBrief(save.dataset.briefSave,save.getAttribute('aria-pressed')!=='true')
})
const paintSaved=(id,on)=>document.querySelectorAll('[data-brief-save="'+id+'"]').forEach(b=>{
 b.setAttribute('aria-pressed',String(on))
 b.querySelector('span').textContent=on?'Saved':'Save brief'
})
async function saveBrief(id,on){
 if(needsLogin('to save this brief',()=>saveBrief(id,true)))return
 paintSaved(id,on)
 try{
  await socialAct('briefSave',{id,on})
  hub.stale()
  toast(on?'Saved. Only you can see your saved briefs.':'Removed from your saved briefs.',on?['See saved',()=>{location.hash='briefs?tab=saved'}]:['Undo',()=>saveBrief(id,true)])
 }catch(err){paintSaved(id,!on);toast(err.message)}
}
const briefAddress=slug=>prototypeMode?location.href.split('#')[0]+'#brief/'+slug:siteOrigin()+'/briefs/'+slug
async function shareBrief(slug,title){
 const url=briefAddress(slug)
 // Phones open their own share menu. Elsewhere the link is copied.
 if(matchMedia('(pointer:coarse)').matches&&navigator.share){
  try{return await navigator.share({title:title+' | STAK',url})}
  catch(err){if(err.name==='AbortError')return}
 }
 try{await navigator.clipboard.writeText(url);toast('Link copied.')}
 catch{prompt('Link to this brief',url)}
}

const hub=(()=>{
 const R=briefRules,narrow=matchMedia('(max-width:960px)')
 let state=R.blank(),data=null,items=[],kept=null,asked=0,panelOpen=false,typing,restoring=0
 const root=()=>document.querySelector('.hub')
 const search=()=>prototypeMode?(location.hash.split('?')[1]||''):location.search
 const personal=()=>['saved','applied','mine'].includes(state.tab)
 const keyOf=()=>R.write(state)+'|'+(prototypeMode?designerView:mySocial.signedIn)
 function keepAddress(){
  const query=R.write(state)
  history.replaceState(history.state,'',prototypeMode?'#briefs'+query:'/briefs'+query)
 }
 function shell(){
  $('heading').innerHTML=`<section class="hub"><div class="findHead hubHead"><div class="hubArt" aria-hidden="true"><img src="/scene-4.webp" alt=""></div>
  <div class="findTitle"><h1>Opportunities<br>for creatives.</h1><p>Discover paid projects, collaborate with clothing brands and bring your next creative idea to life.</p></div>
  <div class="findSide"><dl class="findFacts"></dl><button class="primary" data-brief>Post a Brief ${glyph('go')}</button></div>
  <form class="findSearch" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input id="hubQuery" type="search" maxlength="100" placeholder="Search projects, brands, styles or apparel types..." aria-label="Search projects, brands, styles or apparel types" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" id="hubClear" aria-label="Clear search" hidden>${glyph('close')}</button></form></div>
  ${prototypeMode?'<p class="hubDemo"><span class="sampleMark">Example briefs</span> These brands and projects are fictional and show how briefs work. Everything you do here stays in this preview.</p>':''}
  <div class="findTabs"><div role="group" aria-label="Briefs">${Object.entries(R.tabs).map(([key,name])=>`<button data-tab="${key}">${name}<b></b></button>`).join('')}</div></div>
  <div class="findBar"><button id="hubFilters" aria-expanded="false" aria-controls="hubPanel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h6m4 0h10M2 17h10m4 0h6"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="17" r="2"/></svg><span></span></button>
  <div class="findQuick" role="group" aria-label="Creative style"></div>
  <select id="hubSort" aria-label="Sort briefs">${Object.entries(R.sorts).map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select></div>
  <div class="findBody"><aside id="hubPanel" aria-label="Filters" hidden></aside><div class="findResults"><div class="hubNote"></div><div class="hubTop"></div>
  <div class="findStatus"><p id="hubTotal" role="status"></p><div class="findChips"></div></div><div class="hubList"></div><div class="findMore"></div></div></div></section>`
  const el=root(),field=$('hubQuery')
  el.onclick=press
  el.querySelector('form').onsubmit=e=>{e.preventDefault();settle();field.blur()}
  $('hubSort').onchange=e=>{state.sort=e.target.value;apply()}
  // Results follow the typing after a short pause. The field itself is never redrawn.
  field.oninput=()=>{
   $('hubClear').hidden=!field.value
   clearTimeout(typing)
   typing=setTimeout(()=>{if(field.isConnected)settle()},220)
  }
  field.onkeydown=e=>{if(e.key==='Escape'&&field.value){e.preventDefault();field.value='';settle()}}
  $('hubClear').onclick=()=>{field.value='';settle();$('hubClear').hidden=true;field.focus({preventScroll:true})}
 }
 function settle(){
  clearTimeout(typing)
  const value=$('hubQuery').value.trim()
  if(value===state.q.trim())return
  state.q=value
  // A search looks through briefs, so the personal lists make way for it.
  if(value&&personal())state.tab='all'
  apply()
 }
 function show(){
  observer.disconnect()
  if(!root()){shell();panelOpen=false;data=null;items=[]}
  const before=state.tab
  state=R.read(search())
  // Each tab has its own kind of rows.
  if(state.tab!==before){data=null;items=[]}
  if(document.activeElement!==$('hubQuery'))$('hubQuery').value=state.q
  $('hubClear').hidden=!$('hubQuery').value
  // Coming back from a brief shows the list as it was at once, then checks for news.
  if(kept?.key===keyOf()){data=kept.data;items=kept.items;draw()}
  else draw()
  const want=Math.max(restoring,items.length)
  restoring=0
  return load({want})
 }
 function apply(){
  keepAddress()
  const top=root().querySelector('.findBar').getBoundingClientRect().top+scrollY-siteDepth.pad()
  if(!modal.open&&scrollY>top+4)siteDepth.route(top)
  marks()
  return load({})
 }
 async function load({more=false,want=0}){
  const mine=++asked,key=keyOf(),query=R.write(state)
  root().querySelector('.hubList').setAttribute('aria-busy','true')
  try{
   let next=await socialRead('briefs',{search:query,skip:more?items.length:0}),list=more?[...items,...next.items]:next.items
   while(next.more&&list.length<want&&mine===asked){
    next={...next,...await socialRead('briefs',{search:query,skip:list.length})}
    list=[...list,...next.items]
   }
   if(mine!==asked||!root()||routeKey().split('/')[0]!=='briefs')return
   const from=more?items.length:0
   items=list
   data=more?{...data,total:next.total,more:next.more}:next
   kept={key,data,items}
   draw(from)
   if(more)root().querySelectorAll('.briefCard h3 a')[from]?.focus({preventScroll:true})
  }catch(err){
   if(mine!==asked||!root())return
   root().querySelector('.hubList').innerHTML=`<div class="directoryEmpty"><h2>Briefs did not load</h2><p>${esc(err.status?err.message:'Check your connection and try again.')}</p><div class="row"><button class="primary" id="hubAgain">Try again</button></div></div>`
   $('hubAgain').onclick=()=>load({})
  }
 }
 // What the choices look like. This changes at once, before the results arrive.
 function marks(){
  const el=root(),count=Object.values(state.picks).reduce((n,list)=>n+list.length,0)+Number(state.from!==null||state.to!==null)
  el.dataset.tab=state.tab
  el.querySelectorAll('[data-tab]').forEach(b=>{if(b.tagName==='BUTTON')b.setAttribute('aria-pressed',String(b.dataset.tab===state.tab))})
  $('hubSort').value=state.sort
  $('hubFilters').querySelector('span').textContent='Filters'+(count?' ('+count+')':'')
  el.querySelector('.findBar').hidden=personal()
  drawChips()
  drawQuick()
  drawPanel()
 }
 function draw(from=0){
  const el=root(),list=el.querySelector('.hubList')
  marks()
  el.querySelector('.findMore').innerHTML=data?.more?`<button class="outline" id="hubNext">Load more</button><p>${items.length} of ${data.total}</p>`:''
  if(!data){
   list.innerHTML=`<div class="briefGrid" aria-hidden="true">${'<div class="briefSkeleton"><i></i><i></i><i></i></div>'.repeat(3)}</div>`
   $('hubTotal').textContent='Loading briefs…'
   return
  }
  list.setAttribute('aria-busy','false')
  const {facts,counts}=data
  el.querySelector('.findFacts').innerHTML=facts.open?[['Open brief',facts.open],['New this week',facts.fresh],['Closing soon',facts.closing]].map(([name,n],i)=>`<div><dd>${compact.format(n)}</dd><dt>${name}${!i&&n!==1?'s':''}</dt></div>`).join(''):'<div class="none"><dt>No open briefs right now</dt><dd>New ones show up here as soon as a brand posts one.</dd></div>'
  el.querySelectorAll('[data-tab] b').forEach(b=>{const n=counts[b.parentElement.dataset.tab];b.textContent=n||''})
  el.querySelector('.hubNote').innerHTML=note()
  el.querySelector('.hubTop').innerHTML=personal()?dashboard():featuredBand()+soonBand()
  $('hubTotal').textContent=data.guest||personal()&&!data.total?'':state.tab==='applied'?plural(data.total,'application'):state.tab==='mine'?plural(data.total,'brief'):state.tab==='saved'?plural(data.total,'saved brief'):data.total||R.active(state)?plural(data.total,data.fallback?'open brief':'brief')+(state.q?' for “'+state.q.trim()+'”':''):''
  if(state.tab==='applied')list.innerHTML=items.length?`<ul class="jobList">${items.map(jobRow).join('')}</ul>`:empty()
  else if(state.tab==='mine')list.innerHTML=items.length?`<ul class="jobList">${items.map(ownRow).join('')}</ul>`:empty()
  else{
   const grid=list.querySelector('.briefGrid:not([aria-hidden])'),cards=()=>items.slice(from).map((b,i)=>b.missing?missingCard(b):briefCard(b,i)).join('')
   if(from&&grid)grid.insertAdjacentHTML('beforeend',cards())
   else{from=0;list.innerHTML=items.length?`<div class="briefGrid">${cards()}</div>`:empty()}
  }
  if(!prototypeMode)updatePage()
 }
 const missingCard=b=>`<article class="briefCard gone"><h3>${esc(b.title)}</h3><p>${esc(b.brand)} took this brief down, so it can’t be opened anymore.</p><button class="outline" data-brief-save="${b.id}" aria-pressed="true">${bookmark}<span>Saved</span></button></article>`

 function note(){
  const T=state.tab
  if(T==='foryou'){
   if(!data.fallback)return `<p>Chosen by your specialties, your designs, your services and what you saved or applied to. Each card says why. Everyone’s profile counts the same way, new or known. <button class="textAct" data-prefs>Preferences</button></p>`
   if(!data.signedIn)return '<p>Log in and add your specialties to see briefs that fit your work. Until then, this is what everyone sees. <button class="textAct" data-login>Log in</button></p>'
   if(!me)return '<p>Create your designer profile to see briefs that fit your work. Until then, this is what everyone sees. <button class="textAct" data-profile>Create profile</button></p>'
   return `<p>No open brief matches your profile right now, so this is what everyone sees. Add specialties, apparel and services to your directory card for better matches. <a class="textAct" href="#studio">Open My Studio</a> <button class="textAct" data-prefs>Preferences</button></p>`
  }
  if(T==='closing'&&data.total)return '<p>Applications for these close within three days.</p>'
  if(T==='recent'&&data.total)return '<p>Posted in the last seven days, newest first.</p>'
  if(T==='saved'&&items.length)return `<p>Only you can see these. You get a notification when one is about to close. <button class="textAct" data-prefs>Preferences</button></p>`
  return ''
 }
 function featuredBand(){
  const list=data.featured
  if(!list.length||R.active(state))return ''
  return `<section class="featured" aria-labelledby="featuredTitle"><h2 id="featuredTitle">Featured opportunities.</h2><div class="featuredList n${list.length}">${list.map((b,i)=>`<article data-brief-id="${b.id}"><a class="featuredArt" href="${briefLink(b)}" tabindex="-1">${briefCover(b,{lazy:i>0,small:i>0})}</a>${briefState(b)}
  <div class="featuredCopy"><div class="briefBrand">${brandMark(b)}<div><strong>${esc(b.brand)}${verifiedBrand(b)}</strong><p>${esc(R.place(b))}</p></div></div><h3><a href="${briefLink(b)}">${esc(b.title)}</a></h3>
  <p class="talentTags">${[...new Set([...b.styles.slice(0,2),b.garments[0]])].filter(Boolean).map(t=>`<span>${esc(t)}</span>`).join('')}</p>
  <dl class="briefFacts"><div><dt>Budget</dt><dd>${R.budgetText(b)}</dd></div><div><dt>Apply by</dt><dd>${briefDates(b)}</dd></div></dl><a class="primary" href="${briefLink(b)}" aria-label="View brief ${esc(b.title)}">View Brief ${glyph('go')}</a></div></article>`).join('')}</div></section>`
 }
 function soonBand(){
  const list=data.soon
  if(!list.length||R.active(state))return ''
  return `<section class="soon" aria-labelledby="soonTitle"><h2 id="soonTitle">Closing soon</h2><ul>${list.map(b=>`<li><a href="${briefLink(b)}"><strong>${esc(b.title)}</strong><span>${esc(b.brand)}</span></a><span>${R.budgetText(b)}</span><span class="soonLeft">${esc(remaining(b))}</span>${applyButton(b,'mini')}</li>`).join('')}</ul></section>`
 }
 const remaining=b=>{const text=R.timeLeft(b);return text==='Closes today'?'Applications close today':text.replace(' left',' remaining')}

 // My Applications and My Briefs start with what matters: a few counts that say what they count.
 const tiles=list=>`<dl class="hubStats">${list.map(([name,value,what])=>`<div title="${esc(what)}"><dd>${value}</dd><dt>${name}</dt><p>${what}</p></div>`).join('')}</dl>`
 function dashboard(){
  const s=data.stats
  if(state.tab==='applied'&&s&&items.length)return tiles([['Submitted',s.submitted,'Applications you sent and did not withdraw'],['Shortlisted',s.shortlisted,'Marked by a brand as a favorite'],['Accepted',s.accepted,'A brand chose you'],['Response rate',s.response===null?'–':s.response+'%','Share that a brand shortlisted, contacted or answered'],['Active',s.active,'Still waiting for a decision']])
  return ''
 }
 function jobRow(r){
  const b=r.brief,gone=b.missing
  return `<li class="jobRow" data-job="${r.id}"><a class="jobArt" ${gone?'':`href="${briefLink(b)}"`} tabindex="-1" aria-hidden="true">${gone?'':briefCover(b)}</a>
  <div class="jobWhat"><p>${esc(b.brand)}</p><h3>${gone?esc(b.title):`<a href="${briefLink(b)}">${esc(b.title)}</a>`}</h3><p class="jobState ${r.standing}">${R.jobStates[r.standing]}</p></div>
  <dl class="briefFacts"><div><dt>Submitted</dt><dd>${calendarDay(R.dayOf(r.at))}</dd></div><div><dt>Your budget</dt><dd>${r.budget?R.usd(r.budget):'Not given'}</dd></div><div><dt>Apply by</dt><dd>${gone?'Closed':briefDates(b)}</dd></div></dl>
  <div class="jobActs">${gone?'':`<a class="outline" href="${briefLink(b)}?application">View application${r.talk.length?' ('+plural(r.talk.length,'message')+')':''}</a>${r.canEdit?`<button class="outline" data-job-edit="${b.id}">Edit</button>`:''}${['accepted','declined','withdrawn','over'].includes(r.standing)?'':`<button class="outline" data-job-withdraw="${b.id}">Withdraw</button>`}`}</div></li>`
 }
 function ownRow(b){
  const draft=b.status==='draft',s=b.stats
  return `<li class="jobRow own" data-own="${b.id}"><a class="jobArt" href="${draft?'#post-brief/'+b.id:briefLink(b)}" tabindex="-1" aria-hidden="true">${briefCover({...b,title:b.title||'Untitled brief',kind:b.kind||'Draft'})}</a>
  <div class="jobWhat"><p class="ownState">${briefState(b)}${b.hidden?'<span class="state">Hidden by STAK</span>':''}${b.fresh?`<strong>${b.fresh} new</strong>`:''}</p><h3><a href="${draft?'#post-brief/'+b.id:briefLink(b)}">${esc(b.title||'Untitled brief')}</a></h3><p>${draft?'Last change '+when(b.edited||b.at)+'. Only you can see it.':R.budgetText(b)+' · '+(b.open?R.timeLeft(b):R.statusNames[b.status])}</p></div>
  ${draft?'<span></span>':`<dl class="briefFacts"><div><dt>Applications</dt><dd>${s.applications}</dd></div><div><dt>Views</dt><dd>${compact.format(s.views)}</dd></div><div><dt>Saves</dt><dd>${s.saves}</dd></div></dl>`}
  <div class="jobActs">${draft?`<a class="primary" href="#post-brief/${b.id}">Continue</a><button class="outline" data-own-delete="${b.id}">Delete</button>`:`<a class="primary" href="#applicants/${b.id}">Applicants</a><a class="outline" href="${briefLink(b)}">Manage</a>`}</div></li>`
 }
 // Says why nothing is here and what to do next.
 function empty(){
  const words=(title,text,acts)=>`<div class="directoryEmpty"><h2>${title}</h2>${text?`<p>${text}</p>`:''}<div class="row">${acts}</div></div>`
  const everything='<button class="outline" data-tab="all">Explore all opportunities</button>',post='<button class="primary" data-brief>Post a Brief</button>'
  if(data.guest)return words({saved:'Your saved briefs',applied:'Your applications',mine:'Your briefs'}[state.tab],'Log in to see them. They are private to you.','<button class="primary" data-login>Log in</button>'+everything)
  if(state.tab==='applied')return words('Your next collaboration is waiting.','Applications you send show up here, with every answer from the brand.','<button class="primary" data-tab="foryou">See briefs for you</button>'+everything)
  if(state.tab==='saved')return words('Keep the good ones close.','Press the bookmark on a brief and it shows up here, so you can apply when you are ready.',everything)
  if(state.tab==='mine')return words('The next project starts here.','Share your project with independent apparel graphic designers. You can save a draft and publish it later.',post)
  if(R.active(state))return words('No briefs match your current filters.',data.facts.open?'Take a filter off or try fewer words.':'','<button class="primary" data-clear>Clear filters</button>'+everything)
  if(state.tab!=='all'&&data.facts.open)return words(state.tab==='closing'?'Nothing closes in the next three days.':state.tab==='recent'?'No new briefs this week.':'Nothing here yet.','Every open brief is under All Briefs.',everything)
  return words('The next project starts here.','Looking for creative talent? Share your project with independent apparel graphic designers.',post+`<a class="outline" href="#designers">Browse Designers</a>${prototypeMode?'':'<a class="outline" href="/?prototype#briefs">Explore Example Briefs</a>'}`)
 }

 const nameOf=(key,value)=>data?.options[key]?.find(o=>o.value===value)?.name||R.groups[key].order?.find(name=>R.slug(name)===value)||value.replaceAll('-',' ')
 const rangeText=()=>state.from!==null&&state.to!==null?R.usd(state.from)+' – '+R.usd(state.to):state.from!==null?'From '+R.usd(state.from):'Up to '+R.usd(state.to)
 function drawChips(){
  const chips=personal()?[]:[...(state.q?[`<button data-drop="q">“${esc(state.q.trim())}”${glyph('close')}</button>`]:[]),...(state.from!==null||state.to!==null?[`<button data-drop="range">${rangeText()}${glyph('close')}</button>`]:[]),
   ...Object.entries(state.picks).flatMap(([key,list])=>list.map(value=>`<button data-drop="${key}" data-value="${esc(value)}">${esc(nameOf(key,value))}${glyph('close')}</button>`))]
  root().querySelector('.findChips').innerHTML=chips.length?chips.join('').replaceAll('<button','<button class="chip" title="Remove this filter"')+'<button class="textAct" data-clear>Clear all</button>':''
 }
 const chip=(key,o)=>`<button class="pick" data-pick="${key}" data-value="${esc(o.value)}" aria-pressed="${state.picks[key].includes(o.value)}" ${o.count||state.picks[key].includes(o.value)?'':'data-none'}>${esc(o.name)}<small>${o.count}</small></button>`
 function drawQuick(){
  const row=root().querySelector('.findQuick'),place=row.scrollLeft,focus=row.contains(document.activeElement)&&document.activeElement.dataset.value
  row.innerHTML=(data?.options.style||[]).filter(o=>o.name!=='Other').map(o=>chip('style',o)).join('')
  row.scrollLeft=place
  if(focus)row.querySelector('[data-value="'+focus+'"]')?.focus({preventScroll:true})
 }
 const panelBox=()=>modal.open&&modal.querySelector('.panelBox')||(panelOpen&&!narrow.matches&&!personal()?$('hubPanel'):null)
 function drawPanel(){
  const side=$('hubPanel'),box=panelBox(),facets=data?.options||{}
  side.hidden=box!==side
  root().classList.toggle('open',!side.hidden)
  $('hubFilters').setAttribute('aria-expanded',String(!!box))
  if(!box)return
  const active=document.activeElement,inside=box.contains(active),focus=inside&&(active.name?'[name='+active.name+']':active.dataset.pick&&`[data-pick="${active.dataset.pick}"][data-value="${active.dataset.value}"]`),place=box.scrollTop
  const range=box.querySelector('.budgetRange'),group=(key,after='')=>facets[key]?`<fieldset><legend>${R.groups[key].name}</legend><div>${R.groups[key].one?`<button class="pick" data-pick="${key}" data-value="" aria-pressed="${!state.picks[key].length}">${key==='posted'?'All dates':'Any deadline'}</button>`:''}${facets[key].map(o=>chip(key,o)).join('')}</div>${after}</fieldset>`:''
  const typed=inside&&range?.contains(active)?[active.name,active.value,active.selectionStart]:null
  box.innerHTML=group('budget',`<div class="budgetRange"><label>From $<input name="from" inputmode="numeric" maxlength="7" value="${state.from??''}"></label><label>to $<input name="to" inputmode="numeric" maxlength="7" value="${state.to??''}"></label></div>`)+['kind','garment','style','posted','due','more','country','format','method'].map(key=>group(key)).join('')||'<p>Filters appear here once there are open briefs.</p>'
  box.scrollTop=place
  if(focus)box.querySelector(focus)?.focus({preventScroll:true})
  if(typed){const field=box.querySelector('[name='+typed[0]+']');if(field){field.value=typed[1];field.setSelectionRange(typed[2],typed[2])}}
  box.querySelectorAll('.budgetRange input').forEach(field=>{field.oninput=()=>{
   field.value=field.value.replace(/\D/g,'')
   clearTimeout(typing)
   typing=setTimeout(()=>{state[field.name]=field.value?Number(field.value):null;apply()},450)
  }})
  const done=modal.querySelector('#panelDone')
  if(done)done.textContent='Show '+plural(data?.total||0,'brief')
 }
 function openPanel(){
  if(!narrow.matches){panelOpen=!panelOpen;return drawPanel()}
  openSheet('Filters',`<label class="panelSort">Sort by<select aria-label="Sort briefs">${[...$('hubSort').options].map(o=>`<option value="${o.value}" ${o.selected?'selected':''}>${o.text}</option>`).join('')}</select></label><div class="panelBox"></div><div class="row sheetEnd"><button class="outline" data-clear>Clear all</button><button class="primary" id="panelDone"></button></div>`)
  modal.firstElementChild.classList.add('filterSheet')
  modal.firstElementChild.onclick=press
  modal.querySelector('select').onchange=e=>{state.sort=e.target.value;apply()}
  $('panelDone').onclick=()=>modal.close()
  drawPanel()
 }
 narrow.addEventListener('change',()=>{
  if(!root())return
  if(modal.querySelector('.filterSheet'))modal.close()
  drawPanel()
 })
 document.getElementById('modal').addEventListener('close',()=>{if(root())$('hubFilters').setAttribute('aria-expanded',String(!!panelBox()))})
 function choose(key,value){
  const list=state.picks[key]
  state.picks[key]=!value?[]:list.includes(value)?list.filter(v=>v!==value):R.groups[key].one?[value]:[...list,value]
  apply()
 }
 function press(e){
  const at=mark=>e.target.closest('['+mark+']'),pick=at('data-pick'),drop=at('data-drop'),tab=e.target.closest('button[data-tab]')
  if(pick)choose(pick.dataset.pick,pick.dataset.value)
  else if(drop){
   if(drop.dataset.drop==='q'){state.q='';$('hubQuery').value='';$('hubClear').hidden=true;apply()}
   else if(drop.dataset.drop==='range'){state.from=state.to=null;apply()}
   else choose(drop.dataset.drop,drop.dataset.value)
   ;(root().querySelector('.findChips button')||$('hubFilters')).focus({preventScroll:true})
  }
  else if(at('data-clear')){
   state={...R.blank(),tab:state.tab,sort:state.sort}
   $('hubQuery').value=''
   $('hubClear').hidden=true
   apply()
   if(!modal.open)$('hubFilters').focus({preventScroll:true})
  }
  else if(tab){
   const other=tab.dataset.tab!==state.tab,clear=!tab.closest('.findTabs')
   if(clear)state={...R.blank(),sort:state.sort}
   state.tab=tab.dataset.tab
   if(clear)$('hubQuery').value=''
   if(other||clear){data=data&&{...data,items:[]};items=[];turn();apply()}
   root().querySelector('.findTabs [data-tab='+state.tab+']').scrollIntoView({block:'nearest',inline:'nearest'})
  }
  else if(at('data-prefs'))briefPreferences()
  else if(at('data-login'))needsLogin('to see this',()=>{})
  else if(at('data-profile'))editProfile(()=>show())
  else if(at('data-job-edit'))editApplication(at('data-job-edit').dataset.jobEdit)
  else if(at('data-job-withdraw'))withdrawApplication(at('data-job-withdraw').dataset.jobWithdraw,()=>load({}))
  else if(at('data-own-delete'))deleteBrief(at('data-own-delete').dataset.ownDelete,true,()=>load({}))
  else if(e.target.closest('#hubFilters'))openPanel()
  else if(e.target.closest('#hubNext'))load({more:true})
 }
 // A tab with other content starts from an empty list, so nothing from the old one stands there meanwhile.
 function turn(){
  const el=root()
  el.querySelector('.hubTop').innerHTML=el.querySelector('.hubNote').innerHTML=el.querySelector('.findMore').innerHTML=''
  el.querySelector('.hubList').innerHTML=`<div class="briefGrid" aria-hidden="true">${'<div class="briefSkeleton"><i></i><i></i><i></i></div>'.repeat(3)}</div>`
 }
 return {show,
  shown:()=>root()?items.length:0,restore:n=>{restoring=Math.min(Number(n)||0,300)},
  query:()=>routeKey()==='briefs'?R.write(R.read(search())):'',
  // The way back to the list as it was left.
  back:()=>'#briefs'+R.write(state),
  stale(){kept=null},
  refresh(){kept=null;if(root())load({want:items.length})}
 }
})()
const showBriefs=()=>hub.show()
// What briefs may send, and what "For You" looks for.
async function briefPreferences(){
 if(needsLogin('to change this',briefPreferences))return
 let p
 try{p=await socialRead('briefPrefs')}catch(err){return toast(err.message)}
 const box=(name,text)=>`<label class="row"><input type="checkbox" name="${name}" ${p[name]?'checked':''}>${text}</label>`
 openSheet('Brief preferences',`<form class="collabForm"><fieldset class="prefList"><legend>Tell me in my notifications about</legend>${box('match','New briefs that fit my profile, once a day at most')}${box('saved','Saved briefs that change or close soon')}${box('invite','Invitations from brands')}${box('brand','Deadlines of my own briefs')}</fieldset>
 <label>Smallest budget for my recommendations, in USD (optional)<input name="least" inputmode="numeric" maxlength="7" placeholder="300" value="${p.least??''}"></label>
 <fieldset><legend>Project types I look for (optional)</legend><div class="pickRow">${briefRules.kinds.filter(k=>k!=='Other').map(k=>`<label class="pickBox"><input type="checkbox" name="kinds" value="${esc(k)}" ${p.kinds.includes(k)?'checked':''}><span>${esc(k)}</span></label>`).join('')}</div></fieldset>
 ${p.muted.length?`<fieldset class="mutedList"><legend>Brands that can’t invite you</legend>${p.muted.map(m=>`<div class="row"><span>${esc(m.name)}</span><button type="button" class="mini" data-unmute="${m.id}">Allow again</button></div>`).join('')}</fieldset>`:''}
 <p>Answers to your applications and briefs always reach you. STAK sends no email about briefs.</p><p role="alert" id="message"></p><div class="sheetEnd"><button class="collabCta">Save ${glyph('check')}</button></div></form>`)
 modal.querySelector('form').onclick=async e=>{
  const button=e.target.closest('[data-unmute]')
  if(!button)return
  button.disabled=true
  try{await socialAct('briefPrefs',{unmute:button.dataset.unmute});button.parentElement.remove()}catch(err){toast(err.message);button.disabled=false}
 }
 sendForm(async(_,form)=>{
  const next={least:form.elements.least.value,kinds:[...form.querySelectorAll('[name=kinds]:checked')].map(x=>x.value)}
  for(const key of ['match','saved','invite','brand'])next[key]=form.elements[key].checked
  await socialAct('briefPrefs',next)
  modal.close()
  hub.refresh()
  toast('Saved.')
 })
}
// Sends the open sheet's form and shows a problem next to the button.
function sendForm(work){
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const button=e.target.querySelector('.collabCta')
  button.disabled=true
  $('message').textContent=''
  try{await work(Object.fromEntries(new FormData(e.target)),e.target)}
  catch(err){if($('message'))$('message').textContent=err.message;button.disabled=false}
 }
}
// Pictures get smaller here first, so a photo from a phone doesn't take a minute to send.
async function smallerPicture(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>30e6)throw Error('Choose a JPG, PNG or WebP picture under 30 MB.')
 let img
 try{img=await createImageBitmap(file)}catch{throw Error('“'+file.name+'” could not be read. Choose another picture.')}
 const scale=Math.min(1,1800/Math.max(img.width,img.height)),canvas=document.createElement('canvas')
 canvas.width=Math.max(1,Math.round(img.width*scale))
 canvas.height=Math.max(1,Math.round(img.height*scale))
 canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
 return canvas.toDataURL(file.type==='image/jpeg'?'image/jpeg':'image/webp',.9)
}
// Uploads one picture for a brief or a campaign and returns its address. The prototype keeps it in the browser.
async function sendPicture(file){
 const photo=await smallerPicture(file)
 if(prototypeMode)return photo
 const res=await fetch('/api/brief-image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({photo})})
 if(!res.ok)throw Error(await res.text())
 return (await res.json()).image
}
