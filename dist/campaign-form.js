// Publish a campaign: photos, story and credits on one page, with a preview that follows along.
const campaignMaker=(()=>{
 const R=campaignRules,spot='stakCampaignDraft',blank=()=>R.tidy({})
 let v=blank(),id=null,state='draft',sources={trusted:false,briefs:[]},tried=false,timer,saving=null,changed=false,turn=0,sending=0
 const live=mine=>mine===turn&&/^(post|edit)-campaign(\/|$)/.test(routeKey())
 const form=()=>document.querySelector('.campaignForm')
 const say=text=>{const line=$('campaignMessage');if(line)line.textContent=text}
 const status=text=>{const line=$('campaignSaved');if(line)line.textContent=text}
 const filled=()=>v.title||v.about||v.photos.length||v.prints.some(R.named)
 const newPrint=design=>({id:crypto.randomUUID(),design:design||'',name:'',photo:v.photos[0]?.image||'',x:.5,y:.42})

 async function show(target,edit){
  const root=$('heading'),mine=++turn,title=edit?'Edit campaign':'Publish a campaign',query=new URLSearchParams(location.hash.split('?')[1]||'')
  observer.disconnect()
  root.innerHTML=`<div class="campaignMaker"><h1 class="pageHeading">${title}</h1><p role="status">Loading…</p></div>`
  if(!mySocial.signedIn){
   root.innerHTML=`<div class="campaignMaker"><h1 class="pageHeading">${title}</h1><div class="directoryEmpty"><h2>Show what you made, and who drew it.</h2><p>Your campaign gets its own page with your photos, your story and a link to your shop. It is free. You need an account to publish.</p><div class="row"><button class="primary" id="campaignLogin">Log in or sign up</button><a class="outline" href="#campaigns">See campaigns</a></div></div></div>`
   $('campaignLogin').onclick=()=>needsLogin('to publish a campaign',()=>show(target,edit))
   return
  }
  v=blank();id=null;state='draft';tried=false;changed=false
  try{
   sources=await socialRead('campaignSources')
   // Photos from the Design Studio go on with the draft that was open before.
   const back=!target&&query.has('studio')&&sessionStorage.getItem(spot)
   if(target||back){
    try{
     const c=await socialRead('campaign',{id:target||back})
     if(!c.mine)throw Object.assign(Error('Only the brand that made this campaign can change it.'),{status:403})
     if(!edit&&c.state!=='draft'){location.replace('#campaign/'+c.slug);return}
     v=R.tidy(c,()=>true);id=c.id;state=c.state
    }catch(err){if(target)throw err}
   }
   if(!id){
    v.brand=me?.name||'';v.city=me?.city||account.city||'';v.country=me?.country||account.country||'';v.shop=me?.link||''
    const last=(await socialRead('campaigns')).mine.find(c=>c.state!=='draft')
    if(last)for(const key of ['brand','city','country','brandBio','instagram'])v[key]=last[key]||''
   }
   if(!v.prints.length)v.prints=[newPrint()]
   const brief=sources.briefs.find(b=>b.id===query.get('brief'))
   if(brief&&!id)useBrief(brief)
  }catch(err){
   if(live(mine))root.innerHTML=`<div class="campaignMaker"><div class="directoryEmpty"><h1 class="pageHeading">Campaign unavailable</h1><p>${esc(err.status?err.message:'It did not load. Please refresh.')}</p><div class="row"><a class="primary" href="#campaigns">All campaigns</a></div></div></div>`
   return
  }
  if(!live(mine))return
  sessionStorage.removeItem(spot)
  draw(edit)
  if(query.has('studio')&&!prototypeMode){
   const files=await mockupSite.taken('campaign').catch(()=>[])
   if(live(mine)&&files.length)addPhotos(files,true)
  }
 }
 // A finished brief fills in the brand and the story, and knows who was chosen.
 function useBrief(b){
  v.brief=b.id
  for(const key of ['brand','city','country'])v[key]=b[key]||v[key]
  v.title||=b.title.slice(0,R.texts.title[0])
  v.about||=[...b.about].slice(0,R.texts.about[0]).join('')
  if(b.cover&&!v.photos.length)v.photos.push({image:b.cover,ai:false})
  touch()
 }

 // Drafts are saved with the account a moment after the last change.
 function touch(){
  changed=true
  preview()
  if(state!=='draft')return
  clearTimeout(timer)
  if(filled())timer=setTimeout(()=>save().catch(()=>{}),1600)
  status('Not saved yet')
 }
 async function save(){
  clearTimeout(timer)
  // One save at a time. What changes meanwhile goes with the next one.
  while(saving)await saving.catch(()=>{})
  if(state!=='draft'||!changed&&id)return id
  const mine=turn
  changed=false
  saving=socialAct('campaignDraft',{...v,...(id&&{id})})
  status('Saving…')
  try{
   const next=await saving
   if(mine===turn){
    id=next.id
    // The address names the draft from now on, so a refresh opens it again.
    if(routeKey()==='post-campaign')history.replaceState(history.state,'','#post-campaign/'+id)
    status('Draft saved')
   }
   return next.id
  }catch(err){changed=true;status('Not saved. '+err.message);throw err}
  finally{saving=null}
 }

 const field=(name,label,{lines=0,type='text',place='',auto='off',required=false,mode=''}={})=>{
  const max=R.texts[name]?.[0],more=`name="${name}" ${max?'maxlength="'+max+'"':''} aria-describedby="err-${name}" ${place?'placeholder="'+esc(place)+'"':''} ${mode?'inputmode="'+mode+'"':''} autocomplete="${auto}"`
  return `<label data-field="${name}">${label}${required?'':' <i>optional</i>'}${lines?`<textarea ${more} rows="${lines}">${esc(v[name])}</textarea>`:`<input ${more} type="${type}" value="${esc(v[name])}">`}<span class="fieldError" id="err-${name}"></span></label>`
 }
 const yes=(name,text)=>`<div data-field="${name}"><label class="row yes"><input type="checkbox" name="${name}" ${v[name]?'checked':''}>${text}</label><span class="fieldError" id="err-${name}"></span></div>`
 const photosHTML=()=>`<ul class="photoEdit">${v.photos.map((p,i)=>`<li><div><img src="${esc(briefPicture(p.image))}" alt="Photo ${i+1}">${i?'':'<b>Cover</b>'}<button type="button" class="iconOnly" data-drop-photo="${i}" aria-label="Remove photo ${i+1}">${glyph('close')}</button></div>
  ${i?`<button type="button" class="mini" data-cover="${i}">Use as cover</button>`:''}<label class="row"><input type="checkbox" data-ai="${i}" ${p.ai?'checked':''}>Made with AI</label></li>`).join('')}</ul>
  ${v.photos.length<R.limits.photos?`<div class="photoSources"><label class="dropZone"><b>Upload your photos</b><span>Choose files or drop them here. JPG, PNG or WebP, up to ${R.limits.photos}.</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple></label>
  <button type="button" class="dropZone" data-studio><b>From the Design Studio</b><span>No photoshoot? Put a design on one of our models.</span></button></div>`:''}<p class="stepNote" id="photoStatus" role="status"></p><span class="fieldError" id="err-photos"></span>`
 function printHTML(p,i){
  const d=p.design&&designById(p.design),src=d&&coverImage(d).src
  return `<li data-print-row="${i}"><div class="printPlace">${p.photo?`<button type="button" class="printSpot" data-spot="${i}" aria-label="Where print ${i+1} is on the photo. Click the print, or move the marker with the arrow keys."><img src="${esc(briefPicture(p.photo))}" alt=""><i style="left:${p.x*100}%;top:${p.y*100}%">${glyph('plus')}</i></button>
   ${v.photos.length>1?`<label><span class="srOnly">Photo of print ${i+1}</span><select data-print-photo="${i}">${v.photos.map((x,n)=>`<option value="${n}" ${x.image===p.photo?'selected':''}>Photo ${n+1}</option>`).join('')}</select></label>`:''}<small>Click the print in the photo</small>`:'<p class="quiet">Add a photo first. Then mark where the print is.</p>'}</div>
  <div class="printWho">${d?`<div class="row chosen"><img src="${esc(src)}" alt=""><div><strong>${esc(d.title)}</strong><p>Drawn by ${esc(d.name)}</p></div></div><button type="button" class="outline" data-pick-design="${i}">Choose another design</button>`:
   `<p><b>Who drew this print?</b></p><button type="button" class="outline" data-pick-design="${i}">Choose a design on STAK</button><label>Not on STAK? Type the designer’s name<input data-print-name="${i}" maxlength="60" value="${esc(p.name)}" autocomplete="off"></label>${p.name?'<p class="stepNote">After you publish you get a link for them, so they can confirm it.</p>':''}`}
  ${v.prints.length>1?`<button type="button" class="textAct" data-drop-print="${i}">Remove this print</button>`:''}</div></li>`
 }
 const printsHTML=()=>`<ul class="printEdit">${v.prints.map(printHTML).join('')}</ul>${v.prints.length<R.limits.prints?`<button type="button" class="outline" data-add-print>Add another print ${glyph('plus')}</button>`:''}<span class="fieldError" id="err-prints"></span>`
 const nextSteps=()=>state!=='draft'?`<li>Your changes ${state==='back'||state==='review'?'go to STAK for a look':'are live as soon as you save'}.</li><li>Designers you add now are asked to confirm.</li>`:
  `${sources.trusted?'<li>Your campaign is live at once.</li>':'<li>STAK looks at your first campaign. After that, your next ones are live at once.</li>'}<li>The designers get a question: did you draw this?</li><li>Once they say yes, their name links to their portfolio.</li><li>You get a link and a picture for Instagram Stories to share.</li>`
 function draw(edit=state!=='draft'){
  $('heading').innerHTML=`<div class="campaignMaker"><div class="makerTop"><a class="row boardBack" href="${edit&&id?'#campaign/'+id:'#campaigns'}">${icon('M19 12H5M11 6L5 12L11 18')} ${edit?'Back to the campaign':'All campaigns'}</a><p id="campaignSaved" role="status">${state==='draft'&&id?'Draft saved':''}</p></div>
  <h1 class="pageHeading">${edit?'Edit campaign':'Publish a campaign'}</h1><div class="makerColumns"><form class="collabForm makerForm campaignForm" novalidate>
  ${sources.briefs.length?`<section class="fromBrief"><label>Did this start with a brief on STAK? <i>optional</i><select name="brief"><option value="">No</option>${sources.briefs.map(b=>`<option value="${b.id}" ${b.id===v.brief?'selected':''}>${esc(b.title)}</option>`).join('')}</select></label><p class="stepNote">It fills in the story, and your page shows the way from the brief to the campaign.</p></section>`:''}
  <section><h2>1. Photos</h2><div data-field="photos" id="photoBox">${photosHTML()}</div></section>
  <section><h2>2. Story</h2><div class="pair">${field('brand','Brand name',{required:true,auto:'organization'})}${field('title','Campaign name',{required:true,place:'Red Moon'})}</div>${field('about','What is it about?',{lines:5,required:true,place:'The idea behind the pieces, in your own words.'})}
  <div class="pair">${field('city','City',{auto:'address-level2'})}${field('country','Country',{auto:'country-name'})}</div><div class="pair">${field('shop','Link to your shop',{mode:'url',place:'brand.com/drop',auto:'url'})}${field('released','Release date',{type:'date'})}</div></section>
  <details class="brandDetails"><summary>Brand profile · optional</summary>
  <p class="stepNote">Your latest public campaign supplies the introduction and links on your brand page.</p>
  ${field('brandBio','About your brand',{lines:3,place:'What makes your label distinctive?'})}
  ${field('instagram','Instagram handle',{place:'@yourbrand'})}</details>
  <section><h2>3. Credits</h2><p class="stepNote">Every campaign on STAK names who drew the prints.</p><div data-field="prints" id="printBox">${printsHTML()}</div>
  <div class="pair">${field('photographer','Photographer')}${field('models','Models')}</div>${field('place','Where the photos were taken')}
  ${yes('rights','We may use these photos and designs.')}${yes('consent','Everyone shown in the photos agreed to it.')}</section>
  <p role="alert" id="campaignMessage"></p><div class="makerEnd">${state==='draft'?'<button type="button" class="outline" id="campaignSave">Save draft</button>':''}<button class="primary" id="campaignSend">${state==='draft'?'Publish campaign':'Save changes'}</button></div></form>
  <aside class="campaignAside"><h2>Preview</h2><div id="campaignPreview" inert></div><button type="button" class="outline" id="campaignFull">See the whole page</button><h3>What happens next</h3><ol>${nextSteps()}</ol></aside></div></div>`
  const el=form()
  el.oninput=el.onchange=take
  el.onclick=press
  el.onkeydown=nudge
  el.onsubmit=e=>{e.preventDefault();send()}
  bindDrop()
  preview()
  if($('campaignSave'))$('campaignSave').onclick=async()=>{
   if(!filled())return say('Add a photo or some words first, then save it.')
   changed=true
   try{await save();toast('Draft saved. Find it under Campaigns.')}catch(err){say(err.message)}
  }
  $('campaignFull').onclick=whole
  if(!prototypeMode)updatePage()
 }
 function shape(){
  const prints=v.prints.filter(R.named).map(p=>{const d=p.design&&designById(p.design);return {...p,name:d?d.name:p.name,artist:d?.artist,status:d?'yes':'invited'}})
  return {...v,id:id||'00000000',slug:'',state,prints,related:[],story:null,title:v.title||'Campaign name',brand:v.brand||'Your brand'}
 }
 function preview(){
  const box=$('campaignPreview')
  if(!box)return
  const c=shape(),cover=c.photos[0]
  box.innerHTML=cover?campaignCard({...c,cover:cover.image,ai:cover.ai,designers:[...new Set(c.prints.map(p=>p.name))]}):'<div class="campaignCard"><span class="campaignCover"></span><h3>'+esc(c.title)+'</h3><p>Your first photo shows here.</p></div>'
 }
 function whole(){
  if(!v.photos.length)return say('Add a photo to see the page.')
  const c=shape()
  openSheet('Preview',`<p>This is how the page looks once your designers have confirmed.</p><div class="workspace campaignPreview">${campaignHTML(c,{preview:true})}</div><div class="row sheetEnd"><button class="primary" id="previewDone">Back to the form</button></div>`)
  modal.firstElementChild.classList.add('wideSheet')
  modal.scrollTop=0
  bindPrints(modal,c)
  $('previewDone').onclick=()=>modal.close()
 }
 const redraw=(box,html)=>{$(box).innerHTML=html();if(box==='photoBox')bindDrop();if(tried)marks()}
 const photosChanged=()=>{
  for(const p of v.prints)if(!v.photos.some(x=>x.image===p.photo))p.photo=v.photos[0]?.image||''
  redraw('photoBox',photosHTML);redraw('printBox',printsHTML);touch()
 }
 function take(e){
  const el=e.target,{name,dataset:d}=el
  if(el.type==='file'){if(e.type==='change'&&el.files.length)addPhotos([...el.files]);return}
  if(d.ai!==undefined)v.photos[d.ai].ai=el.checked
  else if(d.printName!==undefined)v.prints[d.printName].name=el.value
  else if(d.printPhoto!==undefined){v.prints[d.printPhoto].photo=v.photos[el.value].image;redraw('printBox',printsHTML)}
  else if(name==='brief'){
   if(e.type!=='change')return
   const b=sources.briefs.find(b=>b.id===el.value)
   v.brief=''
   if(b){useBrief(b);draw()}
  }else if(name==='rights'||name==='consent')v[name]=el.checked
  else if(name)v[name]=el.value
  else return
  touch()
  if(tried)marks()
 }
 function press(e){
  const at=mark=>e.target.closest('['+mark+']')
  let b
  if(b=at('data-drop-photo')){v.photos.splice(b.dataset.dropPhoto,1);photosChanged()}
  else if(b=at('data-cover')){v.photos.unshift(...v.photos.splice(b.dataset.cover,1));photosChanged()}
  else if(at('data-studio'))studioPhotos()
  else if(at('data-add-print')){v.prints.push(newPrint());redraw('printBox',printsHTML);touch()}
  else if(b=at('data-drop-print')){v.prints.splice(b.dataset.dropPrint,1);redraw('printBox',printsHTML);touch()}
  else if(b=at('data-pick-design'))pickDesign(Number(b.dataset.pickDesign))
  else if((b=at('data-spot'))&&e.detail){
   const box=b.getBoundingClientRect(),part=n=>Math.min(1,Math.max(0,n))
   mark(b,part((e.clientX-box.left)/box.width),part((e.clientY-box.top)/box.height))
  }
 }
 function mark(b,x,y){
  Object.assign(v.prints[b.dataset.spot],{x,y})
  Object.assign(b.querySelector('i').style,{left:x*100+'%',top:y*100+'%'})
  touch()
 }
 // The marker also moves with the arrow keys.
 function nudge(e){
  const b=e.target.closest?.('[data-spot]'),step={ArrowLeft:[-.02,0],ArrowRight:[.02,0],ArrowUp:[0,-.02],ArrowDown:[0,.02]}[e.key]
  if(!b||!step)return
  e.preventDefault()
  const p=v.prints[b.dataset.spot],part=n=>Math.min(1,Math.max(0,n))
  mark(b,part(p.x+step[0]),part(p.y+step[1]))
 }
 function bindDrop(){
  const zone=form().querySelector('label.dropZone')
  if(!zone)return
  zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
  zone.ondragleave=()=>zone.classList.remove('over')
  zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');addPhotos([...e.dataTransfer.files])}
 }
 async function addPhotos(files,ai=false){
  const mine=turn,tell=text=>{const line=$('photoStatus');if(line)line.textContent=text}
  if(sending)return toast('Wait until the other photos are in.')
  sending=1
  let problem=''
  try{
   for(const [i,file] of files.entries()){
    if(v.photos.length>=R.limits.photos){problem='Only '+R.limits.photos+' photos fit, so some were left out.';break}
    tell('Adding photo '+(i+1)+' of '+files.length+'…')
    try{
     const image=await sendPicture(file)
     if(mine!==turn)return
     v.photos.push({image,ai})
     photosChanged()
    }catch(err){problem=err instanceof TypeError?'You seem to be offline. A photo was not added.':err.message}
   }
   if(mine===turn)tell(problem)
  }finally{sending=0}
 }
 // Own Studio projects. Each opens on its model photos, and "Publish a campaign" there leads back here.
 async function studioPhotos(){
  if(prototypeMode)return openSheet('From the Design Studio','<p>In the prototype the Design Studio does not send photos. On the real site you pick a project, choose the models, and the photos land here.</p>')
  openSheet('From the Design Studio','<p>Pick a project. It opens with photos of your design on our models. Choose “Publish a campaign” there, and the photos land here.</p><div id="studioPicks"><p role="status">Loading your projects…</p></div>')
  const items=await mockupSite.recentProjects().catch(()=>[]),box=$('studioPicks')
  if(!box)return
  box.innerHTML=(items.length?`<div class="briefPicks">${items.map(p=>`<button data-project="${esc(p.id)}">${p.thumb?`<img src="${esc(p.thumb)}" alt="">`:''}<span>${esc(p.name)}</span></button>`).join('')}</div>`:'<p class="quiet">You have no projects yet.</p>')+'<div class="row"><button class="primary" data-project="new">Start a new project</button></div>'
  box.onclick=async e=>{
   const b=e.target.closest('[data-project]')
   if(!b)return
   b.disabled=true
   try{
    // The draft waits here until the photos arrive.
    changed=true
    if(state==='draft'){await save();sessionStorage.setItem(spot,id)}
    changed=false
    location.href='/tools/design-studio/project/'+b.dataset.project+'?campaign'
   }catch(err){toast(err.message);b.disabled=false}
  }
 }
 // Designs on STAK. The ones by designers of the chosen brief come first, then own designs.
 function pickDesign(i){
  const chosen=new Set(sources.briefs.find(b=>b.id===v.brief)?.designers.map(d=>d.artist)),used=new Set(v.prints.map(p=>p.design)),first=d=>Number(chosen.has(d.artist))*2+Number(ownDesign(d))
  const list=everyDesign().filter(d=>(prototypeMode||!isSample(d))&&!used.has(d.id)).sort((a,b)=>first(b)-first(a))
  openSheet('Whose design is it?',`${list.length?`<label class="inviteFind">Search by designer or design<input type="search" id="designQuery" autocomplete="off" maxlength="60"></label><div class="briefPicks designPicks"></div>`:'<p>No designer has published a design here yet. Close this window and type the designer’s name instead.</p>'}`)
  const box=modal.querySelector('.designPicks')
  if(!box)return
  const paint=()=>{
   const words=searchable($('designQuery').value).split(' ').filter(Boolean),shown=list.filter(d=>{const text=searchable([d.name,d.title,d.collection].join(' '));return words.every(w=>text.includes(w))}).slice(0,40)
   box.innerHTML=shown.map(d=>`<button data-design="${esc(d.id)}"><img loading="lazy" src="${esc(coverImage(d).src)}" alt=""><span><b>${esc(d.title)}</b>${esc(d.name)}</span></button>`).join('')||'<p class="quiet">No matches. If the designer is not on STAK, close this window and type their name.</p>'
  }
  $('designQuery').oninput=paint
  box.onclick=e=>{
   const b=e.target.closest('[data-design]')
   if(!b)return
   v.prints[i].design=b.dataset.design
   v.prints[i].name=''
   modal.close()
   redraw('printBox',printsHTML)
   touch()
  }
  paint()
 }
 // Every problem next to its own field.
 function marks(){
  const problems=R.check(R.tidy(v,()=>true)),el=form()
  el.querySelectorAll('.fieldError').forEach(line=>{line.textContent=problems.find(p=>'err-'+p.field===line.id)?.text||''})
  el.querySelectorAll('[data-field]>:is(input,textarea)').forEach(input=>{input.toggleAttribute('aria-invalid',problems.some(p=>p.field===input.name))})
  return problems
 }
 async function send(){
  tried=true
  say('')
  const [first]=marks()
  if(first){
   const at=form().querySelector('[data-field="'+first.field+'"]')
   if(at.closest('details'))at.closest('details').open=true
   ;(at.querySelector('input,textarea,button')||at).focus({preventScroll:true})
   siteDepth.go(Math.max(0,at.getBoundingClientRect().top+scrollY-siteDepth.pad()-120))
   return say(first.text)
  }
  if(sending)return say('Wait until your photos are in.')
  const button=$('campaignSend')
  button.disabled=true
  clearTimeout(timer)
  try{
   while(saving)await saving.catch(()=>{})
   const fresh=state==='draft',next=await socialAct('campaignPost',{...v,...(id&&{id})})
   turn++
   changed=false
   rememberBrowse()
   history.pushState(null,'','#campaign/'+next.slug)
   route()
   const invited=next.prints.some(p=>p.key)
   if(!fresh)return toast(next.state==='review'?'Saved. STAK takes a look before it goes live.':'Your changes are live.')
   if(next.state==='review')return openSheet('We take a look first',`<p>“${esc(next.title)}” is with STAK now. We look at the first campaign of every brand, and you get a notification when it is live. Your next campaigns go live at once.</p><div class="row"><button class="primary" id="liveDone">See the page</button></div>`),$('liveDone').onclick=()=>modal.close()
   openSheet('Your campaign is live',`<p>The designers you named get a question to confirm their credit.${invited?' For a designer who is not on STAK, copy the link on the page of your campaign and send it to them.':''}</p>${prototypeMode?'<p>On the real site, STAK first looks at a brand’s first campaign.</p>':''}<div class="row"><button class="primary" id="liveShare">Share it</button><button class="outline" id="liveDone">See the page</button></div>`)
   $('liveDone').onclick=()=>modal.close()
   $('liveShare').onclick=()=>shareCampaign(next)
  }catch(err){button.disabled=false;say(err.message)}
 }
 window.addEventListener('beforeunload',e=>{if(form()&&changed&&state!=='draft')e.preventDefault()})
 return {show,
  leave(){
   clearTimeout(timer)
   if(changed&&state==='draft'&&mySocial.signedIn&&filled())save().catch(()=>{})
   else if(changed&&state!=='draft'&&form())toast('Your changes to this campaign were not saved.')
   turn++
   changed=false
  }}
})()
