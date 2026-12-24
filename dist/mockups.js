// STAK Mockup Studio on the site: its introduction, the list of projects and the ways in from other pages.
// The editor itself is a page of its own (mockup.html). The server renders the introduction too, so it works without JavaScript.
const mockupInfo={
 title:'Free 3D apparel mockup generator | STAK Mockup Studio',heading:'STAK Mockup Studio',
 description:'Put your artwork on a realistic 3D T-shirt or hoodie. Choose colors, fabric, print effects and light, then save pictures without a watermark. Free.'
}
const mockupSteps=[
 ['Add your artwork','Upload a PNG, JPG, WebP or SVG. Or start with text, shapes or a template.'],
 ['Make it yours','Drag the print into place on the 3D garment. Pick the color, fabric, print method and light.'],
 ['Save or publish','Export pictures up to 4096 pixels wide, or send them straight to your STAK portfolio.']
]
const mockupGarments=[['tee','Oversized T-shirt','Boxy body, dropped shoulders and a thick ribbed collar. Print on the front, back and both sleeves.'],['hoodie','Heavyweight hoodie','Thick fleece pullover with drawstrings. Print on the front, back, sleeves, hood and pocket.']]
const mockupTemplates=[['racing','Racing Division'],['gothic','Gothic Archive'],['tokyo','Tokyo Nights'],['athletics','Street Athletics'],['chrome','Chrome System'],['desert','Desert Supply'],['club','Underground Club'],['minimal','Minimal Form']]
const mockupAnswers=[
 ['Is it really free?','Yes. There is no paid plan, no export limit and no watermark.'],
 ['Do I need an account?','Not to design and export. Without an account your projects are stored in this browser only. Log in to keep them in your account and to publish on STAK.'],
 ['Who can see my artwork?','Only you. Original files and projects are private. When you publish, people see the finished pictures, not your files.'],
 ['Is my artwork used to train AI?','No. STAK never uses uploads to train AI, and the studio doesn’t send your artwork to other companies.'],
 ['Are the models real people?','No. They are made with AI. Your design is placed on their shirt by your own browser, so your artwork isn’t sent to an AI company.'],
 ['Will the real print look the same?','Not exactly. Colors, fabric and print effects are a visual simulation, and sizes are measured on the 3D model. Ask your printer for a sample before a big order.'],
 ['Which files work best?','The graphic on its own, not a photo of a finished T-shirt. A PNG with a transparent background is best. For a sharp print, aim for 300 DPI at the size you want. The studio shows the DPI while you resize.']
]
const mockupArtNames=[['gothic','Gothic'],['tokyo','Tokyo'],['racing','Racing'],['desert','Desert']]
const mockupColors=[['Jet Black','#1b1b1d'],['Off White','#efece4'],['Heather Grey','#a9abb0'],['Forest Green','#20402f'],['Navy','#1c2740'],['Burgundy','#5f1a28']]
const newMockup='/tools/mockup-studio/project/new'
function mockupHTML(){
 return `<div class="mockupIntro">
 <section class="mockupHero"><div><h1><span>Your art.</span> <span>Your garment.</span> <span>Your vision.</span></h1>
 <p>Turn your graphics into professional apparel mockups. Customize garments, preview your artwork in 3D and publish directly to your portfolio.</p>
 <div class="row"><a class="primary" href="${newMockup}">Create a mockup</a><a class="outline" href="#mockup-templates" data-go="mockupTemplates">Explore templates</a></div></div>
 <div class="mockupDemo"><div class="mockupView" id="mockupView"><img src="/mockup-hero.webp" alt="Black oversized T-shirt with a gothic print, made in Mockup Studio" width="900" height="900" fetchpriority="high"></div>
 <div class="mockupPicks" id="mockupPicks" hidden></div></div></section>
 <section id="mockupRecent" hidden></section>
 <section class="mockupSteps"><h2>How it works</h2><ol>${mockupSteps.map(([n,t])=>`<li><h3>${n}</h3><p>${t}</p></li>`).join('')}</ol></section>
 <section class="mockupKinds"><h2>Pick your blank</h2><div>${mockupGarments.map(([id,n,t])=>`<a href="${newMockup}?garment=${id}"><img loading="lazy" src="/mockup-${id}.webp" alt="Blank ${n.toLowerCase()}" width="640" height="640"><h3>${n}</h3><p>${t}</p></a>`).join('')}</div></section>
 <section class="mockupStarts" id="mockupTemplates"><h2>Start from a template</h2><p>Made by STAK as examples. Every word, color and picture can be changed.</p><div>${mockupTemplates.map(([id,n])=>`<a href="${newMockup}?template=${id}"><img loading="lazy" src="/mockup-template-${id}.webp" alt="${n} mockup template" width="640" height="640"><h3>${n}</h3></a>`).join('')}</div></section>
 <section class="guide mockupAsk"><h2>Good to know</h2><div>${mockupAnswers.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="mockupEnd"><h2>Design it. Visualize it. Publish it.</h2><a class="primary" href="${newMockup}">Create a mockup</a></section></div>`
}
globalThis.mockupPage={info:mockupInfo,answers:mockupAnswers,mockupHTML}
const mockupSite=(()=>{
 let store=null,view=null,turn=0
 const load=()=>store||=import('/mockup-store.js').catch(e=>{store=null;throw e})
 const ago=t=>{const d=Math.round((Date.now()-t)/864e5);return d<1?'Today':d===1?'Yesterday':d<30?d+' days ago':new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
 const card=(p,full)=>`<article class="mockupCard" data-id="${p.id}"><a class="cover" href="/tools/mockup-studio/project/${p.id}">${p.thumb?`<img src="${esc(p.thumb)}" alt="">`:`<img src="/mockup-${p.garment}.webp" alt="">`}</a><strong><a href="/tools/mockup-studio/project/${p.id}">${esc(p.name)}</a></strong><p>${mockupGarments.find(g=>g[0]===p.garment)?.[1]||''}. ${ago(p.updated)}.${p.published?.length?' Published.':''}${p.place==='browser'?' This browser only.':''}</p>
  ${full?`<div class="row"><button class="outline" data-act="copy">Duplicate</button><button class="outline" data-act="drop">Delete</button></div>`:''}</article>`
 function leave(){turn++;view?.dispose();view=null}
 async function intro(){
  leave();$('heading').innerHTML=mockupHTML();const mine=turn
  $('heading').querySelector('[data-go]').onclick=e=>{e.preventDefault();siteDepth.go($('mockupTemplates'))}
  recent($('mockupRecent'),'Your recent projects',mine)
  try{
   const {mount}=await import('/mockup-view.js');if(mine!==turn||!$('mockupView'))return
   const v=await mount($('mockupView'));if(mine!==turn){v?.dispose();return}
   if(!v)return
   view=v;$('mockupView').classList.add('live');controls()
  }catch(e){console.warn(e)}
 }
 function controls(){
  const box=$('mockupPicks');box.hidden=false
  box.innerHTML=`<div role="group" aria-label="Garment">${mockupGarments.map(([id,n],i)=>`<button data-garment="${id}" aria-pressed="${!i}">${i?'Hoodie':'T-shirt'}</button>`).join('')}</div><div role="group" aria-label="Side"><button data-side="front">Front</button><button data-side="back">Back</button></div>
  <div role="group" aria-label="Color" class="mockupColors">${mockupColors.map(([n,c],i)=>`<button data-color="${c}" style="--c:${c}" title="${n}" aria-label="${n}" aria-pressed="${!i}"></button>`).join('')}</div>
  <div role="group" aria-label="Artwork">${mockupArtNames.map(([id,n],i)=>`<button data-art="${id}" aria-pressed="${!i}">${n}</button>`).join('')}<label class="mockupOwn"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">Try your own</label></div><p role="status"></p>`
  const status=box.querySelector('[role=status]')
  box.onclick=async e=>{
   const b=e.target.closest('button');if(!b)return
   const [kind]=Object.keys(b.dataset);if(kind==='side')return view.side(b.dataset.side)
   if(kind==='carry')return create([box.file],box.file.name.replace(/\.\w+$/,''),box.querySelector('[data-garment][aria-pressed=true]').dataset.garment)
   for(const x of b.parentElement.querySelectorAll('button'))x.setAttribute('aria-pressed',String(x===b))
   try{await view[kind](b.dataset[kind])}catch{status.textContent='The garment could not be loaded. Try again.'}
  }
  box.querySelector('input').onchange=async e=>{
   const file=e.target.files[0];e.target.value='';if(!file)return
   try{await view.own(file);box.file=file;for(const x of box.querySelectorAll('[data-art]'))x.setAttribute('aria-pressed','false');status.innerHTML='Looking good. <button class="link" data-carry>Keep going in the studio</button>'}catch(err){status.textContent='“'+file.name+'” '+(err.message||'could not be opened.')}
  }
 }
 async function recent(host,title,mine){
  try{const {items}=await (await load()).allProjects();if(mine!==turn&&mine!==undefined||!host.isConnected||!items.length)return
   host.innerHTML=`<div class="row split"><h2>${title}</h2><a class="outline" href="/tools/mockup-studio/projects">All projects</a></div><div class="mockupGrid">${items.slice(0,4).map(p=>card(p)).join('')}</div>`;host.hidden=false
  }catch{}
 }
 async function projects(){
  leave();const mine=turn,publish=new URLSearchParams(location.search).has('publish')
  $('heading').innerHTML=`<div class="mockupHead"><div><h1 class="pageHeading">My mockups</h1><p id="mockupPlace">Loading your projects</p></div><a class="primary" href="${newMockup}">Create a mockup</a></div><div class="mockupGrid" id="mockupList"></div>`
  if(publish)takeOver()
  try{
   const s=await load(),{items,account:known}=await s.allProjects();if(mine!==turn)return
   $('mockupPlace').innerHTML=known?'Projects are saved to your account. Only you can see them.':items.length?'These projects are stored in this browser only. <button class="link" id="mockupLogin">Log in to keep them safe</button>':''
   if($('mockupLogin')){$('mockupLogin').hidden=!account.enabled;$('mockupLogin').onclick=()=>openAccount()}
   const list=$('mockupList');list.innerHTML=items.map(p=>card(p,true)).join('')||`<div class="mockupEmpty"><h2>Nothing here yet</h2><p>Upload your artwork and see it on a garment in a minute.</p><div class="row"><a class="primary" href="${newMockup}">Create a mockup</a><a class="outline" href="/tools/mockup-studio">See how it works</a></div></div>`
   list.onclick=async e=>{
    const b=e.target.closest('[data-act]');if(!b)return
    const id=b.closest('article').dataset.id,p=items.find(x=>x.id===id);b.disabled=true
    try{
     if(b.dataset.act==='copy')await s.copyProject(id)
     else{if(!confirm('Delete “'+p.name+'”? Its artwork is deleted from the project too. This cannot be undone.'+(p.published?.length?' Designs you published stay online.':''))){b.disabled=false;return}await s.removeProject(id,p.rev)}
     projects()
    }catch(err){$('mockupPlace').textContent=err.message;b.disabled=false}
   }
  }catch(e){console.warn(e);$('mockupPlace').textContent='Your projects could not be opened. Reload the page to try again.'}
 }
 // Opens the upload form with the finished pictures from the studio.
 async function takeOver(){
  try{
   const s=await load(),wait=await s.local.get('handoff','publish');if(!wait||Date.now()-wait.at>864e5)return
   const done=()=>{s.local.drop('handoff','publish').catch(()=>{});if(/[?&]publish/.test(location.search))history.replaceState(history.state,'',location.pathname)}
   openUpload(null,{title:wait.title,category:wait.garment==='hoodie'?'Hoodies':'T-Shirts',files:wait.files,closed:done,sent:async()=>{const newest=posts.filter(p=>p.mine).sort((a,b)=>b.created-a.created)[0];if(newest)await s.published(wait.project,newest.id).catch(()=>{})}})
  }catch(e){console.warn(e)}
 }
 async function create(files=[],title='',garment=''){
  if(files.length){const s=await load();await s.local.put('handoff','artwork',{files,title,at:Date.now()})}
  location.href=newMockup+'?'+new URLSearchParams({...(files.length&&{from:'artwork'}),...(garment&&{garment})})
 }
 const studioHTML=()=>`<section id="studioMockups"><div class="row split"><h2>My mockups</h2><div class="row"><a class="outline" href="${prototypeMode?'#mockup-studio':'/tools/mockup-studio'}">About the studio</a><a class="primary" href="${newMockup}">Create a mockup</a></div></div><div class="mockupGrid"><p>Put your artwork on a 3D T-shirt or hoodie, then publish the pictures here.</p></div></section>`
 async function studio(){
  const host=$('studioMockups')?.querySelector('.mockupGrid');if(!host||prototypeMode)return
  try{const {items}=await (await load()).allProjects();if(!items.length||!host.isConnected)return;host.innerHTML=items.slice(0,4).map(p=>card(p)).join('');if(items.length>4)host.insertAdjacentHTML('afterend','<a href="/tools/mockup-studio/projects">See all '+items.length+' mockups</a>')}catch{}
 }
 // Clears this browser's copies when somebody logs out or deletes the account.
 const forget=everything=>prototypeMode?Promise.resolve():load().then(s=>s.forget(everything)).catch(()=>{})
 return {forget,intro,projects,leave,create,studioHTML,studio}
})()
if(typeof document!=='undefined'){
 const box=document.querySelector('.navTools'),open=box?.querySelector('button')
 if(box){
  const set=on=>{open.setAttribute('aria-expanded',String(on));box.classList.toggle('open',on)}
  open.onclick=e=>{e.stopPropagation();set(!box.classList.contains('open'))}
  document.addEventListener('click',e=>{if(!box.contains(e.target)||e.target.closest('a'))set(false)})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('open')){set(false);open.focus()}})
 }
}
