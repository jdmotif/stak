let me,profiles=[],options={},period=7

function track(kind,id){
 if(prototypeMode)return demoTrack(kind,id)
 if(!online||!id||id.length<30)return
 fetch('/api/event',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,id})}).catch(()=>{})
}
const observer=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting&&e.intersectionRatio>=.5){
  track('impression',e.target.dataset.post)
  observer.unobserve(e.target)
 }
},{threshold:.5})
function observeCards(){
 observer.disconnect()
 document.querySelectorAll('article[data-post]').forEach(el=>observer.observe(el))
}
// Someone's picture, or their initial until they add one. The name is always written next to it.
const portrait=p=>`<b class="face" aria-hidden="true">${p.picture?`<img src="${esc(p.picture)}" alt="">`:esc([...(p.name||'')][0]||'?')}</b>`
function identity(p,all){
 const cover=all.find(d=>d.id===p.cover)||all.find(d=>d.artist===p.artist)
 const external=(url,label)=>url?`<a class="outline" href="${esc(url)}" target="_blank" rel="noopener noreferrer" data-out="${p.artist}">${label} ↗</a>`:''
 return `<section class="identity panel">${cover?`<img src="${cover.image}" alt="${esc(cover.title)}">`:''}<div>
 <small>${p.demo?'Sample designer':p.verified?'Verified designer ✓':'Independent designer'}</small>
 ${p.picture?portrait(p):''}<h1 class="pageHeading">${esc(p.name)}</h1><p>${esc([...new Set([p.city,p.country])].filter(Boolean).join(' · '))}</p>
 <p class="hireLine">${hireStatus(p)}</p><p class="bio">${esc(p.bio||'')}</p><div class="row">
 ${p.mine?'<a class="primary" href="#studio">My Studio</a>':`${inquireButton(p)}${inviteButton(p)}${followButton(p,'outline','follow')}`}
 ${external(p.link,'Visit store')}
 <button class="outline" id="share">Share</button></div>${socialLinks(p)}</div></section>`
}
document.addEventListener('click',e=>{
 const out=e.target.closest('[data-out]')
 if(out&&out.textContent.includes('Visit'))track('click',out.dataset.out)
})
function matches(d){
 return Object.entries(options).every(([k,v])=>!v||(k==='licensed'?curation.hasLicense(d):k==='available'?!d.demo&&takesWork(workState(d)):d[k]===v))
}
function refine(all,page,id){
 const source=page==='artist'?all.filter(d=>d.artist===id):all
 const fields=page==='artist'?{collection:'All collections',style:'All aesthetics'}:{style:'All aesthetics',country:'All countries'}
 const index=$('sort').selectedIndex
 const hint=['','','','Ranked by opens and saves over the last 7 days.','One design per creator, starting with the least seen this week.','Based on your saved designs and followed designers.'][index]
 $('refine').innerHTML=Object.entries(fields).map(([k,label])=>{
  const values=[...new Set(source.map(d=>d[k]).filter(Boolean))].sort()
  return `<select aria-label="${label}" data-key="${k}"><option value="">${label}</option>${values.map(v=>`<option value="${esc(v)}" ${options[k]===v?'selected':''}>${esc(v)}</option>`).join('')}</select>`
 }).join('')+(['artist','designers'].includes(page)?'':`<button class="outline" id="available" aria-pressed="${!!options.available}">Available for work</button>`)+
 (page==='explore'&&assetsOpen?curation.licenseButton():'')+(hint&&page!=='explore'?`<p>${hint}</p>`:'')
 $('refine').onchange=e=>{const key=e.target.dataset.key;options[key]=e.target.value;render();$('refine').querySelector('[data-key="'+key+'"]').focus({preventScroll:true})}
 if(page==='explore'&&assetsOpen)curation.bindLicense()
 if($('available'))$('available').onclick=()=>{options.available=!options.available;render();$('available').focus({preventScroll:true})}
}
function editProfile(after){
 if(needsAccount(me?'to edit your profile':'to create your profile',()=>editProfile(after)))return
 const field=(k,label,max=150,type='text')=>`<label>${label}<input type="${type}" name="${k}" maxlength="${max}" value="${esc((me?me[k]:['city','country'].includes(k)&&account[k])||'')}" ${k==='name'?'required':''}></label>`
 modal.innerHTML=`<h2>Designer profile</h2><form>
 ${field('name','Designer or label',42)}
 <label>STAK address<span class="addressField"><span>${esc(publicSite()?new URL(siteOrigin()).host:'STAK')} /</span><input name="address" maxlength="30" value="${esc(me?profileAddress(me):'')}" placeholder="yourname" autocomplete="off" autocapitalize="none" spellcheck="false"></span></label>
 <p>${me?'Links to your earlier address keep working.':'Leave it empty to use your name.'}</p>
 ${field('city','City',60)}${field('country','Country',50)}
 <label>Your story and creative process<textarea name="bio" maxlength="450" rows="4">${esc(me?.bio||'')}</textarea></label>
 ${field('link','Store or portfolio URL (https)',150,'url')}
 ${socialFields(me)}
 <label>Featured design<select name="cover"><option value="">Latest upload</option>${posts.filter(d=>d.mine).map(d=>`<option value="${d.id}" ${d.id===me?.cover?'selected':''}>${esc(d.title)}</option>`).join('')}</select></label>
 ${availabilityField(me)}
 <p>${prototypeMode?'Your changes stay in this preview.':'These details are public. Your country also contributes to audience statistics when you visit a profile.'}</p>
 <p id="message" role="alert"></p><div class="row"><button class="primary">Save profile</button><button type="button" class="outline" id="cancel">Cancel</button></div></form>`
 modal.showModal()
 bindSocialFields(modal)
 $('cancel').onclick=()=>modal.close()
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  try{
   const fields={...Object.fromEntries(new FormData(e.target)),...readSocialFields(e.target,me)}
   if(!fields.address.trim())delete fields.address
   await api('POST',fields,'/api/profile')
   modal.close();render();if(typeof after==="function")after()
  }catch(err){$('message').textContent=err.message}
 }
}
function showStudio(section){
 const locked=!prototypeMode&&account.enabled&&!account.email
 observer.disconnect()
 $('heading').innerHTML=`<section class="panel"><small>My Studio</small><h2>${esc(me?.name||'Build your designer profile')}</h2>
 <p>${prototypeMode?(me?'You’re editing a sample label. Refresh to reset this preview.':'Switch to Designer above to open the studio of a sample label.'):online?(account.email?'Logged in as '+esc(account.email)+'. You can manage this profile from any device.':account.enabled?(me?'Create an account to keep this profile and change it from any device.':'Create an account to make your profile and upload designs.'):'This browser manages your profile. Clearing its cookies removes your access.'):'Connect to the local STAK server to use your studio.'}</p>
 <div class="row">${locked?'<button class="primary" id="studioSignup">Create account</button><button class="outline" id="studioLogin">Log in</button>':`<button class="primary" id="edit" ${online?'':'disabled'}>${me?'Edit':'Create'} profile</button>`}
 ${me?`<a class="outline viewProfile" href="#artist/${me.artist}">View profile ↗</a><button class="outline" id="shareMine">Share my page</button>`:''}${account.email?'<a class="outline" href="#account">Account settings</a>':''}</div></section>
 ${assetsOpen?`<div class="row"><a class="outline row" href="${prototypeMode?'#assets':'/assets'}" id="manageAssets">My files ↗</a></div>`:''}
 ${me?studioAvailability()+studioCard()+studioStorefront():''}
 ${mockupSite.studioHTML()}
 <section id="studioBriefs"></section>
 <section id="requests"></section>
 <div class="row split"><h2>Analytics</h2><select id="range" aria-label="Analytics period">${[7,30,90].map(n=>`<option value="${n}" ${period===n?'selected':''}>Last ${n} days</option>`).join('')}</select></div>
 <div id="report">Loading activity…</div>`
 const navigation=document.createElement('div')
 navigation.className='studioIndex'
 navigation.setAttribute('role','navigation')
 navigation.setAttribute('aria-label','Studio sections')
 const sections=[['Profile','.panel'],['Availability','.workStatus'],['Directory card','.cardStudio'],['Portfolio','.shopSetup'],['Mockups','#studioMockups'],['Briefs','#studioBriefs'],['Requests','#requests'],['Analytics','.split']]
 for(const [label,selector] of sections){
  const area=$('heading').querySelector(':scope > '+selector)
  if(!area)continue
  const jump=document.createElement('button')
  jump.textContent=label
  jump.onclick=()=>{
   area.tabIndex=-1
   area.focus({preventScroll:true})
   siteDepth.go(area)
  }
  navigation.append(jump)
 }
 $('heading').append(navigation)
 if($('edit'))$('edit').onclick=()=>editProfile()
 if($('shareMine'))$('shareMine').onclick=()=>shareProfile({...me,mine:true},storeWorks(me))
 if($('studioSignup')){$('studioSignup').onclick=()=>openAccount(true);$('studioLogin').onclick=()=>openAccount()}
 if(me){styleStore($('studioThumb'),themeFor(me));$('customizeStore').onclick=customizeStore;mountAvailability();mountStudioCard()}
 if(assetsOpen)$('manageAssets').onclick=()=>{assetSection='selling'}
 $('range').onchange=e=>{period=Number(e.target.value);render()}
 mountStudioBriefs()
 mockupSite.studio()
 mountRequests().then(()=>{if(section==='requests'&&$('requests'))siteDepth.go($('requests'))})
 const report=$('report')
 const activity=prototypeMode?Promise.resolve([...demoEvents.values()]):fetch('/api/analytics').then(r=>r.json())
 activity.then(data=>{
  const dates=Array.from({length:period},(_,i)=>new Date(Date.now()-(period-i-1)*86400000).toISOString().slice(0,10))
  const rows=data.filter(e=>dates.includes(e.date))
  const sum=(key,subset=rows)=>subset.reduce((n,e)=>n+(key===e.kind?e.count:0),0)
  const metrics={visit:'Profile visits',impression:'Impressions',open:'Design opens',save:'Saves',follow:'Follows',click:'Store clicks'}
  const days=dates.map(date=>sum('impression',rows.filter(e=>e.date===date)))
  const peak=Math.max(1,...days)
  const designs=(prototypeMode?storeWorks(demoProfile):posts.filter(d=>d.mine)).map(d=>{
   const hits=rows.filter(e=>e.id===d.id)
   return {...d,opens:sum('open',hits),views:sum('impression',hits),saves:sum('save',hits)}
  }).sort((a,b)=>b.opens-a.opens||b.saves-a.saves||b.views-a.views)
  const audience=new Map()
  for(const e of rows)if(e.kind==='visit')audience.set(e.country,(audience.get(e.country)||0)+e.count)
  report.innerHTML=`<div class="stats">${Object.entries(metrics).map(([k,label])=>`<div>${label}<strong>${sum(k)}</strong></div>`).join('')}</div>
  <div id="engagement"><p role="status">Loading engagement…</p></div>
  <div class="panel"><small>Daily impressions</small>
  <div class="chart">${days.map((n,i)=>`<div title="${dates[i]} · ${n}" style="height:${100*n/peak}%"></div>`).join('')}</div>
  <div class="row split"><p>${dates[0]}</p><p>Today · UTC</p></div></div>
  <div class="panel"><small>Top designs</small>
  ${designs.length?`<table><thead><tr><th>Design</th><th>Seen</th><th>Opens</th><th>Saves</th></tr></thead><tbody>${designs.map(d=>`<tr><td><a href="#design/${d.id}">${esc(d.title)} ↗</a></td><td>${d.views}</td><td>${d.opens}</td><td>${d.saves}</td></tr>`).join('')}</tbody></table>`:'<p>Upload a design to start tracking its reach.</p>'}</div>
  <div class="panel"><small>Profile visits by country</small>${[...audience].sort((a,b)=>b[1]-a[1]).map(([country,n])=>`<p>${esc(country||'Undisclosed')} · ${n}</p>`).join('')||'<p>No profile visits in this period.</p>'}</div>
  <p>Each action counts once per browser, item and UTC day. Your own activity is excluded. Saves and follows count actions, including those later undone.</p>`
  mountEngagement(report.querySelector('#engagement'),period,sum('open'))
 }).catch(()=>report.textContent='Analytics unavailable. Check your server connection.')
}



