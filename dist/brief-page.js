// The page of one brief, and applying to it.
let briefTurn=0,cameFromHub=false
async function showBrief(key){
 const root=$('heading'),turn=++briefTurn,live=()=>turn===briefTurn&&routeKey()==='brief/'+key
 const again=root.querySelector('.briefPage')?.dataset.key===key
 const back=`<a class="row boardBack" id="hubBack" href="${hub.back()}">${icon('M19 12H5M11 6L5 12L11 18')} All briefs</a>`
 const way=()=>{const link=$('hubBack');if(link)link.onclick=e=>{if(cameFromHub&&!e.ctrlKey&&!e.metaKey){e.preventDefault();history.back()}}}
 if(!again)root.innerHTML=back+'<div class="briefLoading" role="status"><span class="srOnly">Loading brief…</span><i></i><i></i></div>'
 way()
 let b
 try{b=await socialRead('brief',{id:key})}
 catch(err){
  if(live()){
   root.innerHTML=back+`<div class="directoryEmpty"><h1 class="pageHeading">Brief unavailable</h1><p>${esc(err.status===404?'The brand took it down, or the link is not complete.':'It did not load. Please refresh.')}</p><div class="row"><a class="primary" href="#briefs">Explore all opportunities</a></div></div>`
   way()
   if(!prototypeMode)updatePage()
  }
  return
 }
 if(!live())return
 if(b.status==='draft'){location.replace('#post-brief/'+b.id);return}
 // One address per brief, also after its title changed.
 if(!prototypeMode&&location.pathname!=='/briefs/'+b.slug)history.replaceState(history.state,'','/briefs/'+b.slug+location.search)
 const draw=()=>{
  root.innerHTML=back+briefHTML(b)+ownTools(b)+applicationHTML(b)+relatedHTML(b)+`<div class="applyBar"><div><strong>${briefRules.budgetText(b)}</strong><span>${briefDates(b)}</span></div>${applyButton(b,'primary')}</div>`
  root.firstElementChild.nextElementSibling.dataset.key=key
  way()
  const refs=b.refs.map(r=>r.image)
  root.querySelectorAll('[data-ref]').forEach(button=>{button.onclick=()=>viewPhotos({title:'References for '+b.title},refs,Number(button.dataset.ref))})
  if(!b.mine)addReport(root.querySelector('.briefSide'),'brief',b.id,b.title)
  watchBar(root)
  bindOwn(root,b,next=>{b=next;if(live())draw()})
  bindApplication(root,b,next=>{b=next;if(live())draw()})
  if(!prototypeMode)updatePage(b)
 }
 draw()
 if(!b.mine)socialAct('briefView',{id:b.id}).catch(()=>{})
 if((location.hash.split('?')[1]||location.search.slice(1))==='application')siteDepth.go($('application')||root)
}
// The bar at the bottom of phones shows while the real buttons are out of sight.
function watchBar(root){
 const bar=root.querySelector('.applyBar'),acts=root.querySelector('.briefHeroActs')
 bar.inert=true
 if(!bar.querySelector('a,button'))return bar.remove()
 const watch=new IntersectionObserver(([entry])=>{
  if(!bar.isConnected)return watch.disconnect()
  const away=!entry.isIntersecting&&entry.boundingClientRect.top<innerHeight
  bar.classList.toggle('on',away)
  bar.inert=!away
 })
 watch.observe(acts)
}
const soft=at=>when(at).replace('Just now','just now')
const siteName=url=>{try{return new URL(url).hostname.replace(/^www\./,'')+new URL(url).pathname.replace(/\/$/,'')}catch{return url}}
const outside=(url,text)=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer nofollow ugc">${esc(text||siteName(url))}</a>`
// The whole page of a brief. The last step of the form shows the same, so a preview is exact.
function briefHTML(b,{preview=false}={}){
 const R=briefRules,list=values=>`<ul class="ticks">${values.map(v=>`<li>${glyph('check')}${esc(v)}</li>`).join('')}</ul>`
 const part=(id,title,body)=>body?`<section class="briefPart" aria-labelledby="part-${id}"><h2 id="part-${id}">${title}</h2><div>${body}</div></section>`:''
 const text=value=>value?`<p class="said">${esc(value)}</p>`:'',fact=(name,value)=>value?`<div><dt>${name}</dt><dd>${value}</dd></div>`:'',titled=(name,value)=>value?`<h3>${name}</h3>${text(value)}`:''
 const day=value=>value?`<time datetime="${value}">${calendarDay(value)}</time>`:'',skills=R.skillsOf(b)
 const tech=[fact('File formats',b.formats.map(esc).join(', ')),fact('Production method',b.methods.map(esc).join(', ')),fact('Dimensions',esc(b.dimensions)),fact('Revision rounds',b.revisions===null?'':b.revisions||'None included')].join('')
 const links=[b.site&&outside(b.site),b.social&&outside(b.social)].filter(Boolean).join(' · ')
 const heading=preview?'h2':'h1'
 return `<article class="briefPage"><header class="briefHero"><div class="briefCover">${briefCover({...b,cover:b.cover||b.refs[0]?.image},{lazy:false,small:false})}</div>
 <div class="briefIntro"><div class="briefMarks">${briefState(b)}${exampleMark(b)}</div><${heading} class="pageHeading">${esc(b.title)}</${heading}>
 <div class="briefBrand">${brandMark(b)}<div><strong>${esc(b.brand)}${verifiedBrand(b)}</strong><p>${[esc(R.place(b)),preview?'Not published yet':'Posted '+soft(b.at),b.edited&&!preview?'Edited '+soft(b.edited):''].filter(Boolean).join(' · ')}</p></div></div>
 <dl class="briefFacts">${fact('Budget',R.budgetText(b)+(b.negotiable?'<small>Negotiable</small>':b.fixed&&b.min?'<small>Fixed</small>':''))}${fact('Apply by',briefDates(b)+(b.open?`<small>${calendarDay(b.deadline)}</small>`:''))}${fact('Delivery',day(b.delivery)||'To be agreed')}</dl>
 ${b.hidden?`<p class="hiddenNote">${b.mine?'The STAK team hid this brief. Only you can see it.':'Hidden. Only its brand and the STAK team can see it.'}</p>`:''}
 ${b.invite?inviteHTML(b):''}
 ${b.reasons?.length?`<p class="briefWhy">${glyph('check')}${b.reasons.map(esc).join('. ')}</p>`:''}
 <div class="briefHeroActs">${preview?'<span class="primary" aria-hidden="true">Apply Now</span>':closedNote(b)+applyButton(b,'primary')+saveBriefButton(b,true)+shareBriefButton(b,true)}</div></div></header>
 <div class="briefBody"><div class="briefMainText">
 ${part('project','Project description',text(b.description))}
 ${part('brand','About the brand',text(b.intro)+(links?`<p>${links}</p>`:'')+(b.artist&&b.artist!=='0'&&!b.example?`<p><a href="#artist/${b.artist}">See their work on STAK</a></p>`:''))}
 ${part('concept','Collection concept',text(b.concept))}
 ${part('direction','Creative direction',titled('Desired look',b.look)+titled('Inspiration',b.inspiration)+titled('Include',b.include)+titled('Avoid',b.avoid))}
 ${part('styles','Preferred design styles',b.styles.length?`<p class="talentTags">${b.styles.map(s=>`<span>${esc(s)}</span>`).join('')}</p>`:'')}
 ${part('audience','Target audience',text(b.audience))}
 ${part('references','Visual references',(b.colors.length?`<div class="swatches" role="img" aria-label="Color palette: ${b.colors.join(', ')}">${b.colors.map(c=>`<span style="--c:${c}"><i></i>${c}</span>`).join('')}</div>`:'')+(b.refs.length?`<div class="refGrid">${b.refs.map((r,i)=>`<figure><button ${preview?'disabled':''} data-ref="${i}" aria-label="Enlarge ${esc(r.note||r.kind)}"><img loading="lazy" decoding="async" src="${esc(briefPicture(r.image))}" alt="${esc(r.note||r.kind+' for '+b.title)}"></button><figcaption><b>${esc(r.kind)}</b>${esc(r.note)}</figcaption></figure>`).join('')}</div>`:''))}
 ${part('deliverables','Required deliverables',(b.count?`<p class="briefCount">${plural(b.count,'final design')}</p>`:'')+list(b.outputs)+text(b.deliver))}
 ${part('tech','Technical specifications',tech&&`<dl class="briefTable">${tech}</dl>`)}
 ${part('budget','Budget',`<p class="briefCount">${R.budgetText(b)}</p><p>${b.negotiable?'The brand is open to talk about the amount. ':b.fixed&&b.min?'A fixed amount for the whole project. ':''}STAK does not handle payments. Agree on the price and pay each other directly.</p>`)}
 ${part('timeline','Timeline',`<ol class="briefTime"><li><b>Apply by</b>${day(b.deadline)}<span>Last day to send an application</span></li>${b.starts?`<li><b>Project starts</b>${day(b.starts)}<span>When the brand expects to begin</span></li>`:''}<li><b>Final delivery</b>${day(b.delivery)||'To be agreed'}<span>When the finished files are due</span></li></ol>`)}
 ${part('usage','Usage and licensing',(b.usage.length?list(b.usage):'')+text(b.terms)+'<p>These are the brand’s expectations. You agree on the final terms with each other. A brief or an application on STAK does not transfer any rights to your work.</p>')}
 </div>
 <aside class="briefSide" aria-label="Project information"><dl class="briefTable">${fact('Budget',R.budgetText(b)+(b.negotiable?', negotiable':b.fixed&&b.min?', fixed':''))}${fact('Apply by',day(b.deadline))}${fact('Final delivery',day(b.delivery))}${fact('Skills',skills.map(esc).join(', '))}${fact('Apparel',b.garments.map(esc).join(', '))}${fact('Project type',esc(b.kind))}${fact('Location',[b.remote?'Remote':'',esc(R.place(b))].filter(Boolean).join(', '))}${fact('Status',R.statusNames[b.status])}${b.applications?fact('Applications',b.applications):''}</dl>
 ${preview?'':`<div class="briefSideActs">${applyButton(b,'primary')}${saveBriefButton(b,true)}</div>${b.open&&!b.mine&&!b.applied?'<p>You apply with designs you already have on STAK. No free samples or test work.</p>':''}`}</aside></div></article>`
}
const closedNote=b=>b.open||b.mine||b.applied?'':`<p class="closedNote">${{review:'The brand is looking through the applications and takes no new ones.',selected:'The brand chose a designer for this project.',closed:'The brand closed this brief.',expired:'The application deadline has passed.'}[b.status]||''}</p>`
function relatedHTML(b){
 if(!b.related.length)return b.open?'':'<div class="row"><a class="outline" href="#briefs">Explore open briefs</a></div>'
 return `<section class="relatedBriefs" aria-labelledby="relatedTitle"><div class="split row"><h2 id="relatedTitle">Related opportunities</h2><a class="outline" href="#briefs">All briefs</a></div><div class="briefGrid">${b.related.map(briefCard).join('')}</div></section>`
}

// The brand's own tools, above the applications.
function ownTools(b){
 if(!b.mine)return ''
 const s=b.stats,open=b.status==='expired'?false:b.open
 return `<section class="ownBrief" aria-labelledby="ownTitle"><div class="split row"><h2 id="ownTitle">Your brief</h2><div class="row"><a class="primary" href="#applicants/${b.id}">Applicants${b.fresh?' · '+b.fresh+' new':''}</a>${b.state==='selected'?`<a class="outline" href="#post-campaign?brief=${b.id}">Publish the campaign</a>`:''}<a class="outline" href="#edit-brief/${b.id}">Edit</a><button class="outline" id="deleteBrief">Delete</button></div></div>
 <div class="ownState"><label>Status<select id="ownState">${[['open','Open for applications'],['review','In review, no new applications'],['selected','Designer selected'],['closed','Closed']].map(([key,name])=>`<option value="${key}" ${b.state===key?'selected':''}>${name}</option>`).join('')}</select></label>${b.status==='expired'?'<p>The application deadline has passed. Edit the brief and choose a later one to take applications again.</p>':''}</div>
 ${briefStats(s)}
 ${open?`<div class="split row matchTop"><h3>Designers who fit this brief</h3><button class="outline" data-brief-invite="${b.id}">Invite designers</button></div>`:''}</section>`
}
function briefStats(s){
 const tiles=[['Views',compact.format(s.views),'Times the page was opened. The same person counts again after 30 minutes'],['Visitors',compact.format(s.visitors),'Different people who opened it, without you'],['Saves',s.saves,'People who have it saved now'],['Applications',s.applications,'Received and not withdrawn'],['Shortlisted',s.shortlisted,'Applicants you marked'],['Invitations',s.invited?s.answered+' / '+s.invited:'–','Answered out of those you sent'],['Conversion',s.conversion===null?'–':s.conversion+'%','Visitors who then applied'],['Days left',s.daysLeft??'–','Until applications close']]
 return `<dl class="hubStats">${tiles.map(([name,value,what])=>`<div title="${esc(what)}"><dd>${value}</dd><dt>${name}</dt><p>${what}</p></div>`).join('')}</dl>`
}
async function deleteBrief(id,draft,after){
 if(!confirm(draft?'Delete this draft? This can’t be undone.':'Delete this brief and its applications? This can’t be undone. To keep the applications, close the brief instead.'))return
 try{await socialAct('briefDelete',{id});hub.stale();refreshOwnBriefs();dropDraftCopy(id);toast('Deleted.');after()}
 catch(err){toast(err.message)}
}
function bindOwn(root,b,change){
 if(!b.mine)return
 $('deleteBrief').onclick=()=>deleteBrief(b.id,false,()=>{
  // The address of the deleted brief no longer works, so it must not stay in the bar.
  if(prototypeMode)location.hash='briefs?tab=mine'
  else{history.pushState(null,'','/briefs?tab=mine');route()}
 })
 $('ownState').onchange=async e=>{
  const state=e.target.value
  if(['selected','closed'].includes(state)&&b.stats.applications&&!confirm(state==='closed'?'Close this brief? Applicants who are still waiting get a notification.':'Mark that you chose a designer? Applicants who are still waiting get a notification.')){e.target.value=b.state;return}
  e.target.disabled=true
  try{const next=await socialAct('briefState',{id:b.id,state});hub.stale();refreshOwnBriefs();change(next);toast(next.open?'Open for applications.':'Saved. Designers can’t apply now.')}
  catch(err){toast(err.message);e.target.value=b.state;e.target.disabled=false}
 }
}

// The designer's own application, right on the page of the brief.
const workRow=(ids,link=true)=>`<div class="briefWork">${ids.map(designById).filter(Boolean).map(d=>link?`<a href="#design/${d.id}">${talentPicture(d,360)}</a>`:`<span>${talentPicture(d,360)}</span>`).join('')}</div>`
const jobFacts=r=>`<dl class="briefFacts"><div><dt>Proposed budget</dt><dd>${r.budget?briefRules.usd(r.budget):'Not given'}</dd></div><div><dt>Delivery time</dt><dd>${r.days?plural(r.days,'day'):'Not given'}</dd></div><div><dt>Availability</dt><dd>${esc(r.availability||'Not given')}</dd></div></dl>`
// What the brand receives. The preview before sending uses the same.
const jobBody=(r,link=true)=>`${r.intro?`<p class="jobIntro">${esc(r.intro)}</p>`:''}<p class="said">${esc(r.message)}</p>${workRow(r.designs,link)}${jobFacts(r)}${r.notes?`<h3>Notes</h3><p class="said">${esc(r.notes)}</p>`:''}${r.email?`<p class="contact">Contact ${mailLink(r.email)}</p>`:''}`
const talkHTML=(talk,brand)=>talk.length?`<ol class="talk">${talk.map(m=>`<li class="${m.mine?'mine':''}"><p><b>${m.mine?'You':esc(brand)}</b> ${when(m.at)}</p><p class="said">${esc(m.body)}</p></li>`).join('')}</ol>`:''
const talkForm=label=>`<form class="talkForm"><label>${label}<textarea name="body" rows="3" maxlength="1500" required></textarea></label><button class="primary">Send</button></form>`
function applicationHTML(b){
 const r=b.application
 if(!r)return ''
 const over=['accepted','declined','withdrawn','over'].includes(r.standing)
 return `<section class="ownJob" id="application" aria-labelledby="jobTitle"><div class="split row"><h2 id="jobTitle">Your application</h2><p class="jobState ${r.standing}">${briefRules.jobStates[r.standing]}</p></div>
 <p>${{submitted:'Sent '+soft(r.at)+'. '+esc(b.brand)+' has not opened it yet.',review:esc(b.brand)+' is looking at it.',shortlisted:esc(b.brand)+' put you on the shortlist.',contacted:esc(b.brand)+' wrote to you.',accepted:esc(b.brand)+' chose you. Agree on the terms, the price and the dates directly with them.',declined:esc(b.brand)+' went with someone else this time.',withdrawn:'You took this application back'+(b.open?', and you can apply again.':'.'),over:'This project no longer needs applications.'}[r.standing]}</p>
 ${r.standing==='withdrawn'?'':`${talkHTML(r.talk,b.brand)}${r.talk.length?talkForm('Answer '+esc(b.brand)):''}<details ${r.talk.length?'':'open'}><summary>What you sent</summary>${jobBody(r)}</details>
 <div class="row">${r.canEdit?'<button class="outline" id="editJob">Edit application</button>':''}${over?'':'<button class="outline" id="withdrawJob">Withdraw</button>'}</div>`}</section>`
}
function bindTalk(root,send){
 const form=root.querySelector('.talkForm')
 if(!form)return
 form.onsubmit=async e=>{
  e.preventDefault()
  const button=form.querySelector('button')
  button.disabled=true
  try{await send(form.elements.body.value)}
  catch(err){toast(err.message);button.disabled=false}
 }
}
function bindApplication(root,b,change){
 if($('editJob'))$('editJob').onclick=()=>applyForm(b,change)
 if($('withdrawJob'))$('withdrawJob').onclick=()=>withdrawApplication(b.id,change)
 const job=$('application')
 if(job)bindTalk(job,async body=>{change(await socialAct('briefTalk',{id:b.id,body}));toast('Sent to '+b.brand+'.')})
 root.querySelectorAll('[data-invite-answer]').forEach(button=>{button.onclick=()=>answerInvite(b,button.dataset.inviteAnswer,change)})
}
async function withdrawApplication(id,after){
 if(!confirm('Withdraw your application? The brand can’t read it anymore.'))return
 try{const next=await socialAct('briefWithdraw',{id});hub.stale();toast('Withdrawn.');after(next)}
 catch(err){toast(err.message)}
}
async function editApplication(id){
 try{applyForm(await socialRead('brief',{id}),()=>hub.refresh())}
 catch(err){toast(err.message)}
}

const inviteHTML=b=>`<div class="inviteNote"><strong>${esc(b.brand)} invited you to apply</strong>${b.invite.message?`<p class="said">“${esc(b.invite.message)}”</p>`:''}${['sent','dismissed'].includes(b.invite.status)&&b.open?`<div class="row">${b.invite.status==='sent'?'<button class="mini" data-invite-answer="dismissed">Not now</button>':''}<button class="mini" data-invite-answer="declined">Decline</button><button class="mini" data-invite-answer="mute">Decline and stop invitations from this brand</button></div>`:b.invite.status==='declined'?'<p>You declined this invitation. You can still apply.</p>':''}</div>`
async function answerInvite(b,answer,change){
 if(answer==='mute'&&!confirm('Decline, and get no more invitations from '+b.brand+'? You can allow them again in your brief preferences.'))return
 try{
  change(await socialAct('briefInviteAnswer',{id:b.id,answer:answer==='mute'?'declined':answer,mute:answer==='mute'}))
  toast(answer==='dismissed'?'Fine. The brief stays open if you change your mind.':'Declined.')
 }catch(err){toast(err.message)}
}

// Applying: pick work that is already on STAK, write a few lines, look at it once, send.
const applyDrafts=new Map()
async function openApply(id){
 if(needsLogin('to apply to this brief',()=>openApply(id)))return
 let b
 try{b=await socialRead('brief',{id})}
 catch(err){return toast(err.message)}
 if(b.mine)return toast('This is your own brief.')
 if(b.applied)return toast('You already applied to this brief.')
 if(!b.open)return toast('This brief no longer takes applications.')
 applyForm(b,next=>{
  hub.refresh()
  if(routeKey().startsWith('brief/'))render()
 })
}
function applyForm(b,after){
 const works=everyDesign().filter(ownDesign),old=b.application?.canEdit?b.application:null
 if(!me||!works.length){
  openSheet('Apply with your portfolio',`<p>Brands choose by looking at your designs. ${me?'Upload at least one, then come back to apply.':prototypeMode?'You are looking around as a visitor. Switch to Designer to apply with the designs of a sample label.':'Upload your first design to start your profile, then come back to apply.'}</p><div class="row">${prototypeMode&&!designerView?'<button class="primary" id="applyAs">Switch to Designer</button>':'<button class="primary" id="applyUpload">Upload a design</button>'}</div>`)
  if($('applyUpload'))$('applyUpload').onclick=()=>openUpload()
  if($('applyAs'))$('applyAs').onclick=()=>{changeView(true);modal.close();hub.stale();render();openApply(b.id)}
  return
 }
 const v=applyDrafts.get(b.id)||old||{intro:(me.bio||'').slice(0,300),designs:works.length===1?[works[0].id]:[],budget:b.fixed?b.min:'',availability:{open:'Available now',limited:'Limited availability'}[workState(me)]||'',email:account.email||''}
 // The best matching work comes first.
 const fit=d=>Number(b.styles.includes(talent.styleName(d.style)))*2+Number(b.garments.includes(d.category)),sorted=[...works].sort((x,y)=>fit(y)-fit(x))
 function form(){
  openSheet((old?'Edit your application':'Apply to '+esc(b.brand)),`<form class="collabForm applyForm"><p class="applyTo"><strong>${esc(b.title)}</strong>${briefRules.budgetText(b)} · ${esc(briefRules.timeLeft(b))}</p>
  <div class="applyMe">${portrait(me)}<p><b>${esc(me.name)}</b>${esc([me.city,me.country].filter(Boolean).join(', '))}<br>Your name, place, specialties and portfolio go along by themselves.</p></div>
  <fieldset><legend>Choose one to six designs that fit <span id="pickCount"></span></legend><div class="briefPicks">${sorted.map(d=>`<label><input type="checkbox" name="design" value="${d.id}" ${v.designs.includes(d.id)?'checked':''}>${talentPicture(d,360)}<i>${glyph('check')}</i></label>`).join('')}</div></fieldset>
  <label>Short introduction (optional)<textarea name="intro" rows="2" maxlength="300">${esc(v.intro||'')}</textarea></label>
  <label>Your proposal<textarea name="message" rows="5" maxlength="1500" minlength="30" required placeholder="Why you fit this brief and how you would approach it. No samples or test work needed.">${esc(v.message||'')}</textarea></label>
  <div class="pair"><label>Proposed budget in USD<input name="budget" inputmode="numeric" maxlength="7" required placeholder="${b.max}" value="${esc(v.budget||'')}"></label><label>Delivery time in days<input name="days" inputmode="numeric" maxlength="3" required placeholder="14" value="${esc(v.days||'')}"></label></div>
  <label>Availability (optional)<input name="availability" maxlength="120" placeholder="Can start next week" value="${esc(v.availability||'')}"></label>
  <label>Additional notes (optional)<textarea name="notes" rows="2" maxlength="600">${esc(v.notes||'')}</textarea></label>
  <label>Contact email<input name="email" type="email" required maxlength="254" autocomplete="email" value="${esc(v.email||'')}"></label>
  <p>Only ${esc(b.brand)} can read your application and your email.</p><p role="alert" id="message"></p><div class="sheetEnd"><button class="collabCta">Preview application ${glyph('go')}</button></div></form>`)
  const el=modal.querySelector('form'),picks=()=>[...el.querySelectorAll('[name=design]:checked')].map(x=>x.value)
  const keep=()=>{Object.assign(v,Object.fromEntries(new FormData(el)),{designs:picks()});delete v.design;applyDrafts.set(b.id,v)}
  const count=()=>{$('pickCount').textContent=picks().length+' of 6'}
  count()
  el.oninput=e=>{
   if(e.target.name==='design'&&picks().length>6){e.target.checked=false;$('message').textContent='Choose up to six designs.'}
   count()
   keep()
  }
  el.onsubmit=e=>{
   e.preventDefault()
   keep()
   const say=(text,name)=>{$('message').textContent=text;el.querySelector('[name='+name+']').focus()}
   if(!v.designs.length)return say('Choose at least one design.','design')
   if(!/^\d+$/.test(v.budget)||!Number(v.budget))return say('Enter your proposed budget in whole US dollars.','budget')
   if(!/^\d+$/.test(v.days)||Number(v.days)<1||Number(v.days)>365)return say('Enter your delivery time in days, from 1 to 365.','days')
   look()
  }
 }
 function look(){
  openSheet('This is what they receive',`<div class="jobPreview"><div class="briefBrand">${portrait(me)}<div><strong>${esc(me.name)}</strong><p>${esc([me.city,me.country].filter(Boolean).join(', '))}</p></div></div>${jobBody({...v,budget:Number(v.budget),days:Number(v.days)},false)}</div>
  <p role="alert" id="message"></p><div class="row sheetEnd"><button class="outline" id="jobBack">Change something</button><button class="primary" id="jobSend">${old?'Save changes':'Send application'}</button></div>`)
  modal.scrollTop=0
  $('jobBack').onclick=form
  $('jobSend').onclick=async e=>{
   e.target.disabled=true
   try{
    const next=await socialAct(old?'briefReplyEdit':'briefReply',{id:b.id,...v})
    applyDrafts.delete(b.id)
    if(old){modal.close();toast('Your application is updated.')}
    else{
     openSheet('Application sent',`<p><b>${esc(b.brand)}</b> can now read your application for “${esc(b.title)}”. You get a notification when they answer. You can change it until they open it.</p><div class="row"><a class="primary" href="#briefs?tab=applied">My Applications</a><button class="outline" id="sentDone">Done</button></div>`)
     $('sentDone').onclick=()=>modal.close()
    }
    after(next)
   }catch(err){if($('message'))$('message').textContent=err.message;e.target.disabled=false}
  }
 }
 form()
}
