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
const by=d=>`<a class="by" href="#artist/${d.artist}">${esc(d.name)}${d.verified?" ✓":""}${d.demo?' <i class="sampleTag">Sample</i>':''}</a>`
const saveButton=(d,full=false)=>`<button class="${full?'outline':'round'} ${saved.has(d.id)?'marked':''}" data-save="${d.id}" aria-pressed="${saved.has(d.id)}" aria-label="Save design">${bookmark}${full?(saved.has(d.id)?'Saved':'Save'):''}</button>`
function spotlight(){
 const featured=posts.filter((d,i)=>posts.findIndex(x=>x.artist===d.artist)===i).map(d=>posts.find(x=>x.id===d.cover)||d)
 if(featured.length){
  const week=Math.floor(Date.now()/604800000)
  const order=d=>Math.sin(parseInt(d.artist.slice(0,8),16)+week)
  featured.sort((a,b)=>order(a)-order(b))
 }
 // The hero shows products, one from each sample label. Uploaded designs come first.
 const pieces=samples.filter(d=>models[d.id])
 const lineup=prototypeMode?[...featured.map(d=>d.id==='4'?pieces[0]:d),...pieces.slice(1)]:featured.length?featured:pieces
 const count=lineup.length
 slide%=count
 discovery.feature(lineup,slide,featured.length&&slide===0,offset=>{
  slide=(slide+offset+count)%count
  spotlight()
  updatePage()
 })
}
function searchable(value){
 return value.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
   .replace(/\b(?:t[- ]?shirts?|tees?)\b/g,'tshirt').replace(/[^\p{L}\p{N}]+/gu,' ').trim()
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
 siteDepth.route(Math.max(0,heading.getBoundingClientRect().top+scrollY-20-siteDepth.pad()))
}
function render(){
 renderView()
 curation.intro()
 discovery.refresh(routeKey()==='explore')
 updatePage()
}
function renderView(){
 const [page,id]=routeKey().split('/')
 const all=[...posts,...samples],profile=profiles.find(p=>p.artist===id)||all.find(d=>d.artist===id)
 const q=$('query').value.trim().toLowerCase()
 document.body.dataset.page=page
 mockupSite.leave()
 document.querySelectorAll('header a').forEach(a=>a.classList.toggle('active',(a.hash.slice(1)||pageKey(a.pathname))===({asset:'assets',board:'saved',brief:'briefs',applicants:'briefs','post-brief':'briefs','edit-brief':'briefs',campaign:'campaigns',brand:'campaigns','post-campaign':'campaigns','edit-campaign':'campaigns'}[page]||page)))
 $('discoveryNote').hidden=true
 $('boards').hidden=true
 $('shortlists').hidden=true
 $('hero').hidden=page!=='explore'||!!q
 $('business').hidden=page!=='contact'
 const storefront=page==='store'||page==='artist'&&(prototypeMode||shops.has(id)||samples.some(d=>d.artist===id))
 const studio=storefront||['studio','account','admin','claim','briefs','brief','applicants','post-brief','edit-brief','campaigns','campaign','brand','post-campaign','edit-campaign','contact','about','faq','for-designers','mockup-studio','mockups','designers','assets','asset'].includes(page)
 for(const el of document.querySelectorAll('.tools,#more,#grid,.search,#browseBar'))el.hidden=studio||page==='design'||page==='board'
 document.title='STAK — Independent apparel designers'
 if(storefront){
  const storeId=prototypeMode?(id===storeSettings.slug?'4':null):[...shops].find(([,theme])=>theme.slug===id)?.[0]
  const brand=page==='store'?(profiles.find(p=>p.artist===storeId)||all.find(d=>d.artist===storeId)):profile
  if(brand)showStorefront(brand,all)
  else $('heading').innerHTML='<h2>Portfolio unavailable</h2><a href="#explore">Explore designs →</a>'
  return
 }
 if(page==='asset'){observer.disconnect();return showProduct(id)}
 if(page==='assets'){observer.disconnect();return showAssets()}
 if(page==='contact'){observer.disconnect();$('heading').innerHTML='';return}
 if(page==='faq'||page==='about'){observer.disconnect();return showGuide(page)}
 if(page==='for-designers'){observer.disconnect();return showJoin()}
 if(page==='mockup-studio'){observer.disconnect();return mockupSite.intro()}
 if(page==='mockups'){observer.disconnect();return mockupSite.projects()}
 if(page==='design')return listing(id,all)
 if(page==='designers')return finder.show()
 if(page==='board')return showBoard(id)
 if(page==='account'){observer.disconnect();return showAccount()}
 if(page==='admin'){observer.disconnect();return showAdmin()}
 if(page==='briefs'){observer.disconnect();return showBriefs()}
 if(page==='brief'){observer.disconnect();return showBrief(id)}
 if(page==='applicants'){observer.disconnect();return showApplicants(id)}
 if(page==='post-brief'||page==='edit-brief')return maker.show(id,page==='edit-brief')
 if(page==='brand'){observer.disconnect();return showBrand(id)}
 if(page==='campaigns'){observer.disconnect();return showCampaigns()}
 if(page==='campaign'){observer.disconnect();return showCampaign(id)}
 if(page==='post-campaign'||page==='edit-campaign')return campaignMaker.show(id,page==='edit-campaign')
 if(page==='claim'){observer.disconnect();return showClaim(id)}
 if(studio)return showStudio(id)
 const title=page==='following'?'Following':page==='saved'?'All saved designs':page==='artist'?profile?.name||'Designer unavailable':q?'Search results':page==='explore'?(['New designs','Designs A–Z','Oldest designs','Trending','Underground','For you'][$('sort').selectedIndex]):'New designs'
 $('heading').innerHTML=page==='artist'&&profile?identity(profile,all):'<h2>'+esc(title)+'</h2>'
 if(page==='following')$('heading').insertAdjacentHTML('beforeend','<a class="outline" href="#campaigns?feed=following">Campaigns from brands you follow</a>')
 if(page==='category')$('heading').innerHTML='<h1 class="pageHeading">'+esc(filter)+'</h1><p class="categoryIntro">'+esc(categoryCopy[filter]||'')+'</p>'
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
 if($('share'))$('share').onclick=()=>shareProfile(profile,all.filter(d=>d.artist===id))
 $('filters').innerHTML=categories.map((c,i)=>`<button aria-pressed="${filter===c}" class="${filter===c?'active':''}">${icon(garments[i])}${c}</button>`).join('')
 refine(all,page,id)
 const terms=searchable(q).split(' ')
 const matchesSearch=d=>{
  if(!q)return true
  const text=searchable([d.name,d.title,d.category,d.city,d.style,d.collection,d.country,d.description].join(' '))
  return terms.every(term=>text.includes(term))
 }
 const list=all.filter(d=>(page!=='following'||following.has(d.artist))&&(page!=='saved'||saved.has(d.id))&&(page!=='artist'||d.artist===id)&&(filter==='All'||filter===d.category)&&matches(d)&&matchesSearch(d))
 // Samples 15 and up were added last, so they lead among the samples.
 const newer=d=>d.demo?Number(Number(d.id)>14):2
 list.sort((a,b)=>newer(b)-newer(a))
 const ranked=curation.order(list,all)
 if(page==='explore')curation.note(ranked,all)
 const applied=Object.values(options).filter(Boolean).length+Number(filter!=='All'&&page!=='category')
 $('total').textContent=plural(list.length,'design')+(q?' matching “'+$('query').value.trim()+'”':'')
 $('adjust').querySelector('span').textContent='Filters'+(applied?' ('+applied+')':'')
 $('resetBrowse').hidden=!q&&!applied&&$('sort').selectedIndex===0
 $('resetBrowse').textContent=q?'Clear search & filters':'Reset'
 if($('sort').selectedIndex===1)list.sort((a,b)=>a.title.localeCompare(b.title))
 if($('sort').selectedIndex===2)list.reverse()
 $('grid').innerHTML=list.map(d=>`<article data-post="${d.id}">${coverLink(d)}
 ${saveButton(d)}<strong><a href="#design/${d.id}">${esc(d.title)}</a></strong><p class="kind">${esc(d.category)}${d.style?' / '+esc(d.style):''}</p>${by(d)}</article>`).join('')||`<p style="grid-column:1/-1">${page==='following'&&!following.size?'Follow designers from their profiles to see their work here.':page==='saved'&&!saved.size?'Bookmark a design to find it here.':'No matches. Try fewer words or clear a filter.'} <a href="#explore">Explore all →</a></p>`
 if(!list.length&&options.licensed){
  $('grid').innerHTML='<div class="licenseEmpty"><h3>No free artwork here yet</h3><p>Looking for custom work? Browse designers who are available and request a collaboration, or post a brief.</p><button class="outline">Show available designers</button></div>'
  $('grid').querySelector('button').onclick=()=>{
   options={available:true}
   filter='All'
   $('query').value=''
   $('sort').selectedIndex=0
   $('adjust').setAttribute('aria-expanded','true')
   render()
   $('available').focus()
  }
 }
 observeCards()
 if(page==='saved'){boardShelf();designerShelf()}
 if(page==='artist'&&profile){profileTabs(id);mountSeen(id)}
 if(page==='artist'&&profile&&!profile.mine)mountInquire(profile)
 if(page==='artist'&&profile&&!profile.mine&&!profile.demo)addReport($('share')?.parentElement,'profile',id,profile.name)

}
// Keep a snapshot on each browser entry, not one shared set of filters per URL.
let lastSection='',previous='#explore', listingOrigin=null, currentViewState=null
function rememberBrowse(){
 const key=routeKey()
 if(!/^(explore|designers|artist|store|category|saved|following|assets|design|briefs|applicants|campaigns|campaign|brand)(\/|$)/.test(key))return
 currentViewState={key,y:scrollY,query:$('query').value,filter,options:{...options},
  sort:$('sort').selectedIndex,expanded:$('adjust').getAttribute('aria-expanded'),
  collection:document.querySelector('.storefront .collectionLine select')?.value,
  tab:document.querySelector('.storefront [data-shop][aria-pressed=true]')?.dataset.shop,
  assetSection,assetFilters,shown:key==='briefs'?hub.shown():finder.shown(),origin:listingOpen?listingOrigin:null}
 history.replaceState({...history.state,stakBrowse:currentViewState},'')
}
document.addEventListener('click',e=>{
 if(e.target.closest('a[href]')&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)rememberBrowse()
},true)
function route(event){
 if(modal.open&&guardTheme&&!guardTheme()){history.replaceState(null,'',guardTheme.url);return}
 if(location.hash.startsWith('#community'))history.replaceState(null,'',prototypeMode?'/?prototype#explore':'/')
 // Old links to STAK Assets lead home while it is hidden.
 if(!assetsOpen&&/^assets?(\/|$)/.test(routeKey()))history.replaceState(null,'',prototypeMode?'#explore':'/')
 // Addresses from before the opportunities page had tabs.
 const older=/^#briefs\/(mine|replied)$/.exec(location.hash)
 if(older)history.replaceState(history.state,'','#briefs?tab='+{mine:'mine',replied:'applied'}[older[1]])
 const [section,target]=routeKey().split('/'),asked=location.hash.includes('?')&&['designers','briefs','brief','campaign','campaigns'].includes(section)?location.hash.slice(location.hash.indexOf('?')):''
 if(/^(post|edit)-brief$/.test(lastSection))maker.leave()
 if(/^(post|edit)-campaign$/.test(lastSection))campaignMaker.leave()
 // A brief opened from the list goes back to it, with the same tab, filters and place.
 if(section==='brief'&&lastSection==='briefs'&&!event?.state)history.replaceState({...history.state,fromHub:true},'')
 cameFromHub=!!history.state?.fromHub
 lastSection=section
 if(!prototypeMode&&location.hash&&['design','artist','designers','explore','category','contact','for-designers','mockup-studio','mockups','board','brief','briefs','campaign','campaigns'].includes(section)&&/^[a-z0-9-]*$/.test(target||''))history.replaceState(history.state,'',publicPath(routeKey())+asked)
 // Older links and former addresses show the current one.
 else if(!prototypeMode&&!location.hash&&section==='artist'&&location.pathname!==publicPath(routeKey()))history.replaceState(history.state,'',publicPath(routeKey())+location.search)
 if(prototypeMode&&section==='studio'&&target!=='requests')changeView(true)
 curation.close()
 modal.close()
 profileTab='designs'
 const key=routeKey()
 const entry=event?.type==='popstate'?event.state?.stakBrowse:null
 const snapshot=entry?.key===key?entry:listingOpen&&listingOrigin?.key===key?listingOrigin:null
 const restore=!!snapshot||listingOpen&&'#'+key===previous.split('?')[0]
 if(snapshot){
  options={...snapshot.options};filter=snapshot.filter
  $('query').value=snapshot.query
  $('sort').selectedIndex=snapshot.sort
  $('adjust').setAttribute('aria-expanded',snapshot.expanded)
  finder.restore(snapshot.shown)
  if(section==='briefs')hub.restore(snapshot.shown)
  if(section==='assets'){assetSection=snapshot.assetSection;assetFilters=snapshot.assetFilters}
 }
 if(section!=='asset'&&section!=='assets')assetFilters=null
 if(section==='design'){
  if(snapshot?.origin){
   listingOrigin=snapshot.origin
   previous='#'+listingOrigin.key
   returnY=listingOrigin.y
  }else if(!listingOpen){
   listingOrigin=currentViewState?.key===previous.slice(1).split('?')[0]?currentViewState:null
   returnY=listingOrigin?.y??scrollY
  }
  listingOpen=true
  track('open',target)
 }else{
  listingOpen=false
  if(prototypeMode&&section==='store'&&target===storeSettings.slug)track('visit',demoProfile.artist)
  if(section==='artist')track('visit',target)
  if(!restore){
   $('adjust').setAttribute('aria-expanded','false')
   options={};$('sort').selectedIndex=section==='explore'&&curation.personalized()?5:0;filter='All';$('query').value=''
  }
  previous='#'+routeKey()+finder.query()+hub.query()
  if(section==='category')filter=categories.find(c=>c.toLowerCase()===target)||'All'
 }
 render()
 if(snapshot&&['artist','store'].includes(section)){
  const select=document.querySelector('.storefront .collectionLine select')
  if(select&&Array.from(select.options).some(o=>o.value===snapshot.collection)){
   select.value=snapshot.collection
   select.onchange()
  }
  if(['files','reposts'].includes(snapshot.tab))document.querySelector('.storefront [data-shop="'+snapshot.tab+'"]')?.click()
 }
 currentViewState=null
 siteDepth.route(snapshot?.y??(restore?returnY:0))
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
$('sort').onchange=render
$('query').oninput=()=>{
 render()
 // The desktop bar follows the page, so a search can start far below the results.
 if(siteDepth.pad()&&scrollY>siteDepth.pad())siteDepth.route(0)
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-save]')
 if(button){
  e.preventDefault()
  toggleSave(button.dataset.save)
 }
 if(e.target.closest('a')?.hash==='#explore'&&location.hash==='#explore')route()
})
async function api(method,body,path='/api/designs'){
 if(prototypeMode)return demoRequest(method,body,path)
 const res=await fetch(path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 if(!res.ok)throw Error(await res.text())
 const result=await res.json(); posts=result.posts.map(p=>({...p,image:'/'+p.image}));for(const p of [...posts,...result.profiles])addressBook.set(p.artist,p.address)
 directoryStats=result.directory;shops=new Map(result.storefronts.map(r=>[r.artist,r.theme]));profiles=result.profiles;me=result.me;setAccount(result.account);setSocial(result.social);importSaves();importDesigners();online=true;slide=0;spotlight()
}
$('upload').onclick=()=>openUpload()
// The prototype fills the hero itself, with its own first label.
if(!prototypeMode)spotlight()
api('GET').catch(()=>{}).finally(()=>route(afterUpdate()))




