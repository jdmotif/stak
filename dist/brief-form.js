// Post a Brief: seven steps, kept as a draft while someone works on them. Editing a published brief uses the same steps.
const briefForm=()=>{
 modal.close()
 if(routeKey()==='post-brief')return
 rememberBrowse()
 location.hash='post-brief'
}
const draftSpot='stakBriefDraft'
const localDraft=()=>{try{return JSON.parse(preferences[draftSpot]||'null')}catch{return null}}
function dropDraftCopy(id){if(!id||localDraft()?.id===id)delete preferences[draftSpot]}
const maker=(()=>{
 const R=briefRules,blank=()=>({...R.tidy({}),remote:true})
 let v=blank(),id=null,step=0,editing=null,tried=new Set(),timer,saving=null,changed=false,turn=0,savedAt=0,resume=null
 const box=()=>document.querySelector('.maker7')
 const live=mine=>mine===turn&&/^(post|edit)-brief(\/|$)/.test(routeKey())
 // Copies the brand from the last brief, or else from the account and the profile.
 async function begin(){
  const next=blank()
  try{
   const own=(await socialRead('briefs',{search:'?tab=mine'})).items,last=own.find(b=>b.status!=='draft')
   if(last){
    const b=await socialRead('brief',{id:last.id})
    for(const key of ['brand','country','city','site','social','intro','logo'])next[key]=b[key]
    return next
   }
  }catch{}
  next.brand=me?.name||''
  next.country=me?.country||account.country||''
  next.city=me?.city||account.city||''
  next.site=me?.link||''
  next.social=me?.social||''
  return next
 }
 async function show(target,edit){
  const root=$('heading'),mine=++turn
  observer.disconnect()
  clearTimeout(timer)
  root.innerHTML='<div class="maker7"><h1 class="pageHeading">'+(edit?'Edit brief':'Post a brief')+'</h1><p role="status">Loading…</p></div>'
  if(!mySocial.signedIn){
   root.innerHTML=`<div class="maker7"><h1 class="pageHeading">Post a brief</h1><div class="directoryEmpty"><h2>Looking for creative talent?</h2><p>Share your project with independent apparel graphic designers. It is free. You need an account, so you can come back to your drafts and answer the designers who apply.</p><div class="row"><button class="primary" id="makerLogin">Log in or sign up</button><a class="outline" href="#briefs">See open briefs</a></div></div></div>`
   $('makerLogin').onclick=()=>needsLogin('to post a brief',()=>{})
   return
  }
  try{
   tried=new Set()
   changed=false
   savedAt=0
   editing=null
   if(target){
    const b=await socialRead('brief',{id:target})
    if(!b.mine)throw Object.assign(Error('Only the brand that posted this brief can change it.'),{status:403})
    if(!edit&&b.status!=='draft'){location.replace('#brief/'+b.slug);return}
    const copy=!edit&&localDraft()
    // A copy in this browser is newer when the last save did not reach the server.
    const newer=copy&&copy.id===b.id&&copy.at>(b.edited||b.at)
    v=R.tidy(newer?copy.v:b,()=>true)
    id=b.id
    step=edit?0:newer?copy.step:b.step||0
    editing=edit?b:null
    savedAt=newer?0:b.edited||b.at
    if(edit&&resume?.id===b.id){v=resume.v;step=resume.step;changed=true}
    resume=null
   }else{
    const copy=localDraft()
    if(copy&&!copy.id){v=R.tidy(copy.v,()=>true);id=null;step=copy.step||0}
    else{v=await begin();id=null;step=0}
   }
  }catch(err){
   if(live(mine))root.innerHTML=`<div class="maker7"><div class="directoryEmpty"><h1 class="pageHeading">Brief unavailable</h1><p>${esc(err.status?err.message:'It did not load. Please refresh.')}</p><div class="row"><a class="primary" href="#briefs?tab=mine">My Briefs</a></div></div></div>`
   return
  }
  if(live(mine))draw()
 }
 const filled=()=>v.title||v.description||v.kind||v.garments.length||v.styles.length||v.refs.length||v.cover||v.concept
 // Writing is kept in this browser at once and with the account a moment later.
 function touch(){
  changed=true
  if(editing)return
  try{preferences[draftSpot]=JSON.stringify({id,v,step,at:Date.now()})}catch{}
  clearTimeout(timer)
  if(filled())timer=setTimeout(()=>save().catch(()=>{}),1600)
  status('Not saved yet')
 }
 const status=text=>{const line=$('makerSaved');if(line)line.textContent=text}
 async function save(){
  clearTimeout(timer)
  // One save at a time. What changes meanwhile goes with the next one.
  while(saving)await saving.catch(()=>{})
  if(editing||!changed&&id)return id
  const mine=turn
  changed=false
  saving=socialAct('briefDraft',{...v,step,...(id&&{id})})
  status('Saving…')
  try{
   const next=await saving
   if(mine===turn){
    id=next.id
    savedAt=Date.now()
    if(!changed)delete preferences[draftSpot]
    // The address names the draft from now on, so a refresh opens it again.
    if(routeKey()==='post-brief')history.replaceState(history.state,'','#post-brief/'+id)
    status('Draft saved')
   }
   hub.stale()
   return id
  }catch(err){changed=true;status('Not saved. '+err.message);throw err}
  finally{saving=null}
 }

 const field=(name,label,{lines=0,hint='',type='text',mode='',place='',auto='off',required=false}={})=>{
  const max=R.texts[name]?.[0],more=`name="${name}" ${max?'maxlength="'+max+'"':''} aria-describedby="err-${name}" ${place?'placeholder="'+esc(place)+'"':''} ${mode?'inputmode="'+mode+'"':''} autocomplete="${auto}"`
  return `<label data-field="${name}">${label}${required?'':' <i>optional</i>'}${hint?`<small class="hint">${hint}</small>`:''}${lines?`<textarea ${more} rows="${lines}">${esc(v[name]||'')}</textarea>`:`<input ${more} type="${type}" value="${esc(v[name]??'')}" ${type==='date'?'min="'+inputToday()+'"':''}>`}<span class="fieldError" id="err-${name}"></span></label>`
 }
 const many=(name,label,values,hint='',required=false)=>`<fieldset data-field="${name}"><legend>${label}${required?'':' <i>optional</i>'}</legend>${hint?`<p>${hint}</p>`:''}<div class="pickRow">${values.map(x=>`<label class="pickBox"><input type="checkbox" name="${name}" value="${esc(x)}" ${v[name].includes(x)?'checked':''}><span>${esc(x)}</span></label>`).join('')}</div><span class="fieldError" id="err-${name}"></span></fieldset>`
 const yes=(name,text)=>`<label class="row yes"><input type="checkbox" name="${name}" ${v[name]?'checked':''}>${text}</label>`
 const picture=(name,label,hint)=>`<div class="oneImage of-${name}" data-field="${name}"><h3>${label} <i>optional</i></h3><p>${hint}</p><div>${v[name]?`<img src="${esc(briefPicture(v[name]))}" alt="${name==='cover'?'Your cover':'Your logo'}"><button type="button" class="outline" data-drop-image="${name}">Remove</button>`:''}<label class="outline upload">${v[name]?'Change':'Choose picture'}<input type="file" accept="image/jpeg,image/png,image/webp" data-image="${name}"></label></div></div>`
 const bodies=[
  ()=>`${field('brand','Brand name',{required:true,auto:'organization'})}${picture('logo','Brand logo','JPG, PNG or WebP. A square picture works best.')}
  <div class="pair">${field('country','Country',{auto:'country-name'})}${field('city','City',{auto:'address-level2'})}</div><div class="pair">${field('site','Website',{mode:'url',place:'brand.com',auto:'url'})}${field('social','Instagram or other link',{mode:'url',place:'instagram.com/yourbrand'})}</div>
  ${field('intro','Short introduction',{lines:3,place:'What you make, for whom, and what your brand stands for.'})}`,
  ()=>`${field('title','Project title',{required:true,place:'Motorsport graphics for a summer collection'})}${field('description','Project description',{lines:7,required:true,place:'What you want to make, the pieces, how many, and what a designer needs to know to say yes.'})}
  <fieldset data-field="kind"><legend>Project type</legend><div class="pickRow">${R.kinds.map(k=>`<label class="pickBox"><input type="radio" name="kind" value="${esc(k)}" ${v.kind===k?'checked':''}><span>${esc(k)}</span></label>`).join('')}</div><span class="fieldError" id="err-kind"></span></fieldset>
  ${many('garments','Apparel categories',R.lists.garments,'',true)}<div class="pair">${field('count','Number of designs',{required:true,mode:'numeric',place:'3'})}${field('audience','Target audience',{place:'People who follow vintage racing, 18 to 30'})}</div>
  ${many('skills','Skills you need',R.lists.skills)}${picture('cover','Project cover','Shown on the card and at the top of the page. A wide picture works best. Without one, STAK makes a cover from your title.')}${yes('remote','The designer can work from anywhere')}`,
  ()=>`${many('styles','Preferred styles',R.lists.styles,'Choose up to '+R.limits.styles+'.',true)}${field('concept','Collection concept',{lines:3,place:'The idea that holds the pieces together.'})}${field('look','Desired look',{lines:2,place:'Washed ink, heavy type, slightly off register.'})}${field('inspiration','Creative inspiration',{lines:3,place:'Places, eras, music, films or graphics you keep coming back to.'})}
  <div class="pair">${field('include','Elements to include',{lines:2})}${field('avoid','Elements to avoid',{lines:2})}</div>
  <div data-field="colors"><h3>Color palette <i>optional</i></h3><div class="colorRow">${v.colors.map((c,i)=>`<span><input type="color" value="${c}" data-color="${i}" aria-label="Color ${i+1}"><code>${c}</code><button type="button" class="iconOnly" data-drop-color="${i}" aria-label="Remove color ${i+1}">${glyph('close')}</button></span>`).join('')}${v.colors.length<R.limits.colors?`<button type="button" class="outline" data-add-color>Add a color ${glyph('plus')}</button>`:''}</div></div>
  <div data-field="refs"><h3>Reference pictures and moodboard <i>optional</i></h3><p>Up to ${R.limits.refs} pictures. Everyone can see them, so only add what you may share.</p><ul class="refEdit">${v.refs.map((r,i)=>`<li><img src="${esc(briefPicture(r.image))}" alt="Reference ${i+1}"><select data-ref-kind="${i}" aria-label="What reference ${i+1} shows">${R.refKinds.map(k=>`<option ${k===r.kind?'selected':''}>${k}</option>`).join('')}</select><input data-ref-note="${i}" maxlength="80" value="${esc(r.note)}" placeholder="Short note" aria-label="Note for reference ${i+1}"><button type="button" class="iconOnly" data-drop-ref="${i}" aria-label="Remove reference ${i+1}">${glyph('close')}</button></li>`).join('')}</ul>
  ${v.refs.length<R.limits.refs?'<label class="dropZone"><b>Add pictures</b><span>Choose files or drop them here. JPG, PNG or WebP.</span><input type="file" accept="image/jpeg,image/png,image/webp" multiple data-image="refs"></label>':''}</div>`,
  ()=>`<p class="stepNote">${v.count?'You asked for '+plural(v.count,'final design')+'. ':''}Say what the designer hands over at the end.</p>${many('outputs','Deliverables',R.lists.outputs,'',true)}${field('deliver','More about the deliverables',{lines:3,place:'Three front prints and three matching back prints.'})}${many('formats','File formats',R.lists.formats)}${many('methods','Production method',R.lists.methods)}<div class="pair">${field('dimensions','Dimensions',{place:'Front 30 × 40 cm, 300 dpi'})}${field('revisions','Revision rounds',{mode:'numeric',place:'2'})}</div>`,
  ()=>`<h3>Budget in US dollars</h3>${yes('fixed','One fixed amount for the project')}<div class="pair">${field('min',v.fixed?'Project budget':'Minimum',{required:true,mode:'numeric',place:'500'})}${v.fixed?'':field('max','Maximum',{required:true,mode:'numeric',place:'1200'})}</div>${yes('negotiable','The budget is negotiable')}<p class="stepNote">STAK has no unpaid briefs. The amount is information only: you pay the designer directly.</p>
  <h3>Dates</h3><div class="dateRow">${field('deadline','Application deadline',{type:'date',required:true,hint:'Last day designers can apply'})}${field('starts','Project start',{type:'date',hint:'When the work begins'})}${field('delivery','Final delivery',{type:'date',required:true,hint:'When you need the finished files'})}</div>`,
  ()=>`${many('usage','How you expect to use the artwork',R.lists.usage,'Choose everything that applies.',true)}${field('terms','More about usage',{lines:3,place:'Where, how long and for how many pieces.'})}<p class="stepNote">These are expectations, not a contract. You agree on the final terms directly with the designer. STAK does not transfer any rights through a brief or an application.</p>`,
  review
 ]
 const shape=()=>({...v,id:id||'preview',slug:'',status:'new',open:true,mine:false,hidden:false,verified:false,applications:0,saved:false,applied:false,at:Date.now(),related:[],reasons:[]})
 const problems=()=>R.check(R.tidy(v,()=>true),{ended:!!editing&&!editing.open&&editing.deadline===v.deadline})
 function review(){
  const left=problems(),line=(at,text)=>`<li><div><b>${R.steps[at]}</b><p>${esc(text||'Nothing added')}</p></div><button type="button" class="outline" data-step="${at}" aria-label="Edit ${R.steps[at]}">Edit</button></li>`
  return `${left.length?`<div class="left" role="alert"><strong>${left.length===1?'One thing is':left.length+' things are'} still missing</strong><ul>${left.map(p=>`<li><button type="button" data-step="${p.step}" data-at="${p.field}">${esc(p.text)}</button></li>`).join('')}</ul></div>`:'<p class="stepNote">Everything is there. Have a last look at the page, then publish.</p>'}
  <div class="reviewRow"><ul class="reviewList">${line(0,[v.brand,R.place(v)].filter(Boolean).join(', '))}${line(1,[v.title,v.kind,v.garments.join(', ')].filter(Boolean).join(' · '))}${line(2,[v.styles.join(', '),v.refs.length?plural(v.refs.length,'reference'):''].filter(Boolean).join(' · '))}${line(3,[v.outputs.join(', '),v.formats.join(', ')].filter(Boolean).join(' · '))}${line(4,[typeof v.min==='number'?R.budgetText({min:v.min,max:Number(v.max)||v.min}):'',R.validDay(v.deadline)?'apply by '+calendarDay(v.deadline):'',R.validDay(v.delivery)?'delivery '+calendarDay(v.delivery):''].filter(Boolean).join(' · '))}${line(5,v.usage.join(', '))}</ul>
  <div class="reviewCard" inert>${previewable()?briefCard({...shape(),cover:v.cover||v.refs[0]?.image||''}):''}</div></div><div class="row"><button type="button" class="outline" id="makerPreview">Preview the page</button></div>`
 }
 const previewable=()=>R.validDay(v.deadline)&&v.title
 function draw(focus){
  const left=problems(),bad=at=>left.some(p=>p.step===at),last=step===R.steps.length-1,root=$('heading')
  root.innerHTML=`<div class="maker7"><div class="makerTop"><a class="row boardBack" href="${editing?briefLink(editing):'#briefs?tab=mine'}">${icon('M19 12H5M11 6L5 12L11 18')} ${editing?'Back to the brief':'My Briefs'}</a><p id="makerSaved" role="status">${editing?'':savedAt?'Draft saved':''}</p></div>
  <h1 class="pageHeading">${editing?'Edit brief':'Post a brief'}</h1>
  <nav class="makerSteps" aria-label="Steps"><p>Step ${step+1} of ${R.steps.length}</p><ol>${R.steps.map((name,i)=>`<li><button type="button" data-step="${i}" ${i===step?'aria-current="step"':''} class="${i<6&&!bad(i)?'done':tried.has(i)?'bad':''}"><i>${i<6&&!bad(i)?glyph('check'):i+1}</i><span>${name}</span></button></li>`).join('')}</ol></nav>
  <form class="collabForm makerForm" novalidate><h2 tabindex="-1">${last?'Review and publish':R.steps[step]}</h2>${bodies[step]()}<p role="alert" id="message"></p>
  <div class="makerEnd">${step?'<button type="button" class="outline" id="makerBack">Back</button>':''}${editing?'':'<button type="button" class="outline" id="makerSave">Save as draft</button>'}${last||editing?`<button class="primary" id="makerSend">${editing?'Save changes':'Publish brief'}</button>`:''}${last?'':'<button type="button" class="primary" id="makerNext">Next</button>'}</div></form></div>`
  const form=root.querySelector('form')
  form.oninput=form.onchange=e=>take(e)
  form.onclick=press
  root.querySelector('.makerSteps').onclick=press
  form.onsubmit=e=>{e.preventDefault();if(e.submitter?.id==='makerSend'||!e.submitter)return $('makerSend')?send():go(step+1,true)}
  if($('makerBack'))$('makerBack').onclick=()=>go(step-1)
  if($('makerNext'))$('makerNext').onclick=()=>go(step+1,true)
  if($('makerSave'))$('makerSave').onclick=async()=>{
   if(!filled())return say('Write something first, then save it.')
   changed=true
   try{await save();toast('Draft saved. Find it under My Briefs.')}catch(err){say(err.message)}
  }
  if($('makerPreview'))$('makerPreview').onclick=preview
  drops(form)
  if(tried.has(step))marks()
  root.querySelector('[aria-current=step]').scrollIntoView({block:'nearest',inline:'center'})
  if(focus){
   const spot=focus===true?form.querySelector('h2'):form.querySelector('[data-field="'+focus+'"] :is(input,textarea,select)')||form.querySelector('h2')
   spot.focus({preventScroll:true})
   const y=(focus===true?root:spot).getBoundingClientRect().top+scrollY-siteDepth.pad()-90
   siteDepth.route(Math.max(0,y))
  }
  if(!prototypeMode)updatePage()
 }
 const say=text=>{$('message').textContent=text}
 // The problems of this step, each next to its own field.
 function marks(){
  const form=document.querySelector('.makerForm'),here=problems().filter(p=>p.step===step)
  form.querySelectorAll('.fieldError').forEach(el=>{el.textContent=here.find(p=>'err-'+p.field===el.id)?.text||''})
  form.querySelectorAll('[data-field] :is(input,textarea)').forEach(el=>{el.toggleAttribute('aria-invalid',here.some(p=>p.field===el.closest('[data-field]').dataset.field))})
  return here
 }
 function go(to,forward){
  if(forward){
   tried.add(step)
   const [first]=marks()
   if(first){
    const spot=document.querySelector('.makerForm [data-field="'+first.field+'"]')
    ;(spot?.querySelector('input,textarea')||spot)?.focus({preventScroll:true})
    if(spot)siteDepth.go(Math.max(0,spot.getBoundingClientRect().top+scrollY-siteDepth.pad()-120))
    return
   }
  }
  step=Math.max(0,Math.min(R.steps.length-1,to))
  if(step===R.steps.length-1)for(let i=0;i<6;i++)tried.add(i)
  if(!editing&&filled())save().catch(()=>{})
  draw(true)
 }
 function take(e){
  const el=e.target,{name,dataset:d}=el
  if(el.type==='file'){if(e.type==='change')addImages([...el.files],d.image);return}
  if(d.color!==undefined){v.colors[d.color]=el.value;el.nextElementSibling.textContent=el.value}
  else if(d.refKind!==undefined)v.refs[d.refKind].kind=el.value
  else if(d.refNote!==undefined)v.refs[d.refNote].note=el.value
  else if(Object.hasOwn(R.lists,name))v[name]=R.lists[name].filter(x=>[...document.querySelectorAll('.makerForm [name="'+name+'"]:checked')].some(c=>c.value===x))
  else if(name==='kind')v.kind=el.value
  else if(['fixed','negotiable','remote'].includes(name)){
   v[name]=el.checked
   if(name==='fixed'&&e.type==='change'){v.max=el.checked?v.min:'';touch();return draw('min')}
  }else if(['min','max','count','revisions'].includes(name)){
   const text=el.value.trim()
   v[name]=/^\d+$/.test(text)?Number(text):name==='min'||name==='max'?text:text?NaN:null
   if(name==='min'&&v.fixed)v.max=v.min
   if(Number.isNaN(v[name]))v[name]=null
  }else if(name)v[name]=el.value
  else return
  touch()
  if(tried.has(step))marks()
 }
 function press(e){
  const at=mark=>e.target.closest('['+mark+']'),to=at('data-step')
  const change=run=>{run();touch();draw()}
  if(to){step=Number(to.dataset.step);if(to.dataset.at)tried.add(step);draw(to.dataset.at||true)}
  else if(at('data-drop-image'))change(()=>{v[at('data-drop-image').dataset.dropImage]=''})
  else if(at('data-add-color'))change(()=>v.colors.push(['#1d1d1f','#f5f5f7','#007aff','#aaaaaa','#7a1f1f','#c8b68a'][v.colors.length]))
  else if(at('data-drop-color'))change(()=>v.colors.splice(at('data-drop-color').dataset.dropColor,1))
  else if(at('data-drop-ref'))change(()=>v.refs.splice(at('data-drop-ref').dataset.dropRef,1))
 }
 function drops(form){
  const zone=form.querySelector('.dropZone')
  if(!zone)return
  zone.ondragover=e=>{e.preventDefault();zone.classList.add('over')}
  zone.ondragleave=()=>zone.classList.remove('over')
  zone.ondrop=e=>{e.preventDefault();zone.classList.remove('over');addImages([...e.dataTransfer.files],'refs')}
 }
 // Pictures get smaller here first, so a photo from a phone doesn't take a minute to send.
 async function shrink(file){
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>30e6)throw Error('Choose a JPG, PNG or WebP picture under 30 MB.')
  let img
  try{img=await createImageBitmap(file)}catch{throw Error('“'+file.name+'” could not be read. Choose another picture.')}
  const scale=Math.min(1,1800/Math.max(img.width,img.height)),canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(img.width*scale))
  canvas.height=Math.max(1,Math.round(img.height*scale))
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
  return canvas.toDataURL(file.type==='image/jpeg'?'image/jpeg':'image/webp',.9)
 }
 async function addImages(files,name){
  const mine=turn,room=name==='refs'?R.limits.refs-v.refs.length:1
  if(!files.length)return
  if(files.length>room)toast('Only '+R.limits.refs+' references fit, so some were left out.')
  for(const [i,file] of files.slice(0,room).entries()){
   say(files.length>1?'Adding picture '+(i+1)+' of '+Math.min(room,files.length)+'…':'Adding picture…')
   try{
    const photo=await shrink(file)
    let image=photo
    if(!prototypeMode){
     const res=await fetch('/api/brief-image',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({photo})})
     if(!res.ok)throw Error(await res.text())
     ;({image}=await res.json())
    }
    if(mine!==turn)return
    if(name==='refs')v.refs.push({image,kind:R.refKinds[0],note:''})
    else v[name]=image
    touch()
   }catch(err){
    if(mine!==turn)return
    draw()
    return say(err instanceof TypeError?'You seem to be offline. The picture was not added.':err.message)
   }
  }
  draw()
 }
 function preview(){
  if(!previewable())return say('Add a title and an application deadline to see the page.')
  openSheet('Preview',`<p>This is how designers see your brief.</p><div class="workspace briefPreview">${briefHTML(shape(),{preview:true})}</div><div class="row sheetEnd"><button class="primary" id="previewDone">Back to the form</button></div>`)
  modal.firstElementChild.classList.add('wideSheet')
  modal.scrollTop=0
  $('previewDone').onclick=()=>modal.close()
 }
 async function send(){
  const [first]=problems()
  if(first){
   for(let i=0;i<6;i++)tried.add(i)
   if(editing){step=first.step;return draw(first.field)}
   return draw()
  }
  const button=$('makerSend')
  button.disabled=true
  clearTimeout(timer)
  try{
   while(saving)await saving.catch(()=>{})
   const next=await socialAct(editing?'briefEdit':'briefPost',{...v,...(id&&{id})})
   turn++
   hub.stale()
   if(!editing)delete preferences[draftSpot]
   const fresh=!editing
   changed=false
   refreshOwnBriefs()
   // Opened directly, because a change of the address alone would close the message below again.
   rememberBrowse()
   history.pushState(null,'','#brief/'+next.slug)
   route()
   if(!fresh)return toast('Your changes are live.')
   openSheet('Your brief is live',`<p>“${esc(next.title)}” is open for applications until ${calendarDay(next.deadline)}. You get a notification when a designer applies.</p><p>Invite a few designers whose work fits. That is the quickest way to a first application.</p><div class="row"><button class="primary" data-brief-invite="${next.id}">Find matching designers</button>${shareBriefButton(next,true)}<button class="outline" id="liveDone">See the page</button></div>`)
   $('liveDone').onclick=()=>modal.close()
  }catch(err){button.disabled=false;say(err.message)}
 }
 // Leaving with something unsaved: the draft goes along with the page, an edit asks first.
 window.addEventListener('beforeunload',e=>{if(box()&&changed&&editing)e.preventDefault()})
 return {show,
  leave(){
   clearTimeout(timer)
   if(changed&&editing&&box()){
    const left={id,v,step}
    toast('Your changes to this brief are not live yet.',['Keep editing',()=>{resume=left;location.hash='edit-brief/'+left.id}])
   }
   if(changed&&!editing&&mySocial.signedIn&&filled())save().catch(()=>{})
   turn++
   editing=null
   changed=false
  }
 }
})()
