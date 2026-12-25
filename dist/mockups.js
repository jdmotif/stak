// STAK Design Studio on the site: its introduction, the list of projects and the ways in from other pages.
// The editor itself is a page of its own (mockup.html). The server renders the introduction too, so it works without JavaScript.
const mockupInfo={
 title:'STAK Design Studio | Free apparel design editor with 3D mockups',heading:'STAK Design Studio',
 description:'Design streetwear graphics in your browser with layers, type, shapes and brushes, and see them on a 3D T-shirt, hoodie or cap while you work. Save print files and mockups without a watermark. Free.'
}
const mockupSteps=[
 ['Make the graphic','Start with an empty artboard at print size. Draw, type, add shapes and import pictures, each on its own layer.'],
 ['See it on the garment','Open Split and your artwork is on a 3D garment. Every change shows on the fabric while you work. Pick the color, fabric and print method.'],
 ['Save it or show it','Save the artwork as a transparent PNG at full size. Export mockups, see it on a streetwear model, or send the pictures to your STAK portfolio.']
]
const mockupGarments=[['tee','Oversized T-shirt','Boxy body, dropped shoulders and a thick ribbed collar. Print on the front, back and both sleeves.'],['hoodie','Heavyweight hoodie','Thick fleece pullover with drawstrings. Print on the front, back, sleeves, hood and pocket.'],['cap','Structured cap','Firm front panels and a curved, stitched brim. Print on the front, back, both sides and the brim.'],['dadcap','Washed vintage cap','Soft, low and faded along the seams. Print on the front, back, both sides and the brim.'],['tote','Canvas tote bag','Heavy canvas with long webbing handles. Print on the front and back.'],['jeans','Straight jeans','Heavy denim with double stitching. Print on both legs, front and back, and on the back pockets.'],['shorts','Mesh shorts','Wide sports shorts with a drawstring. Print on both legs, front and back.'],['jorts','Denim shorts','Cut-off denim with a frayed edge. Print on both legs and on the back pockets.'],['tracksuit','Nylon tracksuit','Zip jacket and matching pants with side panels and piping. Print on the chest, back, sleeves and legs.'],['trackjacket','Nylon track jacket','Stand collar, full zipper and elastic edges. Print on the front, back and both sleeves.'],['trackpants','Nylon track pants','Wide legs with side panels and gathered ankles. Print on the front and back of both legs.']]
const mockupTemplates=[['racing','Racing Division'],['gothic','Gothic Archive'],['tokyo','Tokyo Nights'],['athletics','Street Athletics'],['chrome','Chrome System'],['desert','Desert Supply'],['club','Underground Club'],['minimal','Minimal Form']]
const mockupAnswers=[
 ['Can I draw my own graphics?','Yes. The studio has layers, groups, text, shapes, blend modes, a brush and an eraser. Artboards can be up to 12,000 pixels on one side and 64 megapixels in total.'],
 ['Can I still use finished artwork?','Yes. Choose Garment mockup, upload your file and place it on the garment. Projects made when this was called Mockup Studio open as before.'],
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
const newMockup='/tools/design-studio/project/new'
// The models, shown on the home page and in the introduction. Their pictures and dist/worn.js come from mockup/prepare/worn.mjs.
// A picture is the model in a blank garment with the print of one sample design on top, so another design is one small file.
const wornArts=[['tokyo','Crane'],['racing','Race car'],['desert','Desert'],['club','Sound system'],['golden','Golden hour'],['gothic','Angel']]
// First the five on the home page, then the rest of the cast. The design is the one they wear at first.
const wornFirst=[['store','racing'],['towers','desert'],['gold','gothic'],['court','tokyo'],['locs','club']]
const wornLook={hijab:'golden',inked:'gothic',copper:'desert',curls:'racing',bob:'racing',mullet:'club',rooftop:'tokyo',slate:'golden',concrete:'gothic',tunnel:'racing',petrol:'desert',camera:'tokyo'}
const wornCast=()=>globalThis.wornModels||[]
// Pale designs can't be seen on a pale shirt, and the red sound system doesn't suit the woman in the hijab.
const wornFits=(m,art)=>art==='gothic'||art==='golden'?!!m.dark:art!=='club'||m.id!=='hijab'
const wornStart=m=>wornFirst.find(([id])=>id===m.id)?.[1]||wornLook[m.id]||'tokyo'
const wornPrint=(m,art)=>`<img class="print" src="/worn-${m.id}-${art}.webp" alt="" loading="lazy" style="left:${m.box[0]}%;top:${m.box[1]}%;width:${m.box[2]}%;height:${m.box[3]}%">`
const wornPicture=(m,art,alt='')=>`<span class="worn"><img src="/worn-${m.id}.webp" alt="${alt}" loading="lazy" width="1000" height="1250">${wornPrint(m,art)}</span>`
const wornAlt=m=>m.look+' in '+(/^[aeiou]/i.test(m.name)?'an ':'a ')+m.name.toLowerCase()+' with a sample design'
const wornLink=m=>newMockup+'?model='+m.id
const wornChoices=(label,first,arts=wornArts)=>`<div class="wornArts" role="group" aria-label="${label}">${arts.map(([id,n])=>`<button type="button" data-print="${id}" aria-pressed="${id===first}" title="${n}" aria-label="${n}"><img src="/worn-art-${id}.webp" alt="" loading="lazy" width="96" height="96"></button>`).join('')}</div>`
const wornNote='The models are made with AI and are not real people.'
function peopleHTML(){
 const cast=wornCast();if(!cast.length)return ''
 const order=[...wornFirst.map(([id])=>cast.find(m=>m.id===id)).filter(Boolean),...cast.filter(m=>!wornFirst.some(([id])=>id===m.id))],m=order.find(x=>x.id==='gold')||order[0],art=wornStart(m)
 return `<section class="mockupPeople" id="mockupPeople"><div class="wornStage">${wornPicture(m,art,wornAlt(m))}</div>
 <div class="wornSide"><h2>Put it on a model.</h2><p>Pick a person and see your artwork printed on their shirt, with its folds, light and shadows. Download the picture for your shop, your posts or your portfolio.</p>
 <h3 id="wornWho">Pick a model</h3><div class="wornCast" role="group" aria-labelledby="wornWho">${order.map(x=>`<button type="button" data-person="${x.id}" aria-pressed="${x===m}" aria-label="${x.look}, ${x.name.toLowerCase()}"><img src="/mockup-model-${x.id}-small.webp" alt="" loading="lazy" width="480" height="600"></button>`).join('')}</div>
 <h3>Try a sample design</h3>${wornChoices('Sample design',art)}
 <div class="row"><a class="primary" id="wornUse" href="${wornLink(m)}">Use this model</a><label class="outline wornOwn"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">Upload your design</label></div><p class="wornNote" role="status">${wornNote}</p></div></section>`
}
function mockupHTML(){
 return `<div class="mockupIntro">
 <section class="mockupHero"><div><h1><span>Draw it.</span> <span>Wear it.</span> <span>Publish it.</span></h1>
 <p>Make streetwear graphics with layers, type, shapes and brushes, and watch them land on a 3D garment while you work. Then save the print file or publish the mockup to your portfolio.</p>
 <div class="row"><a class="primary" href="${newMockup}?start">Start designing</a><a class="outline" href="${newMockup}">Mock up finished artwork</a><a class="outline" href="#mockup-people" data-go="mockupPeople">See it on a model</a></div></div>
 <div class="mockupDemo"><div class="mockupView" id="mockupView"><img src="/mockup-hero.webp" alt="Black oversized T-shirt with a gothic print, made in STAK Design Studio" width="900" height="900" fetchpriority="high"></div>
 <div class="mockupPicks" id="mockupPicks" hidden></div></div></section>
 <section id="mockupRecent" hidden></section>
 ${peopleHTML()}
 <section class="mockupSteps"><h2>How it works</h2><ol>${mockupSteps.map(([n,t])=>`<li><h3>${n}</h3><p>${t}</p></li>`).join('')}</ol><img class="studioLook" loading="lazy" src="/design-studio.webp" alt="STAK Design Studio in Split view: a graphic with layers on the left and the same graphic on the back of a black T-shirt on the right" width="1760" height="1100"></section>
 <section class="mockupKinds"><h2>Pick your blank</h2><div>${mockupGarments.map(([id,n,t])=>`<a href="${newMockup}?garment=${id}"><img loading="lazy" src="/mockup-${id}.webp" alt="Blank ${n.toLowerCase()}" width="640" height="640"><h3>${n}</h3><p>${t}</p></a>`).join('')}</div></section>
 <section class="mockupStarts" id="mockupTemplates"><h2>Start from a template</h2><p>Made by STAK as examples. Every word, color and picture can be changed.</p><div>${mockupTemplates.map(([id,n])=>`<a href="${newMockup}?template=${id}"><img loading="lazy" src="/mockup-template-${id}.webp" alt="${n} mockup template" width="640" height="640"><h3>${n}</h3></a>`).join('')}</div></section>
 <section class="guide mockupAsk"><h2>Good to know</h2><div>${mockupAnswers.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="mockupEnd"><h2>Design it. Visualize it. Publish it.</h2><a class="primary" href="${newMockup}?start">Start designing</a></section></div>`
}
globalThis.mockupPage={info:mockupInfo,answers:mockupAnswers,mockupHTML}
const mockupSite=(()=>{
 let store=null,view=null,turn=0
 const load=()=>store||=import('/mockup-store.js').catch(e=>{store=null;throw e})
 const ago=t=>{const d=Math.round((Date.now()-t)/864e5);return d<1?'Today':d===1?'Yesterday':d<30?d+' days ago':new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
 const card=(p,full)=>`<article class="mockupCard" data-id="${p.id}"><a class="cover" href="/tools/design-studio/project/${p.id}">${p.thumb?`<img src="${esc(p.thumb)}" alt="">`:`<img src="/mockup-${p.garment}.webp" alt="">`}</a><strong><a href="/tools/design-studio/project/${p.id}">${esc(p.name)}</a></strong><p>${mockupGarments.find(g=>g[0]===p.garment)?.[1]||''}. ${ago(p.updated)}.${p.published?.length?' Published.':''}${p.place==='browser'?' This browser only.':''}</p>
  ${full?`<div class="row"><button class="outline" data-act="copy">Duplicate</button><button class="outline" data-act="drop">Delete</button></div>`:''}</article>`
 function leave(){turn++;view?.dispose();view=null}
 async function intro(){
  leave();$('heading').innerHTML=mockupHTML();const mine=turn
  for(const a of $('heading').querySelectorAll('[data-go]'))a.onclick=e=>{e.preventDefault();siteDepth.go($(a.dataset.go))}
  people()
  // ?show=models leads to the models. The live preview above them grows a little when it is ready, so aim again unless the visitor moved on.
  let aim=new URLSearchParams(location.search).get('show')==='models'&&$('mockupPeople')
  const there=()=>{if(aim?.isConnected)siteDepth.go(aim)}
  if(aim){requestAnimationFrame(there);for(const kind of ['wheel','touchstart','keydown','pointerdown'])addEventListener(kind,()=>{aim=null},{once:true,passive:true})}
  recent($('mockupRecent'),'Your recent projects',mine)
  try{
   const {mount}=await import('/mockup-view.js');if(mine!==turn||!$('mockupView'))return
   const v=await mount($('mockupView'));if(mine!==turn){v?.dispose();return}
   if(!v)return
   view=v;$('mockupView').classList.add('live');controls();there()
  }catch(e){console.warn(e)}
 }
 // Shows another design on a model. The print fades in once it is there, and a later choice wins.
 function print(box,m,art){
  const worn=box.querySelector('.worn'),next=new Image();worn.dataset.art=art
  next.onload=()=>{
   if(worn.dataset.art!==art||!worn.isConnected)return
   const old=[...worn.querySelectorAll('.print')];next.className='print new';next.alt='';next.style.cssText=`left:${m.box[0]}%;top:${m.box[1]}%;width:${m.box[2]}%;height:${m.box[3]}%`
   worn.append(next);old.forEach(x=>x.classList.add('old'));setTimeout(()=>old.forEach(x=>x.remove()),450)
  }
  next.src='/worn-'+m.id+'-'+art+'.webp'
 }
 const press=(box,button)=>{for(const b of box.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===button))}
 function people(){
  const root=$('mockupPeople');if(!root)return
  const cast=wornCast(),stage=root.querySelector('.wornStage'),arts=root.querySelector('.wornArts'),who=root.querySelector('.wornCast'),use=$('wornUse')
  let m=cast.find(x=>x.id===who.querySelector('[aria-pressed=true]').dataset.person),art=arts.querySelector('[aria-pressed=true]').dataset.print
  // Everybody wears what suits them until the visitor picks a design.
  let touched=false
  const suit=()=>{for(const b of arts.children)b.disabled=!wornFits(m,b.dataset.print)}
  suit()
  arts.onclick=e=>{const b=e.target.closest('button');if(!b)return;touched=true;art=b.dataset.print;press(arts,b);print(stage,m,art)}
  who.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   m=cast.find(x=>x.id===b.dataset.person);press(who,b);suit()
   if(!touched||!wornFits(m,art)){art=wornStart(m);press(arts,arts.querySelector('[data-print='+art+']'))}
   stage.innerHTML=wornPicture(m,art,wornAlt(m));use.href=wornLink(m)
  }
  root.querySelector('input').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)create([file],file.name.replace(/\.\w+$/,''),m.garment,m.id).catch(()=>{root.querySelector('.wornNote').textContent='“'+file.name+'” could not be opened here. Open the studio and add it there.'})}
 }
 // The home page: five models side by side. Each one opens the studio, and one press puts the same design on all of them.
 function home(show){
  const root=$('onModels'),five=wornFirst.map(([id])=>wornCast().find(m=>m.id===id)).filter(Boolean)
  root.hidden=!show||!five.length;if(root.hidden||root.firstElementChild)return
  root.innerHTML=`<div class="wornTop"><h2 id="onModelsTitle">Your design. On a model.</h2><div><p>Upload your artwork, pick a streetwear model and download the picture. It’s free, with no photo shoot and no watermark.</p><div class="row"><a class="primary" href="${newMockup}?model=${five[0].id}">Put my design on a model ${glyph('go')}</a><a class="outline" href="${prototypeMode?'#mockup-studio':'/tools/design-studio?show=models'}">See all models</a></div></div></div>
  <div class="wornRow">${five.map(m=>`<a href="${wornLink(m)}" data-person="${m.id}" aria-label="${m.look}, ${m.name.toLowerCase()}. Use this model">${wornPicture(m,wornStart(m))}<b aria-hidden="true">Use this model ${glyph('go')}</b></a>`).join('')}</div>
  <div class="wornBar"><strong>Change their shirts</strong>${wornChoices('Put one sample design on every model','',wornArts.filter(([id])=>five.every(m=>wornFits(m,id))))}<p>${wornNote}</p></div>`
  const arts=root.querySelector('.wornArts')
  arts.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   // A second press brings back the first look.
   const off=b.getAttribute('aria-pressed')==='true';press(arts,off?null:b)
   five.forEach((m,i)=>setTimeout(()=>{if(root.isConnected)print(root.querySelector('[data-person='+m.id+']'),m,off?wornStart(m):b.dataset.print)},i*70))
  }
 }
 function controls(){
  const box=$('mockupPicks');box.hidden=false
  box.innerHTML=`<div role="group" aria-label="Garment">${mockupGarments.slice(0,2).map(([id,n],i)=>`<button data-garment="${id}" aria-pressed="${!i}">${i?'Hoodie':'T-shirt'}</button>`).join('')}</div><div role="group" aria-label="Side"><button data-side="front">Front</button><button data-side="back">Back</button></div>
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
   host.innerHTML=`<div class="row split"><h2>${title}</h2><a class="outline" href="/tools/design-studio/projects">All projects</a></div><div class="mockupGrid">${items.slice(0,4).map(p=>card(p)).join('')}</div>`;host.hidden=false
  }catch{}
 }
 async function projects(){
  leave();const mine=turn,publish=new URLSearchParams(location.search).has('publish')
  $('heading').innerHTML=`<div class="mockupHead"><div><h1 class="pageHeading">My projects</h1><p id="mockupPlace">Loading your projects</p></div><a class="primary" href="${newMockup}?start">New project</a></div><div class="mockupGrid" id="mockupList"></div>`
  if(publish)takeOver()
  try{
   const s=await load(),{items,account:known}=await s.allProjects();if(mine!==turn)return
   $('mockupPlace').innerHTML=known?'Projects are saved to your account. Only you can see them.':items.length?'These projects are stored in this browser only. <button class="link" id="mockupLogin">Log in to keep them safe</button>':''
   if($('mockupLogin')){$('mockupLogin').hidden=!account.enabled;$('mockupLogin').onclick=()=>openAccount()}
   const list=$('mockupList');list.innerHTML=items.map(p=>card(p,true)).join('')||`<div class="mockupEmpty"><h2>Nothing here yet</h2><p>Draw something new, or upload your artwork and see it on a garment in a minute.</p><div class="row"><a class="primary" href="${newMockup}?start">Start designing</a><a class="outline" href="/tools/design-studio">See how it works</a></div></div>`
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
   openUpload(null,{title:wait.title,category:({hoodie:'Hoodies',cap:'Headwear',dadcap:'Headwear',jeans:'Jeans',shorts:'Shorts',jorts:'Shorts',tote:'Accessories',tracksuit:'Tracksuits',trackjacket:'Tracksuits',trackpants:'Tracksuits'})[wait.garment]||'T-Shirts',files:wait.files,closed:done,sent:async()=>{const newest=posts.filter(p=>p.mine).sort((a,b)=>b.created-a.created)[0];if(newest)await s.published(wait.project,newest.id).catch(()=>{})}})
  }catch(e){console.warn(e)}
 }
 async function create(files=[],title='',garment='',model=''){
  if(files.length){const s=await load();await s.local.put('handoff','artwork',{files,title,at:Date.now()})}
  location.href=newMockup+'?'+new URLSearchParams({...(files.length&&{from:'artwork'}),...(garment&&{garment}),...(model&&{model})})
 }
 const studioHTML=()=>`<section id="studioMockups"><div class="row split"><h2>Design Studio projects</h2><div class="row"><a class="outline" href="${prototypeMode?'#mockup-studio':'/tools/design-studio'}">About the studio</a><a class="primary" href="${newMockup}?start">New project</a></div></div><div class="mockupGrid"><p>Draw a graphic, see it on a 3D T-shirt, hoodie, cap or tote bag, then publish the pictures here.</p></div></section>`
 async function studio(){
  const host=$('studioMockups')?.querySelector('.mockupGrid');if(!host||prototypeMode)return
  try{const {items}=await (await load()).allProjects();if(!items.length||!host.isConnected)return;host.innerHTML=items.slice(0,4).map(p=>card(p)).join('');if(items.length>4)host.insertAdjacentHTML('afterend','<a href="/tools/design-studio/projects">See all '+items.length+' projects</a>')}catch{}
 }
 // Clears this browser's copies when somebody logs out or deletes the account.
 const forget=everything=>prototypeMode?Promise.resolve():load().then(s=>s.forget(everything)).catch(()=>{})
 return {forget,home,intro,projects,leave,create,studioHTML,studio}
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
