// The admin area. The server checks every request, so opening this page without an admin account shows nothing.
const adminTabs=[['admin','Overview'],['admin/users','Users'],['admin/content','Content'],['admin/reports','Reports']]
const userStates={active:'Active',waiting:'Waiting for designer',suspended:'Suspended',nologin:'No login yet'}
let adminTurn=0
async function adminRead(view,params={}){
 const res=await fetch('/api/admin?'+new URLSearchParams({view,...params}))
 if(!res.ok)throw Error(await res.text())
 return res.json()
}
async function adminAct(action,input={}){
 let res
 try{res=await fetch('/api/admin',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...input})})}
 catch{throw Error('Could not reach STAK. Check your connection and try again.')}
 if(!res.ok)throw Error(await res.text())
 const result=await res.json()
 // The public pages in this tab follow the change too.
 await api('GET').catch(()=>{})
 return result
}
const dayOf=at=>at?new Date(at).toLocaleDateString('en',{day:'numeric',month:'short',year:'numeric'}):''
const statusTag=p=>p.admin?'<span class="state">Admin</span>':p.status==='active'?'':`<span class="state">${userStates[p.status]}</span>`

function showAdmin(){
 const heading=$('heading'),key=routeKey(),[,section='',id]=key.split('/')
 if(prototypeMode||!account.admin){
  const guest=!prototypeMode&&account.enabled&&!account.email
  heading.innerHTML=`<section class="accountPage"><h1 class="pageHeading">Admin</h1><p>${guest?'Log in with your admin account.':'This page needs an admin account.'}</p>${guest?'<div class="row"><button class="primary" id="adminLogin">Log in</button></div>':''}</section>`
  if(guest)$('adminLogin').onclick=()=>openAccount(false,{reason:'to open the admin area'})
  return
 }
 const current=section?'admin/'+(section==='user'?'users':section):'admin'
 heading.innerHTML=`<div class="adminPage"><div class="adminTop"><h1 class="pageHeading">Admin</h1><button class="primary" id="addDesigner">Add a designer</button></div>
 <nav class="shopNav row" aria-label="Admin sections">${adminTabs.map(([to,name])=>`<a href="#${to}" ${to===current?'aria-current="page"':''}>${name}</a>`).join('')}</nav>
 <div id="adminBody"></div></div>`
 $('addDesigner').onclick=()=>designerForm()
 const body=$('adminBody'),turn=++adminTurn
 const live=()=>turn===adminTurn&&body.isConnected
 const open={'':adminOverview,users:adminUsers,user:adminUser,content:adminContent,reports:adminReports}[section]
 if(!open){body.innerHTML='<p>This page does not exist.</p>';return}
 body.innerHTML='<p role="status">Loading…</p>'
 open(body,live,id).catch(err=>{
  if(!live())return
  body.innerHTML=`<p role="alert">${esc(err instanceof TypeError?'Could not reach STAK. Check your connection.':err.message)}</p>`
 })
}
const userRow=p=>`<li class="adminRow">${portrait(p)}<div class="rowText"><strong><a href="#admin/user/${p.id}">${esc(p.name)}</a>${statusTag(p)}</strong><p>${esc([p.email,p.city||p.country,p.joined&&'Joined '+dayOf(p.joined)].filter(Boolean).join(' · '))}</p></div>
 <p class="rowCount">${plural(p.designs,'design')}${p.assets?'<br>'+plural(p.assets,'asset'):''}</p></li>`

async function adminOverview(body,live){
 const n=await adminRead('overview')
 if(!live())return
 const tile=(label,value,note,to)=>`<a href="#${to}">${label}<strong>${value}</strong><span>${note}</span></a>`
 body.innerHTML=`<div class="adminStats">${tile('Users',n.users,n.signups+' new this week','admin/users')}${tile('Designs',n.designs,n.uploads+' new this week','admin/content')}${tile('Assets',n.assets,assetsOpen?'In STAK Assets':'Hidden for now','admin/content/asset')}${tile('Comments',n.comments,'On all designs','admin/content/comment')}${tile('Briefs',n.briefs,'From brands','admin/content/brief')}${tile('Campaigns',n.campaigns,n.toCheck?plural(n.toCheck,'campaign')+' to check':'Nothing to check','admin/content/campaign')}${tile('Waiting',n.waiting,'Designers you added','admin/users/waiting')}${tile('Reports',n.reports,n.reports?'Need your answer':'Nothing to check','admin/reports')}</div>
 <h2>Latest users</h2><ul class="adminList">${n.latest.map(userRow).join('')||'<li><p>Nobody has joined yet. Add your first designer.</p></li>'}</ul>`
}
// A searchable list that loads forty rows at a time.
function adminList(body,live,{controls,label,params,row,empty,ready=()=>{}}){
 body.innerHTML=`<div class="adminTools"><label><span class="srOnly">${label}</span><input type="search" id="adminQuery" placeholder="${label}" autocomplete="off"></label>${controls}</div><p class="adminTotal" role="status"></p><ul class="adminList"></ul><button class="outline" id="adminMore" hidden>Load more</button>`
 const list=body.querySelector('ul'),more=$('adminMore'),total=body.querySelector('.adminTotal'),query=$('adminQuery')
 let items=[],asked=0,timer
 async function load(fresh){
  const mine=++asked
  try{
   const page=await adminRead(params.view,{...params.read(),q:query.value.trim(),skip:fresh?0:items.length})
   if(mine!==asked||!live())return
   items=fresh?page.items:[...items,...page.items]
   total.textContent=page.total?plural(page.total,params.word()):''
   list.innerHTML=items.map(row).join('')||`<li><p>${query.value.trim()?'No matches. Try fewer words.':empty()}</p></li>`
   more.hidden=!page.more
   ready(list,items,()=>load(true))
  }catch(err){if(mine===asked&&live())total.textContent=err instanceof TypeError?'Could not reach STAK. Check your connection.':err.message}
 }
 query.oninput=()=>{clearTimeout(timer);timer=setTimeout(()=>load(true),200)}
 more.onclick=()=>load(false)
 return load
}
async function adminUsers(body,live,status=''){
 const load=adminList(body,live,{label:'Search name, email or city',
  controls:`<select id="adminStatus" aria-label="Show"><option value="">Everyone</option>${Object.entries(userStates).map(([k,v])=>`<option value="${k}" ${k===status?'selected':''}>${v}</option>`).join('')}</select>`,
  params:{view:'users',read:()=>({status:$('adminStatus').value}),word:()=>'user'},row:userRow,
  empty:()=>$('adminStatus').value?'Nobody here.':'Nobody has joined yet. Add your first designer.'})
 $('adminStatus').onchange=()=>load(true)
 await load(true)
}
const itemPlace=x=>x.kind==='brief'?'/briefs/'+x.slug:x.kind==='campaign'?'/campaigns/'+x.slug:x.kind==='application'?'/briefs/'+x.brief:x.hidden?'':x.kind==='comment'?'/designs/'+x.design:x.kind==='profile'?'/designers/'+x.id:x.kind==='asset'?assetsOpen?'/assets/'+x.id:'':'/designs/'+x.id
function itemRow(x,actions){
 const to=x.by?.status==='suspended'?'':itemPlace(x)
 const title=esc(x.title)
 return `<li class="adminRow ${x.image?'':'noImage'}" data-item="${x.id}">${x.image?`<a href="${esc(x.image)}" target="_blank" rel="noopener" class="rowImage"><img loading="lazy" src="${esc(x.image)}" alt="Open the picture of ${title}"></a>`:''}
 <div class="rowText"><strong>${to?`<a href="${to}">${title}</a>`:title}${x.hidden?'<span class="state">Hidden</span>':''}</strong>
 <p>${esc(x.about)}${x.by?.name?' · by '+(x.by.id?`<a href="#admin/user/${x.by.id}">${esc(x.by.name)}</a>`:esc(x.by.name)):''}${x.at&&!x.reports?' · '+dayOf(x.at):''}</p>
 ${x.reports?`<ul class="reasonList">${x.reports.map(r=>`<li><b>${esc(r.reason)}</b>${r.note?' “'+esc(r.note)+'”':''}${r.from?' <span>'+esc(r.from)+', '+dayOf(r.at)+'</span>':''}</li>`).join('')}</ul>`:''}</div>
 <div class="rowActs">${actions(x)}</div></li>`
}
const itemActs=x=>`${x.check?`<a class="primary" href="/campaigns/${x.slug}">Check</a>`:''}${x.kind==='asset'?`<a class="outline" href="/api/market?id=${x.id}" download>Download</a>`:''}${x.featured?'<button class="outline" data-act="unfeature">Stop featuring</button>':x.canFeature&&!x.hidden?'<button class="outline" data-act="feature">Feature</button>':''}${['design','asset','brief','campaign'].includes(x.kind)?`<button class="outline" data-act="${x.hidden?'show':'hide'}">${x.hidden?'Show again':'Hide'}</button>`:''}${x.kind==='profile'?'':'<button class="outline" data-act="remove">Remove</button>'}`
function bindItems(list,items,after){
 for(const button of list.querySelectorAll('[data-act]'))button.onclick=async()=>{
  const x=items.find(i=>i.id===button.closest('[data-item]').dataset.item),act=button.dataset.act
  const name=x.kind==='comment'?'this comment':x.kind==='application'?'this application':'“'+x.title+'”'
  if(act==='remove'&&!confirm('Remove '+name+' permanently? This can’t be undone.'))return
  button.disabled=true
  try{
   await adminAct({show:'hide',unfeature:'feature'}[act]||act,{kind:x.kind,id:x.id,...(['hide','show','feature','unfeature'].includes(act)&&{on:['hide','feature'].includes(act)})})
   toast({feature:'Shows under Featured opportunities while it is open.',unfeature:'No longer picked. It can still appear there by itself.',hide:'Hidden. Only '+(['brief','campaign'].includes(x.kind)?'its brand':'its designer')+' can still see it.',show:'Visible again.',remove:'Removed.',keep:'Kept. The report is closed.'}[act])
   await after()
  }catch(err){toast(err.message)}
  finally{button.disabled=false}
 }
}
async function adminContent(body,live,kind='design'){
 const kinds={design:'Designs',asset:'Assets',comment:'Comments',brief:'Briefs',campaign:'Campaigns'}
 if(!kinds[kind])kind='design'
 const load=adminList(body,live,{label:kind==='comment'?'Search comments':kind==='brief'?'Search briefs':kind==='campaign'?'Search campaigns':'Search title or designer',
  controls:`<div class="row kinds">${Object.entries(kinds).map(([k,name])=>`<a class="outline" href="#admin/content/${k}" ${k===kind?'aria-current="page"':''}>${name}</a>`).join('')}</div>`,
  params:{view:'content',read:()=>({kind}),word:()=>kind},row:x=>itemRow(x,itemActs),empty:()=>'Nothing here yet.',ready:bindItems})
 await load(true)
}
async function adminReports(body,live){
 const {items}=await adminRead('reports')
 if(!live())return
 body.innerHTML=`<p class="adminIntro">${items.length?'Keep closes a report and leaves everything as it is.':'No open reports. When someone uses a Report button, it shows here.'}</p><ul class="adminList">${items.map(x=>itemRow(x,x=>'<button class="outline" data-act="keep">Keep</button>'+(x.kind==='profile'&&x.by?`<a class="outline" href="#admin/user/${x.by.id}">Open user</a>`:'')+itemActs(x))).join('')}</ul>`
 bindItems(body,items,()=>live()&&adminReports(body,live))
}
async function adminUser(body,live,id){
 const p=await adminRead('user',{id})
 if(!live())return
 const waiting=p.status==='waiting',local=['127.0.0.1','localhost'].includes(location.hostname)
 const again=()=>live()&&adminUser(body,live,id)
 const facts=[['Email',p.email],['Full name',p.fullName],['Based in',[p.city,p.country].filter(Boolean).join(', ')],[waiting?'Added':'Joined',dayOf(p.joined)]]
 body.innerHTML=`<a class="adminBack row" href="#admin/users">${icon('M19 12H5M11 6L5 12L11 18')} All users</a>
 <div class="userTop">${portrait(p)}<div><h2>${esc(p.name)}</h2>${statusTag(p)}</div>
 <div class="rowActs">${p.artist&&p.status!=='suspended'?`<a class="outline" href="/designers/${p.artist}">View profile</a>`:''}${waiting?'<button class="outline" id="designerEdit">Edit details</button>':''}${p.artist&&p.designs&&p.status!=='suspended'?`<button class="outline" id="watch" aria-pressed="${p.watch}">${p.watch?'Remove from':'Add to'} Designers to Watch</button>`:''}${p.admin?'':`<button class="outline" id="suspend">${p.status==='suspended'?'Reactivate':'Suspend'}</button>`}</div></div>
 <dl>${facts.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 ${p.status==='suspended'?'<p class="adminIntro">Suspended. This person can’t log in or post, and their work is out of sight. Reactivate brings everything back.</p>':''}
 ${waiting?`<section class="handover"><div><h2>Private link</h2><p>Send this link to ${esc(p.name)} when the page looks right. They choose their own password and take over the page. The link works once${p.expires>Date.now()?', until '+dayOf(p.expires):''}, and a new link turns off the old one.</p>
 ${local?'<p class="localNote">STAK only runs on this computer for now, so a link made here only opens here. Send links once STAK is online.</p>':''}</div>
 <div><div id="linkBox"></div><button class="primary" id="makeLink">Make a private link</button></div></section>`:''}
 <div class="split row"><h2>${p.works.length?plural(p.works.length,'upload'):'No uploads yet'}</h2>${waiting?`<div class="row"><label class="outline pictureAdd">${p.picture?'Change':'Add'} profile picture<input type="file" id="designerPicture" class="srOnly" accept="image/jpeg,image/png,image/webp"></label><button class="primary" id="designerUpload">Upload a design</button></div>`:''}</div>
 <ul class="adminList">${p.works.map(x=>itemRow({...x,by:{status:p.status}},itemActs)).join('')}</ul>
 ${waiting?'<button class="reportLink" id="designerRemove">Delete this designer</button>':''}`
 bindItems(body,p.works,again)
 const run=async(button,work)=>{
  button.disabled=true
  try{await work()}
  catch(err){toast(err.message)}
  finally{button.disabled=false}
 }
 if($('watch'))$('watch').onclick=e=>run(e.currentTarget,async()=>{
  await adminAct('designerWatch',{id,on:!p.watch})
  toast(p.watch?'Removed from Designers to Watch.':'Picked for Designers to Watch. It shows once this page has three designs and a bio.')
  await again()
 })
 if($('suspend'))$('suspend').onclick=e=>{
  const on=p.status!=='suspended'
  if(on&&!confirm('Suspend '+p.name+'? They can’t log in, and their profile, designs and comments go out of sight until you reactivate them.'))return
  run(e.currentTarget,async()=>{await adminAct('suspend',{id,on});toast(on?'Suspended.':'Active again.');await again()})
 }
 if(!waiting)return
 $('designerEdit').onclick=()=>designerForm(p,again)
 $('designerUpload').onclick=()=>openUpload({name:p.name,publish:design=>adminAct('designerUpload',{id,...design}),after:()=>{toast('Published on '+p.name+'’s page.');again()}})
 $('designerPicture').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  if(file.size>8000000)return toast('Choose a picture up to 8 MB.')
  const reader=new FileReader()
  reader.onload=()=>run(e.target,async()=>{await adminAct('designerPicture',{id,photo:reader.result});toast('Picture saved.');await again()})
  reader.readAsDataURL(file)
 }
 $('makeLink').onclick=e=>run(e.currentTarget,async()=>{
  const {token}=await adminAct('designerLink',{id})
  const link=location.origin+'/#claim/'+token
  $('linkBox').innerHTML='<label>Private link for '+esc(p.name)+'<input readonly id="claimLink"></label><p>Copy it now. For safety, STAK can’t show it again.</p><button class="outline" id="copyClaim">Copy link</button>'
  $('claimLink').value=link
  $('claimLink').onfocus=()=>$('claimLink').select()
  $('makeLink').textContent='Make a new link'
  $('copyClaim').onclick=async()=>{
   try{await navigator.clipboard.writeText(link);$('copyClaim').textContent='Copied'}
   catch{$('claimLink').focus()}
  }
 })
 $('designerRemove').onclick=e=>{
  if(!confirm('Delete '+p.name+' and '+(p.works.length?'all their uploads':'their page')+'? This can’t be undone.'))return
  run(e.currentTarget,async()=>{await adminAct('designerRemove',{id});location.hash='admin/users';toast('Deleted.')})
 }
}
// One form for adding a designer and for changing the details while they have no login yet.
function designerForm(p,after){
 const old=p?.profile||{}
 const field=(name,label,max,extra='')=>`<label>${label}<input name="${name}" maxlength="${max}" value="${esc(old[name]||'')}" ${extra}></label>`
 modal.innerHTML=`<h2>${p?'Edit details':'Add a designer'}</h2>${p?'':'<p>You make the page and upload the designs. They get a private link to choose a password and take over.</p>'}
 <form>${field('name','Designer or label name',42,'required autocomplete="off"')}
 <div class="saleFields">${field('city','City (optional)',60,'autocomplete="off"')}${field('country','Country (optional)',50,'autocomplete="off"')}</div>
 ${p?'':'<label>Their email (optional)<input type="email" name="email" maxlength="254" autocomplete="off"></label>'}
 <label>Their story (optional)<textarea name="bio" rows="3" maxlength="450">${esc(old.bio||'')}</textarea></label>
 ${socialFields(old)}
 ${field('link','Shop or portfolio (optional)',150,'type="url" placeholder="https://"')}
 ${availabilityField(old)}
 ${p?'':'<label class="row"><input type="checkbox" name="agreed" required>This designer agreed to have their name and work on STAK</label>'}
 <p id="message" role="alert"></p><div class="row"><button class="primary">${p?'Save':'Add designer'}</button><button type="button" class="outline" id="cancel">Cancel</button></div></form>`
 modal.removeAttribute('aria-labelledby')
 modal.showModal()
 bindSocialFields(modal)
 $('cancel').onclick=()=>modal.close()
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const button=e.target.querySelector('.primary'),fields=Object.fromEntries(new FormData(e.target))
  button.disabled=true
  try{
   const {id}=await adminAct(p?'designerEdit':'designerAdd',{...fields,...readSocialFields(e.target,old),...(p&&{id:p.id})})
   modal.close()
   if(p)after()
   else{location.hash='admin/user/'+id;toast('Added. Now upload their designs.')}
  }catch(err){$('message').textContent=err.message}
  finally{button.disabled=false}
 }
}
