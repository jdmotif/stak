// What people who hire need everywhere: availability, the sample note, and the hiring section on the home page.
// In the prototype even the label you can edit is made up.
const isSample=d=>!!d.demo||prototypeMode&&d.artist===demoProfile.artist
const workState=d=>availabilityOf(profiles.find(p=>p.artist===d.artist)||d)
function hireStatus(d,marked=true){
 const state=workState(d)
 return (marked&&isSample(d)?'<span class="sampleMark">Sample designer</span>':'')+
  (state?`<span class="availability ${state}">${availabilityStates[state]}</span>`:'')
}
// Stands next to every request button of a sample, so nobody fills in a form for a label that doesn't exist.
function sampleNote(d){
 if(!isSample(d))return ''
 return `<p class="sampleNote"><strong>${esc(d.name)} is a sample designer.</strong> ${prototypeMode?'The label is fictional. Requests here are a demonstration and reach nobody.':'The label is fictional and can’t be hired. It shows what a portfolio can look like.'}</p>`
}
const availabilityField=old=>`<label>Availability<select name="availability"><option value="">Not shown</option>${Object.entries(availabilityStates).map(([key,name])=>`<option value="${key}" ${availabilityOf(old)===key?'selected':''}>${name}</option>`).join('')}</select></label>`

// Buttons with these marks start the same flows from anywhere.
document.addEventListener('click',e=>{
 if(e.target.closest('[data-brief]'))briefForm()
 else if(e.target.closest('[data-upload]'))openUpload()
})

// My Studio: one press changes the status everywhere.
function studioAvailability(){
 return `<section class="workStatus" aria-labelledby="workStatusTitle"><div><h2 id="workStatusTitle">Availability</h2><p>Shown on your portfolio, your designs and in the designer directory.</p></div>
 <div><div class="workChoices" role="group" aria-labelledby="workStatusTitle">${Object.entries(availabilityStates).map(([key,name])=>`<button data-state="${key}" aria-pressed="${availabilityOf(me)===key}"><span class="availability ${key}">${name}</span></button>`).join('')}</div><p role="status" id="workStatusNote">${availabilityOf(me)?'':'You have not chosen a status yet, so none is shown.'}</p></div></section>`
}
function mountAvailability(){
 const group=document.querySelector('.workChoices')
 if(!group)return
 group.onclick=async e=>{
  const button=e.target.closest('[data-state]')
  if(!button)return
  const state=button.dataset.state
  if(needsAccount('to set your availability',()=>{}))return
  const buttons=[...group.children],note=$('workStatusNote')
  buttons.forEach(b=>{b.disabled=true})
  try{
   await api('PATCH',{availability:state},'/api/profile')
   mountStudioCard()
   buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
   note.textContent={open:'People looking to hire see that you are available.',limited:'People see that your time is limited. You still show up under Available Now in the directory.',closed:'You no longer show up under Available Now. Your portfolio stays public.'}[state]
  }catch(err){note.textContent=err.message}
  finally{buttons.forEach(b=>{b.disabled=false});if(button.isConnected)button.focus({preventScroll:true})}
 }
}

// Two ways to hire, between the banner and the feed. The sheet shows what a brief asks for and holds no example,
// because STAK doesn't show made-up projects.
// The styles with the most designers, each with a few of their designs. A row opens the directory with that filter.
function hireStyles(){
 const T=globalThis.talent,all=finder.all(),used=new Set()
 const styles=(T.options(all,T.blank()).style||[]).filter(s=>s.name!=='Other').sort((a,b)=>b.count-a.count).slice(0,4)
 $('hireStyles').innerHTML=styles.map(({name,value})=>{
  const works=all.filter(r=>r.style.includes(name)).flatMap(r=>r.works).filter(d=>(d.style==='Minimal'?'Minimalist':d.style)===name&&!used.has(d.id)).slice(0,3)
  works.forEach(d=>used.add(d.id))
  return `<li><a href="${prototypeMode?'#designers':'/designers'}?style=${value}"><strong>${esc(name)}</strong><span aria-hidden="true">${works.map(d=>talentPicture(d,360,'')).join('')}</span>${glyph('go')}</a></li>`
 }).join('')
}
function hireSection(show){
 const root=$('hire')
 root.hidden=!show
 if(!show)return
 if(root.firstElementChild)return hireStyles()
 root.innerHTML=`<div class="hireTop"><h2 id="hireTitle">Find the right designer for your brand.</h2><div><p>From individual graphics to complete collections, connect directly with independent apparel designers.</p><ul id="hireStyles" aria-label="Browse designers by style"></ul></div></div>
 <div class="hirePaths">
  <div class="hirePath hireFind"><div class="hireArt" aria-hidden="true"><img loading="lazy" src="/cut-22.webp" alt=""><img loading="lazy" src="/cut-19.webp" alt=""><img loading="lazy" src="/cut-17.webp" alt=""></div>
   <div class="hireCopy"><h3>Browse Designers</h3><p>Discover designers by aesthetic, specialty, location and availability.</p><a class="primary" href="#designers">Explore Designers ${glyph('go')}</a></div></div>
  <div class="hirePath hirePost"><div class="hireArt" aria-hidden="true"><div class="hireSheet"><b>Project brief</b>${['What you need','Type of work','Budget in USD','Deadline'].map(name=>`<span>${name}</span>`).join('')}</div><img loading="lazy" src="/cut-16.webp" alt=""></div>
   <div class="hireCopy"><h3>Post a Project</h3><p>Describe your project, specify your budget and deadline, and receive applications from interested designers.</p><button class="primary" data-brief>Post a Brief ${glyph('go')}</button></div></div>
 </div>`
 hireStyles()
 // The pictures shift a little with the pointer, each at its own depth.
 const calm=matchMedia('(prefers-reduced-motion: reduce)'),precise=matchMedia('(hover:hover) and (pointer:fine)')
 for(const path of root.querySelectorAll('.hirePath')){
  path.onpointermove=e=>{
   if(calm.matches||!precise.matches)return
   const box=path.getBoundingClientRect()
   path.style.setProperty('--x',((e.clientX-box.left)/box.width-.5).toFixed(3))
   path.style.setProperty('--y',((e.clientY-box.top)/box.height-.5).toFixed(3))
  }
  path.onpointerleave=()=>{path.style.removeProperty('--x');path.style.removeProperty('--y')}
 }
}

// The request button of a portfolio. On phones a copy stays at the bottom once the first one is off screen.
const inquireButton=(p,preview=false)=>`<button class="primary" ${preview?'':'data-inquire'}>Request collaboration</button>`
function mountInquire(p){
 const button=document.querySelector('#heading [data-inquire]')
 if(!button)return
 const open=()=>openCollab(p)
 button.onclick=open
 const bar=document.createElement('div')
 bar.className='stickyHire'
 bar.inert=true
 bar.innerHTML=`<div><strong>${esc(p.name)}</strong>${hireStatus(p)}</div><button class="primary">Request collaboration</button>`
 bar.querySelector('button').onclick=open
 $('heading').append(bar)
 const watch=new IntersectionObserver(([entry])=>{
  if(!bar.isConnected)return watch.disconnect()
  const away=!entry.isIntersecting&&entry.boundingClientRect.top<0
  bar.classList.toggle('on',away)
  bar.inert=!away
 })
 watch.observe(button)
}

