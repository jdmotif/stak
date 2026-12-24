// Collaboration requests and the engagement part of the studio's analytics.
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0})
const calendarDay=value=>new Date(value+'T00:00:00').toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'})
// "to" is the designer. "d" is the design the request is about, when it starts from one.
function openCollab(to,d=null){
 if(isSample(to)&&!prototypeMode){
  openSheet('Request collaboration',`${sampleNote(to)}<p class="sampleNext">Post a brief instead. Designers on STAK can read it and reply with their work.</p><div class="row"><button class="primary" data-brief>Post a brief</button><a class="outline" href="#designers">Find a designer</a></div>`)
  return
 }
 const again=()=>{
  const design=d&&designById(d.id),next=design||profiles.find(p=>p.artist===to.artist)||everyDesign().find(w=>w.artist===to.artist)
  if(next&&!ownDesign(next))openCollab(next,design)
 }
 if(needsLogin('to request a collaboration',again))return
 const works=d?[]:storeWorks(to).slice(0,40),state=workState(to)
 const who=`<div class="row to">${avatar({name:to.name,picture:to.picture,artist:null})}<div><p>To <b>${esc(to.name)}</b></p>${hireStatus(to)}</div></div>`
 const piece=d?`<div class="row sheetDesign large"><img src="${esc(coverImage(d).src)}" alt="${esc(d.title)}"><div><small>Referenced design</small><strong>${esc(d.title)}</strong>${who}</div></div>`:who
 // What this designer says they offer comes first.
 const offered=(profiles.find(p=>p.artist===to.artist)||to).services||[],option=k=>`<option>${esc(k)}</option>`,rest=socialTools.collabKinds.filter(k=>!offered.includes(k))
 const kinds=offered.length?`<optgroup label="Offered by ${esc(to.name)}">${offered.map(option).join('')}</optgroup><optgroup label="Something else">${rest.map(option).join('')}</optgroup>`:rest.map(option).join('')
 const today=new Date();today.setMinutes(today.getMinutes()-today.getTimezoneOffset())
 openSheet('Request collaboration',piece+sampleNote(to)+(state==='closed'?`<p class="sampleNote">${esc(to.name)} is not taking on work right now. You can still send your project, but the answer may take a while.</p>`:'')+`<form class="collabForm">${nameField()}
 <label>Project title<input name="title" required maxlength="100" autocomplete="off"></label>
 <label>Service required<select name="kind" required><option value="">Choose a service</option>${kinds}</select></label>
 <label>Project description<textarea name="description" rows="4" maxlength="3000" required placeholder="The pieces you have in mind, quantities, references and how you would use the artwork."></textarea></label>
 ${works.length?`<fieldset><legend>Referenced design (optional)</legend><div class="briefPicks">
 <label class="noPick"><input type="radio" name="design" value="" checked><span>None</span><i>${glyph('check')}</i></label>${works.map(w=>`<label><input type="radio" name="design" value="${w.id}"><img loading="lazy" src="${esc(coverImage(w).src)}" alt="${esc(w.title)}"><i>${glyph('check')}</i></label>`).join('')}</div></fieldset>`:''}
 <div class="pair"><label>Estimated budget in USD (optional)<input name="budget" type="number" inputmode="numeric" min="1" max="9999999" step="1" placeholder="1500"></label>
 <label>Project deadline (optional)<input name="deadline" type="date" min="${today.toISOString().slice(0,10)}"></label></div>
 <label>Contact email<input name="email" type="email" required maxlength="254" autocomplete="email" value="${esc(account.email||'')}"></label>
 <p>Only ${esc(to.name)} can see this request and your email. Sending it is free.</p>
 <p role="alert" id="message"></p><div class="sheetEnd"><button class="collabCta">Send request ${glyph('go')}</button></div></form>`)
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target,button=form.querySelector('.collabCta')
  button.disabled=true
  $('message').textContent=''
  try{
   const {displayName,design,...fields}=Object.fromEntries(new FormData(form))
   await saveName(form)
   await socialAct('collab',{...fields,artist:to.artist,design:d?.id||design||null})
   openSheet('Request sent',`<p>“${esc(fields.title.trim())}” is with ${esc(to.name)} now. They get a notification and see it in their studio. You are notified when they answer, and you can follow the status in My Studio.</p><div class="row"><a class="primary" href="#studio/requests">Track this request</a><button class="outline" id="sentDone">Done</button></div>`)
   $('sentDone').onclick=()=>modal.close()
  }catch(err){$('message').textContent=err.message;button.disabled=false}
 }
}
let requestSide='incoming'
async function mountRequests(){
 const root=$('requests')
 if(!mySocial.signedIn){
  root.innerHTML=`<h2>Collaboration requests</h2><p>${account.enabled?'Create an account to receive requests here. They hold private contact details, so they need a login.':'Connect to the STAK server to see your requests.'}</p>`
  return
 }
 root.innerHTML='<h2>Collaboration requests</h2><p role="status">Loading requests…</p>'
 let data
 try{data=await socialRead('collabs')}
 catch{root.innerHTML='<h2>Collaboration requests</h2><p role="alert">Requests did not load. Please refresh.</p>';return}
 if(!root.isConnected)return
 if(!data.incoming.length&&data.outgoing.length)requestSide='outgoing'
 function card(r){
  const incoming=requestSide==='incoming',name=r.who.artist?`<a href="#artist/${r.who.artist}">${esc(r.who.name)}</a>`:esc(r.who.name)
  return `<li class="request" data-request="${r.id}"><div class="requestTop">${avatar(r.who)}<div><p>${incoming?'From':'To'} ${name} · ${when(r.at)}</p><h3>${esc(r.title)}</h3></div><span class="status ${r.status}">${r.status}</span></div>
  <dl><div><dt>Service</dt><dd>${esc(r.kind)}</dd></div><div><dt>Design</dt><dd>${designById(r.design)?`<a href="#design/${r.design}">${esc(r.designTitle)}</a>`:esc(r.designTitle||'None in particular')}</dd></div>
  <div><dt>Budget</dt><dd>${r.budget?dollars.format(r.budget):'Not given'}</dd></div><div><dt>Deadline</dt><dd>${r.deadline?calendarDay(r.deadline):'Open'}</dd></div></dl>
  <p class="said">${esc(r.description)}</p>
  ${incoming&&r.email?`<p class="contact">Contact <a href="mailto:${esc(encodeURIComponent(r.email).replace('%40','@'))}">${esc(r.email)}</a></p>`:''}
  ${r.status==='pending'?`<div class="row">${incoming?'<button class="primary" data-answer="accepted">Accept</button><button class="outline" data-answer="declined">Decline</button>':'<button class="outline" data-answer="withdrawn">Withdraw</button>'}</div>`:
   r.status==='accepted'?`<p>${incoming?'You accepted. Write to them by email to agree on the details.':'Accepted. '+esc(r.who.name)+' has your email and can write to you.'}</p>`:''}</li>`
 }
 function draw(){
  const waiting=data.incoming.filter(r=>r.status==='pending').length,list=data[requestSide]
  root.innerHTML=`<h2>Collaboration requests</h2><div class="sorts" role="group" aria-label="Requests"><button data-side="incoming" aria-pressed="${requestSide==='incoming'}">Incoming${waiting?' · '+waiting+' new':''}</button><button data-side="outgoing" aria-pressed="${requestSide==='outgoing'}">Outgoing</button></div>
  ${list.length?`<ul>${list.map(card).join('')}</ul>`:`<p class="quiet">${requestSide==='incoming'?'No requests yet. They arrive here when someone presses Request collaboration on your portfolio or one of your designs.':'You have not sent a request. Open a portfolio or a design and press Request collaboration.'}</p>`}`
  if(!prototypeMode)updatePage()
 }
 root.onclick=async e=>{
  const side=e.target.closest('[data-side]')
  if(side){requestSide=side.dataset.side;draw();root.querySelector('[data-side='+requestSide+']').focus({preventScroll:true});return}
  const button=e.target.closest('[data-answer]')
  if(!button)return
  const id=button.closest('[data-request]').dataset.request,r=data[requestSide].find(x=>x.id===id),status=button.dataset.answer
  if(status!=='accepted'&&!confirm(status==='declined'?'Decline this request?':'Withdraw this request?'))return
  r.status=status
  draw()
  try{data=await socialAct('collabAnswer',{id,status})}
  catch(err){r.status='pending';toast(err.message)}
  draw()
 }
 draw()
}
async function mountEngagement(root,days,opens){
 if(!root.isConnected)return
 if(!mySocial.signedIn){root.innerHTML=`<p>${account.enabled?'Create an account to see likes, reposts, comments and saves here.':''}</p>`;return}
 let data
 try{data=await socialRead('analytics',{days})}
 catch{root.innerHTML='<p role="alert">Engagement did not load. Please refresh.</p>';return}
 if(!root.isConnected)return
 const {total,period:recent,designs,daily,engaged}=data
 const tiles=[['like','Total likes'],['repost','Total reposts'],['comment','Total comments'],['save','Moodboard saves'],['collab','Collaboration requests']]
 const rate=opens?Math.min(100,100*engaged/opens):0
 const best=designs.filter(d=>d.all).slice(0,5)
 let kind='all'
 const count=row=>kind==='all'?row.like+row.repost+row.comment+row.save:row[kind]
 root.innerHTML=`<h3 class="srOnly">Engagement</h3><div class="engage">${tiles.map(([k,label])=>`<div>${label}<strong>${compact.format(total[k])}</strong><span>+${recent[k]} in ${days} days</span></div>`).join('')}
 <div>Engagement rate<strong>${opens?rate.toFixed(rate&&rate<10?1:0)+'%':'–'}</strong><span>Last ${days} days</span></div></div>
 <div class="panel"><div class="split row trendTop"><small>Engagement over time</small><div class="sorts" role="group" aria-label="Engagement type">${[['all','All'],['like','Likes'],['repost','Reposts'],['comment','Comments'],['save','Saves']].map(([k,label])=>`<button data-trend="${k}" aria-pressed="${k==='all'}">${label}</button>`).join('')}</div></div>
 <div class="chart" id="trend" role="img"></div><div class="row split"><p>${daily[0].date}</p><p id="trendTotal"></p><p>Today · UTC</p></div></div>
 <div class="panel"><small>Most engaged designs</small>${best.length?`<table><thead><tr><th>Design</th><th><abbr title="Likes">Likes</abbr></th><th>Reposts</th><th>Comments</th><th>Saves</th></tr></thead><tbody>${best.map(d=>`<tr><td><a href="#design/${d.id}">${esc(d.title)} ↗</a></td><td>${d.like}</td><td>${d.repost}</td><td>${d.comment}</td><td>${d.save}</td></tr>`).join('')}</tbody></table>`:'<p>No likes, reposts, comments or saves yet.</p>'}</div>
 <p>Totals are what stands today, without your own activity. Engagement rate is the share of design opens in this period by people who then liked, reposted, commented or saved.</p>`
 function trend(){
  const values=daily.map(count),peak=Math.max(1,...values),sum=values.reduce((n,x)=>n+x,0)
  $('trend').innerHTML=values.map((n,i)=>`<div title="${daily[i].date} · ${n}" style="height:${100*n/peak}%"></div>`).join('')
  $('trend').setAttribute('aria-label',sum+' in total, at most '+Math.max(0,...values)+' in a day')
  $('trendTotal').textContent=sum+' in total · best day '+Math.max(0,...values)
 }
 root.querySelector('.sorts').onclick=e=>{
  const button=e.target.closest('[data-trend]')
  if(!button)return
  kind=button.dataset.trend
  root.querySelectorAll('[data-trend]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  trend()
 }
 trend()
 if(!prototypeMode)updatePage()
}
