// The discussion under a design.
function discussionShell(){
 return `<section class="discussion" id="discussion"><div class="talk"><h2 id="discussionTitle" tabindex="-1">Discussion <span class="total" id="commentTotal"></span></h2><div id="composer"></div></div>
 <div><div class="sorts" role="group" aria-label="Sort comments" hidden><button data-sort="new" aria-pressed="true">Newest</button><button data-sort="top" aria-pressed="false">Most liked</button></div>
 <div id="comments" aria-live="polite" aria-busy="true"></div><button class="outline" id="moreComments" hidden>Load more</button></div></section>`
}
function mountDiscussion(d){
 const root=$('discussion'),list=$('comments'),more=$('moreComments')
 let sort='new',items=[],total=0,turn=0
 const find=id=>items.flatMap(c=>[c,...c.replies]).find(c=>c.id===id)
 const rootOf=id=>items.find(c=>c.id===id||c.replies.some(r=>r.id===id))
 const showTotal=()=>{
  $('commentTotal').textContent=total?compact.format(total):''
  root.querySelector('.sorts').hidden=!total
  refreshBar({comments:total})
 }

 function row(c){
  if(c.gone)return `<div class="comment gone" id="c-${c.id}"><p>This comment was removed.</p></div>`
  if(c.reported)return `<div class="comment gone" id="c-${c.id}"><p>You reported this comment. It is hidden for you and waits for review.</p></div>`
  const name=c.by.artist?`<a href="#artist/${c.by.artist}">${esc(c.by.name)}${c.by.verified?' ✓':''}</a>`:esc(c.by.name)
  return `<div class="comment ${c.sending?'sending':''}" id="c-${c.id}" data-comment="${c.id}">${avatar(c.by)}<div>
  <div class="who"><strong>${name}</strong>${c.creator?'<span class="badge">Designer</span>':''}${when(c.at)}${c.edited?'<span>Edited</span>':''}</div>
  <p class="said">${c.to&&c.parent?`<span class="to">@${esc(c.to)}</span> `:''}${esc(c.body)}</p>
  <div class="commentActs">${c.sending?'<span>Posting…</span>':`<button data-do="like" ${c.mine?'disabled':''} aria-pressed="${c.liked}" aria-label="Like this comment, ${plural(c.likes,'like')}">${glyph('heart')}<span>${c.likes}</span></button>
  <button data-do="reply">Reply</button>${c.mine?'<button data-do="edit">Edit</button><button data-do="delete">Delete</button>':'<button data-do="report">Report</button>'}`}</div></div></div>`
 }
 function thread(c){
  const left=(c.replyCount||0)-c.replies.length
  return `<div class="thread" data-thread="${c.id}">${row(c)}${c.replies.length||left>0?`<div class="replies">${c.replies.map(row).join('')}${left>0?`<button class="textAct" data-more="${c.id}">Show ${left} more ${left===1?'reply':'replies'}</button>`:''}</div>`:''}</div>`
 }
 function redraw(c){
  const old=list.querySelector('[data-thread="'+c.id+'"]')
  if(old)old.outerHTML=thread(c)
  links()
 }
 const links=()=>{if(!prototypeMode)for(const a of root.querySelectorAll('a[href^="#artist/"]'))a.setAttribute('href',publicPath(a.hash.slice(1)))}
 function draw(){
  list.innerHTML=items.map(thread).join('')||`<div class="empty">${glyph('comment')}<p><strong>No comments yet</strong>Start with something specific: the print placement, the color, the linework or how it would wear.</p></div>`
  links()
 }
 async function load(fresh){
  const mine=++turn
  list.setAttribute('aria-busy','true')
  more.disabled=true
  if(fresh){items=[];more.hidden=true;list.innerHTML='<div class="skeleton" role="status"><span class="srOnly">Loading comments</span><i></i><i></i><i></i></div>'}
  try{
   const page=await socialRead('comments',{id:d.id,sort,skip:items.length})
   if(mine!==turn||!root.isConnected)return
   total=page.total
   items.push(...page.items.filter(c=>!find(c.id)))
   more.hidden=!page.more
   draw()
   showTotal()
  }catch{
   if(mine!==turn||!root.isConnected)return
   if(fresh)list.innerHTML='<div class="empty" role="alert"><p><strong>Comments did not load</strong>Check your connection and try again.</p><button class="outline" id="retryComments">Try again</button></div>'
   else toast('More comments did not load. Please try again.')
  }finally{if(mine===turn){list.setAttribute('aria-busy','false');more.disabled=false}}
 }
 // Used for new comments, replies and edits.
 function editor(box,{value='',label,button,submit,cancel}){
  box.innerHTML=`<form class="composer">${value?'':nameField()}<div class="writeBox"><label><span class="srOnly">${label}</span><textarea name="body" rows="2" maxlength="1000" required placeholder="${label}">${esc(value)}</textarea></label>
  <div class="row"><span class="left" aria-hidden="true"></span>${cancel?'<button type="button" class="cancel" data-cancel>Cancel</button>':''}<button class="primary">${button}</button></div></div><p role="alert"></p></form>`
  const form=box.firstElementChild,field=form.elements.body,error=form.querySelector('[role=alert]')
  const count=()=>{form.querySelector('.left').textContent=field.value.length>700?1000-field.value.length+' left':''}
  field.oninput=count
  field.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();form.requestSubmit()}}
  if(cancel)form.querySelector('[data-cancel]').onclick=cancel
  form.onsubmit=async e=>{
   e.preventDefault()
   if(!field.value.trim())return
   const send=form.querySelector('.primary'),text=field.value
   send.disabled=true
   error.textContent=''
   try{await saveName(form);await submit(text.trim(),()=>{field.value='';count()})}
   catch(err){field.value=text;error.textContent=err.message}
   finally{send.disabled=false}
   if(mySocial.name&&form.elements.displayName)form.elements.displayName.closest('label').remove()
  }
  return field
 }
 function draft(body,to){
  return {id:'draft-'+Date.now(),at:Date.now(),body,parent:to?rootOf(to.id).id:null,to:to?to.by.name:null,replies:[],likes:0,mine:true,sending:true,creator:ownDesign(d),
   by:{name:me?.name||mySocial.name||'You',artist:me?.artist||null}}
 }
 async function post(body,clear){
  const temp=draft(body)
  items.unshift(temp);total++
  draw();showTotal();clear()
  try{
   const real=await socialAct('comment',{design:d.id,body})
   items[items.indexOf(temp)]=real
   draw()
  }catch(err){
   items=items.filter(c=>c!==temp);total--
   draw();showTotal()
   throw err
  }
 }
 async function reply(to,body){
  const parent=rootOf(to.id),temp=draft(body,to)
  parent.replies.push(temp);parent.replyCount=(parent.replyCount||0)+1;total++
  // The form stays in place until the server has the reply, so a failure keeps the text.
  try{
   const real=await socialAct('comment',{design:d.id,body,to:to.id})
   parent.replies[parent.replies.indexOf(temp)]=real
   redraw(parent);showTotal()
   $('c-'+real.id)?.querySelector('[data-do]')?.focus({preventScroll:true})
  }catch(err){
   parent.replies=parent.replies.filter(c=>c!==temp);parent.replyCount--;total--
   throw err
  }
 }
 function composer(){
  const box=$('composer')
  if(mySocial.signedIn)return editor(box,{label:'What works here, and what would you push further?',button:'Post comment',submit:post})
  box.innerHTML='<div class="row signIn"><p>Log in to give feedback and reply.</p><button class="primary">Log in to comment</button></div>'
  box.querySelector('button').onclick=()=>needsLogin('to join the discussion',()=>$('discussionTitle')?.focus())
 }
 function openReport(c){
  openSheet('Report comment',`<form><fieldset class="reasons"><legend>What is wrong with it?</legend>${socialTools.reportReasons.map((r,i)=>`<label class="row"><input type="radio" name="reason" value="${esc(r)}" ${i?'':'checked'}>${esc(r)}</label>`).join('')}</fieldset>
  <p>The STAK team can see your report. The author can’t.</p><p role="alert" id="message"></p><div class="row"><button class="primary">Send report</button></div></form>`)
  modal.querySelector('form').onsubmit=async e=>{
   e.preventDefault()
   try{
    await socialAct('report',{design:d.id,id:c.id,reason:new FormData(e.target).get('reason')})
    c.reported=true
    modal.close();redraw(rootOf(c.id));toast('Thanks. The comment is hidden for you.')
   }catch(err){$('message').textContent=err.message}
  }
 }
 list.onclick=async e=>{
  if(e.target.closest('#retryComments'))return load(true)
  const extra=e.target.closest('[data-more]')
  if(extra){
   const c=items.find(x=>x.id===extra.dataset.more)
   extra.disabled=true
   try{c.replies=await socialRead('replies',{id:d.id,parent:c.id});c.replyCount=c.replies.length;redraw(c)}
   catch{extra.disabled=false;toast('Replies did not load. Please try again.')}
   return
  }
  const button=e.target.closest('[data-do]')
  if(!button)return
  const node=button.closest('[data-comment]'),c=find(node.dataset.comment),what=button.dataset.do
  if(what!=='edit'&&what!=='delete'&&needsLogin('to join the discussion'))return
  if(what==='like'){
   if(c.busy)return
   c.busy=true
   c.liked=!c.liked;c.likes+=c.liked?1:-1
   const paint=()=>{const b=$('c-'+c.id)?.querySelector('[data-do=like]');if(!b)return;b.setAttribute('aria-pressed',c.liked);b.setAttribute('aria-label','Like this comment, '+plural(c.likes,'like'));b.querySelector('span').textContent=c.likes}
   paint()
   if(c.liked)button.classList.add('pop')
   try{const next=await socialAct('commentLike',{design:d.id,id:c.id,on:c.liked});c.likes=next.likes;c.liked=next.liked}
   catch(err){c.liked=!c.liked;c.likes+=c.liked?1:-1;toast(err.message)}
   finally{c.busy=false;paint()}
  }else if(what==='report')openReport(c)
  else if(what==='delete'){
   if(!confirm('Delete this comment?'))return
   const parent=rootOf(c.id),before={items:[...items],replies:[...parent.replies],count:parent.replyCount,total}
   total--
   if(parent===c){if(c.replyCount)c.gone=true;else items=items.filter(x=>x!==c)}
   else{parent.replies=parent.replies.filter(x=>x!==c);parent.replyCount--;if(parent.gone&&!parent.replyCount)items=items.filter(x=>x!==parent)}
   draw();showTotal()
   try{await socialAct('commentDelete',{design:d.id,id:c.id});$('discussionTitle').focus({preventScroll:true})}
   catch(err){items=before.items;parent.replies=before.replies;parent.replyCount=before.count;total=before.total;c.gone=false;draw();showTotal();toast(err.message)}
  }else{
   root.querySelectorAll('.inline').forEach(el=>el.remove())
   const box=document.createElement('div')
   box.className='inline'
   node.querySelector('.commentActs').after(box)
   const cancel=()=>{box.remove();button.focus({preventScroll:true})}
   const field=what==='reply'?editor(box,{label:'Reply to '+esc(c.by.name),button:'Reply',cancel,submit:text=>reply(c,text)}):
    editor(box,{value:c.body,label:'Edit your comment',button:'Save',cancel,submit:async text=>{
     const next=await socialAct('commentEdit',{design:d.id,id:c.id,body:text})
     Object.assign(c,next);redraw(rootOf(c.id))
     $('c-'+c.id).querySelector('[data-do=edit]').focus({preventScroll:true})
    }})
   ;(field.form.elements.displayName||field).focus()
  }
 }
 root.querySelector('.sorts').onclick=e=>{
  const button=e.target.closest('[data-sort]')
  if(!button||button.dataset.sort===sort)return
  sort=button.dataset.sort
  root.querySelectorAll('[data-sort]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
  load(true)
 }
 more.onclick=()=>load(false)
 composer()
 // A notification opens its comment, also when it is further down or among folded replies.
 async function reveal(id){
  await first
  for(let i=0;i<12&&!find(id)&&root.isConnected;i++){
   for(const c of items)if(c.replyCount>c.replies.length){
    const all=await socialRead('replies',{id:d.id,parent:c.id}).catch(()=>[])
    if(all.some(r=>r.id===id)){c.replies=all;c.replyCount=all.length;redraw(c)}
   }
   if(find(id)||more.hidden)break
   await load(false)
  }
  const node=$('c-'+id)
  if(!node)return siteDepth.go(root)
  node.classList.add('found')
  node.scrollIntoView({block:'center',behavior:'instant'})
 }
 const target=jumpTo?.design===d.id&&jumpTo.comment
 jumpTo=null
 const first=load(true)
 if(target)reveal(target)
 return first
}
