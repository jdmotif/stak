// Around a brief: the brand's applicants, invitations, and the briefs shown in My Studio and on the home page.
const refreshOwnBriefs=()=>socialRead('me').then(next=>{mySocial.briefs=next.briefs}).catch(()=>{})
const applicantTabs={all:['All Applications',()=>true],fresh:['New',r=>r.status==='submitted'],short:['Shortlisted',r=>r.short],contacted:['Contacted',r=>r.status==='contacted'],accepted:['Accepted',r=>r.status==='accepted'],declined:['Declined',r=>r.status==='declined']}
const applicantSorts={recent:['Most recent',(a,b)=>b.at-a.at],budget:['Proposed budget',(a,b)=>(a.budget??Infinity)-(b.budget??Infinity)],days:['Delivery time',(a,b)=>(a.days??Infinity)-(b.days??Infinity)],short:['Shortlisted first',(a,b)=>Number(b.short)-Number(a.short)],fit:['Relevant experience',(a,b)=>b.fit-a.fit]}
// The brand sees its own mark on an application. The designer sees "standing" instead.
const applicantState=r=>r.status==='submitted'?'New':r.short&&['review','contacted'].includes(r.status)?'Shortlisted':briefRules.jobStates[r.status]
let applicantTurn=0,applicantView={id:'',tab:'all',sort:'recent'}
async function showApplicants(id){
 const root=$('heading'),turn=++applicantTurn,live=()=>turn===applicantTurn&&routeKey()==='applicants/'+id
 observer.disconnect()
 const back=`<a class="row boardBack" href="#briefs?tab=mine">${icon('M19 12H5M11 6L5 12L11 18')} My Briefs</a>`
 if(applicantView.id!==id)applicantView={id,tab:'all',sort:'recent'}
 root.innerHTML=back+'<div class="briefLoading" role="status"><span class="srOnly">Loading applications…</span><i></i></div>'
 if(!mySocial.signedIn){
  root.innerHTML=back+'<div class="directoryEmpty"><h1 class="pageHeading">Applicants</h1><p>Log in to read the applications to your brief.</p><div class="row"><button class="primary" id="jobsLogin">Log in</button></div></div>'
  $('jobsLogin').onclick=()=>needsLogin('to see your applicants',()=>{})
  return
 }
 let data
 try{data=await socialRead('briefApplicants',{id})}
 catch(err){
  if(live())root.innerHTML=back+`<div class="directoryEmpty"><h1 class="pageHeading">Not available</h1><p>${esc(err.status?err.message:'It did not load. Please refresh.')}</p></div>`
  return
 }
 if(!live())return
 const card=r=>`<li class="applicant" data-job="${r.id}"><div class="briefBrand">${avatar(r.who)}<div><strong>${r.who.artist?`<a href="#artist/${r.who.artist}">${esc(r.who.name)}</a>`:esc(r.who.name)}</strong><p>${[esc(r.who.place),when(r.at)].filter(Boolean).join(' · ')}</p>${prototypeMode?'<span class="sampleMark">Sample designer</span>':''}</div><p class="jobState ${r.short&&['review','contacted'].includes(r.status)?'shortlisted':r.status}">${applicantState(r)}</p></div>
 ${r.status==='withdrawn'?'<p>Took this application back.</p>':`<p class="talentTags">${r.who.styles.map(t=>`<span>${esc(t)}</span>`).join('')}</p>${workRow(r.designs.slice(0,4))}
 <dl class="briefFacts"><div><dt>Budget</dt><dd>${r.budget?briefRules.usd(r.budget):'Not given'}</dd></div><div><dt>Delivery</dt><dd>${r.days?plural(r.days,'day'):'Not given'}</dd></div><div><dt title="Published designs in the styles or for the garments of this brief">Matching work</dt><dd>${plural(r.fit,'design')}</dd></div></dl>
 <p class="briefTeaser">${esc(r.intro||r.message)}</p>
 <div class="talentActs"><button class="talentOpen" data-read="${r.id}">View application</button>${r.who.artist?`<a class="outline" href="#artist/${r.who.artist}">Portfolio</a>`:''}</div>
 <div class="applicantActs">${answers(r)}</div>`}</li>`
 const answers=r=>`${['accepted','declined'].includes(r.status)?'':`<button data-answer="${r.short?'unlist':'shortlist'}" aria-pressed="${r.short}">${bookmark}${r.short?'Shortlisted':'Shortlist'}</button>`}<button data-contact>${glyph('comment')}Contact</button>${r.status==='accepted'?'':`<button data-answer="accepted">${glyph('check')}Accept</button>`}${r.status==='declined'?'<button data-answer="review">Undo decline</button>':r.status==='accepted'?'':`<button data-answer="declined">${glyph('close')}Decline</button>`}`
 const advice=()=>{
  const b=data.brief,tips=[]
  if([...b.description].length<300)tips.push(['Improve the project description','Say what the pieces are, who wears them and what you have already decided.',`<a class="outline" href="#edit-brief/${b.id}">Edit</a>`])
  if(!b.refs.length&&!b.cover)tips.push(['Add reference imagery','Two or three pictures say more about the look than a page of text.',`<a class="outline" href="#edit-brief/${b.id}">Add pictures</a>`])
  tips.push(['Review the budget',briefRules.budgetText(b)+' for '+(b.count?plural(b.count,'design'):'the project')+'. See if that fits the amount of work.',`<a class="outline" href="#edit-brief/${b.id}">Edit</a>`],['Share the brief','Post the link where designers already follow you.',shareBriefButton(b,true)])
  if(b.open)tips.push(['Invite relevant designers','Pick designers whose work fits and write them a line.',`<button class="outline" data-brief-invite="${b.id}">Invite designers</button>`])
  return `<div class="directoryEmpty"><h2>${b.open?'No applications yet.':'This brief got no applications.'}</h2><p>${b.open?'You get a notification when one comes in. These steps help.':'Choose a later deadline to try again.'}</p><ul class="tips">${tips.map(([title,text,act])=>`<li><div><b>${title}</b><p>${text}</p></div>${act}</li>`).join('')}</ul>${prototypeMode?'<div class="row"><button class="primary" id="demoJobs">Add demonstration applications</button></div>':''}</div>`
 }
 function draw(focus){
  const {tab,sort}=applicantView,b=data.brief,list=data.items.filter(applicantTabs[tab][1]).sort(applicantSorts[sort][1])
  root.innerHTML=`${back}<div class="applicants"><div class="applicantsTop"><div><p>${briefState(b)}</p><h1 class="pageHeading">Applicants</h1><p><a href="${briefLink(b)}">${esc(b.title)}</a> · ${briefRules.budgetText(b)} · ${b.open?briefRules.timeLeft(b):briefRules.statusNames[b.status]}</p></div>${b.open?`<button class="primary" data-brief-invite="${b.id}">Invite designers</button>`:''}</div>
  ${data.items.length?`<div class="findTabs"><div role="group" aria-label="Applications">${Object.entries(applicantTabs).map(([key,[name,test]])=>`<button data-tab="${key}" aria-pressed="${key===tab}">${name}<b>${data.items.filter(test).length||''}</b></button>`).join('')}</div><select id="jobSort" aria-label="Sort applications">${Object.entries(applicantSorts).map(([key,[name]])=>`<option value="${key}" ${key===sort?'selected':''}>${name}</option>`).join('')}</select></div>
  ${list.length?`<ul class="applicantList">${list.map(card).join('')}</ul>`:'<p class="quiet">No applications here.</p>'}`:advice()}
  ${data.invites.length?`<details class="inviteList"><summary>Invitations you sent (${data.invites.length})</summary><ul>${data.invites.map(i=>`<li><span>${i.artist?`<a href="#artist/${i.artist}">${esc(i.name)}</a>`:esc(i.name)}</span><span>${{sent:'No answer yet',applied:'Applied',declined:'Declined'}[i.status]}</span>${when(i.at)}</li>`).join('')}</ul></details>`:''}
  ${b.stats?briefStats(b.stats):''}</div>`
  if($('jobSort'))$('jobSort').onchange=e=>{applicantView.sort=e.target.value;draw('#jobSort')}
  if($('demoJobs'))$('demoJobs').onclick=async e=>{e.target.disabled=true;await demoSocial.applicants(b.id);data=await socialRead('briefApplicants',{id});if(live())draw()}
  if(focus)root.querySelector(focus)?.focus({preventScroll:true})
  if(!prototypeMode)updatePage()
 }
 const find=el=>data.items.find(r=>r.id===el.closest('[data-job]').dataset.job)
 async function answer(r,what){
  let select=false
  if(what==='declined'&&!confirm('Decline the application of '+r.who.name+'? They get a notification.'))return
  if(what==='accepted'){
   const choice=await acceptSheet(r)
   if(!choice)return
   select=choice.select
  }
  try{
   data=await socialAct('briefAnswer',{id,job:r.id,answer:what,...(select&&{select})})
   hub.stale()
   if(select)refreshOwnBriefs()
   if(live())draw()
   toast({shortlist:r.who.name+' is on your shortlist.',unlist:'Taken off your shortlist.',accepted:'Accepted. '+r.who.name+' gets a notification.',declined:'Declined.',review:'Back under review.'}[what])
  }catch(err){toast(err.message)}
 }
 const acceptSheet=r=>new Promise(done=>{
  let result=null
  openSheet('Accept '+esc(r.who.name)+'?',`<p>They get a notification. Agree on the terms, the price and the dates directly with each other. STAK does not handle payments and does not transfer any rights.</p>${data.brief.state==='selected'?'':'<label class="row"><input type="checkbox" id="acceptSelect" checked>I have my designer: stop taking applications and tell the others</label>'}<div class="row sheetEnd"><button class="primary" id="acceptYes">Accept application</button><button class="outline" id="acceptNo">Cancel</button></div>`)
  $('acceptYes').onclick=()=>{result={select:!!$('acceptSelect')?.checked};modal.close()}
  $('acceptNo').onclick=()=>modal.close()
  modal.addEventListener('close',()=>done(result),{once:true})
 })
 // Opening an application marks it as under review, which the designer can see.
 async function open(r,write){
  if(r.status==='submitted')try{data=await socialAct('briefAnswer',{id,job:r.id,answer:'review'});hub.stale();r=data.items.find(x=>x.id===r.id)||r;if(live())draw()}catch{}
  const fill=()=>{
   openSheet(esc(r.who.name),`<div class="jobPreview"><p class="jobState ${r.status}">${applicantState(r)}</p>${jobBody(r)}${r.who.artist?`<p><a href="#artist/${r.who.artist}">View full portfolio</a></p>`:''}</div><section class="jobTalk"><h3>Messages</h3>${talkHTML(r.talk,r.who.name)||'<p>Nothing yet. Write here and '+esc(r.who.name)+' gets a notification. They can answer you here.</p>'}${talkForm('Message to '+esc(r.who.name))}</section>
   <div class="applicantActs" data-job="${r.id}">${answers(r)}</div>`)
   if(!prototypeMode){
    const report=document.createElement('button')
    report.className='reportLink'
    report.textContent='Report this application'
    report.onclick=()=>openItemReport('application',r.id,r.who.name)
    modal.firstElementChild.append(report)
   }
   modal.querySelector('[data-contact]').onclick=()=>modal.querySelector('.talkForm textarea').focus()
   modal.querySelectorAll('[data-answer]').forEach(button=>{button.onclick=()=>{
    // The answer may open its own sheet, so this one has to be gone first.
    modal.addEventListener('close',()=>answer(r,button.dataset.answer),{once:true})
    modal.close()
   }})
   bindTalk(modal,async body=>{
    data=await socialAct('briefTalk',{id,job:r.id,body})
    r=data.items.find(x=>x.id===r.id)
    if(live())draw()
    fill()
    toast('Sent to '+r.who.name+'.')
   })
  }
  fill()
  if(write)modal.querySelector('.talkForm textarea').focus()
  else modal.scrollTop=0
 }
 root.onclick=e=>{
  if(!live())return
  const tab=e.target.closest('.applicants [data-tab]'),read=e.target.closest('[data-read]'),contact=e.target.closest('[data-contact]'),act=e.target.closest('.applicant [data-answer]')
  if(tab){applicantView.tab=tab.dataset.tab;draw('[data-tab='+tab.dataset.tab+']')}
  else if(read)open(find(read))
  else if(contact)open(find(contact),true)
  else if(act)answer(find(act),act.dataset.answer)
 }
 draw()
}

// Invitations. From a brief someone picks a designer, from a portfolio they pick one of their briefs.
const canInvite=d=>mySocial.briefs?.length>0&&!ownDesign(d)&&!d.mine&&(!isSample(d)||prototypeMode)&&workState(d)!=='closed'
async function openInvite(id){
 let data
 try{data=await socialRead('briefApplicants',{id})}catch(err){return toast(err.message)}
 const b=data.brief,T=talent,done=new Set([...data.invites.map(i=>i.artist),...data.items.map(r=>r.who.artist)])
 const shared=(a,c)=>a.filter(x=>c.includes(x)),list=finder.all().filter(r=>!r.mine&&(!r.sample||prototypeMode)&&r.state!=='closed'&&!(prototypeMode&&designerView&&r.artist===demoProfile.artist)).map(r=>{
  const styles=shared(b.styles,r.style),worn=shared(b.garments,r.garment),able=shared(briefRules.skillsOf(b),r.service)
  return {r,score:3*styles.length+worn.length+2*able.length+Number(r.state==='open'),why:[styles.length?styles.join(' and ')+' work':'',worn.length?'Designs '+worn[0].toLowerCase():'',able.length?able[0]:''].filter(Boolean).slice(0,2).join(' · ')}
 }).sort((x,y)=>y.score-x.score)
 openSheet('Invite designers',`<p>To “${esc(b.title)}”. Designers whose work fits come first. An invitation is not an agreement: they decide if they apply.</p>${list.length?`<label class="inviteFind">Search by name, style or place<input type="search" id="inviteQuery" autocomplete="off" maxlength="60"></label><ul class="invitePicks"></ul>`:`<div class="quiet">No designers have joined yet, so there is nobody to invite. Share the link instead.</div>`}<div class="row sheetEnd">${list.length?`<a class="outline" href="${prototypeMode?'#designers':'/designers'}?style=${b.styles.map(T.slug).join(',')}">See them in the directory</a>`:''}${shareBriefButton(b,true)}</div>`)
 const box=modal.querySelector('.invitePicks')
 if(!box)return
 const draw=()=>{
  const q=$('inviteQuery').value,shown=list.filter(x=>!T.plain(q)||T.relevance(x.r,q)>0).slice(0,30)
  box.innerHTML=shown.map(({r,why})=>`<li>${portrait(r)}<div><strong>${esc(r.name)}</strong><p>${[why||r.tags.join(', '),r.place].filter(Boolean).map(esc).join(' · ')}</p>${designerStatus(r)}</div>${done.has(r.artist)?'<span class="status">Asked</span>':`<button class="mini" data-pick="${r.artist}" aria-label="Invite ${esc(r.name)}">Invite</button>`}</li>`).join('')||'<li class="quiet">Nobody matches.</li>'
 }
 $('inviteQuery').oninput=draw
 box.onclick=e=>{const pick=e.target.closest('[data-pick]');if(pick)inviteForm(list.find(x=>x.r.artist===pick.dataset.pick).r,[{id:b.id,title:b.title}],()=>openInvite(id))}
 draw()
}
function inviteForm(r,own,after){
 openSheet('Invite '+esc(r.name),`<form class="collabForm">${own.length>1?`<label>Brief<select name="id">${own.map(b=>`<option value="${b.id}">${esc(b.title)}</option>`).join('')}</select></label>`:`<input type="hidden" name="id" value="${own[0].id}"><p>To “${esc(own[0].title)}”</p>`}${sampleNote(r.from||r)}
 <label>Personal message (optional)<textarea name="message" rows="4" maxlength="500" placeholder="What you saw in their work and why it fits."></textarea></label><p>They get a notification with your brief, the budget, the deadline and this message. They can apply, decline or ignore it.</p><p role="alert" id="message"></p><div class="sheetEnd"><button class="collabCta">Send invitation ${glyph('go')}</button></div></form>`)
 sendForm(async fields=>{
  await socialAct('briefInvite',{...fields,artist:r.artist})
  toast('Invitation sent to '+r.name+'.')
  if(after)after()
  else modal.close()
 })
}
function inviteButton(p,kind='outline'){return canInvite(p)?`<button class="${kind}" data-invite-artist="${p.artist}">Invite to Brief</button>`:''}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-invite-artist]'),r=button&&finder.all().find(r=>r.artist===button.dataset.inviteArtist)
 if(r)inviteForm(r,mySocial.briefs)
})

// My Studio: open work first, then what fits.
async function mountStudioBriefs(){
 const root=$('studioBriefs')
 if(!root)return
 if(!mySocial.signedIn){root.innerHTML='<h2>Briefs</h2><p>Log in to see your applications, saved briefs and recommendations here.</p>';return}
 root.innerHTML='<h2>Briefs</h2><p role="status">Loading briefs…</p>'
 let data
 try{data=await socialRead('briefStudio')}
 catch{root.innerHTML='<h2>Briefs</h2><p role="alert">Briefs did not load. Please refresh.</p>';return}
 if(!root.isConnected)return
 const line=(b,more,to=briefLink(b))=>b.missing?`<li><span><b>${esc(b.title)}</b><small>No longer available</small></span></li>`:`<li><a href="${to}"><b>${esc(b.title||'Untitled brief')}</b><small>${esc(b.brand)}</small></a><span>${more}</span></li>`
 const block=(title,rows,none,all)=>`<div><h3>${title}</h3>${rows.length?`<ul>${rows.join('')}</ul>`:`<p>${none}</p>`}${all}</div>`
 const left=b=>b.open?`<span class="${b.status==='closing'?'soonLeft':''}">${esc(briefRules.timeLeft(b))}</span>`:briefRules.statusNames[b.status]
 root.innerHTML=`<div class="split row"><h2>Briefs</h2><button class="outline" id="studioPrefs">Preferences</button></div><div class="studioBriefs">
 ${block('Active applications',data.applied.map(r=>line(r.brief,`<span class="jobState ${r.standing}">${briefRules.jobStates[r.standing]}</span>`,briefLink(r.brief)+'?application')),'You have no open applications.','<a class="textAct" href="#briefs?tab=applied">My Applications</a>')}
 ${block('Recommended for you',data.recommended.map(b=>line(b,briefRules.budgetText(b)+'<small>'+esc(b.reasons[0]||'')+'</small>')),'Nothing matches your profile right now.','<a class="textAct" href="#briefs?tab=foryou">For You</a>')}
 ${block('Saved briefs',data.saved.map(b=>line(b,b.missing?'':left(b))),'Save a brief to keep an eye on its deadline.','<a class="textAct" href="#briefs?tab=saved">Saved Briefs</a>')}
 ${block('Briefs you posted',data.mine.map(b=>line(b,b.status==='draft'?'Draft':b.fresh?'<b class="freshJobs">'+b.fresh+' new</b>':left(b),b.status==='draft'?'#post-brief/'+b.id:'#applicants/'+b.id)),'You have not posted a brief.','<a class="textAct" href="#briefs?tab=mine">My Briefs</a>')}</div>`
 $('studioPrefs').onclick=briefPreferences
 if(!prototypeMode)updatePage()
}

// Home: the three newest open briefs. Without real ones the section stays away.
let latest={at:0,items:[]}
async function latestBriefs(show){
 const root=$('latestBriefs')
 if(!show){root.hidden=true;root.replaceChildren();return}
 if(Date.now()-latest.at>60000||prototypeMode){
  const {items}=await socialRead('briefs',{search:'?sort=recent'}).catch(()=>({items:[]}))
  latest={at:Date.now(),items:items.slice(0,3)}
 }
 if(routeKey()!=='explore'||$('hero').hidden)return
 root.hidden=!latest.items.length
 if(root.hidden)return
 root.innerHTML=`<div class="split row"><h2 id="latestTitle">Latest creative opportunities.</h2><a class="outline" href="#briefs">View All Briefs</a></div><div class="briefGrid">${latest.items.map(briefCard).join('')}</div>`
 if(!prototypeMode)updatePage()
}
