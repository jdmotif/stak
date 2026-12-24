// The upload box: images on one side, the design's details on the other.
const photoLimit={count:8,each:8000000,total:30000000}
function photoPicker(form,changed){
 const list=$('picks'),message=$('photoMessage')
 const picks=[]
 const touch=matchMedia('(pointer: coarse)').matches
 let dragged=null
 list.innerHTML=`<li class="add"><label><b aria-hidden="true">＋</b><span class="addText"></span><small>Show the full design, close-ups, the back or the piece on a model. JPG, PNG or WebP, up to 8 MB each.</small><input type="file" accept="image/jpeg,image/png,image/webp" id="photo" multiple></label></li>`
 const adder=list.firstElementChild,input=$('photo')
 function add(files){
  const problems=[]
  for(const file of files){
   const total=picks.reduce((n,p)=>n+p.file.size,file.size)
   if(!['image/jpeg','image/png','image/webp'].includes(file.type))problems.push('“'+file.name+'” is not a JPG, PNG or WebP image.')
   else if(file.size>photoLimit.each)problems.push('“'+file.name+'” is over 8 MB.')
   else if(picks.length===photoLimit.count){problems.push('A design can have up to '+photoLimit.count+' images, so the rest were left out.');break}
   else if(total>photoLimit.total)problems.push('“'+file.name+'” would take the images over 30 MB in total.')
   else picks.push(tile(file))
  }
  draw(problems.join(' '))
 }
 function tile(file){
  const item=document.createElement('li')
  const url=URL.createObjectURL(file)
  item.className='pick'
  item.innerHTML='<button type="button"><img alt=""><span></span></button><button type="button" class="drop">×</button>'
  item.querySelector('img').src=url
  const pick={file,url,item}
  item.ondragstart=e=>{
   dragged=pick
   e.dataTransfer.effectAllowed='move'
   e.dataTransfer.setData('text/plain',file.name)
   item.classList.add('dragging')
  }
  item.ondragend=()=>{
   dragged=null
   list.querySelectorAll('.pick').forEach(el=>el.classList.remove('dragging','target'))
  }
  item.ondragover=e=>{
   if(!dragged||dragged===pick)return
   e.preventDefault()
   item.classList.add('target')
  }
  item.ondragleave=()=>item.classList.remove('target')
  item.ondrop=e=>{
   if(!dragged||dragged===pick)return
   e.preventDefault()
   const to=picks.indexOf(pick)
   picks.splice(to,0,...picks.splice(picks.indexOf(dragged),1))
   draw()
  }
  item.firstElementChild.onclick=()=>{
   // Trade places with the cover, so the other images stay where they were.
   const at=picks.indexOf(pick)
   ;[picks[0],picks[at]]=[picks[at],picks[0]]
   draw()
   $('photoStatus').textContent=file.name+' is now the cover.'
   picks[at].item.firstElementChild.focus()
  }
  item.lastElementChild.onclick=()=>{
   const at=picks.indexOf(pick)
   picks.splice(at,1)
   URL.revokeObjectURL(url)
   item.remove()
   draw()
   ;(picks[Math.min(at,picks.length-1)]?.item.lastElementChild||input).focus()
  }
  return pick
 }
 function draw(problem=''){
  const before=new Map(picks.map(p=>[p,p.item.isConnected&&p.item.getBoundingClientRect()]))
  picks.forEach((p,i)=>{
   if(list.children[i]!==p.item)list.insertBefore(p.item,list.children[i])
   p.item.draggable=picks.length>1
   const [choose,drop]=p.item.children
   choose.disabled=!i
   choose.dataset.cover=i
   choose.setAttribute('aria-label',i?'Set image '+(i+1)+' as the cover':'Cover image')
   choose.lastElementChild.textContent=i?'Set as cover':'★ Cover'
   drop.dataset.drop=i
   drop.setAttribute('aria-label','Remove image '+(i+1))
  })
  list.toggleAttribute('data-many',picks.length>1)
  adder.hidden=picks.length===photoLimit.count
  adder.querySelector('.addText').textContent=picks.length?'Add more':touch?'Tap to choose images':'Drag images here or click to choose'
  $('photoCountNote').textContent=picks.length+' of '+photoLimit.count
  $('photoHint').textContent=picks.length>1?'The cover is what people see first. Pick another with “Set as cover”'+(touch?'.':', or drag to reorder.'):picks.length?'This image is the cover. Add more to build a gallery.':'The first image becomes the cover. You can change it after.'
  message.textContent=problem
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(const [p,from] of before){
   if(!from)continue
   const to=p.item.getBoundingClientRect()
   if(from.left!==to.left||from.top!==to.top)p.item.animate([{transformOrigin:'0 0',transform:`translate(${from.left-to.left}px,${from.top-to.top}px) scale(${from.width/to.width})`},{transformOrigin:'0 0',transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'})
  }
  changed()
 }
 input.onchange=()=>{
  add(input.files)
  input.value=''
 }
 // Files can land anywhere on the box. A missed drop must not open the image in the tab.
 const files=e=>e.dataTransfer?.types.includes('Files')
 form.ondragover=e=>{
  if(!files(e))return
  e.preventDefault()
  form.classList.add('over')
 }
 form.ondragleave=e=>{if(!form.contains(e.relatedTarget))form.classList.remove('over')}
 form.ondrop=e=>{
  if(!files(e))return
  e.preventDefault()
  form.classList.remove('over')
  add(e.dataTransfer.files)
 }
 modal.addEventListener('close',()=>picks.forEach(p=>URL.revokeObjectURL(p.url)),{once:true})
 return {
  start:draw,add,files:()=>picks.map(p=>p.file),
  count:()=>picks.length,
  ask(){
   message.textContent='Add at least one image.'
   input.focus()
   adder.scrollIntoView({block:'center'})
  },
  read:()=>Promise.all(picks.map(({file})=>new Promise((resolve,reject)=>{
   const reader=new FileReader()
   reader.onload=()=>resolve(reader.result)
   reader.onerror=()=>reject(Error('Could not read “'+file.name+'”.'))
   reader.readAsDataURL(file)
  })))
 }
}
// An admin can upload for a designer who has no login yet. Then designer holds their name and what to do with the design.
function openUpload(designer,draft){
 if(!designer&&needsAccount('to upload your designs',()=>openUpload(null,draft)))return
 if(prototypeMode)changeView(true)
 const drops=[...new Set(posts.filter(p=>(designer?p.name===designer.name:p.mine)&&p.collection).map(p=>p.collection))]
 const notice=prototypeMode?'Demo only. Refreshing clears your changes.':online?'':'Start the local server with npm start to publish.'
 modal.innerHTML=`<form class="uploadForm"><header><h2>${designer?'Upload for '+esc(designer.name):'Upload design'}</h2><button type="button" id="closeUpload" aria-label="Close">×</button></header>
 <div class="columns">
 <section aria-labelledby="photoHeading"><div><h3 id="photoHeading">Images</h3><span class="note" id="photoCountNote"></span></div>
 <ul id="picks"></ul>${designer||draft?'':`<div class="mockupHint"><p>Only have the flat artwork? Put it on a 3D garment first. It’s free.</p><button type="button" class="outline" id="makeMockup">Create a mockup</button></div>`}<p id="photoMessage" role="alert"></p><p class="note" id="photoHint"></p><p id="photoStatus" class="srOnly" role="status"></p></section>
 <section><label>Title<input required name="title" maxlength="60" placeholder="Name your design" autocomplete="off"></label>
 <fieldset><legend>What is it?</legend><div class="garments">${categories.slice(1).map((c,i)=>`<label><input type="radio" name="category" value="${c}" required>${icon(garments[i+1])}${c}</label>`).join('')}</div></fieldset>
 <label>Story <small>(optional)</small><textarea name="description" rows="3" maxlength="600" placeholder="Describe the artwork, fabric, fit or print process."></textarea></label>
 <div class="pair"><label>Aesthetic<select name="style">${styles.map(s=>'<option>'+s+'</option>').join('')}</select></label>
 <label>Collection <small>(optional)</small><input name="collection" maxlength="60" list="drops" placeholder="e.g. Summer drop"></label></div><datalist id="drops">${drops.map(c=>'<option>'+esc(c)+'</option>').join('')}</datalist>
 <fieldset class="protect"><legend>Protect your work</legend><label class="row"><input type="checkbox" name="watermark">Add a watermark</label>
 <p class="note">Repeats ${designer?'the designer’s':'your'} name across the pictures. The originals stay unchanged, so it can be turned off later.</p>
 <p class="note">${guideData.aiPromise}</p></fieldset>
 <fieldset id="profileFields" ${me||designer?'hidden':''}><p class="note">First upload? Tell people who made it. You only do this once${account.email?'':', and this browser keeps your profile'}.</p>
 <label>Designer or label name<input required name="name" maxlength="42" value="${esc(designer?.name||me?.name||'')}"></label>
 <div class="pair"><label>Location <small>(optional)</small><input name="city" maxlength="60" value="${esc(me?.city||'')}"></label>
 <label>Shop or portfolio <small>(optional)</small><input type="url" name="link" maxlength="150" placeholder="https://" value="${esc(me?.link||'')}"></label></div></fieldset></section>
 </div>
 <footer><div><p id="message" role="alert"></p><p class="note" id="remaining"></p></div><button type="button" class="outline" id="cancel">Cancel</button><button class="primary" id="publish" ${online?'':'disabled'}>${prototypeMode?'Add to demo':'Publish'}</button></footer></form>`
 const form=modal.querySelector('form')
 const picker=photoPicker(form,progress)
 function progress(){
  const {watermark,name}=form.elements
  $('picks').style.setProperty('--mark',watermark.checked?`url("${watermarkImage(300,300,name.value.trim()||'Your name')}")`:'none')
  const missing=[]
  if(!picker.count())missing.push('an image')
  if(!form.elements.title.value.trim())missing.push('a title')
  if(!form.elements.category.value)missing.push('a type')
  if(!form.elements.name.value.trim())missing.push('your name')
  const last=missing.pop()
  if($('makeMockup'))$('makeMockup').textContent=picker.count()?'Create a mockup with this artwork':'Create a mockup'
  $('remaining').textContent=(last?'Still needed: '+(missing.length?missing.join(', ')+' and ':'')+last+'.':'Ready to publish.')+(notice?' '+notice:'')
 }
 const started=()=>picker.count()||form.elements.title.value.trim()||form.elements.description.value.trim()
 let sending=false
 function leave(){
  if(!sending&&(!started()||confirm('Discard this design?')))modal.close()
 }
 const escape=e=>{
  if(e.target!==modal)return
  e.preventDefault()
  leave()
 }
 modal.addEventListener('cancel',escape)
 modal.addEventListener('close',()=>modal.removeEventListener('cancel',escape),{once:true})
 $('cancel').onclick=$('closeUpload').onclick=leave
 form.oninput=progress
 picker.start()
 if($('makeMockup'))$('makeMockup').onclick=async()=>{
  try{await mockupSite.create(picker.files(),form.elements.title.value.trim(),form.elements.category.value==='Hoodies'?'hoodie':'')}
  catch{$('photoMessage').textContent='The studio could not be opened. Try again.'}
 }
 // Finished pictures from the Mockup Studio.
 if(draft){
  form.elements.title.value=draft.title.slice(0,60)
  form.elements.category.value=draft.category
  picker.add(draft.files)
  modal.addEventListener('close',()=>draft.closed(),{once:true})
 }
 modal.showModal()
 form.onsubmit=async e=>{
  e.preventDefault()
  if(!picker.count())return picker.ask()
  const button=$('publish'),message=$('message'),label=button.textContent
  const fields=Object.fromEntries(new FormData(form))
  sending=button.disabled=true
  button.textContent='Publishing…'
  message.textContent=''
  try{
   const design={...fields,photos:await picker.read()}
   if(designer){
    await designer.publish(design)
    modal.close();designer.after()
   }else{
    await api('POST',design)
    await draft?.sent()
    modal.close();location.hash='artist/'+me.artist;route()
   }
  }catch(err){message.textContent=err.message}
  finally{sending=button.disabled=false;button.textContent=label}
 }
}
