// Campaigns: the overview, the page of one campaign, and the credits that designers confirm.
const campaignLink=c=>'#campaign/'+(c.slug||c.id)
const campaignAddress=(slug,key='')=>(prototypeMode?location.href.split('#')[0]+'#campaign/'+slug:siteOrigin()+'/campaigns/'+slug)+(key?'?credit='+key:'')
const {listed}=campaignRules
const aiMark='<span class="aiMark">Made with AI</span>'
const campaignState=c=>c.state==='live'?c.hidden?'Hidden by STAK':c.out?'Needs a designer':'Live':campaignRules.statusNames[c.state]
// "Ana, Ben and Cem" in bold, for a line under a title.
const bold=names=>listed(names.map(n=>'<b>'+esc(n)+'</b>'))
function campaignCard(c){
 return `<article class="campaignCard"><a href="${campaignLink(c)}" class="campaignCover"><img loading="lazy" src="${esc(briefPicture(c.cover))}" alt="${esc(c.title)} by ${esc(c.brand)}">${c.ai?aiMark:''}</a>
 <h3><a href="${campaignLink(c)}">${esc(c.title)}</a></h3><p><b>${esc(c.brand)}</b>${c.designers.length?' with '+bold(c.designers):''}</p></article>`
}
const ownCampaignRow=c=>{
 const href=c.state==='draft'?'#post-campaign/'+c.id:campaignLink(c)
 const news=c.state==='back'?'STAK asked for a change. Open it to read what.':c.state==='review'?'STAK looks at your first campaign before it goes live.':c.out?'The designer said this is not theirs. Name another designer to show it again.':c.waiting?plural(c.waiting,'credit')+' waiting for an answer':''
 return `<li><a href="${href}" class="ownCover" tabindex="-1" aria-hidden="true">${c.cover?`<img src="${esc(briefPicture(c.cover))}" alt="">`:''}</a><div><strong><a href="${href}">${esc(c.title||'Untitled campaign')}</a></strong><p>${news}</p></div><span class="campaignState ${c.state}">${campaignState(c)}</span></li>`
}
let campaignTurn=0
async function showCampaigns(){
 const root=$('heading'),turn=++campaignTurn,live=()=>turn===campaignTurn&&routeKey()==='campaigns'
 const publish=`<a class="primary" href="#post-campaign">Publish a campaign ${glyph('go')}</a>`
 const tab=new URLSearchParams(location.hash.split('?')[1]||location.search).get('feed')
 const feed=['following','saved'].includes(tab)?tab:'all'
 const tabs=`<div class="campaignTabs" role="group" aria-label="Campaign feed">${[['all','Latest'],['following','Following'],['saved','Saved']].map(([key,title])=>`<a href="#campaigns${key==='all'?'':'?feed='+key}" ${feed===key?'aria-current="page"':''}>${title}</a>`).join('')}</div>`
 const head=`<div class="findHead campaignsHead"><div class="split row"><div><h1>Campaigns.</h1><p>See what brands made, and who drew it.</p></div>${publish}</div>${tabs}`
 root.innerHTML=`<section class="campaigns">${head}</div><p role="status" class="quiet">Loading campaigns…</p></section>`
 let data
 try{data=await socialRead('campaigns',{feed})}
 catch{if(live())root.querySelector('[role=status]').textContent='Campaigns did not load. Please refresh.';return}
 if(!live())return
 const [first,...rest]=data.items
 const lead=first?`<a class="campaignLead" href="${campaignLink(first)}"><span class="campaignCover"><img src="${esc(briefPicture(first.cover,false))}" alt="${esc(first.title)} by ${esc(first.brand)}">${first.ai?aiMark:''}</span>
  <span class="leadText"><strong class="${[...first.title].length>14?'long':''}">${esc(first.title)}</strong><span><b>${esc(first.brand)}</b>${first.designers.length?' with '+bold(first.designers):''}</span></span></a>`:''
 const own=feed==='all'&&data.mine.length?`<section aria-labelledby="ownCampaigns"><h2 id="ownCampaigns">Your campaigns</h2><ul class="ownCampaigns">${data.mine.map(ownCampaignRow).join('')}</ul></section>`:''
 root.innerHTML=`<section class="campaigns">${head}${lead}</div>
 ${prototypeMode?'<p class="hubDemo"><span class="sampleMark">Example campaigns</span> The brands, designers and campaigns are fictional. Everything you do here stays in this preview.</p>':''}
 ${own}
 ${first?rest.length?`<section aria-labelledby="latestCampaigns"><h2 id="latestCampaigns">Latest</h2><div class="campaignGrid">${rest.map(campaignCard).join('')}</div>${data.more?'<div class="findMore"><button class="outline" id="moreCampaigns">Show more</button></div>':''}</section>`:'':
  feed!=='all'?`<section class="campaignStart"><h2>${feed==='following'?'Follow a brand':'Save a campaign'}</h2><p>${feed==='following'?'Follow a brand on its profile or campaign to see its work here.':'Use Save campaign on a campaign page to keep it here.'}</p><a class="outline" href="#campaigns">Explore campaigns</a></section>`:
  `<section class="campaignStart">${featureHTML(exampleFeature)}<h2>Publish your first campaign.</h2><ol><li><b>Add your photos</b><p>From your own shoot, or on a model from the Design Studio.</p></li><li><b>Name the designer</b><p>Every print shows who drew it. The designer confirms it.</p></li><li><b>Publish</b><p>Your campaign gets its own page, with a link to your shop. It is free.</p></li></ol>${publish}</section>`}
 ${bandHTML('No photoshoot?<br>Use our models.','Put a design on a model in the Design Studio and publish the photos as a campaign.',`<a class="outline" href="/tools/design-studio">Open the Design Studio ${glyph('go')}</a>`)}</section>`
 if($('moreCampaigns'))$('moreCampaigns').onclick=async e=>{
  const button=e.currentTarget
  button.disabled=true
  try{
   const next=await socialRead('campaigns',{feed,skip:data.items.length})
   if(!live())return
   data.items.push(...next.items)
   root.querySelector('.campaignGrid').insertAdjacentHTML('beforeend',next.items.map(campaignCard).join(''))
   if(next.more)button.disabled=false
   else button.remove()
  }catch(err){toast(err.message);button.disabled=false}
 }
 if(!prototypeMode)updatePage(data.items)
}
const bandHTML=(title,text,act)=>`<section class="campaignBand"><h2>${title}</h2><div><p>${text}</p>${act}</div></section>`

// The artwork behind a print. Examples in the prototype bring their own picture.
const printArt=p=>p.art||(designById(p.design)?coverImage(designById(p.design)).src:'')
const confirmedMark=()=>`<span class="confirmed">${glyph('check')} Confirmed by the designer</span>`
const designerName=p=>p.status==='yes'?`<a href="#artist/${esc(p.artist)}">${esc(p.name)}</a>`:esc(p.name)
// One entry per designer, however many prints they drew.
function creditsOf(c){
 const by=new Map()
 for(const p of c.prints)if(p.name&&(!by.has(p.name)||p.status==='yes'))by.set(p.name,p)
 return [...by.values()]
}
const workWith=(p,cls='primary')=>p.mine?'':`<button class="${cls}" data-work-with="${esc(p.artist)}" data-design="${esc(p.design)}">Work with ${esc(p.name)} ${glyph('go')}</button>`
function campaignHTML(c,{preview=false}={}){
 const cover=c.photos[0],credits=creditsOf(c),sure=credits.filter(p=>p.status==='yes'),size=[...c.title].length
 const all=sure.length&&sure.length===credits.length
 const brand=!preview&&c.state==='live'&&!c.hidden&&!c.out?`<a href="#brand/${esc(c.slug)}">${esc(c.brand)} ↗</a>`:esc(c.brand)
 return `<article class="campaignPage ${preview?'preview':''}"><header class="campaignHero"><div class="heroWords"><p class="heroBrand">A campaign by ${brand} ${esc(campaignRules.place(c))}</p>
 <h1 class="${size>26?'long':size>11?'mid':''}">${esc(c.title)}</h1>
 <div><p class="drawnBy">${credits.length?'Drawn by '+listed(credits.map(p=>'<b>'+designerName(p)+'</b>'))+(all?confirmedMark():''):''}</p>
 <div class="row heroActs">${preview?'':sure[0]?workWith(sure[0]):''}${c.shop?`<a class="outline" href="${esc(c.shop)}" target="_blank" rel="noopener noreferrer nofollow ugc">Shop at ${esc(c.brand)} ↗</a>`:''}${!preview&&!c.mine&&c.state==='live'&&!c.hidden&&!c.out?campaignToggle('brandFollow',c.following)+campaignToggle('campaignSave',c.saved):''}${preview?'':`<button class="outline" id="shareCampaign">${shareGlyph()} Share</button>`}</div></div></div>
 <div class="heroPhoto">${cover?`<img src="${esc(briefPicture(cover.image,false))}" alt="${esc(c.title)} by ${esc(c.brand)}">${cover.ai?aiMark:''}`:''}</div></header>
 <section class="tapPrint" aria-labelledby="tapTitle"><h2 id="tapTitle">Tap a print.<br>See who drew it.</h2><div class="tapBody"><div class="tapPhoto"></div><div class="tapArt" aria-live="polite"></div></div><div class="tapThumbs" role="group" aria-label="Photos of this campaign"></div></section>
 <section class="campaignStory"><h2>The story</h2><p class="said">${esc(c.about)}</p></section>
 ${c.story?storyHTML(c):''}
 ${sure.length&&!preview?bandHTML('Like the art?<br>Work with '+(sure.length===1?esc(sure[0].name):'them')+'.','Tell them about your brand and what you need. A request is free.',sure.map(p=>workWith(p,'outline')).join('')):''}
 <section class="campaignCredits"><h2>Credits</h2><dl>${[['Brand',brand],['Design',credits.map(p=>designerName(p)+(p.status==='yes'?' <span class="confirmed">'+glyph('check')+'<span class="srOnly">Confirmed</span></span>':'')).join('<br>')],['Photos',esc(c.photographer)],['Models',[esc(c.models),c.photos.some(p=>p.ai)?c.photos.every(p=>p.ai)?'Made with AI':'Some photos are made with AI':''].filter(Boolean).join('. ')],['Place',esc(c.place)],['Released',c.released&&calendarDay(c.released)]].filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></section></article>`
}
// The way from the brief to the campaign, only for campaigns that began with a brief on STAK.
function storyHTML(c){
 const s=c.story,art=designById(s.design),steps=[
  ['The brief',esc(s.title)+(s.applications?'. '+plural(s.applications,'designer')+' applied.':'.'),s.cover&&briefPicture(s.cover)],
  s.designer&&['The designer',esc(s.designer)+' was chosen.',profiles.find(p=>p.artist===c.prints.find(p=>p.design===s.design)?.artist)?.picture],
  ['The artwork',plural(c.prints.length,'print')+' for the campaign.',art?coverImage(art).src:printArt(c.prints.find(p=>p.status==='yes')||{})],
  ['The campaign','Published here, with everyone’s name on it.',briefPicture(c.photos[0].image)]].filter(Boolean)
 return `<section class="briefToStreet"><div class="split row"><h2>From brief to street.</h2>${s.slug?`<a class="outline" href="#brief/${esc(s.slug)}">Read the brief</a>`:''}</div><ol>${steps.map(([name,text,picture],i)=>`<li><span>${picture?`<img loading="lazy" src="${esc(picture)}" alt="">`:i+1}</span><h3>${i+1}. ${name}</h3><p>${text}</p></li>`).join('')}</ol></section>`
}
// The big photo with its markers, the artwork next to it and every other photo below.
function bindPrints(root,c){
 const photo=root.querySelector('.tapPhoto'),art=root.querySelector('.tapArt'),thumbs=root.querySelector('.tapThumbs')
 const usable=c.prints.filter(p=>p.status!=='no')
 let shot=usable[0]?.photo||c.photos[0]?.image,print=usable[0]
 const markers=()=>c.prints.map((p,i)=>[p,i]).filter(([p])=>p.photo===shot&&p.status!=='no')
 function draw(){
  const at=c.photos.find(p=>p.image===shot)
  if(!at)return
  photo.innerHTML=`<img src="${esc(briefPicture(shot,false))}" alt="Photo ${c.photos.indexOf(at)+1} of ${c.photos.length} of ${esc(c.title)}">${at.ai?aiMark:''}${markers().map(([p,i])=>`<button class="printMark" style="left:${p.x*100}%;top:${p.y*100}%" data-print="${i}" aria-pressed="${p===print}" aria-label="Show who drew this print${p.name?': '+esc(p.name):''}">${glyph('plus')}</button>`).join('')}`
  const src=print&&print.status==='yes'&&printArt(print),d=print&&designById(print.design)
  art.innerHTML=!print?'<p class="quiet">There is no print marked in this photo.</p>':
   `${src?`<div class="artFrame"><img src="${esc(src)}" alt="The original artwork by ${esc(print.name)}"></div>`:''}<div><h3>${esc(print.status==='yes'?print.artTitle||d?.title||'The artwork':'Who drew it')}</h3>
   <p>${print.status==='gone'?'The designer of this print is no longer on STAK.':print.name?'Drawn by <b>'+designerName(print)+'</b>':''}</p>${print.status==='yes'?confirmedMark():print.status==='waiting'?`<p class="quiet">${esc(print.name)} has not confirmed this yet. The artwork shows here once they do.</p>`:print.status==='invited'?`<p class="quiet">Named by ${esc(c.brand)}.</p>`:''}
   ${print.status==='yes'?`<div class="row">${d&&!print.art?`<a class="outline" href="#design/${esc(d.id)}">See the design</a>`:`<a class="outline" href="#artist/${esc(print.artist)}">See their portfolio</a>`}</div>`:''}</div>`
  thumbs.innerHTML=c.photos.length<2?'':c.photos.map((p,i)=>`<button data-photo="${i}" aria-pressed="${p.image===shot}" aria-label="Photo ${i+1}"><img loading="lazy" src="${esc(briefPicture(p.image))}" alt=""></button>`).join('')
 }
 photo.onclick=e=>{const b=e.target.closest('[data-print]');if(b){print=c.prints[b.dataset.print];draw();photo.querySelector('[data-print="'+b.dataset.print+'"]')?.focus({preventScroll:true});if(matchMedia('(max-width:760px)').matches&&!root.closest('.preview'))openPrintSheet(root,art)}}
 thumbs.onclick=e=>{const b=e.target.closest('[data-photo]');if(b){shot=c.photos[b.dataset.photo].image;print=markers()[0]?.[0];draw();thumbs.children[b.dataset.photo].focus({preventScroll:true})}}
 draw()
}

async function showCampaign(key){
 const root=$('heading'),turn=++campaignTurn,live=()=>turn===campaignTurn&&routeKey()==='campaign/'+key
 const back=`<a class="row boardBack" href="#campaigns">${icon('M19 12H5M11 6L5 12L11 18')} All campaigns</a>`
 const credit=new URLSearchParams(location.hash.split('?')[1]||location.search).get('credit')||''
 root.innerHTML=back+'<div class="briefLoading" role="status"><span class="srOnly">Loading campaign…</span><i></i><i></i></div>'
 let c
 try{c=await socialRead('campaign',{id:key,...(credit&&{key:credit})})}
 catch(err){
  if(!live())return
  root.innerHTML=back+`<div class="directoryEmpty"><h1 class="pageHeading">Campaign unavailable</h1><p>${esc(err.status===404?'The brand took it down, or the link is not complete.':'It did not load. Please refresh.')}</p><div class="row"><a class="primary" href="#campaigns">See all campaigns</a></div></div>`
  if(!prototypeMode)updatePage()
  return
 }
 if(!live())return
 if(c.state==='draft'){location.replace('#post-campaign/'+c.id);return}
 // One address per campaign, also after its name changed.
 if(!prototypeMode&&location.pathname!=='/campaigns/'+c.slug)history.replaceState(history.state,'','/campaigns/'+c.slug+location.search)
 const draw=()=>{
  root.innerHTML='<div class="campaignRoot">'+back+(c.example?'<p class="hubDemo"><span class="sampleMark">Example campaign</span> The brand and the designers are fictional.</p>':'')+ownBar(c)+campaignStats(c)+checkBar(c)+askBar(c)+claimBar(c)+campaignHTML(c)+
   (c.related.length?`<section class="moreCampaigns"><div class="split row"><h2>More campaigns</h2><a class="outline" href="#campaigns">All campaigns</a></div><div class="campaignGrid">${c.related.map(campaignCard).join('')}</div></section>`:'')+'</div>'
  bindPrints(root,c)
  bindCampaignActivity(root,c)
  if(!c.mine)addReport(root.querySelector('.campaignCredits'),'campaign',c.id,c.title)
  $('shareCampaign').onclick=()=>shareCampaign(c)
  bindBars(root,c,credit,next=>{if(next.gone){toast('Your name is off this campaign.');location.hash='campaigns';return}c={related:c.related,...next};if(live())draw()})
  if(!prototypeMode)updatePage(c)
 }
 draw()
}
// What only the brand sees: where the campaign stands, and who still has to confirm.
function ownBar(c){
 if(!c.mine)return ''
 const text=c.hidden?'STAK hid this campaign. Only you can see it. Use the contact page if you think this is a mistake.':c.state==='review'?'STAK looks at the first campaign of every brand before it goes live. Until then only you can see this page. You get a notification.':c.state==='back'?'STAK asked for a change before this goes live:':c.out?'The designer said this is not theirs, so nobody else can see the page now. Name another designer to show it again.':'Everyone can see this page.'
 const live=c.state==='live',news={yes:p=>esc(p.name)+' confirmed.',waiting:p=>esc(p.name)+(live?' has not answered yet.':' gets the question when this is live.'),invited:p=>esc(p.name)+' is not on STAK yet. '+(live?'Send them the link, so they can confirm it.':'You get a link for them when this is live.'),
  no:()=>'A designer said that this print is not theirs. Choose another design.',gone:()=>'The designer of a print is no longer on STAK.'}
 return `<section class="campaignBar" aria-labelledby="ownBarTitle"><div class="split row"><h2 id="ownBarTitle">Your campaign</h2><div class="row"><a class="outline" href="#edit-campaign/${c.id}">Edit</a><button class="outline" id="deleteCampaign">Delete</button></div></div>
 <p><span class="campaignState ${c.state}">${campaignState(c)}</span> ${text}</p>${c.note?`<blockquote class="said">${esc(c.note)}</blockquote>`:''}
 <ul>${c.prints.map(p=>`<li>${p.status==='yes'?glyph('check'):''}<span>${news[p.status](p)}</span>${p.key&&c.state==='live'?`<button class="mini" data-invite-key="${esc(p.key)}">Copy the link</button>`:''}</li>`).join('')}</ul></section>`
}
// What only an admin sees, on the first campaign of a brand.
const checkBar=c=>c.check?`<section class="campaignBar" aria-labelledby="checkTitle"><h2 id="checkTitle">First campaign of ${esc(c.brand)}</h2><p>Only the brand and you can see it. Look at the photos, the names and the shop link. After your yes, the next campaigns of this brand go live at once.</p>
 <label>What should change? <i>only when you send it back</i><textarea id="checkNote" rows="2" maxlength="500"></textarea></label><div class="row"><button class="primary" data-check="yes">Let it go live</button><button class="outline" data-check="no">Send it back</button></div></section>`:''
const askBar=c=>c.prints.filter(p=>p.mine&&!c.mine).map(p=>{
 const src=printArt(p)
 return `<section class="campaignBar ask">${src?`<img src="${esc(src)}" alt="${esc(designById(p.design)?.title||'Your artwork')}">`:''}<div><h2>${p.status==='yes'?'You confirmed this credit.':'Your art is in a campaign.'}</h2><p>${p.status==='yes'?'Your name links to your portfolio, and the campaign shows there too.':`${esc(c.brand)} says that you drew “${esc(designById(p.design)?.title||'this print')}”. Is that right? Your name links to your portfolio after you say yes.`}</p>
 <div class="row">${p.status==='yes'?'':`<button class="primary" data-credit="yes" data-design="${esc(p.design)}">Yes, I drew this</button>`}<button class="outline" data-credit="no" data-design="${esc(p.design)}">${p.status==='yes'?'Take my name off':'Not mine'}</button></div></div></section>`}).join('')
// Someone who came with the private link of the brand.
function claimBar(c){
 if(!c.invite)return ''
 const own=everyDesign().filter(d=>ownDesign(d))
 return `<section class="campaignBar" id="claimCredit"><h2>Did you draw this, ${esc(c.invite.name)}?</h2>${!mySocial.signedIn?`<p>${esc(c.brand)} named you as the designer. Log in or sign up to confirm it. It is free, and your name will link to your portfolio.</p><div class="row"><button class="primary" id="claimLogin">Log in or sign up</button></div>`:
  own.length?`<p>Choose the design that is in this campaign.</p><div class="briefPicks">${own.slice(0,40).map(d=>`<button data-claim="${esc(d.id)}"><img loading="lazy" src="${esc(coverImage(d).src)}" alt="${esc(d.title)}"></button>`).join('')}</div>`:`<p>Add this design to your portfolio first. Then open this link again to confirm it.</p><div class="row"><button class="primary" data-upload>Upload the design</button></div>`}</section>`
}
function bindBars(root,c,credit,change){
 const run=async(button,work,done)=>{
  button.disabled=true
  try{const next=await work();if(done)toast(done);change(next)}
  catch(err){toast(err.message);button.disabled=false}
 }
 root.querySelector('.campaignRoot').onclick=e=>{
  const at=mark=>e.target.closest('['+mark+']'),b=e.target.closest('button')
  if(!b)return
  if(at('data-work-with')){
   const design=designById(b.dataset.design),to=profiles.find(p=>p.artist===b.dataset.workWith)||everyDesign().find(d=>d.artist===b.dataset.workWith)
   if(to)openCollab(to,design&&!c.example?design:null)
  }else if(at('data-invite-key'))copyLink(campaignAddress(c.slug,b.dataset.inviteKey),'Link copied. Send it to the designer.')
  else if(at('data-credit')){
   const answer=b.dataset.credit
   if(answer==='no'&&!confirm('Take your name and your artwork off this campaign? The brand gets a notification.'))return
   run(b,()=>socialAct('campaignAnswer',{id:c.id,design:b.dataset.design,answer}),answer==='yes'?'Confirmed. Your name links to your portfolio now.':'')
  }else if(at('data-claim'))run(b,async()=>{
   const next=await socialAct('campaignClaim',{id:c.id,key:credit,design:b.dataset.claim})
   history.replaceState(history.state,'',prototypeMode?'#campaign/'+c.slug:'/campaigns/'+c.slug)
   return next
  },'Confirmed. Your name links to your portfolio now.')
  else if(at('data-check')){
   const ok=b.dataset.check==='yes'
   run(b,async()=>{const next=await socialAct('campaignCheck',{id:c.id,ok,note:$('checkNote').value});mySocial.toCheck=Math.max(0,(mySocial.toCheck||1)-1);paintAdminLink();return next},ok?'It is live now. The brand gets a notification.':'Sent back. The brand gets your note.')
  }
 }
 if($('claimLogin'))$('claimLogin').onclick=()=>needsLogin('to confirm your credit',()=>showCampaign(routeKey().split('/')[1]))
 if($('deleteCampaign'))$('deleteCampaign').onclick=async()=>{
  if(!confirm('Delete this campaign? This can’t be undone.'))return
  try{await socialAct('campaignDelete',{id:c.id});toast('Deleted.')
   if(prototypeMode)location.hash='campaigns'
   else{history.pushState(null,'','/campaigns');route()}
  }catch(err){toast(err.message)}
 }
}
async function copyLink(url,text='Link copied.'){
 try{await navigator.clipboard.writeText(url);toast(text)}
 catch{prompt('Copy this link',url)}
}
// Admins see how many first campaigns wait for them, right in the menu.
function paintAdminLink(){$('adminLink').textContent='Admin'+(mySocial.toCheck?' ('+mySocial.toCheck+')':'')}
// "Seen in campaigns" on a portfolio, once the designer confirmed a credit.
async function mountSeen(artist){
 const key=routeKey(),items=await socialRead('campaignsBy',{artist}).catch(()=>[])
 if(!items.length||routeKey()!==key||document.querySelector('.seenIn'))return
 const box=document.createElement('section')
 box.className='seenIn'
 box.innerHTML=`<h2>Seen in campaigns</h2><div class="campaignGrid">${items.map(campaignCard).join('')}</div>`
 const shop=document.querySelector('#heading .storefront')
 ;(shop||$('grid')).after(box)
}

// A picture for Instagram Stories: the photo, the campaign, the brand and who drew it.
async function drawCampaignStory(canvas,c){
 const [width,height]=storySize,pen=canvas.getContext('2d'),paint=getComputedStyle(document.documentElement),color=name=>paint.getPropertyValue('--'+name).trim()
 const [picture]=await Promise.all([loadPicture(briefPicture(c.photos[0].image,false)),document.fonts.load('100px "STAK Display"'),document.fonts.load('600 40px Archivo')])
 canvas.width=width
 canvas.height=height
 const scale=Math.max(width/picture.naturalWidth,height/picture.naturalHeight),w=picture.naturalWidth*scale,h=picture.naturalHeight*scale
 pen.drawImage(picture,(width-w)/2,(height-h)/2,w,h)
 // Dark towards the bottom, so the words stay readable on any photo.
 const shade=pen.createLinearGradient(0,height*.42,0,height*.86)
 shade.addColorStop(0,'#1d1d1f00')
 shade.addColorStop(1,'#1d1d1ff2')
 pen.fillStyle=shade
 pen.fillRect(0,0,width,height)
 const fit=(text,font,size,least)=>{do pen.font=font(size);while(pen.measureText(text).width>940&&(size-=2)>=least);return size}
 const display=size=>size+'px "STAK Display",Impact,sans-serif',plain=size=>'600 '+size+'px Archivo,Arial,sans-serif'
 pen.fillStyle=color('white')
 pen.font=display(64)
 pen.save();pen.translate(70,266);pen.scale(1.8,1.8);pen.fill(new Path2D('M8 1H36L31 9H3ZM5 12H33L28 20H0ZM8 23H36L31 31H3Z'));pen.restore()
 pen.fillText('STAK',154,317)
 const names=listed(creditsOf(c).filter(p=>p.status==='yes').map(p=>p.name)),title=c.title.toUpperCase()
 fit(title,display,230,70)
 pen.fillText(title,70,1400,940)
 fit('Drawn by '+names,plain,46,26)
 if(names)pen.fillText('Drawn by '+names,70,1474,940)
 pen.fillStyle=color('steel')
 fit('For '+c.brand,plain,40,24)
 pen.fillText('For '+c.brand+(c.photos[0].ai?'  ·  Photo made with AI':''),70,1536,940)
}
function shareCampaign(c){
 const link=campaignAddress(c.slug)
 openSheet('Share this campaign',`<div class="shareProfile"><canvas width="${storySize[0]}" height="${storySize[1]}" role="img" aria-label="Picture for Instagram Stories with a photo of ${esc(c.title)} and who drew it"></canvas>
 <div><h3>Link</h3><p class="shareLink">${esc(link.replace(/^https?:\/\//,''))}</p><div class="row"><button class="primary" id="copyCampaign">Copy link</button></div>
 <h3>Picture for Instagram Stories</h3><p>Add it to your story, then paste the link with Instagram’s link sticker so people can tap it.</p>
 <div class="row"><button class="primary" id="saveStory" disabled>Save picture</button><button class="outline" id="sendStory" hidden>Send to an app</button></div><p role="status" id="shareStatus"></p></div></div>`)
 $('copyCampaign').onclick=()=>copyLink(link)
 const canvas=modal.querySelector('canvas')
 offerStory(canvas,drawCampaignStory(canvas,c),'STAK-'+c.slug+'-story.png')
}

// The normal site shows a clearly marked example only until the first public campaign.
const exampleFeature={example:true,title:'Red Moon',brand:'Tokyo Static',cover:'/campaign-petrol.webp',ai:true}
function featureHTML(c){
 const link=c.example?'/?prototype#campaign/red-moon-c0000001':campaignLink(c)
 return `<a class="dropFeature" href="${esc(link)}">
  <div class="dropImage"><img loading="lazy" src="${esc(briefPicture(c.cover))}" alt="${esc(c.title)} by ${esc(c.brand)}">${c.ai?aiMark:''}</div>
  <div class="dropCopy"><small>${c.example?'Example campaign · Fictional brand':'Featured campaign'}</small>
  <h2>${esc(c.title)}</h2><strong>${esc(c.brand)}</strong>
  <p>Tap the prints to meet the artists behind the collection.</p>
  <span class="primary">${c.example?'Explore example':'View campaign'} ${glyph('go')}</span></div></a>`
}
let spotlightVersion=0
async function campaignSpotlight(show){
 const box=$('campaignSpotlight')
 if(!box||box.hidden===!show)return
 const version=++spotlightVersion
 box.hidden=!show
 if(!show){box.replaceChildren();return}
 try{
  const {items}=await socialRead('campaigns')
  if(version===spotlightVersion)box.innerHTML=featureHTML(items[0]||exampleFeature)
 }catch{if(version===spotlightVersion)box.hidden=true}
}

async function showBrand(id){
 const root=$('heading'),turn=++campaignTurn,back='<a class="boardBack row" href="#campaigns">← All campaigns</a>'
 const live=()=>turn===campaignTurn&&routeKey()==='brand/'+id
 root.innerHTML=back+'<p role="status">Loading brand…</p>'
 try{
  const brand=await socialRead('brandProfile',{id})
  if(!live())return
  const {name,items,people,jobs,shop}=brand,first=items[0]
  root.innerHTML=`<article class="brandPage">${back}
   <div class="brandMast">
    <div><small>${brand.example?'Example brand · Fictional':'Brand'} · ${esc(campaignRules.place(brand))}</small>
    <h1>${esc(name)}</h1>
    ${brand.bio?'<p>'+esc(brand.bio)+'</p>':''}
    <p><span data-brand-count>${plural(brand.followers,'follower')}</span> · ${plural(items.length,'campaign')} · ${plural(people.length,'confirmed designer')} · ${plural(jobs.length,'open brief')}</p>
    <div class="row"><a class="primary" href="${campaignLink(first)}">Latest campaign ${glyph('go')}</a>
    ${shop?`<a class="outline" href="${esc(shop)}" rel="noopener noreferrer nofollow ugc" target="_blank">Visit shop ↗</a>`:''}
    ${brand.instagram?`<a class="outline" href="https://www.instagram.com/${encodeURIComponent(brand.instagram)}/" rel="noopener noreferrer nofollow ugc" target="_blank">Instagram ↗</a>`:''}
    ${brand.mine?'':campaignToggle('brandFollow',brand.following)}<button class="outline" id="shareBrand">Copy link</button></div></div>
    <a class="campaignCover" href="${campaignLink(first)}"><img src="${esc(briefPicture(first.cover))}" alt="${esc(first.title)}">${first.ai?aiMark:''}</a>
   </div>
   ${jobs.length?`<section><h2>Open briefs</h2>${jobs.map(b=>`<a class="labelBrief" href="#brief/${esc(b.slug)}">${esc(b.title)} ${glyph('go')}</a>`).join('')}</section>`:''}
   ${people.length?`<section><h2>Designers behind the prints</h2><div class="labelPeople">${people.map(p=>{
    const art=printArt(p)
    return `<a href="#artist/${esc(p.artist)}">${art?`<img src="${esc(art)}" alt="">`:''}<div><strong>${esc(p.name)}</strong><small>View portfolio ↗</small></div></a>`
   }).join('')}</div></section>`:''}
   <section><h2>Campaigns</h2><div class="campaignGrid">${items.map(campaignCard).join('')}</div></section>
  </article>`
  bindCampaignToggle(root,'brandFollow',id)
  $('shareBrand').onclick=()=>copyLink((prototypeMode?location.origin+'/?prototype':siteOrigin()+'/')+'#brand/'+encodeURIComponent(id))
  updatePage(brand)
 }catch(e){if(live())root.innerHTML=back+'<p role="status">'+(e.status===404?'This brand is no longer available.':'Could not load this brand. Please try again.')+'</p>'}
}

// Keep the selected artwork and its author in view when the two columns stack.
function openPrintSheet(root,art){
 const sheet=document.createElement('dialog')
 sheet.className='printSheet'
 sheet.setAttribute('aria-label','Print details')
 sheet.innerHTML='<button class="outline" type="button">Close</button><div class="tapArt">'+art.innerHTML+'</div>'
 root.append(sheet)
 sheet.addEventListener('close',()=>sheet.remove(),{once:true})
 sheet.onclick=e=>{if(e.target===sheet||e.target.closest('button,a'))sheet.close()}
 sheet.showModal()
}
function campaignToggle(kind,on){
 const words=kind==='brandFollow'?['Follow brand','Following']:['Save campaign','Saved']
 return `<button class="outline campaignToggle" data-toggle="${kind}" aria-pressed="${!!on}">${words[Number(!!on)]}</button>`
}
function bindCampaignToggle(root,kind,id){
 const b=root.querySelector('[data-toggle="'+kind+'"]')
 if(!b)return
 b.onclick=async()=>{
  if(needsAccount(kind==='brandFollow'?'to follow this brand':'to save this campaign',()=>b.click()))return
  b.disabled=true
  try{
   const on=b.getAttribute('aria-pressed')!=='true'
   const result=await socialAct(kind,{id,on})
   if(!b.isConnected)return
   b.outerHTML=campaignToggle(kind,on)
   bindCampaignToggle(root,kind,id)
   root.querySelector('[data-toggle="'+kind+'"]').focus({preventScroll:true})
   const n=root.querySelector('[data-brand-count]')
   if(n)n.textContent=plural(result.followers,'follower')
   toast(kind==='brandFollow'?(on?'New campaigns will appear in Following.':'Brand unfollowed.'):(on?'Saved to Campaigns.':'Removed from saved campaigns.'))
  }catch(e){b.disabled=false;toast(e.message)}
 }
}
function campaignStats(c){
 if(!c.mine||!c.stats||c.state!=='live')return ''
 const rows=[['Visitors',c.stats.view],['Print taps',c.stats.print],['Brand page clicks',c.stats.profile],['Contact clicks',c.stats.request],...(c.shop?[['Shop clicks',c.stats.shop]]:[]),['Current saves',c.stats.saved]]
 return `<section class="campaignStats"><small>Only you can see this</small><h2>Campaign activity</h2>
 <dl>${rows.map(([name,count])=>`<div><dt>${name}</dt><dd>${count}</dd></div>`).join('')}</dl>
 <p>Lifetime counts. Each visitor counts once per action. Contact clicks count people who opened the request form. Your own visits are excluded.</p></section>`
}
function bindCampaignActivity(root,c){
 if(c.mine||c.hidden||c.out||c.state!=='live')return
 bindCampaignToggle(root,'campaignSave',c.id)
 bindCampaignToggle(root,'brandFollow',c.id)
 const signal=event=>socialAct('campaignSignal',{id:c.id,event}).catch(()=>{})
 signal('view')
 root.querySelector('.campaignPage').addEventListener('click',e=>{
  if(e.target.closest('.printMark'))signal('print')
  else if(e.target.closest('a[href^="#brand/"]'))signal('profile')
  else if(e.target.closest('[data-work-with]'))signal('request')
  else if(e.target.closest('.heroActs a[target="_blank"]'))signal('shop')
 },true)
}
