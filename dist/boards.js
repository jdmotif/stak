// Moodboards: the save dialog, the boards on the saved page and the page of one board.
const boardLink=b=>'#board/'+b.id
function collage(b){
 const covers=b.designs.map(designById).filter(Boolean).slice(0,4)
 return `<span class="collage n${covers.length}">${covers.map(d=>{const {src,kind}=coverImage(d);return `<img class="${kind}" loading="lazy" src="${esc(src)}" alt="">`}).join('')||glyph('board')}</span>`
}
const privacy=b=>`<span class="privacy">${glyph(b.public?'globe':'lock')}${b.public?'Public':'Private'}</span>`
const boardFields=(b={})=>`<label>Board name<input name="name" maxlength="60" required value="${esc(b.name||'')}" placeholder="Winter drop, back prints…" autocomplete="off"></label>
 <fieldset class="choices"><legend>Who can see it</legend>
 <label><input type="radio" name="visibility" value="private" ${b.public?'':'checked'}><span>${glyph('lock')}<b>Private</b>Only you</span></label>
 <label><input type="radio" name="visibility" value="public" ${b.public?'checked':''}><span>${glyph('globe')}<b>Public</b>Anyone with the link</span></label></fieldset>`
const boardValues=form=>({name:form.elements.name.value,public:form.elements.visibility.value==='public'})

function quickSave(id,on){
 const quick=mySocial.boards.find(b=>b.quick)
 if(quick)quick.designs=on?[id,...quick.designs.filter(x=>x!==id)]:quick.designs.filter(x=>x!==id)
 else if(on)mySocial.boards.unshift({id:'quick',name:'Saved designs',quick:true,public:false,designs:[id]})
 setSocial({})
}
// The bookmark on cards keeps its one-tap save. It uses the private Saved designs board, or this browser when logged out.
async function toggleSave(id){
 const on=!saved.has(id)
 if(!mySocial.signedIn){
  if(on)saved.add(id);else saved.delete(id)
  preferences.stakSaved=JSON.stringify([...saved])
  if(on)track('save',id)
  return render()
 }
 if(!on&&mySocial.boards.some(b=>!b.quick&&b.designs.includes(id)))return openBoards(designById(id))
 quickSave(id,on)
 if(on)track('save',id)
 render()
 try{setSocial(await socialAct('boardSave',{board:'quick',design:id,on}))}
 catch(err){quickSave(id,!on);render();toast(err.message)}
}
function openBoards(d){
 const {src}=coverImage(d)
 const piece=`<div class="row sheetDesign"><img src="${esc(src)}" alt=""><div><strong>${esc(d.title)}</strong><p>${esc(d.name)}</p></div></div>`
 if(!mySocial.signedIn){
  const here=saved.has(d.id)
  openSheet('Save to moodboard',piece+`<p>Moodboards belong to your account. Designs you save on this device move there when you log in.</p>
  <div class="row"><button class="primary" id="boardLogin">Log in</button><button class="outline" id="deviceSave">${here?'Remove from this device':'Save on this device'}</button></div>`)
  $('boardLogin').onclick=()=>needsLogin('to build moodboards',()=>openBoards(d))
  $('deviceSave').onclick=()=>{
   if(here)saved.delete(d.id);else{saved.add(d.id);track('save',d.id)}
   preferences.stakSaved=JSON.stringify([...saved])
   modal.close();refreshBar({});toast(here?'Removed.':'Saved on this device.')
  }
  return
 }
 openSheet('Save to moodboard',piece+`<div class="boardPicks" role="group" aria-label="Your moodboards"></div>
 <details class="newBoard" ${mySocial.boards.some(b=>!b.quick)?'':'open'}><summary>${glyph('plus')}New moodboard</summary><form>${boardFields()}<p role="alert" id="message"></p><button class="primary">Create and save</button></form></details>
 <div class="row sheetEnd"><button class="outline" id="boardsDone">Done</button></div>`)
 const box=modal.querySelector('.boardPicks')
 const quick=()=>mySocial.boards.find(b=>b.quick)||{id:'quick',name:'Saved designs',quick:true,designs:[]}
 function draw(){
  box.innerHTML=[quick(),...mySocial.boards.filter(b=>!b.quick)].map(b=>{
   const on=b.designs.includes(d.id)
   return `<button data-board="${b.quick?'quick':b.id}" aria-pressed="${on}">${collage(b)}<span><strong>${esc(b.name)}</strong><span>${plural(b.designs.length,'design')} · ${b.public?'Public':'Private'}</span></span><i>${glyph(on?'check':'plus')}</i></button>`
  }).join('')
 }
 const sync=()=>{refreshBar({});if(!box.isConnected)return;draw()}
 const busy=new Set()
 box.onclick=async e=>{
  const button=e.target.closest('[data-board]')
  if(!button||busy.has(button.dataset.board))return
  const key=button.dataset.board,b=key==='quick'?quick():mySocial.boards.find(x=>x.id===key),on=!b.designs.includes(d.id),first=on&&!saved.has(d.id)
  const place=now=>{
   if(key==='quick')quickSave(d.id,now)
   else{b.designs=now?[d.id,...b.designs]:b.designs.filter(id=>id!==d.id);setSocial({})}
   sync()
  }
  busy.add(key)
  place(on)
  box.querySelector('[data-board="'+key+'"]')?.focus({preventScroll:true})
  // Another board may still be on its way, so only this board takes the server's answer.
  try{
   const next=await socialAct('boardSave',{board:key,design:d.id,on})
   const fresh=next.boards.find(x=>key==='quick'?x.quick:x.id===key),held=mySocial.boards.find(x=>key==='quick'?x.quick:x.id===key)
   if(fresh&&held)Object.assign(held,fresh)
   if(first)track('save',d.id)
  }
  catch(err){place(!on);toast(err.message)}
  finally{busy.delete(key)}
 }
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target,button=form.querySelector('.primary'),first=!saved.has(d.id)
  button.disabled=true
  $('message').textContent=''
  try{
   const values=boardValues(form)
   setSocial(await socialAct('boardCreate',{...values,design:d.id}))
   if(first)track('save',d.id)
   form.reset()
   modal.querySelector('.newBoard').open=false
   sync()
   box.querySelectorAll('button')[1]?.focus()
   toast('Saved to '+values.name.trim()+'.')
  }catch(err){$('message').textContent=err.message}
  finally{button.disabled=false}
 }
 $('boardsDone').onclick=()=>modal.close()
 draw()
}
function editBoard(b,after){
 openSheet(b?'Edit moodboard':'New moodboard',`<form>${boardFields(b)}<p role="alert" id="message"></p><div class="row"><button class="primary">${b?'Save changes':'Create moodboard'}</button></div></form>`)
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const button=e.target.querySelector('.primary')
  button.disabled=true
  try{
   const next=await socialAct(b?'boardEdit':'boardCreate',{...boardValues(e.target),...(b&&{board:b.id})})
   setSocial(next)
   modal.close()
   after(next)
  }catch(err){$('message').textContent=err.message;button.disabled=false}
 }
}
// Above the saved designs.
function boardShelf(){
 const root=$('boards')
 root.hidden=false
 if(!mySocial.signedIn){
  root.innerHTML=`<div class="split row"><h1 class="pageHeading">My moodboards</h1></div><div class="boardNote"><p>${account.enabled?'Log in to sort designs into moodboards and share them. The designs saved in this browser come along.':'Moodboards need a connection to the STAK server.'}</p>${account.enabled?'<button class="primary" id="shelfLogin">Log in</button>':''}</div>`
  if($('shelfLogin'))$('shelfLogin').onclick=()=>needsLogin('to build moodboards',()=>{location.hash='saved'})
  return
 }
 const list=mySocial.boards.filter(b=>!b.quick)
 root.innerHTML=`<div class="split row"><h1 class="pageHeading">My moodboards</h1><button class="primary" id="newBoard">${glyph('plus')}New moodboard</button></div>
 ${list.length?`<ul class="shelf">${list.map(b=>`<li><a href="${boardLink(b)}">${collage(b)}<strong>${esc(b.name)}</strong></a><div class="row"><span>${plural(b.designs.length,'design')}</span>${privacy(b)}</div></li>`).join('')}</ul>`:'<div class="boardNote"><p>No moodboards yet. Make one here, or press the bookmark on a design page.</p></div>'}`
 $('newBoard').onclick=()=>editBoard(null,()=>render())
}
let boardTurn=0
async function showBoard(id){
 const mine=++boardTurn
 observer.disconnect()
 const root=$('heading')
 const back=`<a class="row boardBack" href="#saved">${icon('M19 12H5M11 6L5 12L11 18')} My moodboards</a>`
 root.innerHTML=back+'<p role="status">Loading moodboard…</p>'
 let b
 try{b=await socialRead('board',{id})}
 catch(err){
  if(mine===boardTurn&&routeKey()==='board/'+id)root.innerHTML=back+`<h2>Moodboard unavailable</h2><p>${esc(err.status===404?err.message:'It did not load. Please refresh.')}</p>`
  return
 }
 if(mine!==boardTurn||routeKey()!=='board/'+id)return
 const edit=b.mine&&!b.quick
 function draw(){
  const works=b.designs.map(designById).filter(Boolean)
  root.innerHTML=`${b.mine?back:''}<div class="boardTop"><div><small>Moodboard</small><h1 class="pageHeading">${esc(b.name)}</h1>
  <div class="row"><span>${plural(works.length,'design')}</span>${privacy(b)}${b.mine?'':`<span>By ${b.by.artist?`<a href="#artist/${b.by.artist}">${esc(b.by.name)}</a>`:esc(b.by.name)}</span>`}</div></div>
  <div class="row">${b.public?'<button class="primary" id="shareBoard">Copy link</button>':''}${edit?'<button class="outline" id="editBoard">Edit</button><button class="outline" id="deleteBoard">Delete</button>':''}</div></div>
  ${edit&&!b.public?'<p class="boardHint">Only you can open this board. Make it public under Edit to share it.</p>':''}
  <div class="masonry">${works.map(d=>`<article data-post="${d.id}"><a href="#design/${d.id}"><img loading="lazy" src="${esc(d.image)}" alt="${esc(d.title)} by ${esc(d.name)}"></a>${b.mine?`<button class="iconOnly" data-unpin="${d.id}" aria-label="Remove ${esc(d.title)} from this board" title="Remove from board">${glyph('close')}</button>`:''}<strong><a href="#design/${d.id}">${esc(d.title)}</a></strong>${by(d)}</article>`).join('')}</div>
  ${works.length?'':'<div class="boardNote"><p>This board is empty. Press the bookmark on a design page to add one.</p><a class="outline" href="#explore">Explore designs</a></div>'}`
  root.querySelectorAll('.masonry article').forEach(el=>observer.observe(el))
  if($('shareBoard'))$('shareBoard').onclick=async()=>{
   const link=prototypeMode?location.href:location.origin+'/boards/'+b.id
   try{await navigator.clipboard.writeText(link);$('shareBoard').textContent='Copied'}catch{prompt('Moodboard link',link)}
  }
  if($('editBoard'))$('editBoard').onclick=()=>editBoard(b,next=>{Object.assign(b,next.boards.find(x=>x.id===b.id));draw();$('editBoard').focus()})
  if($('deleteBoard'))$('deleteBoard').onclick=async()=>{
   if(!confirm('Delete this moodboard? The designs stay on STAK.'))return
   try{setSocial(await socialAct('boardDelete',{board:b.id}));location.hash='saved'}catch(err){toast(err.message)}
  }
  updatePage(b)
 }
 root.onclick=async e=>{
  const button=e.target.closest('[data-unpin]')
  if(!button)return
  const design=button.dataset.unpin,before=b.designs
  b.designs=before.filter(x=>x!==design)
  draw()
  try{setSocial(await socialAct('boardSave',{board:b.quick?'quick':b.id,design,on:false}))}
  catch(err){b.designs=before;draw();toast(err.message)}
 }
 draw()
}
