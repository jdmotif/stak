// Isolate presentation from ranking, tracking and designer ownership.
const discovery = (() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const precise = matchMedia('(hover:hover) and (pointer:fine)')
 const hero = document.getElementById('hero')
 const grid = document.getElementById('grid')
 const look = document.getElementById('lookbook')
 const campaign={'4':['/race-day.webp','Editorial'],'0':['/void-editorial.webp','Editorial']}
 const two = n=>String(n).padStart(2,'0')
 const shape='<polygon points="50,2 78.2,11.2 95.7,35.2 95.7,64.8 78.2,88.8 50,98 21.8,88.8 4.3,64.8 4.3,35.2 21.8,11.2"/>'
 const decagon='<svg class="decagon" viewBox="0 0 100 100" aria-hidden="true">'+shape+'<path d="M42 58L58 42M45 42H58V55"/></svg>'
 const backdrop='<svg class="backdrop" viewBox="0 0 100 100" aria-hidden="true" stroke="none">'+shape+'</svg>'
 const everything=()=>[...posts,...samples]
 let frame=0, x=0, y=0, index=0
 function viewsOf(d){
  const portrait=portraitFor(d.id)
  if(!portrait)return (d.images?.length?d.images.slice(0,4):[d.image]).map((src,i)=>[src,'Image '+(i+1)])
  return [[portrait,'Model'],...(campaign[d.id]?[campaign[d.id]]:[]),[d.image,'Print'],...(d.id==='4'?[['/afterburn.webp','Full tee']]:[])]
 }
 function feature(lineup,slide,weekly,advance){
  const d=lineup[slide],count=lineup.length
  index=0;x=y=0
  const views=viewsOf(d),cut=!!portraitFor(d.id)
  hero.className=cut?'cutout':'framed'
  hero.dataset.art=d.id
  const words=d.name.trim().split(/\s+/)
  const long=words.some(s=>s.length>9)||d.name.length>18
  const works=everything().filter(w=>w.artist===d.artist).length
  const coming=[1,2].slice(0,count-1).map(step=>[step,lineup[(slide+step)%count]])
  hero.innerHTML=`
  ${backdrop}
  <a class="artStage" href="#design/${d.id}" aria-label="View ${esc(d.title)} design">
   <div class="displayArt"><img fetchpriority="high" src="${esc(views[0][0])}" alt="${esc(d.title)} by ${esc(d.name)}"></div>
  </a>
  <div class="showcase wrap">
   <div class="featureCopy">
    <span class="tag">${weekly?'Designer of the week':'Featured designer'}</span>
    <h1 class="${long?'long':''}">${esc(d.name)}</h1>
    <dl class="picker">
     ${d.city?`<div><dt>Based in</dt><dd>${esc(d.city)}</dd></div>`:''}
     <div><dt>Design</dt><dd>${esc(d.title)}</dd></div>
     ${views.length>1?`<div><dt>View</dt><dd class="angles" role="group" aria-label="${esc(d.title)} views">${views.map(([,name],i)=>`<button aria-pressed="${i===0}" data-angle="${i}">${name}</button>`).join('')}</dd></div>`:''}
    </dl>
    <a class="pill" href="#artist/${d.artist}">${decagon}<span>View designer<b>${works} design${works===1?'':'s'}</b></span></a>
   </div>
   <div class="upNext">${coming.map(([step,next])=>{
    const {src,kind}=coverImage(next)
    return `<button data-step="${step}" aria-label="Show ${esc(next.name)}"><img class="${kind}" src="${esc(src)}" alt=""></button>`
   }).join('')}</div>
   <div class="heroFoot"><button class="jump">Explore designs</button>
    <div class="controls" ${count===1?'hidden':''}>
     <span aria-live="polite">${two(slide+1)}<i style="--pct:${100*(slide+1)/count}%"></i>${two(count)}</span>
     <button aria-label="Previous designer">${icon('M19 12H5M11 6L5 12L11 18')}</button>
     <button aria-label="Next designer">${icon('M5 12H19M13 6L19 12L13 18')}</button>
    </div>
   </div>
  </div>`
  hero.querySelectorAll('.controls button').forEach((b,i)=>b.onclick=()=>{
   advance(i?1:-1)
   hero.querySelectorAll('.controls button')[i]?.focus({preventScroll:true})
  })
  hero.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{
   advance(Number(b.dataset.step))
   hero.querySelector('[data-step]')?.focus({preventScroll:true})
  })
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
   const [src,name]=views[i]
   img.src=src;img.alt=d.title+' · '+name
   hero.classList.toggle('cutout',cut&&i===0)
   hero.classList.toggle('framed',!cut||i>0&&src!=='/afterburn.webp')
   hero.classList.toggle('wide',src==='/race-day.webp')
   schedule()
  })
  schedule()
 }
 // Rows of five columns. A wide tile takes two, so rows hold five, four or three designs
 // and the grid ends on a full row whenever there are enough designs.
 function layout(cards){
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
  // Order, center and height of each figure. The first two stand behind the rest.
  const ridge=[['1',30,78],['2',71,80],['0',14,66],['4',50,100],['3',90,62]]
  look.innerHTML=`${backdrop}
  <div class="lineup">${ridge.map(([id,at,tall])=>{
   const d=all.find(w=>w.id===id)
   return d?`<a href="#design/${id}" style="--at:${at}%;--tall:${tall}%"><img loading="lazy" src="${portraitFor(id)}" alt="${esc(d.title)} by ${esc(d.name)}"></a>`:''
  }).join('')}</div>
  <p>Independent designers show their work here, sell their files and take commissions.</p>
  <p>${all.length} designs<br>from ${labels} label${labels===1?'':'s'}</p>
  <h2>Original graphics<br>Independent labels<br>One place to look</h2>`
 }
 function refresh(show){
  document.body.classList.toggle('discover',show)
  look.hidden=!show||hero.hidden||filter!=='All'||Object.values(options).some(Boolean)||!everything().some(d=>d.id==='4')
  if(!look.hidden)closing()
  document.querySelector('.ticker')?.remove()
  if(show&&!hero.hidden)ticker()
  if(show)layout([...grid.querySelectorAll('article')])
  schedule()
 }
 function paint(){
  frame=0
  if(!document.body.classList.contains('discover')||hero.hidden)return
  const rect=hero.getBoundingClientRect()
  if(rect.bottom<-30)return
  const still=reduced.matches,progress=still?0:Math.min(1,Math.max(0,-rect.top/(rect.height||1)))
  const a=still?0:x,b=still?0:y
  // The figure and the shape behind it drift apart, which is all the depth this needs.
  hero.querySelector('.displayArt').style.transform=`translate3d(${a*8}px,${progress*6+Math.max(0,b)*.6}%,0)`
  hero.querySelector('.backdrop').style.transform=`translate(${-a*14}px,${progress*90-b*8}px)`
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 hero.addEventListener('pointermove',ev=>{
  if(!precise.matches||reduced.matches)return
  const r=hero.getBoundingClientRect()
  x=(ev.clientX-r.left)/r.width*2-1;y=(ev.clientY-r.top)/r.height*2-1;schedule()
 })
 hero.addEventListener('pointerleave',()=>{x=y=0;schedule()})
 window.addEventListener('scroll',()=>{if(!reduced.matches&&!hero.hidden)schedule()},{passive:true})
 window.addEventListener('resize',schedule)
 reduced.addEventListener('change',schedule)
 return {feature,refresh}
})()
