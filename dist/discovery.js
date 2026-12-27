// Isolate presentation from ranking, tracking and designer ownership.
const discovery = (() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const precise = matchMedia('(hover:hover) and (pointer:fine)')
 const hero = document.getElementById('hero')
 const grid = document.getElementById('grid')
 const look = document.getElementById('lookbook')
 const two = n=>String(n).padStart(2,'0')
 const decagon='<svg class="decagon" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,2 78.2,11.2 95.7,35.2 95.7,64.8 78.2,88.8 50,98 21.8,88.8 4.3,64.8 4.3,35.2 21.8,11.2"/><path d="M42 58L58 42M45 42H58V55"/></svg>'
 const everything=()=>[...posts,...samples]
 let frame=0, x=0, y=0, index=0
 // Give every new slide a full reading interval after an interaction.
 const interval=4500,fadeOut=320
 let timer,rotate,visible=false,paused=reduced.matches,holding=false
 function restart(){
  clearTimeout(timer)
  hero.classList.remove('leaving')
  if(!rotate||paused||holding||!visible||document.hidden||hero.hidden)return
  timer=setTimeout(()=>{
   if(document.querySelector('dialog[open]')||hero.querySelector(':focus-visible'))return restart()
   if(reduced.matches)return rotate(1)
   hero.classList.add('leaving')
   timer=setTimeout(()=>rotate(1),fadeOut)
  },reduced.matches?interval:interval-fadeOut)
 }
 function playback(){
  const button=hero.querySelector('.playback')
  if(!button)return
  button.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow')
  button.innerHTML=icon(paused?'M7 4L20 12L7 20Z':'M8 5V19M16 5V19')
  hero.querySelector('.controls span').setAttribute('aria-live',paused?'polite':'off')
  restart()
 }
 new IntersectionObserver(([entry])=>{
  visible=entry.intersectionRatio>=.4
  restart()
 },{threshold:.4}).observe(hero)
 document.addEventListener('visibilitychange',restart)
 reduced.addEventListener('change',()=>{paused=reduced.matches;playback()})
 hero.addEventListener('focusin',restart)
 hero.addEventListener('focusout',restart)
 hero.addEventListener('pointerdown',()=>{holding=true;restart()})
 function release(){if(holding){holding=false;restart()}}
 window.addEventListener('pointerup',release,true)
 window.addEventListener('pointercancel',release,true)
 window.addEventListener('blur',release)
 // A sample label shows up to three of its products, each from another category where it can.
 // Uploaded designs show their own photos.
 function viewsOf(d){
  if(!models[d.id])return (d.images?.length?d.images.slice(0,4):[d.image]).map((src,i)=>({d,src,name:'Image '+(i+1)}))
  const own=samples.filter(w=>w.artist===d.artist&&w!==d&&Number(w.id)>14)
  const kinds=new Set([d.category])
  const fresh=own.filter(w=>!kinds.has(w.category)&&kinds.add(w.category))
  return [d,...fresh,...own.filter(w=>!fresh.includes(w))].slice(0,3).map(w=>({d:w,src:coverImage(w).src,model:models[w.id],name:w.title}))
 }
 // Each sample label has its own place, and the light on the product matches it.
 const scenes={
  4:['/scene-4.webp','#007aff'],0:['/scene-0.webp','#dfe9ff'],1:['/scene-1.webp','#ff3a2e'],
  2:['/scene-2.webp','#f5f5f7'],3:['/scene-3.webp','#ff9a4d']
 }
 const plain=['/street.webp','#007aff']
 const sceneOf=d=>models[d.id]?scenes[d.artist]:plain
 let currentView
 let backdrop=''
 // The page itself comes first, then the 3D code.
 function calmly(start){
  if(document.readyState!=='complete')return window.addEventListener('load',()=>calmly(start),{once:true})
  if(window.requestIdleCallback)requestIdleCallback(start,{timeout:1200})
  else setTimeout(start,200)
 }
 // Reveal one representation per slide, even if a model arrives late.
 let loading
 async function raise({d,src,model}){
  currentView={d,src,model}
  loading?.abort()
  const request=loading=new AbortController()
  const art=hero.querySelector('.displayArt')
  art.classList.remove('live')
  art.classList.add('pending')
  const fallback=()=>{
   request.abort()
   if(loading===request)art.classList.remove('pending')
  }
  const timeout=setTimeout(fallback,3000)
  try{
   const stage=await import('./stage.js')
   if(hero.hidden||!art.isConnected||request.signal.aborted)return
   await stage.show(art,{model,image:src,light:sceneOf(d)[1],signal:request.signal})
  }catch{
   // Use the still image on devices without WebGL.
  }finally{
   clearTimeout(timeout)
   if(loading===request)art.classList.remove('pending')
  }
 }
 function feature(lineup,slide,weekly,advance){
  const d=lineup[slide],count=lineup.length
  index=0;x=y=0
  const views=viewsOf(d),cut=!!models[d.id]
  hero.className=cut?'cutout':'framed'
  hero.dataset.art=d.id
  hero.style.setProperty('--rim',sceneOf(d)[1])
  const before=backdrop
  backdrop=sceneOf(d)[0]
  hero.innerHTML=`
  <div class="scene" aria-hidden="true">${before&&before!==backdrop?`<img src="${before}" alt="">`:''}<img class="${before&&before!==backdrop?'arrive':''}" src="${backdrop}" alt=""></div>
  <div class="showcase wrap">
   <div class="platformIntro">
    <h1>Where apparel creativity comes together.</h1>
    <p>Showcase your graphics, find independent designers and turn original artwork into fashion campaigns.</p>
    <div class="platformActs"><button class="primary" data-path="portfolio">I’m a designer</button><button class="outline" data-path="brand">I’m a brand</button></div>
   </div>
   <div class="featureCopy">
    <span class="spotLabel">${weekly?'Designer of the week':'Featured designer'}</span>
    <h2>${esc(d.name)}</h2>
    <div class="spotCity">${d.city?`<span>${esc(d.city)}</span>`:''}${hireStatus(d)}</div>
    <div class="spotActions">
     <a class="viewPiece" href="#design/${d.id}">View design ${icon('M5 19L19 5M6 5H19V18')}</a>
     <a class="pill" href="#artist/${d.artist}">View portfolio</a>
    </div>
   </div>
   <a class="artStage" href="#design/${d.id}" aria-label="View ${esc(d.title)} design">
    <div class="displayArt"><img fetchpriority="high" src="${esc(views[0].src)}" alt="${esc(d.title)} by ${esc(d.name)}"></div>
   </a>
   <div class="picker">
    <div class="spotLabel">${cut?'Selected work':esc(d.title)}</div>
    <div class="angles" role="group" aria-label="${cut?'Designs by '+esc(d.name):esc(d.title)+' views'}">${views.map(({name},i)=>`<button aria-pressed="${i===0}" data-angle="${i}"><small>${two(i+1)}</small>${esc(name)}</button>`).join('')}</div>
   </div>
   <div class="heroFoot"><button class="jump" aria-label="Explore designs">${icon('M12 3V21M5 14L12 21L19 14')} Explore designs</button>
    <div class="controls" ${count===1?'hidden':''}>
     <span aria-live="polite">${two(slide+1)}<i style="--pct:${100*(slide+1)/count}%"></i>${two(count)}</span>
     <button class="playback"></button>
     <button aria-label="Previous designer">${icon('M19 12H5M11 6L5 12L11 18')}</button>
     <button aria-label="Next designer">${icon('M5 12H19M13 6L19 12L13 18')}</button>
    </div>
   </div>
  </div>`
  for(const action of hero.querySelectorAll('[data-path]'))action.onclick=()=>{
   const section=$('onModels')
   section.querySelector('[data-purpose='+action.dataset.path+']')?.click()
   siteDepth.go(section)
   section.querySelector('[data-purpose][aria-pressed=true]')?.focus({preventScroll:true})
  }
  hero.querySelectorAll('.controls button:not(.playback)').forEach((b,i)=>b.onclick=()=>{
   advance(i?1:-1)
   hero.querySelectorAll('.controls button:not(.playback)')[i]?.focus({preventScroll:true})
  })
  rotate=count>1?advance:null
  hero.querySelector('.playback').onclick=()=>{paused=!paused;playback()}
  playback()
  // Keep the 3D canvas draggable. Swipe elsewhere to change designers.
  let start
  hero.onpointerdown=e=>{
   start=count>1&&e.pointerType==='touch'&&e.isPrimary&&!e.target.closest('canvas')?e:null
  }
  hero.onpointercancel=()=>{start=null}
  hero.onpointerup=e=>{
   if(!start||start.pointerId!==e.pointerId)return
   const dx=e.clientX-start.clientX,dy=e.clientY-start.clientY
   start=null
   if(Math.abs(dx)>55&&Math.abs(dx)>2*Math.abs(dy))advance(dx<0?1:-1)
  }
  hero.querySelector('.jump').onclick=()=>{
   const dest=document.getElementById('heading')
   dest.tabIndex=-1;dest.focus({preventScroll:true})
   siteDepth.go(document.getElementById('browse'))
  }
  hero.querySelectorAll('[data-angle]').forEach((btn,i)=>btn.onclick=()=>{
   if(i===index)return
   index=i
   hero.querySelectorAll('[data-angle]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
   const img=hero.querySelector('.displayArt img')
   const view=views[i]
   img.src=view.src
   img.alt=cut?view.name+' by '+d.name:d.title+' · '+view.name
   hero.dataset.art=view.d.id
   const link=hero.querySelector('.artStage')
   hero.querySelector('.viewPiece').href=link.href='#design/'+view.d.id
   link.setAttribute('aria-label','View '+view.d.title+' design')
   if(cut)raise(view)
   schedule()
  })
  currentView=null
  if(cut)raise(views[0])
  // fetch the neighbors early, so that sliding does not show an empty background
  if(count>1)calmly(()=>{
   for(const step of new Set([1,count-1])){
    const next=lineup[(slide+step)%count]
    new Image().src=sceneOf(next)[0]
    const view=viewsOf(next)[0]
    new Image().src=view.src
    if(step===1&&view.model&&!navigator.connection?.saveData)
     import('./stage.js').then(stage=>stage.prepare(view.model,view.src)).catch(()=>{})
   }
  })
  schedule()
 }
 // Rows of five columns. A wide tile takes two, so rows hold five, four or three designs
 // and the grid ends on a full row whenever there are enough designs.
 function layout(cards){
  if(innerWidth<=1180){
   const columns=innerWidth<=800?2:innerWidth<=960?3:4
   const extra=(columns-cards.length%columns)%columns
   const wide=extra===0&&cards.length>=8?columns:extra
   for(let i=0;i<wide;i++)widen(cards[Math.floor(i*cards.length/wide)])
   return
  }
  let left=cards.length
  const rows=[]
  while(left>0){
   const size=left<=2?left:left%4===1&&left>=5&&rows.length?5:left%4===3||left===6?3:left%4===2&&left>=10&&rows.length?5:4
   rows.push(size);left-=size
  }
  let at=0
  rows.sort((a,b)=>Number(b===4)-Number(a===4)).forEach((size,row)=>{
   const wide={4:[row%2?3:0],3:[0,1]}[size]||[]
   for(const i of wide)widen(cards[at+i])
   at+=size
  })
 }
 // Every label's name on one loop. The second run only fills the loop.
 function ticker(){
  const seen=new Map(everything().map(d=>[d.artist,d.name]))
  const run=hidden=>`<span ${hidden?'aria-hidden="true"':''}>${[...seen].map(([id,name])=>`<a href="#artist/${id}" ${hidden?'tabindex="-1"':''}>${esc(name)}</a><svg viewBox="0 0 36 32" aria-hidden="true"><path d="M8 1H36L31 9H3ZM5 12H33L28 20H0ZM8 23H36L31 31H3Z"/></svg>`).join('')}</span>`
  let strip=document.querySelector('.ticker')
  if(!strip){strip=document.createElement('section');strip.className='ticker';strip.setAttribute('aria-label','All labels');hero.after(strip)}
  strip.innerHTML='<div>'+run()+run(true)+'</div>'
 }
 function widen(card){
  if(!card)return
  card.classList.add('wide')
  card.insertAdjacentHTML('beforeend','<span class="wideGo">'+decagon+'</span>')
 }
 function closing(){
  const all=everything()
  const labels=new Set(all.map(d=>d.artist)).size
  // Order, center and height of each product. The first two stand behind the rest.
  const ridge=[['18',31,88],['22',70,80],['17',14,72],['15',50,96],['19',89,46]]
  look.innerHTML=`<div class="lineup">${ridge.map(([id,at,tall])=>{
   const d=all.find(w=>w.id===id)
   return d?`<a href="#design/${id}" style="--at:${at}%;--tall:${tall}%"><img loading="lazy" src="${coverImage(d).src}" alt="${esc(d.title)} by ${esc(d.name)}"></a>`:''
  }).join('')}</div>
  <p>Independent designers show their work here and take commissions.</p>
  <p>${all.length} designs<br>from ${labels} label${labels===1?'':'s'}</p>
  <h2>Original graphics<br>Independent labels<br>One place to look</h2><a class="joinStudio primary" href="${prototypeMode?'#for-designers':'/for-designers'}">Join as a designer ↗</a>`
 }
 function refresh(show){
  document.body.classList.toggle('discover',show)
  look.hidden=!show||hero.hidden||filter!=='All'||Object.values(options).some(Boolean)||!everything().some(d=>d.id==='4')
  if(!look.hidden)closing()
  document.querySelector('.ticker')?.remove()
  hireSection(show&&!hero.hidden)
  campaignSpotlight(show&&!hero.hidden)
  mockupSite.home(show&&!hero.hidden)
  latestBriefs(show&&!hero.hidden)
  joinBand(false)
  if(show&&!hero.hidden){
   ticker()
   joinBand(true)
   if(currentView&&!hero.querySelector('canvas'))raise(currentView)
  }
  if(show){
   const cards=[...grid.querySelectorAll('article')]
   if(!look.hidden&&$('sort').selectedIndex===0)homepageEdits(cards,everything(),layout)
   else layout(cards)
  }
  schedule()
 }
 function paint(){
  frame=0
  if(!document.body.classList.contains('discover')||hero.hidden)return
  const rect=hero.getBoundingClientRect()
  if(rect.bottom<-30)return
  const still=reduced.matches,progress=still?0:Math.min(1,Math.max(0,-rect.top/(rect.height||1)))
  const a=still?0:x,b=still?0:y
  // The figure drifts slightly with the pointer and the scroll.
  hero.querySelector('.scene').style.transform='translateY('+progress*12+'%)'
  hero.querySelector('.displayArt').style.transform=`translate3d(${a*8}px,${progress*4+b*.7}%,0) scale(${1-progress*.09})`
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 hero.addEventListener('pointermove',ev=>{
  if(!precise.matches||reduced.matches)return
  const r=hero.getBoundingClientRect()
  x=(ev.clientX-r.left)/r.width*2-1;y=(ev.clientY-r.top)/r.height*2-1;schedule()
 })
 hero.addEventListener('pointerleave',()=>{x=y=0;schedule()})
 window.addEventListener('scroll',()=>{if(!reduced.matches&&!hero.hidden)schedule()},{passive:true})
 for(const width of [800,960,1180])matchMedia('(max-width:'+width+'px)').addEventListener('change',()=>{
  if(!document.body.classList.contains('discover'))return
  const cards=[...grid.querySelectorAll('article')]
  for(const card of cards){
   card.classList.remove('wide')
   card.querySelector('.wideGo')?.remove()
  }
  if(grid.querySelector('.homeEdit'))[cards.slice(0,8),cards.slice(8,16),cards.slice(16)].forEach(layout)
  else layout(cards)
 })
 window.addEventListener('resize',schedule)
 reduced.addEventListener('change',schedule)
 return {feature,refresh}
})()
