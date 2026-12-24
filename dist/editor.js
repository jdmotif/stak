let demoThemes={revision:0}
let guardTheme=null
async function themeRequest(data){
 if(prototypeMode){
  if(data){
   const {theme,action}=data
   demoThemes={...demoThemes,draft:theme,revision:demoThemes.revision+1}
   if(action==='publish'){
    demoThemes.previous=demoThemes.published||storeSettings
    demoThemes.published=theme
    storeSettings=theme
   }
  }
  return structuredClone(demoThemes)
 }
 const r=await fetch('/api/theme',data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}:{})
 if(!r.ok)throw Error(await r.text())
 return r.json()
}
function contrast(a,b){
 function luminance(hex){
  return [1,3,5].reduce((n,i,j)=>{
   const c=parseInt(hex.slice(i,i+2),16)/255
   return n+[.2126,.7152,.0722][j]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4)
  },.05)
 }
 const ratio=luminance(a)/luminance(b)
 return Math.max(ratio,1/ratio)
}
async function customizeStore(){
 if(needsAccount('to edit your portfolio',customizeStore))return
 const creator=me
 const works=storeWorks(creator)
 let record
 try{record=await themeRequest()}catch{alert('Could not load your draft. Please retry.');return}
 if(creator!==me||modal.open)return
 const initial=record.draft||record.published||themeFor(creator)
 let t=structuredClone(initial),saved=JSON.stringify(initial),scope='',group='Brand',busy=false,device=innerWidth<=640?390:innerWidth<=900?768:1024,history=[],future=[],state='Normal',lastKey='',lastAt=0
 const groups=['Brand',...Object.keys(fieldsByGroup)]
 const opts=(values,selected)=>values.map(v=>`<option value="${esc(v)}" ${String(v)===String(selected)?'selected':''}>${esc(v)}</option>`).join('')
 modal.innerHTML=`<section class="builder">
 <div class="buildTop row"><div><small>${prototypeMode?'Prototype':'My Studio'}</small><h2>Edit portfolio</h2></div>
 <span id="saveState" role="status"></span>
 <button id="undoTheme" class="outline">Undo</button><button id="redoTheme" class="outline">Redo</button>
 <button id="draftTheme" class="outline">Save draft</button><button id="publishTheme" class="primary">Publish</button><button id="exitTheme" aria-label="Close editor">×</button></div>
 <div id="buildError" role="alert"></div>
 <div class="buildGrid"><aside>
 <label>Customize<select id="themeScope"><option value="">Global styles</option>${Object.entries(themeSections).filter(([k])=>assetsOpen||k!=='shop').map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></label>
 <div class="groups">${groups.map(g=>`<button data-group="${g}">${g}</button>`).join('')}</div>
 <form id="branding"></form>
 <div class="editorFoot"><button id="applyTheme" class="outline">Apply globally</button><button id="resetTheme" class="outline"></button>
 <button id="rollback" class="outline" ${record.previous?'':'hidden'}>Restore previous version</button></div>
 </aside><section class="workspace"><div class="toolsPreview row">
 <select aria-label="Preview width" id="device">${['Phone · 390','Tablet · 768','Desktop · 1024'].map((v,i)=>`<option value="${[390,768,1024][i]}" ${device===[390,768,1024][i]?'selected':''}>${v}</option>`).join('')}</select>
 <select aria-label="Button preview" id="buttonState">${opts(['Normal','Hover','Focus'],'Normal')}</select></div>
 <p>${prototypeMode?'Session only · Refresh resets all changes.':'Drafts stay private until you publish.'} Select a preview section to edit it.</p>
 <div id="previewScroll"><div id="brandPreview"></div></div>
 <p id="contrastInfo"></p>
 </section></div></section>`
 modal.showModal()
 const form=$('branding'),error=$('buildError'),preview=$('brandPreview'),panel=modal.querySelector('aside')
 const dirty=()=>saved!==JSON.stringify(t)
 const status=msg=>{
  $('saveState').textContent=msg||(dirty()?'Unsaved changes':'Saved')
  $('undoTheme').disabled=!history.length||busy
  $('redoTheme').disabled=!future.length||busy
  for(const id of ['publishTheme','draftTheme','exitTheme'])$(id).disabled=busy
  panel.inert=busy
 }
 const leave=e=>{if(dirty()||busy){e.preventDefault();e.returnValue=true}}
 window.addEventListener('beforeunload',leave)
 guardTheme=()=>!busy&&(!dirty()||confirm('Discard unsaved portfolio edits?'))
 guardTheme.url=location.href
 window.stakColors=()=>JSON.stringify([t.global,t.sections]).match(/#[0-9a-f]{6}/gi)||[]
 modal.oncancel=e=>{if(!guardTheme())e.preventDefault()}
 const resize=()=>{
  const scale=Math.min(1,$('previewScroll').clientWidth/device)
  preview.style.width=device+'px';preview.style.zoom=scale
 }
 const watcher=new ResizeObserver(resize)
 watcher.observe($('previewScroll'))
 modal.addEventListener('close',()=>{
  if(!modal.open&&modal.contains(preview))modal.replaceChildren()
  guardTheme=null;window.stakColors=null;modal.oncancel=null;watcher.disconnect();window.removeEventListener('beforeunload',leave)
 },{once:true})
 $('exitTheme').onclick=()=>{if(guardTheme())modal.close()}
 let weightNote=''
 // a drag on one control sends many changes; they count as one undo step
 function mutate(fn,redraw=false,key=''){
  if(busy)return
  const again=key&&key===lastKey&&Date.now()-lastAt<700&&history.length
  lastKey=key;lastAt=Date.now()
  const old=structuredClone(t)
  weightNote=''
  fn()
  if(JSON.stringify(old)!==JSON.stringify(t)){if(!again)history.push(old);if(history.length>80)history.shift();future=[]}
  error.textContent=''
  if(redraw)controls()
  paint()
 }
 function paint(){
  preview.innerHTML=storeMarkup(creator,works,t,true)
  const canvas=preview.firstElementChild
  styleStore(canvas,t)
  canvas.dataset.state=state
  preview.querySelectorAll('a,button,select').forEach(el=>el.tabIndex=-1)
  if(scope)canvas.querySelector('[data-region="'+scope+'"]').classList.add('selectedRegion')
  const v=resolveStyle(t,scope),warnings=weightNote?[weightNote]:[]
  if(v.mode!=='Solid'||v.opacity||(!scope&&!t.global.mode)||scope==='hero')warnings.push('Check text over the image or overlay manually.')
  const blend=(base,top,opacity)=>'#'+[1,3,5].map(i=>Math.round((parseInt(base.slice(i,i+2),16)*(100-opacity)+parseInt(top.slice(i,i+2),16)*opacity)/100).toString(16).padStart(2,'0')).join('')
  const surface=blend(v.base,v.overlay,v.opacity)
  const ratio=contrast(v.ink,surface)
  if(ratio<4.5)warnings.push('Body text below 4.5:1 on fallback color.')
  if(ratio<3)warnings.push('Large text below 3:1.')
  for(const role of ['Primary','Secondary'])for(const suffix of ['','Hover']){
   const fill=v[role+suffix+'Fill']
   if(contrast(v[role+suffix+'Text'],fill==='transparent'?surface:fill)<4.5)warnings.push(role+(suffix?' hover':'')+' below 4.5:1.')
  }
  $('contrastInfo').textContent=warnings.join(' ')||'Text and button contrast ≥ 4.5:1 on solid fills.'
  status()
  resize()
 }
 function change(key,value){
  const prior=resolveStyle(t,scope)
  const values=scope?(t.sections[scope]??={}):t.global
  if(value===undefined)delete values[key]
  else values[key]=value
  if(key.endsWith('Family')&&value&&!fontOptions[value].includes(prior[key.replace('Family','Weight')])){values[key.replace('Family','Weight')]=400;weightNote=value+' supports regular weight only. Weight changed to 400.'}
 }
 function controls(){
  $('themeScope').value=scope
  panel.querySelectorAll('[data-group]').forEach(b=>{b.setAttribute('aria-pressed',String(group===b.dataset.group));b.disabled=!!scope&&b.dataset.group==='Brand'||!!scope&&scope!=='hero'&&b.dataset.group==='Logo'})
  $('applyTheme').hidden=!scope
  $('resetTheme').textContent=scope?'Reset section':'Reset global styles'
  const v=resolveStyle(t,scope),local=scope?t.sections[scope]||{}:t.global
  const file=(key,name)=>`<input type="file" name="${name}" data-file="${key}" accept="image/png,image/jpeg,image/webp"><button type="button" class="mini" data-remove="${key}">Remove image</button>`
  if(group==='Brand'){
   form.innerHTML=`<fieldset class="layoutChoices"><legend>Portfolio layout</legend>
   ${shopLayouts.map(name=>'<button type="button" data-layout="'+name+'" aria-pressed="'+((t.layout||shopLayouts[0])===name)+'"><span aria-hidden="true"></span>'+name+'</button>').join('')}</fieldset>
   <label>Featured design<select name="spotlight"><option value="">Use profile cover</option>${works.map(w=>'<option value="'+esc(w.id)+'" '+(w.id===t.spotlight?'selected':'')+'>'+esc(w.title)+'</option>').join('')}</select></label>
   <label>Tagline<input name="tagline" maxlength="95" value="${esc(t.tagline)}"></label>
   <label>Portfolio address · #store/<input name="slug" required maxlength="40" pattern="[a-z0-9]+(-[a-z0-9]+)*" value="${esc(t.slug)}"></label>
   <label>Featured collection<select name="collection"><option value="">All designs</option>${opts([...new Set(works.map(d=>d.collection).filter(Boolean))],t.collection)}</select></label>
   <label>Accent<input type="color" name="accent" value="${v.PrimaryFill==='transparent'?'#f5f5f7':v.PrimaryFill}"></label>
   <label>Font preset<select name="font"><option value="">Choose preset</option>${opts(Object.keys(presets),'')}</select></label>
   <label>Logo · 5 MB max${file('logo','logo')}</label>
   <label>Hero banner · 5 MB max${file('banner','banner')}</label>`
   return
  }
  form.innerHTML=Object.entries(fieldsByGroup[group]).map(([k,[label,base,type,choice]])=>{
   const value=v[k],role=k.replace('Family','')
   let control=''
   if(type==='media')control=file(k,k)
   else if(type==='check')control=`<input type="checkbox" name="${k}" ${value?'checked':''}>`
   else if(type==='text')control=`<input name="${k}" maxlength="100" value="${esc(value)}">`
   else if(type==='color'||type==='paint')control=`<div class="row"><input type="color" class="${value==='transparent'?'none':''}" name="${k}" value="${value==='transparent'?'#000000':value}"><input aria-label="${label} hex" data-hex="${k}" value="${value}" maxlength="11"></div>${type==='paint'?`<button type="button" data-transparent="${k}" class="mini">Transparent</button>`:''}`
   else if(typeof base==='number'&&!choice)control=`<div class="row"><input type="range" name="${k}" min="${type[0]}" max="${type[1]}" value="${value}"><input type="number" aria-label="${label} value" data-number="${k}" min="${type[0]}" max="${type[1]}" value="${value}"></div>`
   else control=`<select name="${k}">${opts(choice?fontOptions[v[k.replace('Weight','Family')]]:type,value)}</select>`
   const custom=Object.hasOwn(local,k)
   return (k.endsWith('Family')?`<h3>${role}</h3>`:'')+`<div class="setting"><div class="row"><b>${label}</b><button type="button" data-clear="${k}" class="mini" ${custom?'':'disabled'}>${custom?(scope?'Custom · Use global':'Custom · Reset'):scope?'Inherited':'Default'}</button></div>${control}</div>`
  }).join('')
  for(const field of form.querySelectorAll('.setting')){
   const label=field.querySelector('b').textContent
   for(const input of field.querySelectorAll('input:not([aria-label]),select'))input.setAttribute('aria-label',label)
  }
  if(group==='Background')form.insertAdjacentHTML('beforeend',[0,90,135,180].map(n=>'<button type="button" class="mini" data-angle="'+n+'">'+n+'°</button>').join(''))
  if(group==='Logo')form.insertAdjacentHTML('beforeend','<p>PNG, JPG or WebP · 5 MB max</p>'+[48,96,160].map(n=>`<button class="mini" type="button" data-width="${n}">${n} px</button>`).join(''))
  if(['Primary','Secondary'].includes(group))form.insertAdjacentHTML('beforeend',['Square','Soft','Pill'].map(shape=>`<button class="mini" type="button" data-shape="${shape}">${shape}</button>`).join(''))
 }
 function selectScope(value){
  scope=value
  if(scope&&(group==='Brand'||group==='Logo'&&scope!=='hero'))group='Background'
  controls();paint();panel.scrollTop=0
  const target=preview.querySelector('.selectedRegion')
  if(target)target.scrollIntoView({block:'nearest'})
  else $('previewScroll').scrollTop=0
 }
 $('themeScope').onchange=e=>selectScope(e.target.value)
 preview.onclick=e=>{e.preventDefault();const node=e.target.closest('[data-region]');if(node&&!busy)selectScope(node.dataset.region)}
 panel.querySelector('.groups').onclick=e=>{if(e.target.dataset.group){group=e.target.dataset.group;controls()}}
 form.onsubmit=e=>e.preventDefault()
 form.oninput=e=>{
  const el=e.target,k=el.name||el.dataset.hex||el.dataset.number
  if(!k||el.type==='file')return
  const val=el.type==='checkbox'?el.checked:['range','number'].includes(el.type)||k.endsWith('Weight')?Number(el.value):el.value
  if(el.dataset.hex&&!/^#[a-f0-9]{6}$/i.test(val)||el.type==='number'&&(!el.value||!el.validity.valid)){el.setAttribute('aria-invalid','true');return}
  el.removeAttribute('aria-invalid')
  mutate(()=>{
   if(['tagline','slug','collection','spotlight'].includes(k))t[k]=val
   else if(k==='accent'){change('PrimaryFill',val);change('PrimaryBorder',val);change('PrimaryText',contrast(val,'#1d1d1f')>contrast(val,'#f5f5f7')?'#1d1d1f':'#f5f5f7')}
   else if(k==='font'){if(val)Object.keys(typeSizes).forEach((role,i)=>{change(role+'Family',presets[val][i]);change(role+'Weight',val==='Modern'&&role!=='body'?700:400)})}
   else change(k,val)
  },el.type==='select-one',['color','range'].includes(el.type)?scope+k:'')
  const box=el.closest('.setting')
  if(box){
   const reset=box.querySelector('[data-clear]')
   reset.disabled=false;reset.textContent=scope?'Custom · Use global':'Custom · Reset'
   for(const input of box.querySelectorAll('input'))if(input!==el)input.value=val
   box.querySelector('[type=color]')?.classList.remove('none')
  }
 }
 form.onchange=async e=>{
  const el=e.target,file=el.files?.[0]
  if(!file)return
  busy=true;status('Uploading…')
  let id
  try{
   if(file.size>5000000||!['image/png','image/jpeg','image/webp'].includes(file.type))throw Error('Use PNG, JPG or WebP up to 5 MB.')
   const img=await createImageBitmap(file)
   if(img.width*img.height>40000000){img.close();throw Error('Choose an image below 40 megapixels.')}
   img.close()
   if(prototypeMode)id=URL.createObjectURL(file)
   else{
    const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})
    id=(await themeRequest({action:'media',data})).id
   }
  }catch(err){error.textContent=err.name==='InvalidStateError'?'Image could not be decoded. Try a different PNG, JPG or WebP.':err.message;el.value=''}
  finally{busy=false;status()}
  if(id)mutate(()=>{
   if(el.dataset.file==='banner')t.sections.hero={...t.sections.hero,mode:'Image',image:id}
   else{change(el.dataset.file,id);if(el.dataset.file==='image')change('mode','Image')}
  },true)
 }
 form.onclick=e=>{
  const d=e.target.dataset
  const layout=e.target.closest('[data-layout]')?.dataset.layout
  if(layout){
   mutate(()=>t.layout=layout,true)
   form.querySelector('[data-layout="'+layout+'"]').focus({preventScroll:true})
   $('previewScroll').scrollTop=0
  }
  if(d.clear)mutate(()=>change(d.clear,undefined),true)
  if(d.remove)mutate(()=>{if(d.remove==='banner'){delete t.sections.hero?.image;delete t.sections.hero?.mode}else change(d.remove,'')},true)
  if(d.angle)mutate(()=>change('angle',Number(d.angle)),true)
  if(d.width)mutate(()=>change('width',Number(d.width)),true)
  if(d.transparent)mutate(()=>change(d.transparent,'transparent'),true)
  if(d.shape)mutate(()=>{change(group+'Radius',d.shape==='Soft'?10:0);change(group+'Pill',d.shape==='Pill')},true)
 }
 $('device').onchange=e=>{device=Number(e.target.value);resize()}
 $('buttonState').onchange=e=>{state=e.target.value;paint()}
 function step(from,to){if(!from.length)return;lastKey='';to.push(t);t=from.pop();controls();paint()}
 $('undoTheme').onclick=()=>step(history,future)
 $('redoTheme').onclick=()=>step(future,history)
 $('resetTheme').onclick=()=>mutate(()=>{if(scope)delete t.sections[scope];else t.global={}},true)
 $('rollback').onclick=()=>mutate(()=>{t=structuredClone(record.previous)},true)
 $('applyTheme').onclick=()=>{
  const keys=Object.keys(fieldsByGroup[group]),v=resolveStyle(t,scope)
  const promptBox=document.createElement('dialog')
  promptBox.innerHTML=`<h2>Apply ${group} globally?</h2><p>Updates inherited values in ${group==='Logo'?'Hero':Object.entries(themeSections).filter(([k])=>assetsOpen||k!=='shop').map(([,v])=>v).join(', ')}.</p><form method="dialog"><label class="row"><input type="checkbox">Replace existing overrides in this group</label><div class="row"><button value="apply" class="primary">Apply globally</button><button class="outline">Cancel</button></div></form>`
  document.body.append(promptBox)
  promptBox.onclose=()=>{
   if(promptBox.returnValue==='apply')mutate(()=>{for(const k of keys){t.global[k]=v[k];if(promptBox.querySelector('input').checked)for(const obj of Object.values(t.sections))delete obj[k]}},true)
   promptBox.remove()
  }
  promptBox.showModal()
 }
 async function save(action){
  if(busy)return
  if(!validateTheme(t,()=>true)||form.querySelector('[aria-invalid=true]')){error.textContent='Check your values. Use lowercase letters, numbers and single hyphens for the address.';return}
  busy=true;status('Saving…');error.textContent=''
  try{
   record=await themeRequest({action,theme:t,revision:record.revision})
   saved=JSON.stringify(t)
   if(action==='publish'){
    if(!prototypeMode)shops.set(creator.artist,t)
    guardTheme=null;modal.close()
    const target=prototypeMode?'#store/'+t.slug:'#artist/'+creator.artist
    if(location.hash===target)render();else location.hash=target
   }
  }catch(err){error.textContent=err.message}
  finally{busy=false;status(error.textContent?'Save failed':'Saved')}
 }
 $('draftTheme').onclick=()=>save('draft')
 $('publishTheme').onclick=()=>save('publish')
 controls();paint()
}
