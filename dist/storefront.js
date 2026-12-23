let shops=new Map()
function baseTheme(p){
 const demo=p.artist==='4'
 return {version:1,slug:demo?'riot-supply':(p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').slice(0,40).replace(/^-|-$/g,'')||'studio'),tagline:demo?'Track culture. Hand-drawn in Los Angeles.':'',collection:demo?'Race Day':'',global:{},sections:{}}
}
let storeSettings=baseTheme(demoProfile)
function themeFor(p){
 return (prototypeMode&&p.artist==='4'?storeSettings:shops.get(p.artist))||baseTheme(p)
}
function mediaURL(id){return prototypeMode?id:'/api/theme?media='+id}
function styleStore(root,t){
 const global=resolveStyle(t,'')
 function surface(v){
  if(v.mode==='Gradient')return 'linear-gradient('+v.angle+'deg,'+v.base+','+v.end+')'
  if(v.mode==='Image'&&v.image)return 'url("'+mediaURL(v.image)+'") '+v.x+'% '+v.y+'% / '+v.fit.toLowerCase()+' no-repeat '+v.base
  return v.base
 }
 root.style.background=surface(global)
 root.style.setProperty('--brand',global.PrimaryFill)
 for(const node of root.querySelectorAll('[data-region]')){
  const section=node.dataset.region,local=t.sections[section]||{},v=resolveStyle(t,section)
  const set=(k,value)=>node.style.setProperty('--'+k,value)
  const explicit=['mode','image','base','end','angle','fit','x','y'].some(k=>k in local)
  node.style.background=explicit?surface(v):'transparent'
  set('veil',v.overlay);set('alpha',v.opacity/100);set('ink',v.ink);set('brand',v.PrimaryFill)
  for(const role of Object.keys(typeSizes)){
   const size=typeSizes[role][['Small','Medium','Large'].indexOf(v[role+'Size'])]
   set(role+'Font','"'+v[role+'Family']+'",'+(v[role+'Family']==='Georgia'?'serif':'Arial,sans-serif'))
   set(role+'Weight',v[role+'Weight'])
   set(role+'Desktop',size[0]/16+'rem');set(role+'Phone',size[1]/16+'rem')
  }
  for(const role of ['Primary','Secondary']){
   for(const k of Object.keys(fieldsByGroup[role]))set(k,v[k])
   set(role+'Curve',v[role+'Pill']?'999px':v[role+'Radius']+'px')
  }
  for(const k of ['width','mobileWidth'])set(k,v[k]+'px')
  for(const k of ['align','mobileAlign'])set(k,v[k].toLowerCase())
 }
}
function storeWorks(p){
 return [...posts,...samples].filter(d=>d.artist===p.artist)
}
function storeCover(p,works,t){
 return works.find(d=>d.id===t.spotlight)||works.find(d=>d.id===p.cover)||works[0]
}
function storefrontHero(p,works,t,compact=false){
 const v=resolveStyle(t,'hero')
 const cover=storeCover(p,works,t)
 const image=v.mode!=='Image'&&cover?.image
 const product=image?coverImage(cover):{}
 const layout=t.layout||'Showcase'
 const featured=cover&&!compact?'<a class="storePiece" href="#design/'+cover.id+'"><span>'+esc(cover.title)+'</span> ↗</a>':''
 const initials=p.name.trim().split(/\s+/).slice(0,2).map(v=>v[0]).join('')
 return `<div class="brandHero${product.kind==='cut '?' productProfile':''}" data-layout="${layout}" data-region="hero">
 ${image?`<img src="${esc(product.kind==='cut '?product.src:image)}" alt="" style="object-position:50% 45%">`:''}
 <div class="brandContent"><div class="brandLine"><div class="brandLogo">${v.logo?`<img src="${esc(mediaURL(v.logo))}" alt="${esc(v.alt===p.name?'':v.alt)}">`:p.picture?`<img class="portrait" src="${esc(p.picture)}" alt="">`:esc(initials)}</div></div>
 <small>${esc([p.city,p.city?.includes(p.country)?'':p.country].filter(Boolean).join(' · ')||'Independent designer')}</small>
 <h1>${esc(p.name)}</h1><p>${esc(t.tagline)}</p></div>${featured}</div>`
}
function studioStorefront(){
 const t=themeFor(me)
 return `<section class="shopSetup"><div><small>Included in Free</small><h2>Custom storefront</h2><p>Choose a layout, feature a design and make the page your own.</p>
 <div class="row"><button id="customizeStore" class="primary">Customize storefront</button>
 <a class="outline row" href="${prototypeMode||shops.has(me.artist)?'#store/'+t.slug:'#artist/'+me.artist}">View storefront ↗</a></div></div>
 <div class="storeCanvas" id="studioThumb">${storefrontHero(me,storeWorks(me),t,true)}</div></section>`
}
function workCards(works,preview=false){
 return works.map(d=>`<article data-post="${d.id}">${coverLink(d)}${preview?'':saveButton(d)}<strong><a href="#design/${d.id}">${esc(d.title)}</a></strong><p>${esc(d.category)}</p></article>`).join('')||'<p>No designs published yet.</p>'
}
function storeMarkup(p,works,t,preview=false){
 const own=!preview&&me?.artist===p.artist
 const collections=[...new Set(works.map(d=>d.collection).filter(Boolean))]
 const c=collections.includes(t.collection)?t.collection:''
 return `<section class="storefront storeCanvas" data-layout="${t.layout||'Showcase'}">
 <div class="identity brandIdentity">${storefrontHero(p,works,t)}</div>
 <section data-region="profile"><div class="shopBar row"><div class="shopBio"><p>${esc(p.bio||'')}</p>${p.available?'<p class="availability">Open for commissions</p>':''}</div>
 <div class="row">${own?'<button id="customizeStore" class="primary">Customize storefront</button><a class="outline row" href="#studio">My studio</a>':`<button ${preview?'':'id="shopFollow"'} class="primary">+ Follow</button>${p.available&&works.length?'<button class="outline" data-inquire>Request collaboration</button>':''}`}
 ${p.link?`<a href="${esc(p.link||'#')}" data-out="${p.artist}" target="_blank" rel="noopener noreferrer" class="outline row">Visit store ↗</a>`:''}</div></div>
 <div class="storeMeta">${socialLinks(p)}${preview?'':'<button class="shareStore">Copy link ↗</button>'}</div></section>
 <div data-region="featured"><div class="shopNav row"><button data-shop="designs" aria-pressed="true">Designs</button><button data-shop="files" aria-pressed="false">Digital assets</button><button data-shop="reposts" aria-pressed="false">Reposts</button></div>
 <div class="row collectionLine"><h2>${c?'Featured · '+esc(c):'All designs'}</h2><select aria-label="Store collection"><option value="">All designs</option>${collections.map(v=>`<option ${v===c?'selected':''}>${esc(v)}</option>`).join('')}</select></div>
 <div class="storeChoices" aria-label="Collections" role="group">${['',...collections].map(name=>'<button data-collection="'+esc(name)+'" aria-pressed="'+(name===c)+'">'+esc(name||'All designs')+' <span>'+works.filter(d=>!name||d.collection===name).length+'</span></button>').join('')}</div></div>
 <div data-region="designs"><div class="related">${workCards(works.filter(d=>!c||d.collection===c),preview)}</div></div>
 <div data-region="shop" ${preview?'':'hidden'}><h2>Digital assets</h2>${preview?'<button class="primary">View asset</button>':''}</div>
 ${preview?'':'<div data-region="designs" class="storeReposts" hidden><div class="related"></div></div>'}</section>`
}
function showStorefront(p,all){
 const works=all.filter(d=>d.artist===p.artist),t=themeFor(p),own=me?.artist===p.artist
 const root=$('heading')
 document.title=p.name+' | STAK Storefront'
 root.innerHTML=storeMarkup(p,works,t)
 styleStore(root.firstElementChild,t)
 const share=root.querySelector('.shareStore')
 share.onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);share.textContent='Link copied'}
  catch{prompt('Storefront link',location.href)}
 }
 if(!own&&!p.demo)addReport(share.parentElement,'profile',p.artist,p.name)
 const inquire=root.querySelector('[data-inquire]')
 if(inquire)inquire.onclick=()=>{
  const featured=storeCover(p,works,t)
  const choices=[featured,...works.filter(w=>w!==featured)]
  if(choices.length===1)return openCollab(featured)
  openSheet('Choose a design','<p>Which piece should '+esc(p.name)+' use as a reference?</p><div class="referenceGrid">'+choices.map((w,i)=>'<button data-reference="'+i+'"><img loading="lazy" src="'+esc(coverImage(w).src)+'" alt="">'+esc(w.title)+'</button>').join('')+'</div>')
  modal.querySelector('.referenceGrid').onclick=e=>{
   const button=e.target.closest('button')
   if(button)openCollab(choices[Number(button.dataset.reference)])
  }
 }
 if(own)$('customizeStore').onclick=customizeStore
 else{
  const follow=$('shopFollow')
  function sync(){follow.textContent=following.has(p.artist)?'Following':'+ Follow';follow.setAttribute('aria-pressed',String(following.has(p.artist)))}
  sync()
  follow.onclick=()=>{
   if(following.has(p.artist))following.delete(p.artist)
   else{following.add(p.artist);track('follow',p.artist)}
   preferences.stakFollowing=JSON.stringify([...following]);sync()
  }
 }
 const grid=root.querySelector('[data-region=designs]'),line=root.querySelector('.collectionLine')
 const select=line.querySelector('select'),choices=root.querySelector('.storeChoices')
 choices.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  select.value=button.dataset.collection
  select.onchange()
 }
 function observe(){observer.disconnect();grid.querySelectorAll('article').forEach(el=>observer.observe(el))}
 observe()
 select.onchange=()=>{
  const c=select.value
  for(const b of choices.children)b.setAttribute('aria-pressed',String(b.dataset.collection===c))
  line.querySelector('h2').textContent=c?(c===t.collection?'Featured · ':'')+c:'All designs'
  grid.firstElementChild.innerHTML=workCards(works.filter(d=>!c||d.collection===c))
  observe()
 }
 const files=root.querySelector('[data-region=shop]')
 root.querySelector('.shopNav').onclick=async e=>{
  if(!e.target.dataset.shop)return
  const tab=e.target.dataset.shop,shop=tab==='files',shared=root.querySelector('.storeReposts')
  grid.hidden=line.hidden=choices.hidden=tab!=='designs';files.hidden=!shop;shared.hidden=tab!=='reposts'
  if(tab==='reposts')showReposts(shared.firstElementChild,p.artist)
  root.querySelectorAll('[data-shop]').forEach(b=>b.setAttribute('aria-pressed',b===e.target))
  if(shop){
   files.textContent='Loading digital assets…'
   let rows
   try{rows=(await marketRequest()).filter(x=>x.artist===p.artist&&x.active)}
   catch{files.textContent='Could not load assets. Select Digital assets to retry.';return}
   files.innerHTML='<h2>Digital assets</h2>'+(own?'<button id="addShopFile" class="primary">List an asset</button>':'')+'<div id="assetGrid">'+(saleCards(rows)||'<p>No digital assets published yet.</p>')+'</div>'
   if(own)files.querySelector('button').onclick=()=>sellAsset()
  }
 }
}
