const $=id=>document.getElementById(id)
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=path=>'<svg viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
const bookmark=icon('M5 4Q5 2 7 2H17Q19 2 19 4V22L12 17L5 22Z')
$('saved').innerHTML=bookmark

const garments=[
 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 'M8 3Q12 10 16 3L23 7L20 12L17 10V21H7V10L4 12L1 7Z',
 'M8 7Q7 2 12 2T16 7L20 9L22 19L18 20L17 14V22H7V14L6 20L2 19L4 9Z M8 7L12 10L16 7M10 10V13M14 10V13M9 19L10 16H14L15 19',
 'M6 2H18L20 22H14L12 10L10 22H4ZM6 5H18M12 5V9M6 9Q9 9 9 5M18 9Q15 9 15 5',
 'M6 2H18L20 19L19 22H15L12 10L9 22H5L4 19ZM6 5H18M12 5L10 8M12 5L14 8M5 19H9M15 19H19',
 'M5 5H19L22 19H14L12 13L10 19H2ZM5 8H19M7 8L5 19M17 8L19 19',
 'M9 2L5 4L3 11L6 12L8 7V12L7 22H11L12 15L13 22H17L16 12V7L18 12L21 11L19 4L15 2L12 4ZM12 4V12M8 12H16',
 'M3 15V12A8 8 0 0 1 19 12V14L22 17Q23 19 18 18L13 16Z M13 16Q12 7 9 5M13 16L19 14',
 'M4 8H20L21 21H3ZM8 10V6A4 4 0 0 1 16 6V10'
]
samples.forEach(d=>d.image='/'+d.image)
let posts=[],slide=0,filter='All',online=false
const following=new Set(JSON.parse(preferences.stakFollowing||'[]'))
const saved=new Set(JSON.parse(preferences.stakSaved||'[]'))
const modal=$('modal')
const by=d=>`<a class="by" href="#artist/${d.artist}"><i>${esc(d.name[0].toUpperCase())}</i>${esc(d.name)}${d.verified?" ✓":""}</a>`
const saveButton=(d,full=false)=>`<button class="${full?'outline':'round'} ${saved.has(d.id)?'marked':''}" data-save="${d.id}" aria-pressed="${saved.has(d.id)}" aria-label="Save design">${bookmark}${full?(saved.has(d.id)?'Saved':'Save'):''}</button>`
function spotlight(){
 const featured=posts.filter((d,i)=>posts.findIndex(x=>x.artist===d.artist)===i).map(d=>posts.find(x=>x.id===d.cover)||d)
 if(featured.length){
  const week=Math.floor(Date.now()/604800000)
  const order=d=>Math.sin(parseInt(d.artist.slice(0,8),16)+week)
  featured.sort((a,b)=>order(a)-order(b))
 }
 const lineup=prototypeMode?[...featured,...samples.slice(0,4)]:featured.length?featured:[samples[4],...samples.slice(0,4)]
 const count=lineup.length
 slide%=count
 const d=lineup[slide]
 discovery.feature(d,slide,count,featured.length&&slide===0,offset=>{
  slide=(slide+offset+count)%count
  spotlight()
  updatePage()
 })
}
function searchable(value){
 return value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
   .replace(/\b(?:t[- ]?shirts?|tees?)\b/g,'tshirt').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
}
function portfolio(d,works){
 const preview=works.filter(w=>w.id!==d.id||portraitFor(d.id)).slice(0,3)
 return '<p>'+esc(d.city)+(d.available?' · Open for work':'')+'</p>'+
   '<div class="pieces">'+preview.map(w=>'<a href="#design/'+w.id+'" title="'+esc(w.title)+'"><img loading="lazy" src="'+esc(w.image)+'" alt="'+esc(w.title)+'"></a>').join('')+'</div>'
}
$('adjust').onclick=()=>{
 const expanded=$('adjust').getAttribute('aria-expanded')==='true'
 $('adjust').setAttribute('aria-expanded',String(!expanded))
}
$('resetBrowse').onclick=()=>{
 options={}
 $('query').value=''
 $('sort').selectedIndex=0
 if(!routeKey().startsWith('category/'))filter='All'
 render()
 const heading=$('heading')
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
 siteDepth.route(Math.max(0,heading.getBoundingClientRect().top+scrollY-20))
}
function render(){
 renderView()
 discovery.refresh(routeKey()==='explore')
 updatePage()
}
function renderView(){
 const [page,id]=routeKey().split('/')
 const all=[...posts,...samples],profile=profiles.find(p=>p.artist===id)||all.find(d=>d.artist===id)
 const q=$('query').value.trim().toLowerCase()
 document.body.dataset.page=page
 const directory=page==='designers'
 document.querySelectorAll('header a').forEach(a=>a.classList.toggle('active',(a.hash.slice(1)||pageKey(a.pathname))===(page==='asset'?'assets':page)))
 $('hero').hidden=page!=='explore'||!!q
 $('business').hidden=page!=='contact'
 const storefront=page==='store'||page==='artist'&&(prototypeMode||shops.has(id))
 const studio=storefront||['studio','contact','about','faq','assets','asset'].includes(page)
 for(const el of document.querySelectorAll('.tools,#refine,#grid,.search,#browseBar'))el.hidden=studio||page==='design'
 document.title='STAK — Independent apparel designers'
 if(storefront){
  const storeId=prototypeMode?(id===storeSettings.slug?'4':null):[...shops].find(([,theme])=>theme.slug===id)?.[0]
  const brand=page==='store'?(profiles.find(p=>p.artist===storeId)||all.find(d=>d.artist===storeId)):profile
  if(brand)showStorefront(brand,all)
  else $('heading').innerHTML='<h2>Storefront unavailable</h2><a href="#explore">Explore designs →</a>'
  return
 }
 if(page==='asset'){observer.disconnect();return showProduct(id)}
 if(page==='assets'){observer.disconnect();return showAssets()}
 if(page==='contact'){observer.disconnect();$('heading').innerHTML='';return}
 if(page==='faq'||page==='about'){observer.disconnect();return showGuide(page)}
 if(page==='design')return listing(id,all)
 if(studio)return showStudio()
 const title=page==='following'?'Following':directory?'Designers':page==='saved'?'Saved designs':page==='artist'?profile?.name||'Designer unavailable':q?'Search results':'Explore designs'
 $('heading').innerHTML=page==='artist'&&profile?identity(profile,all):'<h2>'+esc(title)+'</h2>'
 if(page==='category')$('heading').innerHTML='<h1 class="pageHeading">'+esc(filter)+'</h1><p class="categoryIntro">'+esc(categoryCopy[filter]||'')+'</p>'
 if(page==='designers')$('heading').innerHTML='<h1 class="pageHeading">Independent apparel designers</h1>'
 if(page==='explore'){
  const modes=document.createElement('div')
  modes.className='row modes'
  for(const i of [0,3,4,5]){
   const button=document.createElement('button')
   button.textContent=$('sort').options[i].text
   button.setAttribute('aria-pressed',$('sort').selectedIndex===i)
   button.onclick=()=>{$('sort').selectedIndex=i;render();document.querySelector('.modes [aria-pressed=true]').focus({preventScroll:true})}
   modes.append(button)
  }
  $('heading').append(modes)
 }
 if($('follow'))$('follow').onclick=()=>{
  if(following.has(id))following.delete(id);else {following.add(id);track('follow',id)}
  preferences.stakFollowing=JSON.stringify([...following])
  render()
 }
 if($('share'))$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('share').textContent='Copied'}catch{prompt('Profile link',location.href)}}
 $('filters').innerHTML=categories.map((c,i)=>`<button aria-pressed="${filter===c}" class="${filter===c?'active':''}">${icon(garments[i])}${c}</button>`).join('')
 refine(all,page,id)
 const terms=searchable(q).split(' ')
 const matchesSearch=d=>{
  if(!q)return true
  const text=searchable([d.name,d.title,d.category,d.city,d.style,d.collection,d.country,d.bio,d.description].join(' '))
  return terms.every(term=>text.includes(term))
 }
 let list=all.filter(d=>(page!=='following'||following.has(d.artist))&&(page!=='saved'||saved.has(d.id))&&(page!=='artist'||d.artist===id)&&(filter==='All'||filter===d.category)&&matches(d)&&matchesSearch(d))
 rank(list,all)
 const works=new Map()
 if(directory){
  for(const d of all){
   if(!works.has(d.artist))works.set(d.artist,[])
   works.get(d.artist).push(d)
  }
  const seen=new Set()
  list=list.filter(d=>!seen.has(d.artist)&&seen.add(d.artist))
 }
 const applied=Object.values(options).filter(Boolean).length+Number(filter!=='All'&&page!=='category')
 $('total').textContent=list.length+(directory?' designer':' design')+(list.length===1?'':'s')+(q?' matching “'+$('query').value.trim()+'”':'')
 $('adjust').querySelector('span').textContent='Filters'+(applied?' ('+applied+')':'')
 $('resetBrowse').hidden=!q&&!applied&&$('sort').selectedIndex===0
 $('resetBrowse').textContent=q?'Clear search & filters':'Reset'
 const key=directory?'name':'title'
 if($('sort').selectedIndex===1)list.sort((a,b)=>a[key].localeCompare(b[key]))
 if($('sort').selectedIndex===2)list.reverse()
 $('grid').innerHTML=list.map(d=>`<article data-post="${d.id}"><a class="cover" href="#${directory?'artist/'+d.artist:'design/'+d.id}"><img loading="lazy" src="${directory&&portraitFor(d.id)||d.image}" alt="${esc(d.title)} by ${esc(d.name)}"></a>
 ${directory?'':saveButton(d)}<strong><a href="#${directory?'artist/'+d.artist:'design/'+d.id}">${esc(d[key])}</a></strong>${directory?portfolio(d,works.get(d.artist)):by(d)}</article>`).join('')||`<p style="grid-column:1/-1">${page==='following'&&!following.size?'Follow designers from their profiles to see their work here.':page==='saved'&&!saved.size?'Bookmark a design to find it here.':'No matches. Try fewer words or clear a filter.'} <a href="#explore">Explore all →</a></p>`
 observeCards()
 if(prototypeMode&&$("share"))$("share").hidden=true

}
let previous='#explore'
function route(){
 if(modal.open&&guardTheme&&!guardTheme()){history.replaceState(null,'',guardTheme.url);return}
 if(location.hash.startsWith('#community'))history.replaceState(null,'',prototypeMode?'/?prototype#explore':'/')
 const [section,target]=routeKey().split('/')
 if(!prototypeMode&&location.hash&&['design','artist','designers','explore','category','contact'].includes(section)&&/^[a-z0-9-]*$/.test(target||''))history.replaceState(null,'',publicPath(routeKey()))
 if(prototypeMode&&section==='studio')changeView(true)
 modal.close()
 const restore=listingOpen&&'#'+routeKey()===previous
 if(section!=='asset'&&section!=='assets')assetFilters=null
 if(section==='design'){
  if(!listingOpen)returnY=scrollY
  listingOpen=true
  track('open',target)
 }else{
  listingOpen=false
  if(prototypeMode&&section==='store'&&target===storeSettings.slug)track('visit',demoProfile.artist)
  if(section==='artist')track('visit',target)
  if(!restore){
   $('adjust').setAttribute('aria-expanded','false')
   options={};$('sort').selectedIndex=0;filter='All';$('query').value=''
  }
  previous='#'+routeKey()
  if(section==='category')filter=categories.find(c=>c.toLowerCase()===target)||'All'
 }
 render()
 siteDepth.route(restore?returnY:0)
}
window.onpopstate=route
$('filters').onclick=e=>{
 const button=e.target.closest('button')
 if(!button)return
 if(routeKey().startsWith('category/')){location.hash=button.textContent==='All'?'explore':'category/'+button.textContent.toLowerCase();return}
 filter=button.textContent
 render()
 const active=document.querySelector('#filters .active')
 active.focus({preventScroll:true})
 active.scrollIntoView({block:'nearest',inline:'nearest'})
}
$('query').oninput=$('sort').onchange=render
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-save]')
 if(button){
 const id=button.dataset.save
 if(saved.has(id))saved.delete(id);else {saved.add(id);track('save',id)}
 preferences.stakSaved=JSON.stringify([...saved]);render()
 }
 if(e.target.closest('a')?.hash==='#explore'&&location.hash==='#explore')route()
})
async function api(method,body,path='/api/designs'){
 if(prototypeMode)return demoRequest(method,body,path)
 const res=await fetch(path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)throw Error(await res.text())
 const result=await res.json(); posts=result.posts.map(p=>({...p,image:'/'+p.image}));shops=new Map(result.storefronts.map(r=>[r.artist,r.theme]));profiles=result.profiles;me=result.me;currentPlan=result.plan;setAccount(result.account);online=true;slide=0;spotlight()
}
$('upload').onclick=()=>{
 if(prototypeMode)changeView(true)

 modal.innerHTML=`<h2>Upload design</h2><p>${prototypeMode?'Demo only. Refreshing clears your changes.':online?(account.email?'':'Your profile is managed from this browser. ')+'Profile changes apply to all your designs.':'Start the local server with npm start and open http://127.0.0.1:3111 to publish.'}</p>
 <form><label>Images · up to ${photoLimit.count} JPG, PNG or WebP files, 8 MB each<input type="file" accept="image/jpeg,image/png,image/webp" id="photo" multiple></label>
 <p class="hint">Show the full design, close-ups, the back or the piece on a model. The first image is the cover.</p><ul id="picks"></ul>
 <label>Design title<input required name="title" maxlength="60"></label>
 <label>Design story (optional)<textarea name="description" rows="3" maxlength="600" placeholder="Describe the artwork, fabric, fit or print process."></textarea></label>
 <label>Category<select name="category">${categories.slice(1).map(c=>'<option>'+c+'</option>').join('')}</select></label>
 <label>Aesthetic<select name="style">${styles.map(s=>'<option>'+s+'</option>').join('')}</select></label>
 <label>Collection or seasonal drop<input name="collection" maxlength="60" list="drops"></label><datalist id="drops">${[...new Set(posts.filter(p=>p.mine&&p.collection).map(p=>p.collection))].map(c=>'<option>'+esc(c)+'</option>').join('')}</datalist>
 <fieldset ${me?'hidden':''}><label>Designer or label<input required name="name" maxlength="42" value="${esc(me?.name||'')}"></label>
 <label>Location (optional)<input name="city" maxlength="60" value="${esc(me?.city||'')}"></label>
 <label>Portfolio or shop (optional)<input type="url" name="link" maxlength="150" placeholder="https://" value="${esc(me?.link||'')}"></label>
 </fieldset><p id="message" role="alert"></p><div class="row"><button class="orange" id="publish" ${online?'':'disabled' }>${prototypeMode?"Add to demo":"Publish design"}</button><button type="button" class="outline" id="cancel">Cancel</button></div></form>`
 $('cancel').onclick=()=>modal.close()
 const picker=photoPicker($('photo'),$('picks'),$('message'))
 modal.showModal()
 modal.querySelector('form').onsubmit=async e=>{
  e.preventDefault()
  const fields=Object.fromEntries(new FormData(e.target))
  const button=$('publish'),message=$('message')
  button.disabled=true
  try{
    message.textContent=''
    await api('POST',{...fields,photos:await picker.read()})
    modal.close();location.hash='artist/'+me.artist;route()
  }catch(err){message.textContent=err.message}finally{button.disabled=false}
 }
}
spotlight()
api('GET').catch(()=>{}).finally(route)




