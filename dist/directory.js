// The designer directory: cards, search, filters, tabs, quick view and Designers to watch.
// talent.js holds the rules. The address of the page holds the filters, so a link or the Back button brings them back.
let directoryStats={}
const quickGlyph=()=>icon('M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15').replace('<svg','<svg aria-hidden="true"')
// Uploads have smaller copies on the server. Samples and the prototype use the picture as it is.
const sized=(src,width)=>/^\/[\da-f-]{36}\.webp/.test(src)?src+(src.includes('?')?'&':'?')+'w='+width:src
function talentPicture(d,width,alt=d.title+' by '+d.name,lazy=true,src){
 const cover=coverImage(d),at=src||cover.src,small=sized(at,360)
 return `<img class="${src?'':cover.kind}" ${lazy?'loading="lazy"':''} decoding="async" src="${esc(sized(at,width))}" ${small!==at&&width>360?`srcset="${esc(small)} 360w, ${esc(sized(at,720))} 720w" sizes="(max-width:800px) 46vw, 340px"`:''} alt="${esc(alt)}">`
}
const designerStatus=r=>`<span class="talentStatus">${r.sample?'<span class="sampleMark">Sample designer</span>':''}${r.state?`<span class="availability ${r.state}">${availabilityStates[r.state]}</span>`:r.sample?'':'<span class="noStatus">Availability not shared</span>'}</span>`
// Up to four pictures: one of each design, then more pictures of the same designs.
function talentViews(r){
 const views=r.works.slice(0,4).map(d=>({d}))
 for(const d of r.works)for(const src of (d.images||[]).slice(1))if(views.length<4)views.push({d,src})
 return views
}
const verifiedMark=r=>r.verified?`<span class="verified" title="Verified by STAK">${glyph('check')}<span class="srOnly">Verified by STAK</span></span>`:''
// "still" is the preview in My Studio, where nothing can be pressed.
function talentCard(r,{still=false,at=0}={}){
 const views=talentViews(r),page='#artist/'+r.artist,cover=views[0],hire=!r.sample||prototypeMode
 return `<article class="talentCard" data-artist="${r.artist}" ${still?'':`data-post="${cover.d.id}"`} style="--turn:${Math.min(at,11)}">
 <div class="talentArt"><a class="talentMain" href="${page}" tabindex="-1">${talentPicture(cover.d,720,undefined,!still)}</a>
 ${r.mine||still?'':`<button class="talentKeep" data-keep="${r.artist}">${bookmark}</button>`}${still?'':`<button class="talentPeek" data-peek="${r.artist}" aria-label="Quick view of ${esc(r.name)}">${quickGlyph()}<span>Quick view</span></button>`}</div>
 <div class="talentStrip" role="group" aria-label="Designs by ${esc(r.name)}">${[1,2,3].map(i=>views[i]?`<button data-view="${i}" aria-pressed="false" aria-label="Show ${esc(views[i].d.title)}">${talentPicture(views[i].d,360,'',true,views[i].src)}</button>`:'<i></i>').join('')}</div>
 <div class="talentWho">${portrait(r)}<div><h3><a href="${page}">${esc(r.name)}</a>${verifiedMark(r)}</h3><p>${r.address?`<span>@${esc(r.address)}</span>`:''}${r.place?`<span>${esc(r.place)}</span>`:''}</p></div>
 ${r.mine||still?'':`<button class="talentFollow" data-icon data-follow="${r.artist}"></button>`}</div>
 <p class="talentTags">${r.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</p>
 ${designerStatus(r)}
 <div class="talentActs"><a class="talentOpen" href="${page}" aria-label="View portfolio of ${esc(r.name)}">View Portfolio</a>${r.mine&&!still?`<a class="outline" href="#studio">Edit card ${icon('M4 20L5 15L16 4L20 8L9 19Z')}</a>`:hire?`<button class="outline" data-collab="${r.artist}" aria-label="Request collaboration with ${esc(r.name)}">Collaborate ${glyph('go')}</button>`:''}</div></article>`
}

const finder=(()=>{
 const T=globalThis.talent,step=24,panelWidth=matchMedia('(max-width:960px)'),calm=matchMedia('(prefers-reduced-motion: reduce)'),precise=matchMedia('(hover:hover) and (pointer:fine)')
 let state=T.blank(),shown=step,restoring=0,listed=[],panelOpen=false,records=[],source=null,choices=[],picked=-1,typing
 const root=()=>document.querySelector('.find')
 const now=()=>({following,now:Date.now()})
 function all(){
  // Records only change with the data they come from.
  const next=[posts,samples.length,profiles,directoryStats,me]
  if(!source||next.some((v,i)=>v!==source[i])||prototypeMode){
   source=next
   records=T.records({profiles,designs:everyDesign(),stats:directoryStats,isSample,stateOf:workState,addressOf:artist=>addressBook.current.get(artist)||''})
   for(const r of records)r.mine||=me?.artist===r.artist
  }
  return records
 }
 // In the prototype every label is a sample, so there they fill the directory themselves.
 const counted=r=>prototypeMode||!r.sample
 // The samples stand in until enough designers have joined.
 const withSamples=()=>!prototypeMode&&['all','following'].includes(state.tab)&&all().filter(counted).length<12
 const pool=()=>all().filter(r=>counted(r)||withSamples())
 const search=()=>prototypeMode?(location.hash.split('?')[1]||''):location.search
 function keepAddress(){
  const query=T.write(state)
  history.replaceState(history.state,'',prototypeMode?'#designers'+query:'/designers'+query)
 }
 function shell(){
  $('heading').innerHTML=`<section class="find ${preferences.stakDirectoryView==='detail'?'detail':'compact'}">
  <div class="findHead"><div class="findTitle"><h1>Find your next designer.</h1><p>Discover independent apparel graphic designers and find the right creative talent for your next collection.</p></div>
  <div class="findSide"><dl class="findFacts"></dl><button class="primary" data-brief>Post a Brief ${glyph('go')}</button></div>
  <form class="findSearch" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg><input id="findQuery" type="search" maxlength="100" placeholder="Search designers, styles, locations or specialties..." aria-label="Search designers, styles, locations or specialties" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="findIdeas" autocomplete="off" spellcheck="false" enterkeyhint="search"><button type="button" id="findClear" aria-label="Clear search" hidden>${glyph('close')}</button><ul id="findIdeas" role="listbox" aria-label="Suggestions" hidden></ul></form></div>
  <div class="findTabs"><div role="group" aria-label="Browse designers">${Object.entries(T.tabs).map(([key,name])=>`<button data-tab="${key}">${name}</button>`).join('')}</div><a href="#saved">Saved designers <b data-kept-count></b></a></div>
  <div class="findBar"><button id="findFilters" aria-expanded="false" aria-controls="findPanel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 7h6m4 0h10M2 17h10m4 0h6"/><circle cx="10" cy="7" r="2"/><circle cx="14" cy="17" r="2"/></svg><span></span></button>
  <div class="findQuick" role="group" aria-label="Creative style"></div>
  <select id="findSort" aria-label="Sort designers">${Object.entries(T.sorts).map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select>
  <button id="findView"></button></div>
  <div class="findBody"><aside id="findPanel" aria-label="Filters" hidden></aside><div class="findResults"><div class="findStatus"><p id="findTotal" role="status"></p><div class="findChips"></div></div><p class="findHint"></p><div class="findGrid"></div><div class="findMore"></div><div class="findSamples"></div></div></div></section>`
  const el=root()
  el.onclick=press
  el.querySelector('form').onsubmit=e=>{e.preventDefault();settle();closeIdeas();$('findQuery').blur()}
  $('findSort').onchange=e=>{state.sort=e.target.value;apply()}
  mountSearch()
  mountCards(el)
 }
 function facts(){
  const list=all().filter(counted),free=list.filter(r=>['open','limited'].includes(r.state)).length,samplesOnly=!list.length
  root().querySelector('.findFacts').innerHTML=samplesOnly?`<div class="none"><dt>No designers have joined yet</dt><dd>The sample portfolios below show what to expect.</dd></div>`:
   `<div><dd>${compact.format(list.length)}</dd><dt>${prototypeMode?'Sample designer':'Designer'}${list.length===1?'':'s'}</dt></div>${prototypeMode?'':`<div><dd>${compact.format(free)}</dd><dt><span class="availability open">Available for work</span></dt></div>`}`
 }
 function show(){
  observer.disconnect()
  const fresh=!root()
  state=T.read(search())
  if(fresh){shell();shown=step;panelOpen=false}
  if(restoring){shown=restoring;restoring=0}
  if(document.activeElement!==$('findQuery'))$('findQuery').value=state.q
  facts()
  draw(fresh)
 }
 // One change of the filters: new results, the same place on the page.
 function apply(){
  shown=step
  keepAddress()
  const top=root().querySelector('.findBar').getBoundingClientRect().top+scrollY-siteDepth.pad()
  draw()
  // Someone who filters from far down starts at the first result.
  if(!modal.open&&scrollY>top+4)siteDepth.route(top)
 }
 function draw(fresh=false){
  const el=root(),every=all(),count=Object.values(state.picks).reduce((n,list)=>n+list.length,0)
  listed=T.browse(every.filter(counted),state,now())
  const extra=withSamples()?T.browse(every.filter(r=>!counted(r)),state,now()):[]
  el.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.tab===state.tab)))
  $('findSort').value=state.sort
  $('findFilters').querySelector('span').textContent='Filters'+(count?' ('+count+')':'')
  $('findClear').hidden=!$('findQuery').value
  $('findTotal').textContent=plural(listed.length,prototypeMode?'sample designer':'designer')+(extra.length?' · '+plural(extra.length,'sample'):'')+(state.q?' for “'+state.q.trim()+'”':'')
  view()
  const facets=T.options(pool(),state,now())
  drawChips(facets)
  drawQuick(facets)
  drawPanel(facets)
  const hint=!listed.length||T.ranked(listed,state.sort)?{recommended:'',followed:'',saved:''}[state.sort]||'':'No one has '+(state.sort==='saved'?'saved':'followed')+' these designers yet, so they are in the recommended order.'
  const note=hint||(state.tab==='trending'&&listed.length?'Ranked by the people who opened, saved and followed their work in the last 14 days.':'')
  el.querySelector('.findHint').textContent=note
  const grid=el.querySelector('.findGrid')
  grid.classList.toggle('enter',fresh)
  grid.innerHTML=listed.slice(0,shown).map((r,at)=>talentCard(r,{at})).join('')||empty(facets)
  if(state.tab==='all'&&!T.active(state)&&state.sort==='recommended')grid.querySelector('.talentCard:nth-child('+Math.min(4,listed.length)+')')?.insertAdjacentHTML('afterend',watchBand(every))
  el.querySelector('.findSamples').innerHTML=extra.length?`<div class="sampleSplit"><h2>Sample designers</h2><p>These labels are fictional. They show what a portfolio can look like and can’t be hired.</p></div><div class="findGrid">${extra.map((r,at)=>talentCard(r,{at})).join('')}</div>`:''
  more()
  paintPeople()
  el.querySelectorAll('article[data-post]').forEach(card=>observer.observe(card))
  if(!prototypeMode)updatePage()
 }
 function more(){
  const left=listed.length-shown
  root().querySelector('.findMore').innerHTML=left>0?`<button class="outline" id="findNext">Show ${Math.min(step,left)} more</button><p>${shown} of ${listed.length}</p>`:''
 }
 function next(){
  const grid=root().querySelector('.findGrid'),from=shown
  shown+=step
  grid.classList.add('enter')
  grid.insertAdjacentHTML('beforeend',listed.slice(from,shown).map((r,at)=>talentCard(r,{at})).join(''))
  const cards=[...grid.querySelectorAll('.talentCard')].slice(from)
  cards.forEach(card=>observer.observe(card))
  paintPeople()
  more()
  cards[0]?.querySelector('h3 a').focus({preventScroll:true})
  if(!prototypeMode)updatePage()
 }
 const nameOf=(key,value,facets)=>facets[key]?.find(o=>o.value===value)?.name||T.groups[key].order?.find(name=>T.slug(name)===value)||value.replaceAll('-',' ')
 function drawChips(facets){
  const chips=[...(state.q?[`<button data-drop="q">“${esc(state.q.trim())}”${glyph('close')}</button>`]:[]),
   ...Object.entries(state.picks).flatMap(([key,list])=>list.map(value=>`<button data-drop="${key}" data-value="${esc(value)}">${esc(nameOf(key,value,facets))}${glyph('close')}</button>`))]
  root().querySelector('.findChips').innerHTML=chips.length?chips.join('').replaceAll('<button','<button class="chip" title="Remove this filter"')+'<button class="textAct" data-clear>Clear all</button>':''
 }
 const chip=(key,o)=>`<button class="pick" data-pick="${key}" data-value="${esc(o.value)}" aria-pressed="${state.picks[key].includes(o.value)}" ${o.count||state.picks[key].includes(o.value)?'':'data-none'}>${key==='open'?`<span class="availability ${o.value==='available-for-work'?'open':'limited'}">${esc(o.name)}</span>`:esc(o.name)}<small>${o.count}</small></button>`
 function drawQuick(facets){
  const row=root().querySelector('.findQuick'),place=row.scrollLeft,focus=row.contains(document.activeElement)&&document.activeElement.dataset.value
  row.innerHTML=(facets.style||[]).filter(o=>o.name!=='Other').map(o=>chip('style',o)).join('')
  row.scrollLeft=place
  if(focus)row.querySelector('[data-value="'+focus+'"]')?.focus({preventScroll:true})
 }
 // The filters sit beside the results on a computer and in a sheet on phones and tablets.
 const panelBox=()=>modal.open&&modal.querySelector('.panelBox')||(panelOpen&&!panelWidth.matches?$('findPanel'):null)
 function drawPanel(facets=T.options(pool(),state,now())){
  const side=$('findPanel'),box=panelBox()
  side.hidden=box!==side
  root().classList.toggle('open',!side.hidden)
  $('findFilters').setAttribute('aria-expanded',String(!!box))
  if(!box)return
  const active=document.activeElement,focus=box.contains(active)&&[active.dataset.pick,active.dataset.value],place=box.scrollTop
  const group=(key,name=T.groups[key].name,before='')=>facets[key]?`<fieldset><legend>${name}</legend><div>${before}${facets[key].map(o=>chip(key,o)).join('')}</div></fieldset>`:''
  box.innerHTML=group('style')+group('garment')+group('service')+group('open',undefined,`<button class="pick" data-pick="open" data-value="" aria-pressed="${!state.picks.open.length}">All designers</button>`)+group('country')+group('city')+group('more')||'<p>Filters appear here once designers add their details.</p>'
  box.scrollTop=place
  if(focus?.[0])box.querySelector(`[data-pick="${focus[0]}"][data-value="${focus[1]}"]`)?.focus({preventScroll:true})
  const done=modal.querySelector('#panelDone')
  if(done)done.textContent='Show '+plural(listed.length,'designer')
 }
 function openPanel(){
  if(!panelWidth.matches){panelOpen=!panelOpen;return drawPanel()}
  openSheet('Filters',`<label class="panelSort">Sort by<select aria-label="Sort designers">${[...$('findSort').options].map(o=>`<option value="${o.value}" ${o.selected?'selected':''}>${o.text}</option>`).join('')}</select></label><div class="panelBox"></div><div class="row sheetEnd"><button class="outline" data-clear>Clear all</button><button class="primary" id="panelDone"></button></div>`)
  modal.firstElementChild.classList.add('filterSheet')
  modal.firstElementChild.onclick=press
  modal.querySelector('select').onchange=e=>{state.sort=e.target.value;apply()}
  $('panelDone').onclick=()=>modal.close()
  drawPanel()
 }
 panelWidth.addEventListener('change',()=>{
  if(!root())return
  if(modal.querySelector('.filterSheet'))modal.close()
  drawPanel()
 })
 document.getElementById('modal').addEventListener('close',()=>{if(root())$('findFilters').setAttribute('aria-expanded',String(!!panelBox()))})
 function choose(key,value){
  const list=state.picks[key]
  state.picks[key]=!value?[]:list.includes(value)?list.filter(v=>v!==value):[...list,value]
  // A city outside the chosen countries would hide everyone.
  if(key==='country'&&state.picks.country.length)state.picks.city=state.picks.city.filter(city=>all().some(r=>T.slug(r.city)===city&&state.picks.country.includes(T.slug(r.country))))
  apply()
 }
 function clear(){
  state={...T.blank(),tab:state.tab,sort:state.sort}
  $('findQuery').value=''
  apply()
 }
 function press(e){
  const at=mark=>e.target.closest('['+mark+']'),pick=at('data-pick'),drop=at('data-drop')
  if(pick)choose(pick.dataset.pick,pick.dataset.value)
  else if(drop){
   if(drop.dataset.drop==='q'){state.q='';$('findQuery').value='';apply()}
   else choose(drop.dataset.drop,drop.dataset.value)
   ;(root().querySelector('.findChips button')||$('findFilters')).focus({preventScroll:true})
  }
  else if(at('data-clear')){clear();if(!modal.open)$('findFilters').focus({preventScroll:true})}
  else if(at('data-tab')){state.tab=at('data-tab').dataset.tab;apply()}
  else if(at('data-peek'))peek(at('data-peek').dataset.peek)
  else if(at('data-collab'))collaborate(at('data-collab').dataset.collab)
  else if(e.target.closest('#findFilters'))openPanel()
  else if(e.target.closest('#findNext'))next()
  else if(e.target.closest('#findView')){
   preferences.stakDirectoryView=root().classList.contains('detail')?'compact':'detail'
   root().classList.toggle('detail');root().classList.toggle('compact');view()
  }
 }
 function view(){
  const detail=root().classList.contains('detail')
  $('findView').innerHTML=icon(detail?'M4 4H10V20H4ZM14 4H20V20H14Z':'M4 4H20V20H4Z')
  $('findView').setAttribute('aria-label',detail?'Show two designers per row':'Show one designer per row')
  $('findView').title=$('findView').getAttribute('aria-label')
 }
 function collaborate(artist){
  const r=all().find(r=>r.artist===artist)
  if(r)openCollab({...r.from,picture:r.picture})
 }
 // Says why nothing is here and what to do next.
 function empty(facets){
  const words=(title,text,acts)=>`<div class="directoryEmpty"><h2>${title}</h2><p>${text}</p><div class="row">${acts}</div></div>`
  const brief='<button class="primary" data-brief>Post a Brief</button>',everyone='<button class="outline" data-tab="all">See all designers</button>'
  if(T.active(state)){
   // What a person could give up to get results.
   const ways=Object.entries(state.picks).flatMap(([key,list])=>list.map(value=>{
    const picks={...state.picks,[key]:list.filter(v=>v!==value)}
    return {key,value,n:T.browse(all().filter(counted),{...state,picks},now()).length}
   })).filter(w=>w.n).sort((a,b)=>b.n-a.n).slice(0,3)
   return words('No designers match',ways.length?'Take one filter off, or post a brief and let designers come to you.':'Try fewer words or other filters, or post a brief and let designers come to you.',
    ways.map(w=>`<button class="outline" data-drop="${w.key}" data-value="${esc(w.value)}">Without ${esc(nameOf(w.key,w.value,facets))} · ${w.n}</button>`).join('')+'<button class="outline" data-clear>Clear all</button>'+brief)
  }
  if(state.tab==='following')return words('You don’t follow anyone yet','Press the plus on a designer’s card and they show up here.',everyone)
  if(!all().some(counted))return words('Be the first name here','Brands post briefs here and hire the designers behind the work. A page is free and takes a few minutes.',me?brief:`<a class="primary" href="${prototypeMode?'#for-designers':'/for-designers'}">Join as a designer</a><button class="outline" data-brief>Post a Brief</button>`)
  if(state.tab==='trending')return words('Nothing is trending yet','Designers show up here when people open, save and follow their work. The ranking covers the last 14 days.',everyone)
  if(state.tab==='available')return words('No one is available right now','Post a brief with your budget and deadline. Designers can read it and reply when they have time.',brief+everyone)
  return words('No new names right now','Designers who joined in the last 60 days show up here.',everyone)
 }

 // Search: results follow the typing after a short pause. The field itself is never redrawn.
 function settle(){
  clearTimeout(typing)
  const value=$('findQuery').value
  if(value.trim()===state.q.trim())return
  state.q=value.trim()
  apply()
 }
 function closeIdeas(){
  picked=-1
  $('findIdeas').hidden=true
  $('findQuery').setAttribute('aria-expanded','false')
  $('findQuery').removeAttribute('aria-activedescendant')
 }
 function drawIdeas(){
  choices=T.suggest(all(),$('findQuery').value)
  picked=-1
  $('findIdeas').innerHTML=choices.map((c,i)=>`<li role="option" id="idea${i}" data-idea="${i}" aria-selected="false"><span>${esc(c.name)}</span><small>${esc(c.label)}</small></li>`).join('')
  $('findIdeas').hidden=!choices.length
  $('findQuery').setAttribute('aria-expanded',String(!!choices.length))
  $('findQuery').removeAttribute('aria-activedescendant')
 }
 function take(c){
  clearTimeout(typing)
  closeIdeas()
  if(c.kind==='designer'){rememberBrowse();location.hash='artist/'+c.value;return}
  $('findQuery').value=''
  state.q=''
  if(!state.picks[c.kind].includes(c.value))state.picks[c.kind]=[...state.picks[c.kind],c.value]
  apply()
 }
 function mountSearch(){
  const field=$('findQuery'),list=$('findIdeas')
  field.oninput=()=>{
   $('findClear').hidden=!field.value
   clearTimeout(typing)
   typing=setTimeout(()=>{if(field.isConnected){drawIdeas();settle()}},160)
  }
  field.onkeydown=e=>{
   if(e.key==='Escape'){
    if(!list.hidden){e.preventDefault();return closeIdeas()}
    if(field.value){e.preventDefault();field.value='';settle()}
   }else if(['ArrowDown','ArrowUp'].includes(e.key)&&!list.hidden){
    e.preventDefault()
    const n=choices.length+1
    picked=(picked+1+(e.key==='ArrowDown'?1:-1)+n)%n-1
    list.querySelectorAll('li').forEach((li,i)=>li.setAttribute('aria-selected',String(i===picked)))
    if(picked<0)field.removeAttribute('aria-activedescendant')
    else field.setAttribute('aria-activedescendant','idea'+picked)
   }else if(e.key==='Enter'&&picked>=0){e.preventDefault();take(choices[picked])}
  }
  field.onblur=()=>closeIdeas()
  // Pressing a suggestion must not take the focus first.
  list.onpointerdown=e=>e.preventDefault()
  list.onclick=e=>{const li=e.target.closest('[data-idea]');if(li)take(choices[li.dataset.idea])}
  $('findClear').onclick=()=>{field.value='';closeIdeas();settle();$('findClear').hidden=true;field.focus({preventScroll:true})}
 }

 // Cards: the small pictures and a swipe change the large one. The pointer tilts it slightly.
 function turnTo(card,n){
  const r=all().find(x=>x.artist===card.dataset.artist),views=r&&talentViews(r),main=card.querySelector('.talentMain')
  if(!views?.[n])return
  card.dataset.at=n
  card.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.view)===n)))
  let img=main.querySelector('[data-n="'+n+'"]')||(n===0?main.firstElementChild:null)
  if(!img){
   main.insertAdjacentHTML('beforeend',talentPicture(views[n].d,720,undefined,false,views[n].src))
   img=main.lastElementChild
   img.dataset.n=n
  }
  const reveal=()=>{if(Number(card.dataset.at)===n)for(const other of main.children)other.classList.toggle('off',other!==img)}
  if(img!==main.firstElementChild&&!img.complete)img.classList.add('off')
  img.decode().then(reveal,reveal)
 }
 function mountCards(el){
  let tilted=null
  const level=()=>{tilted?.style.removeProperty('--x');tilted?.style.removeProperty('--y');tilted=null}
  el.onpointerover=e=>{
   const view=e.pointerType==='mouse'&&e.target.closest('[data-view]')
   if(view)turnTo(view.closest('.talentCard'),Number(view.dataset.view))
  }
  el.onpointerout=e=>{
   const card=e.target.closest('.talentCard')
   if(e.pointerType!=='mouse'||!card||card.contains(e.relatedTarget))return
   level()
   if(Number(card.dataset.at))turnTo(card,0)
  }
  el.onpointermove=e=>{
   const art=!calm.matches&&precise.matches&&e.target.closest('.talentArt')
   if(art!==tilted)level()
   if(!art)return
   tilted=art
   const box=art.getBoundingClientRect()
   art.style.setProperty('--x',((e.clientX-box.left)/box.width-.5).toFixed(3))
   art.style.setProperty('--y',((e.clientY-box.top)/box.height-.5).toFixed(3))
  }
  el.addEventListener('click',e=>{
   const view=e.target.closest('[data-view]')
   if(!view)return
   const card=view.closest('.talentCard'),n=Number(view.dataset.view)
   turnTo(card,!precise.matches&&Number(card.dataset.at)===n?0:n)
  })
  el.addEventListener('focusin',e=>{const view=e.target.matches(':focus-visible')&&e.target.closest('[data-view]');if(view)turnTo(view.closest('.talentCard'),Number(view.dataset.view))})
  let start,swiped=0
  el.addEventListener('touchstart',e=>{
   const art=e.touches.length===1&&e.target.closest('.talentArt')
   start=art?{art,x:e.touches[0].clientX,y:e.touches[0].clientY}:null
  },{passive:true})
  el.addEventListener('touchend',e=>{
   if(!start)return
   const dx=e.changedTouches[0].clientX-start.x,dy=e.changedTouches[0].clientY-start.y,card=start.art.closest('.talentCard')
   start=null
   if(Math.abs(dx)<36||Math.abs(dx)<1.6*Math.abs(dy))return
   const n=talentViews(all().find(r=>r.artist===card.dataset.artist)).length
   swiped=Date.now()
   turnTo(card,((Number(card.dataset.at)||0)+(dx<0?1:-1)+n)%n)
  },{passive:true})
  // A swipe that ends on the picture must not open the portfolio.
  el.addEventListener('click',e=>{if(Date.now()-swiped<350&&e.target.closest('.talentArt')){e.preventDefault();e.stopPropagation()}},true)
 }

 // Three designers a week, larger than the cards. Hidden while there are too few to choose from.
 function watchBand(every){
  const list=T.watch(every,Date.now(),{samples:prototypeMode})
  if(!list.length)return ''
  return `<section class="watchBand" aria-labelledby="watchTitle"><div class="watchTop"><h2 id="watchTitle">Designers to watch</h2><p>${prototypeMode?'Sample labels stand in here. On the site, three designers take a turn each week.':'Three designers, new and established. Someone else gets a turn each week.'}</p></div>
  <div class="watchList">${list.map(r=>`<article data-post="${r.works[0].id}"><a class="watchArt" href="#artist/${r.artist}" tabindex="-1">${r.works.slice(0,2).map((d,i)=>talentPicture(d,720,i?'':undefined)).join('')}</a>
  <div class="watchCopy"><div class="talentWho">${portrait(r)}<div><h3><a href="#artist/${r.artist}">${esc(r.name)}</a>${verifiedMark(r)}</h3>${designerStatus(r)}</div></div><p class="watchBio">${esc(r.bio)}</p><p class="talentTags">${r.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</p><a class="outline" href="#artist/${r.artist}" aria-label="View portfolio of ${esc(r.name)}">View Portfolio ${glyph('go')}</a></div></article>`).join('')}</div></section>`
 }

 // Quick view. Arrow keys and swipes go to the next designer in the results.
 function peek(artist){
  const r=all().find(x=>x.artist===artist)
  if(!r)return
  const order=listed.some(x=>x.artist===artist)?listed:all().filter(x=>x.sample===r.sample),at=order.findIndex(x=>x.artist===artist)
  const go=by=>{const to=order[(at+by+order.length)%order.length];if(to&&to.artist!==artist){peek(to.artist);modal.querySelector(by>0?'#peekNext':'#peekBack')?.focus()}}
  openSheet(esc(r.name)+verifiedMark(r),`<div class="peekWho"><div class="row">${portrait(r)}<div><p>${[r.address?'@'+r.address:'',r.place,r.remote?'Works remotely':''].filter(Boolean).map(esc).join(' · ')}</p>${designerStatus(r)}</div></div>
  ${r.bio?`<p class="peekBio">${esc(r.bio)}</p>`:''}<p class="talentTags">${r.tags.map(t=>`<span>${esc(t)}</span>`).join('')}</p>
  ${r.service.length?`<h3>Services</h3><p>${r.service.map(esc).join(', ')}</p>`:''}
  <p class="peekFacts">${[plural(r.works.length,'design'),r.followers?plural(r.followers,'follower'):'',r.commissions?'Accepting commissions':'',r.collabs?'Open to collaborations':''].filter(Boolean).join(' · ')}</p>
  ${socialLinks(r.from)}${sampleNote(r.from)}</div>
  <div class="peekWorks">${r.works.slice(0,6).map(d=>`<a href="#design/${d.id}">${talentPicture(d,360,undefined,false)}</a>`).join('')}</div>
  <div class="peekActs sheetEnd"><a class="primary" href="#artist/${r.artist}">View Full Portfolio</a>${r.mine?'<a class="outline" href="#studio">Edit card</a>':`${!r.sample||prototypeMode?'<button class="outline" id="peekCollab">Request Collaboration</button>':''}${inviteButton(r.from)}${followButton(r)}<button class="outline" data-keep="${r.artist}">${bookmark}<span></span></button>`}</div>
  ${order.length>1?`<div class="peekTurn"><button class="iconOnly" id="peekBack" aria-label="Previous designer">${icon('M19 12H5M11 6L5 12L11 18')}</button><span>${at+1} / ${order.length}</span><button class="iconOnly" id="peekNext" aria-label="Next designer">${glyph('go')}</button></div>`:''}`)
  const sheet=modal.firstElementChild
  sheet.classList.add('peek')
  modal.scrollTop=0
  paintPeople()
  if($('peekBack')){$('peekBack').onclick=()=>go(-1);$('peekNext').onclick=()=>go(1)}
  if($('peekCollab'))$('peekCollab').onclick=()=>collaborate(artist)
  sheet.onkeydown=e=>{const by={ArrowRight:1,ArrowLeft:-1}[e.key];if(by&&!e.target.closest('input,select,textarea')){e.preventDefault();go(by)}}
  let from
  sheet.addEventListener('touchstart',e=>{from=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,top:modal.scrollTop}:null},{passive:true})
  sheet.addEventListener('touchend',e=>{
   if(!from)return
   const dx=e.changedTouches[0].clientX-from.x,dy=e.changedTouches[0].clientY-from.y
   if(Math.abs(dx)>60&&Math.abs(dx)>2*Math.abs(dy))go(dx<0?1:-1)
   else if(dy>90&&dy>2*Math.abs(dx)&&from.top<=0)modal.close()
   from=null
  },{passive:true})
 }
 return {show,all,peek,
  shown:()=>root()?shown:0,restore:n=>{restoring=Math.min(Number(n)||0,5000)},
  // The part of the address that Back links need.
  query:()=>routeKey()==='designers'?T.write(T.read(search())):'',
  changed:tab=>{if(root()&&state.tab===tab)draw()}
 }
})()
