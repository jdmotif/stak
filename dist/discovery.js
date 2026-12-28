// Isolate presentation from ranking, tracking and designer ownership.
const discovery = (() => {
 const hero = document.getElementById('hero')
 const grid = document.getElementById('grid')
 const look = document.getElementById('lookbook')
 const decagon='<svg class="decagon" viewBox="0 0 100 100" aria-hidden="true"><polygon points="50,2 78.2,11.2 95.7,35.2 95.7,64.8 78.2,88.8 50,98 21.8,88.8 4.3,64.8 4.3,35.2 21.8,11.2"/><path d="M42 58L58 42M45 42H58V55"/></svg>'
 const everything=()=>[...posts,...samples]
 function feature(d){
  hero.innerHTML=`
   <img class="collective" src="/stak-collective.webp" width="1536" height="1024" fetchpriority="high" alt="Four models in graphic tees and a racing hoodie, with tattoos, silver chains and braided, cropped and spiked hairstyles">
   <div class="showcase wrap">
    <div class="platformIntro">
     <h1>Where brands<br>meet designers<span>.</span></h1>
     <div class="platformActs">
      <button class="primary jump">Explore designs ${icon('M12 3V21M5 14L12 21L19 14')}</button>
      <a class="outline" href="#designers">Find a designer</a>
     </div>
    </div>
    ${d?'<div class="featuredLink">Featured designer <h2><a class="pill" href="#artist/'+d.artist+'">'+esc(d.name)+'</a></h2> ↗</div>':''}
   </div>`
  hero.querySelector('.jump').onclick=()=>{
   const dest=document.getElementById('heading')
   dest.tabIndex=-1;dest.focus({preventScroll:true})
   siteDepth.go(document.getElementById('browse'))
  }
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
  }
  if(show){
   const cards=[...grid.querySelectorAll('article')]
   if(!look.hidden&&$('sort').selectedIndex===0)homepageEdits(cards,everything(),layout)
   else layout(cards)
  }
 }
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
 return {feature,refresh}
})()
