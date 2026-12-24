// Following and saving designers, and the private shortlists on the saved page.
// Someone who is logged out keeps both in their browser, and they move to the account at login.
const savedDesigners=new Set(JSON.parse(preferences.stakSavedDesigners||'[]'))
const person=artist=>profiles.find(p=>p.artist===artist)||everyDesign().find(d=>d.artist===artist)
const followWords=artist=>following.has(artist)?'Following':'+ Follow'
const followButton=(p,kind='outline',id='')=>`<button class="${kind}" ${id?`id="${id}"`:''} data-follow="${p.artist}" aria-pressed="${following.has(p.artist)}"><span>${followWords(p.artist)}</span></button>`
function setPeople(){
 const local=key=>JSON.parse(preferences[key]||'[]')
 const kept=mySocial.signedIn?(mySocial.lists||[]).flatMap(l=>l.designers):local('stakSavedDesigners'),followed=mySocial.signedIn?mySocial.following||[]:local('stakFollowing')
 following.clear();savedDesigners.clear()
 followed.forEach(artist=>following.add(artist))
 kept.forEach(artist=>savedDesigners.add(artist))
 paintPeople()
}
// Changes the buttons where they are, so nothing on the page moves or loses focus.
function paintPeople(){
 for(const button of document.querySelectorAll('[data-follow]')){
  const artist=button.dataset.follow,on=following.has(artist),name=person(artist)?.name||'this designer'
  button.setAttribute('aria-pressed',String(on))
  if(button.dataset.icon!==undefined){
   button.innerHTML=glyph(on?'check':'plus')
   button.title=(on?'Following ':'Follow ')+name
   button.setAttribute('aria-label','Follow '+name)
  }else button.querySelector('span').textContent=followWords(artist)
 }
 for(const button of document.querySelectorAll('[data-keep]')){
  const artist=button.dataset.keep,on=savedDesigners.has(artist),name=person(artist)?.name||'this designer'
  button.setAttribute('aria-pressed',String(on))
  button.title=on?'Saved. Change shortlists':'Save designer'
  button.setAttribute('aria-label',(on?'Saved: ':'Save ')+name)
  const word=button.querySelector('span')
  if(word)word.textContent=on?'Saved':'Save'
 }
 for(const el of document.querySelectorAll('[data-kept-count]'))el.textContent=savedDesigners.size||''
}
const keepLocally=()=>{
 preferences.stakFollowing=JSON.stringify([...following])
 preferences.stakSavedDesigners=JSON.stringify([...savedDesigners])
}
async function toggleFollow(artist){
 const on=!following.has(artist)
 const flip=now=>{if(now)following.add(artist);else following.delete(artist);paintPeople()}
 flip(on)
 if(on)track('follow',artist)
 if(!mySocial.signedIn)keepLocally()
 else try{setSocial(await socialAct('follow',{artist,on}))}
 catch(err){flip(!on);toast(err.message)}
 finder.changed('following')
}
function quickKeep(artist,on){
 const lists=mySocial.lists??=[],quick=lists.find(l=>l.quick)
 if(quick)quick.designers=on?[artist,...quick.designers.filter(x=>x!==artist)]:quick.designers.filter(x=>x!==artist)
 else if(on)lists.unshift({id:'quick',name:'Saved designers',quick:true,designers:[artist]})
 setPeople()
}
async function toggleDesigner(artist){
 const on=!savedDesigners.has(artist)
 // Someone who sorted this designer into shortlists chooses which ones to take them off.
 if(!on&&(mySocial.lists||[]).some(l=>!l.quick&&l.designers.includes(artist)))return openShortlists(artist)
 if(!mySocial.signedIn){
  if(on)savedDesigners.add(artist);else savedDesigners.delete(artist)
  keepLocally();paintPeople()
 }else{
  quickKeep(artist,on)
  try{setSocial(await socialAct('listSave',{list:'quick',artist,on}))}
  catch(err){quickKeep(artist,!on);return toast(err.message)}
 }
 if(on)track('save',artist)
 toast(on?'Saved '+person(artist)?.name+'.':'Removed from your saved designers.',on?['Add to a shortlist',()=>openShortlists(artist)]:null)
 if(routeKey()==='saved')designerShelf()
}
document.addEventListener('click',e=>{
 const follow=e.target.closest('[data-follow]'),keep=e.target.closest('[data-keep]')
 if(follow)toggleFollow(follow.dataset.follow)
 else if(keep)toggleDesigner(keep.dataset.keep)
})
// Called once after login, next to the designs saved in this browser.
async function importDesigners(){
 if(prototypeMode||!mySocial.signedIn)return
 const read=key=>JSON.parse(preferences[key]||'[]'),kept=read('stakSavedDesigners'),followed=read('stakFollowing')
 if(!kept.length&&!followed.length)return
 const me=await socialAct('importDesigners',{saved:kept,following:followed}).catch(()=>null)
 if(!me)return
 delete preferences.stakSavedDesigners
 delete preferences.stakFollowing
 setSocial(me)
 if(['saved','following','designers'].includes(routeKey()))render()
}

function openShortlists(artist){
 const p=person(artist)
 if(!p)return
 const top=`<div class="row to">${avatar({name:p.name,picture:p.picture,artist:null})}<div><p><b>${esc(p.name)}</b></p></div></div>`
 if(!mySocial.signedIn){
  openSheet('Add to a shortlist',top+`<p>Shortlists belong to your account. ${savedDesigners.has(artist)?esc(p.name)+' is saved on this device and moves':'Designers you save on this device move'} there when you log in.</p><div class="row"><button class="primary" id="listLogin">Log in</button></div>`)
  $('listLogin').onclick=()=>needsLogin('to build shortlists',()=>openShortlists(artist))
  return
 }
 openSheet('Add to a shortlist',top+`<div class="boardPicks" role="group" aria-label="Your shortlists"></div>
 <details class="newBoard" ${mySocial.lists.some(l=>!l.quick)?'':'open'}><summary>${glyph('plus')}New shortlist</summary><form><label>Shortlist name<input name="name" maxlength="60" required placeholder="Hoodie graphics, Summer collection…" autocomplete="off"></label><p role="alert" id="message"></p><button class="primary">Create and add</button></form></details>
 <p class="listNote">Only you can see your shortlists.</p><div class="row sheetEnd"><button class="outline" id="listsDone">Done</button></div>`)
 const box=modal.querySelector('.boardPicks'),busy=new Set()
 const quick=()=>mySocial.lists.find(l=>l.quick)||{id:'quick',name:'Saved designers',quick:true,designers:[]}
 function draw(){
  box.innerHTML=[quick(),...mySocial.lists.filter(l=>!l.quick)].map(l=>{
   const on=l.designers.includes(artist)
   return `<button data-list="${l.quick?'quick':l.id}" aria-pressed="${on}">${listFaces(l)}<span><strong>${esc(l.name)}</strong><span>${plural(l.designers.length,'designer')}</span></span><i>${glyph(on?'check':'plus')}</i></button>`
  }).join('')
 }
 box.onclick=async e=>{
  const button=e.target.closest('[data-list]')
  if(!button||busy.has(button.dataset.list))return
  const id=button.dataset.list,on=button.getAttribute('aria-pressed')!=='true'
  busy.add(id)
  try{setSocial(await socialAct('listSave',{list:id,artist,on}))}
  catch(err){toast(err.message)}
  finally{
   busy.delete(id)
   if(box.isConnected){draw();box.querySelector('[data-list="'+id+'"]')?.focus({preventScroll:true})}
   if(routeKey()==='saved')designerShelf()
  }
 }
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target,button=form.querySelector('.primary')
  button.disabled=true
  $('message').textContent=''
  try{
   setSocial(await socialAct('listCreate',{name:form.elements.name.value,artist}))
   form.reset()
   modal.querySelector('.newBoard').open=false
   draw()
   box.querySelectorAll('button')[1]?.focus()
   if(routeKey()==='saved')designerShelf()
  }catch(err){$('message').textContent=err.message}
  finally{button.disabled=false}
 }
 $('listsDone').onclick=()=>modal.close()
 draw()
}
const listFaces=l=>`<span class="listFaces">${l.designers.map(person).filter(Boolean).slice(0,3).map(portrait).join('')||glyph('board')}</span>`

// The saved page: everyone someone saved, one shortlist at a time.
let openList=''
function designerShelf(){
 const root=$('shortlists')
 root.hidden=false
 const lists=(mySocial.lists||[]).filter(l=>!l.quick)
 if(!lists.some(l=>l.id===openList))openList=''
 const list=lists.find(l=>l.id===openList),shown=(list?list.designers:[...savedDesigners]).map(artist=>finder.all().find(r=>r.artist===artist)).filter(Boolean)
 root.innerHTML=`<div class="split row"><h2>Saved designers</h2>${mySocial.signedIn?`<button class="outline" id="newList">${glyph('plus')}New shortlist</button>`:''}</div>
 ${lists.length?`<div class="sorts" role="group" aria-label="Shortlists"><button data-open-list="" aria-pressed="${!list}">All saved</button>${lists.map(l=>`<button data-open-list="${l.id}" aria-pressed="${l===list}">${esc(l.name)} · ${l.designers.length}</button>`).join('')}</div>`:''}
 ${list?`<div class="row listTools"><button class="textAct" id="renameList">Rename</button><button class="textAct" id="deleteList">Delete shortlist</button></div>`:''}
 ${shown.length?`<ul class="keptPeople">${shown.map(r=>`<li><a href="#artist/${r.artist}">${talentPicture(r.works[0],360,'')}<span><strong>${esc(r.name)}</strong><span>${esc(r.place||'Independent designer')}</span>${designerStatus(r)}</span></a><div class="row"><button class="textAct" data-lists="${r.artist}">Shortlists</button><button class="textAct" data-off="${r.artist}" aria-label="${list?'Remove from '+esc(list.name):'Remove from saved designers'}: ${esc(r.name)}">Remove</button></div></li>`).join('')}</ul>`:
  `<div class="boardNote"><p>${list?'This shortlist is empty. Press the bookmark on a designer’s card, then choose this shortlist.':'No designers saved yet. Press the bookmark on a card in the designer directory.'}</p><a class="outline" href="#designers">Find a designer</a></div>`}
 ${mySocial.signedIn||!shown.length||!account.enabled?'':'<p class="listNote">Log in to keep these on every device and sort them into shortlists.</p>'}`
 const name=(title,value,save)=>{
  openSheet(title,`<form><label>Shortlist name<input name="name" maxlength="60" required value="${esc(value)}" placeholder="Potential collaborators" autocomplete="off"></label><p role="alert" id="message"></p><div class="row"><button class="primary">Save</button></div></form>`)
  modal.querySelector('form').onsubmit=async e=>{
   e.preventDefault()
   const button=e.target.querySelector('.primary')
   button.disabled=true
   try{const me=await save(e.target.elements.name.value);setSocial(me);modal.close();designerShelf()}
   catch(err){$('message').textContent=err.message;button.disabled=false}
  }
 }
 if($('newList'))$('newList').onclick=()=>name('New shortlist','',async value=>{const me=await socialAct('listCreate',{name:value});openList=me.id;return me})
 if(list){
  $('renameList').onclick=()=>name('Rename shortlist',list.name,value=>socialAct('listEdit',{list:list.id,name:value}))
  $('deleteList').onclick=async()=>{
   if(!confirm('Delete the shortlist “'+list.name+'”? Designers saved under Saved designers stay.'))return
   try{setSocial(await socialAct('listDelete',{list:list.id}));designerShelf()}catch(err){toast(err.message)}
  }
 }
 root.onclick=async e=>{
  const open=e.target.closest('[data-open-list]'),lists=e.target.closest('[data-lists]'),off=e.target.closest('[data-off]')
  if(open){openList=open.dataset.openList;designerShelf();root.querySelector('[data-open-list="'+openList+'"]').focus({preventScroll:true})}
  if(lists)openShortlists(lists.dataset.lists)
  if(off){
   if(!list)return toggleDesigner(off.dataset.off)
   try{setSocial(await socialAct('listSave',{list:list.id,artist:off.dataset.off,on:false}));designerShelf()}catch(err){toast(err.message)}
  }
 }
 if(!prototypeMode)updatePage()
}
