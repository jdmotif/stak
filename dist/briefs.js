// Briefs: a brand posts what it needs, designers reply with their portfolio. The rules are in social-core.js.
const briefTabs=[['','Open briefs'],['mine','My briefs'],['replied','My replies']]
const briefState=b=>b.hidden?'Hidden':b.open?'':'Closed'
const mailLink=email=>`<a href="mailto:${esc(encodeURIComponent(email).replace('%40','@'))}">${esc(email)}</a>`
let briefKind='',briefTurn=0
async function showBriefs(scope=''){
 if(!briefTabs.some(([key])=>key===scope))scope=''
 const root=$('heading'),turn=++briefTurn
 const live=()=>turn===briefTurn&&routeKey().split('/')[0]==='briefs'
 root.innerHTML=`<div class="briefsPage"><div class="briefsTop"><div><h1 class="pageHeading">Briefs</h1><p>Brands post what they need, with a budget and a deadline. Designers reply with their portfolio.</p></div><button class="primary" id="postBrief">Post a brief</button></div>
 ${mySocial.signedIn?`<nav class="shopNav row" aria-label="Briefs">${briefTabs.map(([key,name])=>`<a href="#briefs${key&&'/'+key}" ${key===scope?'aria-current="page"':''}>${name}</a>`).join('')}</nav>`:''}
 <div id="briefTools" hidden><select id="briefKind" aria-label="Type of work"><option value="">All types of work</option>${briefKinds.map(k=>`<option ${k===briefKind?'selected':''}>${esc(k)}</option>`).join('')}</select><span role="status" id="briefTotal"></span></div>
 <ul class="briefList"></ul><p id="briefStatus" role="status">Loading briefs…</p><button class="outline" id="moreBriefs" hidden>Load more</button></div>`
 $('postBrief').onclick=()=>briefForm()
 const list=root.querySelector('.briefList'),status=$('briefStatus')
 let items=[],asked=0
 async function load(fresh){
  const mine=++asked
  try{
   const page=await socialRead('briefs',{scope:scope||'open',kind:scope?'':briefKind,skip:fresh?0:items.length})
   if(!live()||mine!==asked)return
   items=fresh?page.items:[...items,...page.items]
   $('briefTools').hidden=!!scope||!items.length&&!briefKind
   $('briefTotal').textContent=plural(page.total,'open brief')
   list.innerHTML=items.map(briefRow).join('')
   $('moreBriefs').hidden=!page.more
   status.innerHTML=items.length?'':scope==='mine'?'You have not posted a brief yet.':scope==='replied'?'You have not replied to a brief yet.':briefKind?'No open briefs of this type.':'No open briefs yet. New ones show up here as soon as a brand posts one.'
   if(!prototypeMode)updatePage()
  }catch(err){if(live()&&mine===asked)status.textContent=err.status===401?'Log in to see this.':'Briefs did not load. Please refresh.'}
 }
 $('briefKind').onchange=e=>{briefKind=e.target.value;load(true)}
 $('moreBriefs').onclick=()=>load(false)
 await load(true)
}
const briefRow=b=>`<li><a href="#brief/${b.id}"><div><p>${esc(b.brand)} · ${esc(b.kind)}</p><h2>${esc(b.title)}${briefState(b)?`<span class="state">${briefState(b)}</span>`:''}</h2><p class="briefTeaser">${esc(b.description)}</p></div>
 <dl><div><dt>Budget</dt><dd>${dollars.format(b.budget)}</dd></div><div><dt>Deadline</dt><dd>${calendarDay(b.deadline)}</dd></div><div><dt>${b.replied&&!b.mine?'Status':'Replies'}</dt><dd>${b.replied&&!b.mine?'You replied':b.replies}</dd></div></dl></a></li>`

async function showBrief(id){
 const root=$('heading'),turn=++briefTurn
 const live=()=>turn===briefTurn&&routeKey()==='brief/'+id
 const back=`<a class="row boardBack" href="#briefs">${icon('M19 12H5M11 6L5 12L11 18')} All briefs</a>`
 root.innerHTML=back+'<p role="status">Loading brief…</p>'
 let b
 try{b=await socialRead('brief',{id})}
 catch(err){
  if(live()){
   root.innerHTML=back+`<h1 class="pageHeading">Brief unavailable</h1><p>${esc(err.status===404?err.message:'It did not load. Please refresh.')}</p>`
   if(!prototypeMode)updatePage()
  }
  return
 }
 if(!live())return
 const work=list=>`<div class="briefWork">${list.map(designById).filter(Boolean).map(d=>`<a href="#design/${d.id}"><img loading="lazy" src="${esc(d.image)}" alt="${esc(d.title)}"></a>`).join('')}</div>`
 function side(){
  if(b.mine)return `<div class="briefActs"><button class="outline" id="editBrief">Edit</button>${b.open?'<button class="outline" id="closeBrief">Stop taking replies</button>':b.closed?'<button class="outline" id="closeBrief">Open again</button>':''}<button class="outline" id="deleteBrief">Delete</button></div>`
  if(b.reply)return `<p class="briefNote">You replied ${when(b.reply.at)}. ${esc(b.brand)} can see your designs, your profile and your email.</p>`
  if(!b.open)return '<p class="briefNote">This brief is closed.</p>'
  return b.hidden?'':`<button class="collabCta" id="replyBrief">Reply with your work ${glyph('go')}</button><p>Only ${esc(b.brand)} sees your reply.</p>`
 }
 function draw(){
  root.innerHTML=`${back}<div class="briefPage"><div><small>${esc(b.kind)}</small><h1 class="pageHeading">${esc(b.title)}</h1>
  <p class="briefBy">Posted by <strong>${esc(b.brand)}</strong>${b.site?` · <a href="${esc(b.site)}" target="_blank" rel="noopener nofollow ugc">${esc(new URL(b.site).hostname.replace(/^www\./,''))}</a>`:''} · ${when(b.at)}${b.edited?' · Edited':''}</p>
  ${b.hidden?`<p class="hiddenNote">${b.mine?'The STAK team hid this brief. Only you can see it.':'Hidden. Only its brand and the STAK team can see it.'}</p>`:''}
  <p class="said">${esc(b.description)}</p></div>
  <aside class="summary"><dl><div><dt>Budget</dt><dd>${dollars.format(b.budget)}</dd></div><div><dt>Deadline</dt><dd>${calendarDay(b.deadline)}</dd></div><div><dt>Replies</dt><dd>${b.replies}</dd></div><div><dt>Status</dt><dd>${b.open?'Open':'Closed'}</dd></div></dl>
  ${side()}<p>STAK does not handle payments. Agree on the price and pay each other directly.</p></aside></div>
  ${b.reply?`<section class="briefReplies"><h2>Your reply</h2><ul><li><div><p class="said">${esc(b.reply.message)}</p>${work(b.reply.designs)}<p>Contact ${mailLink(b.reply.email)}</p></div><button class="outline" id="withdrawReply">Withdraw reply</button></li></ul></section>`:''}
  ${b.mine?`<section class="briefReplies"><h2>Replies</h2>${b.answers.length?`<ul>${b.answers.map(r=>`<li><div class="briefWho">${avatar(r.who)}<div><strong>${r.who.artist?`<a href="#artist/${r.who.artist}">${esc(r.who.name)}</a>`:esc(r.who.name)}</strong><p>${when(r.at)}</p></div></div>
  <div><p class="said">${esc(r.message)}</p>${work(r.designs)}<p>Contact ${mailLink(r.email)}</p></div>${r.who.artist?`<a class="outline" href="#artist/${r.who.artist}">View portfolio</a>`:''}</li>`).join('')}</ul>`:'<p>No replies yet. You get a notification when a designer replies.</p>'}</section>`:''}`
  if(!b.mine)addReport(root.querySelector('.briefPage .summary'),'brief',b.id,b.title)
  const run=(button,work)=>async()=>{
   button.disabled=true
   try{await work()}
   catch(err){toast(err.message);button.disabled=false}
  }
  const bind=(id,work)=>{const button=$(id);if(button)button.onclick=run(button,work)}
  bind('closeBrief',async()=>{const on=b.open;b=await socialAct('briefClose',{id:b.id,on});if(live())draw();toast(on?'Closed. Designers can’t reply anymore.':'Open for replies again.')})
  bind('deleteBrief',async()=>{
   if(!confirm('Delete this brief and its replies? This can’t be undone.')){$('deleteBrief').disabled=false;return}
   await socialAct('briefDelete',{id:b.id})
   // The address of the deleted brief no longer works, so it must not stay in the bar.
   if(prototypeMode)location.hash='briefs/mine'
   else{history.pushState(null,'','/briefs#briefs/mine');route()}
  })
  bind('withdrawReply',async()=>{
   if(!confirm('Withdraw your reply? The brand can’t see it anymore.')){$('withdrawReply').disabled=false;return}
   b=await socialAct('briefWithdraw',{id:b.id})
   if(live())draw()
  })
  if($('editBrief'))$('editBrief').onclick=()=>briefForm(b,next=>{b=next;if(live())draw()})
  if($('replyBrief'))$('replyBrief').onclick=()=>replyForm(b,next=>{b=next;if(live())draw()})
  if(!prototypeMode)updatePage(b)
 }
 draw()
}
const inputToday=()=>{const d=new Date();d.setMinutes(d.getMinutes()-d.getTimezoneOffset());return d.toISOString().slice(0,10)}
function briefForm(b,after){
 if(needsLogin('to post a brief',()=>briefForm(b,after)))return
 openSheet(b?'Edit brief':'Post a brief',`<form class="collabForm">
 <div class="pair"><label>Brand or company<input name="brand" required maxlength="60" autocomplete="organization" value="${esc(b?.brand||'')}"></label>
 <label>Website (optional)<input name="site" maxlength="150" inputmode="url" autocomplete="url" placeholder="brand.com" value="${esc(b?.site||'')}"></label></div>
 <label>What do you need?<input name="title" required maxlength="100" autocomplete="off" placeholder="Back print for a spring hoodie" value="${esc(b?.title||'')}"></label>
 <label>Type of work<select name="kind" required><option value="">Choose a type</option>${briefKinds.map(k=>`<option ${k===b?.kind?'selected':''}>${esc(k)}</option>`).join('')}</select></label>
 <label>Details<textarea name="description" rows="5" maxlength="3000" required placeholder="The pieces, the look you want, references, and how you will use the artwork.">${esc(b?.description||'')}</textarea></label>
 <div class="pair"><label>Budget in USD<input name="budget" type="number" inputmode="numeric" required min="1" max="9999999" step="1" placeholder="1500" value="${b?.budget||''}"></label>
 <label>Deadline<input name="deadline" type="date" required min="${inputToday()}" value="${b?.deadline||''}"></label></div>
 <p class="briefNoteLine">Everyone can see this brief. Only you see the replies. STAK does not handle payments.</p>
 <p role="alert" id="message"></p><div class="sheetEnd"><button class="collabCta">${b?'Save changes':'Post brief'} ${glyph('go')}</button></div></form>`)
 sendForm(async fields=>{
  const next=await socialAct(b?'briefEdit':'briefPost',{...fields,...(b&&{id:b.id})})
  modal.close()
  if(b)return after(next)
  location.hash='brief/'+next.id
  toast('Your brief is live.')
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
function replyForm(b,after){
 if(needsLogin('to reply to this brief',()=>showBrief(b.id)))return
 const works=everyDesign().filter(ownDesign)
 if(!works.length){
  openSheet('Reply with your work',`<p>Brands choose by looking at your designs. Upload at least one, then come back to reply.</p><div class="row"><button class="primary" id="replyUpload">Upload a design</button></div>`)
  $('replyUpload').onclick=()=>openUpload()
  return
 }
 openSheet('Reply to '+esc(b.brand),`<form class="collabForm"><p>${esc(b.title)} · ${dollars.format(b.budget)} · ${calendarDay(b.deadline)}</p>
 <fieldset><legend>Choose one to six designs that fit</legend><div class="briefPicks">${works.map((d,i)=>`<label><input type="checkbox" name="design" value="${d.id}" ${works.length===1&&!i?'checked':''}><img loading="lazy" src="${esc(d.image)}" alt="${esc(d.title)}"><i>${glyph('check')}</i></label>`).join('')}</div></fieldset>
 <label>Message<textarea name="message" rows="5" maxlength="1500" required placeholder="Why you fit this brief, how you would approach it and when you could start."></textarea></label>
 <label>Contact email<input name="email" type="email" required maxlength="254" autocomplete="email" value="${esc(account.email||'')}"></label>
 <p>Only ${esc(b.brand)} sees your reply and your email. Your full portfolio is linked.</p>
 <p role="alert" id="message"></p><div class="sheetEnd"><button class="collabCta">Send reply ${glyph('go')}</button></div></form>`)
 sendForm(async({message,email},form)=>{
  const designs=[...form.querySelectorAll('[name=design]:checked')].map(x=>x.value)
  const next=await socialAct('briefReply',{id:b.id,designs,message,email})
  modal.close()
  after(next)
  toast('Reply sent to '+b.brand+'.')
 })
}
