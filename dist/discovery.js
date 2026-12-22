// Isolate presentation from ranking, tracking and designer ownership.
const discovery = (() => {
 const reduced = matchMedia('(prefers-reduced-motion: reduce)')
 const precise = matchMedia('(hover:hover) and (pointer:fine)')
 const hero = document.getElementById('hero')
 const grid = document.getElementById('grid')
 const look = document.getElementById('lookbook')
 const models={'4':'/race-day.webp','0':'/void-editorial.webp'}
 const two = n=>String(n).padStart(2,'0')
 let frame=0, x=0, y=0, index=0, campaign=false
 function feature(d,slide,count,weekly,advance){
  campaign=d.id==='4'
  index=0;x=y=0
  hero.className=campaign?'afterburn':'original'
  const first=d.name.trim().split(/\s+/)
  const long=first.some(s=>s.length>7)||d.name.length>15
  const portrait=portraitFor(d.id)
  const images=portrait?[portrait,...(models[d.id]?[models[d.id]]:[]),d.image,...(campaign?['/afterburn.webp']:[])]:d.images?.length>1?d.images.slice(0,4):[]
  const views=!portrait?images.map((_,i)=>'Image '+(i+1)):['Model',...(models[d.id]?['Editorial']:[]),'Print detail',...(campaign?['Full tee']:[])]
  if(d.id==='0')hero.className='void'
  hero.classList.toggle('cutout',!!portrait)
  hero.dataset.art=d.id
  const heading=esc(d.name)
  const link='#design/'+d.id
  hero.innerHTML=`
  <div class="depthField" aria-hidden="true">
   <div class="raceGlow"></div>
   <div class="speedLines"></div>
   <div class="orbit"><i></i><i></i></div>
  </div>
  <div class="showcase">
   <div class="featureCopy">
    <small><b aria-hidden="true">✳</b> ${weekly?'Designer of the week':'Featured designer'}</small>
    <h1 class="${long?'long':''}">${heading}</h1>
    <p class="row" ${d.city?'':'hidden'}>${icon('M20 10Q20 15 12 22Q4 15 4 10A8 8 0 1 1 20 10M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10')}${esc(d.city)}</p>
    <a class="pill row" href="#artist/${d.artist}">View designer ${icon('M5 19L19 5M6 5H19V18')}</a>
   </div>
   <a class="artStage" href="${link}" aria-label="View ${esc(d.title)} design">
    <div class="displayArt"><img fetchpriority="high" src="${images[0]||d.image}" alt="${esc(d.title)} by ${esc(d.name)}"></div>
   </a>
   ${images.length?`<div class="angles" role="group" aria-label="${esc(d.title)} views">${views.map((v,i)=>`<button aria-label="${v}" title="${v}" aria-pressed="${i===0}" data-angle="${i}"><img src="${images[i]}" alt=""></button>`).join('')}</div>`:''}
   <div class="stageFoot">
    <button class="jump" aria-label="Scroll to designs">${icon('M12 3V21M5 14L12 21L19 14')}<span>Explore designs</span></button>
    <a class="artLink" href="${link}"><span>${esc(d.title)}</span> ${icon('M6 18L18 6M6 6H18V18')}</a>
    <div class="controls row" ${count===1?'hidden':''}>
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
  hero.querySelector('.jump').onclick=()=>{
   const dest=document.getElementById('heading')
   dest.tabIndex=-1;dest.focus({preventScroll:true})
   siteDepth.go(dest)
  }
  hero.querySelectorAll('[data-angle]').forEach((btn,i)=>btn.onclick=()=>{
   if(i===index)return
   index=i
   hero.querySelectorAll('[data-angle]').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)))
   const img=hero.querySelector('.displayArt img')
   img.src=images[i];img.alt=d.title+' · '+views[i]
   hero.classList.toggle('cutout',!!portrait&&i===0)
   hero.classList.toggle('photoView',i>0&&images[i]!=='/afterburn.webp')
   hero.classList.toggle('onBody',campaign&&i===1)
   if(!reduced.matches)img.animate([{opacity:.4,transform:'scale(1.09)'},{opacity:1,transform:'scale(1)'}],{duration:480,easing:'cubic-bezier(.2,.8,.2,1)'})
   schedule()
  })
  schedule()
 }
 function refresh(show){
  document.body.classList.toggle('discover',show)

  look.hidden=!show||hero.hidden||filter!=='All'||Object.values(options).some(Boolean)||![...posts,...samples].some(d=>d.id==='4')
  if(!look.hidden&&!look.children.length){
   look.innerHTML=`<img loading="lazy" src="/race-day.webp" alt="The winged greyhound graphic on the back of Riot Supply’s Afterburn tee"><div class="wrap"><small>✳ On body &nbsp; / &nbsp; Riot Supply</small><h2>Afterburn</h2><a href="#design/4" class="pill row">View design ${icon('M5 19L19 5M6 5H19V18')}</a></div>`
  }
  if(!look.hidden)look.querySelector('small').textContent='✳ On body  /  '+(posts.find(x=>x.id==='4')?.name||'Riot Supply')
  if(show){
   ;[...grid.children].forEach((card,i)=>{
    if(card.tagName!=='ARTICLE')return
    const alternate=models[card.dataset.post]
    if(alternate&&precise.matches&&!reduced.matches&&!card.querySelector('.wear')){
     const im=new Image()
     im.loading='lazy';im.alt='';im.className='wear';im.src=alternate
     card.querySelector('.cover').append(im)
    }
   })
  }
  schedule()
 }
 function paint(){
  frame=0
  if(!document.body.classList.contains('discover'))return
  if(hero.hidden&&look.hidden)return
  const rect=hero.getBoundingClientRect(),lb=look.getBoundingClientRect()
  const progress=reduced.matches?0:Math.min(1,Math.max(0,-rect.top/(rect.height||1)))
  if(!hero.hidden&&rect.bottom>=-30){
   const art=hero.querySelector('.displayArt')
   const small=innerWidth<=800
   const power=small?.52:1
   const a=reduced.matches?0:x,b=reduced.matches?0:y
   const portrait=hero.classList.contains('cutout')
   const scale=1+progress*(portrait?.10:.08)*power
   art.style.transform=`perspective(1250px) translate3d(${a*12}px,${progress*12-b}%,0) rotateX(${-b*3}deg) rotateY(${a*7+progress*9*power}deg) scale(${scale})`
   hero.querySelector('.depthField').style.transform=`translate3d(${-a*15}px,${progress*24+b*2}%,0) scale(1.07)`
   hero.querySelector('.featureCopy').style.transform=`translateY(${progress*-19}%)`
  }
  if(!look.hidden&&lb.top<innerHeight&&lb.bottom>0){
   const depth=reduced.matches?0:((innerHeight-lb.top)/(innerHeight+lb.height)-.5)
   look.firstElementChild.style.transform=`translateY(${depth*22}%) scale(${1.02+Math.abs(depth)*.12})`
  }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
 hero.addEventListener('pointermove',ev=>{
  if(!precise.matches||reduced.matches)return
  const r=hero.getBoundingClientRect()
  x=(ev.clientX-r.left)/r.width*2-1;y=(ev.clientY-r.top)/r.height*2-1;schedule()
 })
 hero.addEventListener('pointerleave',()=>{x=y=0;schedule()})
 window.addEventListener('scroll',()=>{if(!reduced.matches&&(!hero.hidden||!look.hidden))schedule()},{passive:true})
 window.addEventListener('resize',schedule)
 reduced.addEventListener('change',schedule)
 return {feature,refresh}
})()
