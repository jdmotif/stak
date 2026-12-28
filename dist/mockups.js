// STAK Design Studio on the site: its introduction, the list of projects and the ways in from other pages.
// The editor itself is a page of its own (mockup.html). The server renders the introduction too, so it works without JavaScript.
const mockupInfo={
 title:'STAK Design Studio | Apparel campaigns, client reviews and mockups',heading:'STAK Design Studio',
 description:'Turn finished apparel graphics into model photos, present designs to clients for feedback and publish your work on STAK.'
}
const mockupSteps=[
 ['Bring your artwork','Export a graphic from your favorite editor. A transparent PNG or SVG keeps the fabric visible around the print.'],
 ['Choose your shots','Preview the same graphic in four matching photos. Keep your favorites or try a different set.'],
 ['Decide who sees it','Download the photos, make a private review link or prepare a portfolio post. You control what gets shared.']
]
const mockupGarments=[['tee','Oversized T-shirt','Boxy body, dropped shoulders and a thick ribbed collar. Print on the front, back and both sleeves.'],['hoodie','Heavyweight hoodie','Thick fleece pullover with drawstrings. Print on the front, back, sleeves, hood and pocket.'],['cap','Structured cap','Firm front panels and a curved, stitched brim. Print on the front, back, both sides and the brim.'],['dadcap','Washed vintage cap','Soft, low and faded along the seams. Print on the front, back, both sides and the brim.'],['tote','Canvas tote bag','Heavy canvas with long webbing handles. Print on the front and back.']]
const mockupTemplates=[['racing','Racing Division'],['gothic','Gothic Archive'],['tokyo','Tokyo Nights'],['athletics','Street Athletics'],['chrome','Chrome System'],['desert','Desert Supply'],['club','Underground Club'],['minimal','Minimal Form']]
const mockupAnswers=[
 ['Can I draw my own graphics?','Yes. The studio has layers, masks, selections, a pen, brushes, lettering and effects such as halftone, cracks and chrome that you can change at any time. Fifteen designs are there to start from. Artboards can be up to 12,000 pixels on one side and 64 megapixels in total.'],
 ['Can it remove the background of my logo?','Yes, in one click, and you see the result before you apply it. It runs on your own computer, and your original stays. White or black logos, photos and gradients work best with a clear edge. Hair and see-through fabric may need a touch by hand.'],
 ['Can I open files from other programs?','Yes: PNG, JPG, WebP, SVG, PSD, PDF and TIFF. Not everything in a PSD, SVG or PDF can be carried over, so the studio shows you what will be different before it opens the file.'],
 ['Can I get files for my printer?','Yes. Export PNG, PDF or SVG at the printed size, or everything in one ZIP with pictures of the garment and a job sheet. Print Check looks for thin lines and low resolution. The files use screen colors (sRGB), so ask your printer how they want them.'],
 ['Can a client look at my design first?','Yes, with an account. Send for review makes a private link with the pictures you pick. Your client can leave notes on them, approve them or ask for changes. They never get the project itself.'],
 ['Can I still use finished artwork?','Yes. Choose Garment mockup, upload your file and place it on the garment. Projects made when this was called Mockup Studio open as before.'],
 ['Is it really free?','Yes. There is no paid plan, no export limit and no watermark.'],
 ['Do I need an account?','Not to design and export. Without an account your projects are stored in this browser only. Log in to keep them in your account and to publish on STAK.'],
 ['Who can see my artwork?','Only you. Original files and projects are private. When you publish or send a review link, people see the finished pictures, not your files.'],
 ['Is my artwork used to train AI?','No. STAK never uses uploads to train AI, and the studio doesn’t send your artwork to other companies.'],
 ['Are the models real people?','No. The studio uses fictional models generated with AI. Your design is placed on their shirt by your own browser, so your artwork isn’t sent to an AI company.'],
 ['Will the real print look the same?','Not exactly. Colors, fabric and print effects are a visual simulation, and sizes are measured on the 3D model. Ask your printer for a sample before a big order.'],
 ['Which files work best?','The graphic on its own, not a photo of a finished T-shirt. A PNG with a transparent background is best. For a sharp print, aim for 300 DPI at the size you want. The studio shows the DPI while you resize.']
]
const mockupArtNames=[['fox','Fox'],['saint','Saint'],['dragon','Dragon'],['medusa','Medusa'],['ronin','Ronin'],['veil','Veil']]
const mockupColors=[['Jet Black','#1b1b1d'],['Off White','#efece4'],['Heather Grey','#a9abb0'],['Forest Green','#20402f'],['Navy','#1c2740'],['Burgundy','#5f1a28']]
const newMockup='/tools/design-studio/project/new'
// The models, shown on the home page and in the introduction. Their pictures and dist/worn.js come from mockup/prepare/worn.mjs.
// A picture is the model in a blank garment with the print of one sample design on top, so another design is one small file.
const featuredPrints=[['relic','Winged skull'],['apex','Apex racing'],['panther','Black panther'],['chrome','Chrome cross']]
const wornArts=[...featuredPrints,['fox','Fox mask'],['saint','Fallen saint'],['dragon','Dragon'],['medusa','Medusa'],['ronin','Ronin'],['veil','Veiled statue']]
// First the featured models in the Studio introduction, then the rest of the cast. The design is the one they wear at first.
const wornFirst=[['novalive','relic'],['valentina','panther'],['kailive','apex'],['iman','chrome'],['zionlive','apex'],['ruby','relic'],['sora','panther']]
const wornLook={renlive:'relic',lanilive:'relic',cruz:'relic',jade:'panther',zion:'apex',ryo:'chrome',braids:'saint',hijab:'dragon',inked:'relic',copper:'veil',curls:'dragon',bob:'medusa',mullet:'veil',rooftop:'fox',slate:'saint',concrete:'ronin',tunnel:'fox',petrol:'dragon',bandana:'relic',camera:'fox',buns:'veil',visor:'saint',headphones:'medusa',flip:'fox',bucket:'saint'}
const wornCast=()=>globalThis.wornModels||[]
// Church statues and war masks don't suit the woman in the hijab.
const wornFits=(m,art)=>!m.id.startsWith('hijab')||art==='dragon'
const wornStart=m=>m.id.startsWith('hijab')?'dragon':wornFirst.find(([id])=>id===m.id)?.[1]||wornLook[m.id]||'fox'
const wornPrint=(m,art)=>`<img class="print" src="/worn-${m.id}-${art}.webp" alt="" loading="lazy" style="left:${m.box[0]}%;top:${m.box[1]}%;width:${m.box[2]}%;height:${m.box[3]}%">`
const wornPicture=(m,art,alt='')=>`<span class="worn"><img src="/worn-${m.id}.webp" alt="${alt}" loading="lazy" width="1000" height="1250">${wornPrint(m,art)}</span>`
const wornAlt=m=>m.look+' in '+(/^[aeiou]/i.test(m.name)?'an ':'a ')+m.name.toLowerCase()+' with a sample design'
const wornLink=(m,art)=>newMockup+'?'+(art?'sample='+art+'&':'')+'model='+m.id
const wornChoices=(label,first,arts=wornArts)=>`<div class="wornArts" role="group" aria-label="${label}">${arts.map(([id,n])=>`<button type="button" data-print="${id}" aria-pressed="${id===first}" title="${n}" aria-label="${n}"><img src="/worn-art-${id}.webp" alt="" loading="lazy" width="96" height="96"></button>`).join('')}</div>`
function peopleHTML(){
 const cast=wornCast();if(!cast.length)return ''
 const order=[...wornFirst.map(([id])=>cast.find(m=>m.id===id)).filter(Boolean),...cast.filter(m=>!wornFirst.some(([id])=>id===m.id))],m=order[0],art=wornStart(m)
 return `<section class="mockupPeople" id="mockupPeople"><div class="wornStage">${wornPicture(m,art,wornAlt(m))}</div>
 <div class="wornSide"><h2>Put it on a model.</h2><p>Try a sample, then open the model to change the pose and background. Your graphic follows the fabric’s folds and shadows.</p>
 <h3 id="wornWho">Pick a model</h3><div class="wornCast" role="group" aria-labelledby="wornWho">${order.map(x=>`<button type="button" data-person="${x.id}" aria-pressed="${x===m}" aria-label="${x.look}, ${x.name.toLowerCase()}"><img src="/mockup-model-${x.id}-small.webp?v=sky1" alt="" loading="lazy" width="480" height="600"></button>`).join('')}</div>
 <h3>Try a sample design</h3>${wornChoices('Sample design',art)}
 <div class="row"><a class="primary" id="wornUse" href="${wornLink(m,art)}">Use this model</a><label class="outline wornOwn"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">Upload your design</label></div><p class="wornNote" role="status"></p></div></section>`
}
const studioPurpose=()=>'<div class="studioPurpose" role="group" aria-label="What are you creating?"><button type="button" data-purpose="portfolio" aria-pressed="true">For my portfolio</button><button type="button" data-purpose="brand" aria-pressed="false">For my brand</button></div>'
function selectPurpose(root,change){
 const buttons=root.querySelectorAll('[data-purpose]')
 const set=value=>{
  const purpose=value==='brand'?'brand':'portfolio'
  for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.purpose===purpose))
  root.dataset.purposeActive=purpose
  change(purpose==='brand',purpose)
 }
 for(const b of buttons)b.onclick=()=>set(b.dataset.purpose)
 set(new URLSearchParams(location.search).get('purpose'))
}
function mockupHTML(){
 return `<div class="mockupIntro">
 <section class="mockupHero"><div><div class="studioLabel">STAK DESIGN STUDIO</div><h1>What are you<br>creating?</h1>
 ${studioPurpose()}
 <p>Show your artwork on models, present it to clients and publish your best work.</p>
 <div class="studioLaunch"><button type="button" data-intent="campaign">Create portfolio shots<span aria-hidden="true">↗</span></button><button type="button" data-intent="review">Present to a client<span aria-hidden="true">↗</span></button><button type="button" data-intent="post">Publish a design<span aria-hidden="true">↗</span></button></div>
 <div class="brandLinks" hidden><a class="link" href="/designers">Find a designer</a><a class="link" href="/tools/design-studio/project/new?start&collection">Build a collection</a></div>
 <input hidden type="file" id="studioGraphic" accept="image/png,image/jpeg,image/webp,image/svg+xml">
 <small id="studioHint" role="status">Choose an action to upload a PNG, JPG, WebP or SVG.</small>
 <div class="row"><a class="link" href="${newMockup}?start">Open full editor</a><a class="link" href="/tools/design-studio/projects">My projects</a><a class="link" href="#mockup-people" data-go="mockupPeople">Explore models</a></div></div>
 <div class="mockupDemo"><div class="mockupView" id="mockupView"><img src="/mockup-hero.webp" alt="Black oversized T-shirt with a fox war mask print, made in STAK Design Studio" width="900" height="900" fetchpriority="high"></div>
 <div class="mockupPicks" id="mockupPicks" hidden></div></div></section>
 <section id="mockupRecent" hidden></section>
 ${peopleHTML()}
 <section class="mockupSteps"><h2>How it works</h2><ol>${mockupSteps.map(([n,t])=>`<li><h3>${n}</h3><p>${t}</p></li>`).join('')}</ol><img class="studioLook" loading="lazy" src="/design-studio.webp" alt="STAK Design Studio in Split view: a graphic with layers on the left and the same graphic on the back of a black T-shirt on the right" width="1760" height="1100"></section>
 <section class="mockupKinds"><h2>Pick your blank</h2><div>${mockupGarments.map(([id,n,t])=>`<a href="${newMockup}?garment=${id}"><img loading="lazy" src="/mockup-${id}.webp" alt="Blank ${n.toLowerCase()}" width="640" height="640"><h3>${n}</h3><p>${t}</p></a>`).join('')}</div></section>
 <section class="mockupStarts" id="mockupTemplates"><h2>Start from a template</h2><p>Made by STAK as examples. Every word, color and picture can be changed.</p><div>${mockupTemplates.map(([id,n])=>`<a href="${newMockup}?template=${id}"><img loading="lazy" src="/mockup-template-${id}.webp" alt="${n} mockup template" width="640" height="640"><h3>${n}</h3></a>`).join('')}</div></section>
 <section class="guide mockupAsk"><h2>Good to know</h2><div>${mockupAnswers.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div></section>
 <section class="mockupEnd"><h2>Design it. Visualize it. Publish it.</h2><a class="primary" href="${newMockup}?start">Start designing</a></section></div>`
}
const shootFilters=[['all','All'],['tee','T-shirts'],['fitted','Fitted'],['crop','Crop tops'],['hoodie','Hoodies']]
const shootFilterHTML=()=>`<div class="shootFilters" role="group" aria-label="Garment">${shootFilters.map(([id,label])=>`<button type="button" data-fit="${id}" aria-pressed="${id==='all'}">${label}</button>`).join('')}</div>`
const shootCard=(m,selected)=>`<button type="button" class="shootCard" data-person="${m.id}" aria-pressed="${m.series===selected.series}"><img src="/mockup-model-${m.id}-small.webp?v=sky1" alt="" width="480" height="600" loading="lazy"><span>${m.series}</span></button>`
const shootPoses=(cast,selected)=>cast.filter(m=>m.series===selected.series).map(m=>`<button type="button" data-shot="${m.id}" aria-pressed="${m.id===selected.id}"><img src="/mockup-model-${m.id}-small.webp?v=sky1" alt="" width="36" height="45"><span>${m.pose}</span></button>`).join('')
function shootHTML(){
 const cast=wornCast(),first=cast.find(m=>m.id==='lanilive')||cast[0]
 if(!first)return ''
 const art='relic',models=new Set(cast.map(m=>m.series))
 return `<section class="shootPage" id="mockupPeople">
 <div class="wornStage"><div class="shootImage">${wornPicture(first,art,wornAlt(first))}</div><span class="shootCaption" aria-live="polite">${first.series} · ${first.pose}</span></div>
 <div class="wornSide">
 <h1>STAK Photoshoot</h1>
 <p>Try a print on a model, then open Studio to adjust the background, fine-tune the print or create four campaign shots.</p>
 <div class="shootHeading"><h3>01 / Try a graphic</h3><span data-art-name>Winged skull</span></div>${wornChoices('Sample graphic',art)}
 <div class="shootHeading"><h3>02 / Choose a model</h3><button type="button" class="browseCast">View all ${models.size} ↗</button></div>
 ${shootFilterHTML()}
 <div class="shootRail">
 <button type="button" data-turn="-1" aria-label="Previous models">←</button>
 <div class="shootCards" role="group" aria-label="Models">${[...new Set([first.series,...models])].slice(0,5).map(name=>shootCard(cast.find(m=>m.series===name),first)).join('')}</div>
 <button type="button" data-turn="1" aria-label="Next models">→</button></div>
 <div class="shootHeading"><h3>03 / Pick a pose</h3><span data-selection>${first.series} · ${first.name}</span></div>
 <div class="shootPose" role="group" aria-label="Pose">${shootPoses(cast,first)}</div>
 <div class="row"><label class="primary wornOwn"><input type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml">Upload artwork ↗</label><a class="outline" id="wornUse" href="${wornLink(first,art)}">Edit this sample →</a></div>
 <div class="wornNote" role="status">PNG, JPG, WebP or SVG</div>
 </div>
 <dialog class="castBrowser" aria-labelledby="castTitle">
 <div class="castHeader"><h2 id="castTitle">Choose a model</h2><button type="button" aria-label="Close model browser" data-close-cast>×</button></div>
 <input type="search" placeholder="Search by name" aria-label="Search models by name" autocomplete="off">
 ${shootFilterHTML()}<div class="castCount" role="status"></div><div class="castResults"></div>
 </dialog></section>`
}
globalThis.mockupPage={shootHTML,info:mockupInfo,answers:mockupAnswers,mockupHTML}
const mockupSite=(()=>{
 let store=null,view=null,turn=0
 const load=()=>store||=import('/mockup-store.js').catch(e=>{store=null;throw e})
 const ago=t=>{const d=Math.round((Date.now()-t)/864e5);return d<1?'Today':d===1?'Yesterday':d<30?d+' days ago':new Date(t).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}
 const glyphOf=(d,cls='')=>`<svg viewBox="0 0 24 24" aria-hidden="true"${cls&&` class="${cls}"`}><path d="${d}"/></svg>`
 const away=p=>p.shelf?.deleted||p.shelf?.archived
 const acts=p=>p.shelf?.deleted?[['restore','Restore'],['erase','Delete for good']]:p.shelf?.archived?[['restore','Take out of the archive'],['save','Download project file'],['bin','Delete']]:[p.shelf?.pattern&&['use','Use this template'],['publish','Publish'],['save','Download project file'],['name','Rename'],['copy','Duplicate'],['move',p.shelf?.folder?'Change folder':'Move to a folder'],['pattern',p.shelf?.pattern?'Stop using as a template':'Use as a template'],['archive','Archive'],['bin','Delete']].filter(Boolean)
 const card=(p,full)=>{
  const picture=p.thumb?`<img src="${esc(p.thumb)}" alt="">`:`<img src="/mockup-${p.garment}.webp" alt="">`,gone=!!p.shelf?.deleted,facts=[mockupGarments.find(g=>g[0]===p.garment)?.[1],gone?'Deleted '+ago(p.shelf.deleted).toLowerCase():ago(p.updated),full&&p.shelf?.folder,p.published?.length&&'Published',p.place==='browser'&&'This browser only'].filter(Boolean)
  return `<article class="mockupCard" data-id="${p.id}">${gone?`<span class="cover">${picture}</span><strong>${esc(p.name)}</strong>`:`<a class="cover" href="/tools/design-studio/project/${p.id}">${picture}</a><strong><a href="/tools/design-studio/project/${p.id}">${esc(p.name)}</a></strong>`}<p>${facts.map(esc).join('. ')}.</p>
  ${full?`${away(p)?'':`<button class="cardStar" data-act="fav" aria-pressed="${!!p.shelf?.fav}" aria-label="Favorite: ${esc(p.name)}">${glyphOf('M12 3L14.8 9.2L21 10L16.4 14.4L17.6 21L12 17.6L6.4 21L7.6 14.4L3 10L9.2 9.2Z')}</button>`}<details class="cardMenu"><summary aria-label="More for ${esc(p.name)}">${glyphOf('M5 11H7V13H5ZM11 11H13V13H11ZM17 11H19V13H17Z')}</summary><div>${acts(p).map(([a,n])=>`<button data-act="${a}">${n}</button>`).join('')}</div></details>`:''}</article>`
 }
 function leave(){turn++;view?.dispose();view=null}
 async function intro(){
  leave();$('heading').innerHTML=mockupHTML();const mine=turn
  for(const a of $('heading').querySelectorAll('[data-go]'))a.onclick=e=>{e.preventDefault();siteDepth.go($(a.dataset.go))}
  people()
  const file=$('studioGraphic'),hint=$('studioHint')
  const hero=$('heading').querySelector('.mockupHero')
  selectPurpose(hero,brand=>{
   hero.querySelector('p').textContent=brand?'Create campaign photos for your next drop, review them with your team or build a matching collection.':'Show your artwork on models, present it to clients and publish your best work.'
   const names=brand?['Create a campaign','Get team feedback','Publish a campaign']:['Create portfolio shots','Present to a client','Publish a design']
   hero.querySelectorAll('[data-intent]').forEach((b,i)=>b.firstChild.textContent=names[i])
   hero.querySelector('.studioLaunch button:last-child').dataset.intent=brand?'publish':'post'
   hero.querySelector('.brandLinks').hidden=!brand
  })
  for(const action of $('heading').querySelectorAll('[data-intent]'))action.onclick=()=>{
   file.dataset.intent=action.dataset.intent;file.click()
  }
  file.onchange=async()=>{
   const art=file.files[0];if(!art)return
   file.value='';hint.textContent='Opening your graphic…'
   try{await create([art],art.name.replace(/\.\w+$/,''),'tee','',file.dataset.intent,hero.dataset.purposeActive)}
   catch{hint.textContent='Could not open this file. Try a smaller PNG or open the full editor.'}
  }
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
 function photoshoot(){
  $('heading').innerHTML=shootHTML()
  const root=$('mockupPeople');if(!root)return
  const get=selector=>root.querySelector(selector),cast=wornCast(),image=get('.shootImage'),arts=get('.wornArts'),pose=get('.shootPose'),cards=get('.shootCards'),dialog=get('.castBrowser'),search=get('[type=search]'),results=get('.castResults')
  let selected=cast.find(m=>m.id==='lanilive')||cast[0],art='relic',filter='all',page=0,browseFilter='all'
  const people=[...new Set([selected,...cast].map(m=>m.series))].map(name=>cast.find(m=>m.series===name))
  const matches=(m,fit)=>fit==='all'||(m.name.includes('crop top')?fit==='crop':fit==='fitted'?m.name.startsWith('Fitted'):m.garment===fit)
  const size=()=>parseInt(getComputedStyle(cards).getPropertyValue('--slots'))||5
  const list=()=>people.filter(m=>matches(m,filter))
  function showCards(reset){
   const models=list(),n=size(),pages=Math.ceil(models.length/n)
   if(reset)page=Math.max(0,Math.floor(models.findIndex(m=>m.series===selected.series)/n))
   page=(page+pages)%pages
   cards.innerHTML=models.slice(page*n,page*n+n).map(m=>shootCard(m,selected)).join('')
   for(const b of root.querySelectorAll('[data-turn]'))b.disabled=pages===1
   press(get('.shootFilters'),get('[data-fit="'+filter+'"]'))
  }
  function update(photo){
   const active=wornFits(selected,art)?art:wornStart(selected)
   for(const b of arts.children)b.disabled=!wornFits(selected,b.dataset.print)
   const graphic=arts.querySelector('[data-print="'+active+'"]')
   press(arts,graphic);get('[data-art-name]').textContent=graphic.title
   get('#wornUse').href=wornLink(selected,active)
   if(photo)image.innerHTML=wornPicture(selected,active,wornAlt(selected))
   else print(image,selected,active)
   get('.shootCaption').textContent=selected.series+' · '+selected.pose
   get('[data-selection]').textContent=selected.series+' · '+selected.name
  }
  function choose(id){
   const next=cast.find(m=>m.id===id)
   if(!next)return
   if(next.series!==selected.series)selected=next;
   pose.innerHTML=shootPoses(cast,selected);showCards(true);update(true)
  }
  function pick(button){
   const keyboard=button.matches(':focus-visible')
   choose(button.dataset.person)
   if(keyboard)cards.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})
  }
  get('.shootFilters').onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   filter=b.dataset.fit
   if(!matches(selected,filter))choose(list()[0].id)
   else showCards(true)
  }
  for(const arrow of root.querySelectorAll('[data-turn]'))arrow.onclick=()=>{page+=Number(arrow.dataset.turn);showCards(false)}
  cards.onclick=e=>{const b=e.target.closest('button');if(b)pick(b)}
  let start
  cards.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
  cards.ontouchend=e=>{
   if(!start)return
   const end=e.changedTouches[0],dx=start.clientX-end.clientX
   if(Math.abs(dx)>45&&Math.abs(dx)>2*Math.abs(start.clientY-end.clientY)){page+=Math.sign(dx);showCards(false)}
   start=null
  }
  pose.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   selected=cast.find(m=>m.id===b.dataset.shot);press(pose,b);update(true)
  }
  arts.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return
   art=b.dataset.print;update(false)
  }
  function browse(){
   const query=search.value.trim().toLowerCase()
   const found=people.filter(m=>matches(m,browseFilter)&&m.series.toLowerCase().includes(query))
   const group=dialog.querySelector('.shootFilters')
   press(group,group.querySelector('[data-fit="'+browseFilter+'"]'))
   get('.castCount').textContent=found.length?found.length+' model'+(found.length===1?'':'s'):'No matches. Try another name or garment.'
   results.innerHTML=found.map(m=>shootCard(m,selected)).join('')
   results.scrollTop=0
  }
  get('.browseCast').onclick=()=>{browseFilter='all';search.value='';browse();dialog.showModal();get('[data-close-cast]').focus()}
  get('[data-close-cast]').onclick=()=>dialog.close()
  search.oninput=browse
  dialog.querySelector('.shootFilters').onclick=e=>{const b=e.target.closest('button');if(b){browseFilter=b.dataset.fit;browse()}}
  results.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   filter=browseFilter;dialog.close();choose(b.dataset.person)
  }
  get('[type=file]').onchange=e=>{
   const file=e.target.files[0];e.target.value=''
   if(file)create([file],file.name.replace(/\.\w+$/,''),selected.garment,selected.id).catch(()=>{get('.wornNote').textContent='Could not open this artwork. Try another file.'})
  }
  let slots=size()
  showCards(true);update(true)
  new ResizeObserver(()=>{if(slots!==size()){slots=size();showCards(true)}}).observe(cards)
 }
 function people(){
  const root=$('mockupPeople');if(!root)return
  const cast=wornCast(),stage=root.querySelector('.wornStage'),arts=root.querySelector('.wornArts'),who=root.querySelector('.wornCast'),use=$('wornUse')
  let m=cast.find(x=>x.id===who.querySelector('[aria-pressed=true]').dataset.person),art=arts.querySelector('[aria-pressed=true]').dataset.print
  // Everybody wears what suits them until the visitor picks a design.
  let touched=root.classList.contains('shootPage')
  const suit=()=>{for(const b of arts.children)b.disabled=!wornFits(m,b.dataset.print)}
  suit()
  arts.onclick=e=>{const b=e.target.closest('button');if(!b)return;touched=true;art=b.dataset.print;press(arts,b);use.href=wornLink(m,art);print(stage,m,art)}
  who.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   m=cast.find(x=>x.id===b.dataset.person);press(who,b);suit()
   if(!touched||!wornFits(m,art)){art=wornStart(m);press(arts,arts.querySelector('[data-print='+art+']'))}
   stage.innerHTML=wornPicture(m,art,wornAlt(m));use.href=wornLink(m,art)
  }
  root.querySelector('input').onchange=e=>{const file=e.target.files[0];e.target.value='';if(file)create([file],file.name.replace(/\.\w+$/,''),m.garment,m.id).catch(()=>{root.querySelector('.wornNote').textContent='“'+file.name+'” could not be opened here. Open the studio and add it there.'})}
 }
 // The home page: two models side by side. Each one opens the studio, and one press puts the same design on all of them.
 function home(show){
  const root=$('onModels'),featuredModels=['renlive','lanilive'].map(id=>wornCast().find(m=>m.id===id)).filter(Boolean)
  root.hidden=!show||!featuredModels.length;if(root.hidden||root.firstElementChild)return
  const initial=featuredPrints[0][0]
  root.innerHTML=`<div class="wornTop">
   <div class="shootIntro">
    <a class="shootLabel" href="/tools/photoshoot">STAK Photoshoot ↗</a>
    ${studioPurpose()}
    <h2 id="onModelsTitle"></h2>
    <p></p>
   </div>
   <div class="wornBar">
    <div class="printLine"><strong>Try a print</strong><span aria-live="polite"></span></div>
    ${wornChoices('Preview a print on every model',initial,featuredPrints)}
   </div>
   <div class="shootActions">
    <div class="row"><button class="primary" data-start-campaign>Upload my graphic ${glyph('go')}</button>
    <a class="outline" data-demo>Try a sample</a></div>
    <input type="file" hidden accept="image/png,image/jpeg,image/webp,image/svg+xml">
    <div class="campaignHint" role="status">Free downloads · No watermark · PNG, JPG, WebP or SVG</div>
    <div class="brandLinks" hidden><a class="link" href="#designers">Find a designer</a><button type="button" class="link" data-brief>Post a brief</button></div>
   </div>
   <div class="shootPreview">
    <div class="shootFrame" hidden></div>
    <div class="wornRow">${featuredModels.map(m=>`<a href="${wornLink(m,initial)}" data-person="${m.id}" aria-label="${m.look}, ${m.name.toLowerCase()}. Use this model">${wornPicture(m,initial)}<b aria-hidden="true">Use this model ${glyph('go')}</b></a>`).join('')}</div>
    <button type="button" class="blankView" aria-pressed="false">Show blanks</button>
   </div>
  </div>
  <div class="campaignEnd"><div class="shootSteps" role="group" aria-label="Preview design stages">${['Artwork','Garment','Model','Campaign'].map((step,i)=>`<button aria-pressed="${i===3}" data-step="${i}">0${i+1} / ${step}</button>`).join('')}</div>
   <a class="link" href="${prototypeMode?'#mockup-studio':'/tools/design-studio?show=models'}">See all models ↗</a></div>`
  const demo=root.querySelector('[data-demo]'),input=root.querySelector('input'),hint=root.querySelector('.campaignHint')
  let current=initial
  const lead=featuredModels[0]
  const updateDemo=()=>{demo.href=wornLink(lead,current)+'&intent=campaign&purpose='+root.dataset.purposeActive}
  const sample=id=>{
   current=id
   root.querySelector('.printLine span').textContent=featuredPrints.find(([key])=>key===id)[1]
   updateDemo()
  }
  selectPurpose(root,(brand,purpose)=>{
   $('onModelsTitle').innerHTML=brand?'One print.<br><em>One drop.</em>':'One print.<br><em>Four shots.</em>'
   root.querySelector('.wornTop p').textContent=brand?'See your next drop on models. Create four campaign photos to share with your team or post at launch.':'Put your graphic on two models in two poses. Download all four photos for your portfolio or send them to a client.'
   root.querySelector('.brandLinks').hidden=!brand
   for(const card of root.querySelectorAll('[data-person]')){const link=new URL(card.href);link.searchParams.set('purpose',purpose);card.href=link.href}
   sample(current)
  })
  const blank=root.querySelector('.blankView')
  function compare(on){
   root.classList.toggle('showBlanks',on)
   blank.setAttribute('aria-pressed',String(on))
   blank.textContent=on?'Show print':'Show blanks'
  }
  let stage=3
  const frame=root.querySelector('.shootFrame'),row=root.querySelector('.wornRow')
  function showStage(){
   frame.hidden=stage===3;row.hidden=stage!==3
   frame.dataset.stage=stage
   frame.innerHTML=stage===3?'':stage===2?wornPicture(lead,current,wornAlt(lead)):
    '<div>'+(stage===1?'<img src="/mockup-'+lead.garment+'.webp" alt="Blank garment">':'')+'<img class="stageArt" src="/mockup-art-'+current+'.webp" alt="Selected graphic"></div>'
   for(const b of root.querySelectorAll('[data-step]'))b.setAttribute('aria-pressed',String(+b.dataset.step===stage))
   blank.hidden=stage<2
  }
  root.querySelector('.shootSteps').onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   stage=+b.dataset.step;compare(false);showStage()
  }
  blank.onclick=()=>compare(!root.classList.contains('showBlanks'))
  root.querySelector('[data-start-campaign]').onclick=()=>input.click()
  input.onchange=async()=>{
   const file=input.files[0];if(!file)return
   input.value='';hint.textContent='Opening your campaign…'
   try{await create([file],file.name.replace(/\.\w+$/,''),lead.garment,lead.id,'campaign',root.dataset.purposeActive)}
   catch{hint.textContent='Could not open this graphic. Try a smaller file or use the sample.'}
  }
  const arts=root.querySelector('.wornArts')
  arts.onclick=e=>{
   const b=e.target.closest('button');if(!b)return
   compare(false)
   if(b.getAttribute('aria-pressed')==='true')return
   press(arts,b);sample(b.dataset.print);showStage()
   featuredModels.forEach((m,i)=>{
    const card=root.querySelector('[data-person='+m.id+']'),art=b.dataset.print
    card.href=wornLink(m,art)+'&purpose='+root.dataset.purposeActive
    setTimeout(()=>{if(root.isConnected&&current===art)print(card,m,art)},i*70)
   })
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
  try{const items=(await (await load()).allProjects()).items.filter(p=>!away(p));if(mine!==turn&&mine!==undefined||!host.isConnected||!items.length)return
   host.innerHTML=`<div class="row split"><h2>${title}</h2><a class="outline" href="/tools/design-studio/projects">All projects</a></div><div class="mockupGrid">${items.slice(0,4).map(p=>card(p)).join('')}</div>`;host.hidden=false
  }catch{}
 }
 // My projects. Which part is open is in the address, so going back and reloading keep it.
 const shelves=[['recent','Recent'],['all','All'],['favorites','Favorites'],['folders','Folders'],['templates','Templates'],['archived','Archived'],['deleted','Deleted'],['reviews','Reviews']]
 const nothing={recent:['Nothing here yet','Draw something new, or upload your artwork and see it on a garment in a minute.'],favorites:['No favorites yet','Press the star on a project and it stays here.'],folders:['No folders yet','Open the menu of a project and choose “Move to a folder”.'],templates:['No templates yet','Open the menu of a project and choose “Use as a template”. Every project you start from it is a new copy.'],archived:['The archive is empty','Projects that you put away stay here, out of your list.'],deleted:['Nothing deleted','Deleted projects wait here until you restore them or delete them for good.']}
 async function projects(){
  leave();const mine=turn,q=new URLSearchParams(location.search),publish=q.has('publish');let items=[],s=null,shelf=shelves.some(x=>x[0]===q.get('view'))?q.get('view'):'recent',folder=q.get('folder')||'',words=''
  $('heading').innerHTML=`<div class="mockupHead"><div><h1 class="pageHeading">My projects</h1><p id="mockupPlace">Loading your projects</p></div><div class="row"><label class="outline mockupFile"><input type="file" accept=".stak,.stakmockup">Open a project file</label><a class="primary" href="${newMockup}?start">New project</a></div></div>
  <div id="mockupShelves" hidden><div class="findTabs"><div role="group" aria-label="Which projects">${shelves.map(([id,n])=>`<button data-shelf="${id}">${n}</button>`).join('')}</div></div><label class="mockupFind"><span class="srOnly">Search your projects</span><input type="search" placeholder="Search your projects" autocomplete="off"></label></div><p id="mockupTold" role="status"></p><div class="mockupGrid" id="mockupList"></div>`
  if(publish)takeOver()
  const list=$('mockupList'),bar=$('mockupShelves'),tell=t=>{$('mockupTold').textContent=t}
  const inside={recent:p=>!away(p),all:p=>!away(p),favorites:p=>!away(p)&&p.shelf?.fav,folders:p=>!away(p)&&p.shelf?.folder,templates:p=>!away(p)&&p.shelf?.pattern,archived:p=>!p.shelf?.deleted&&p.shelf?.archived,deleted:p=>p.shelf?.deleted,reviews:()=>false}
  const told=r=>r.closed?'Closed':r.ended?'Ended':r.answer?(r.answer.kind==='yes'?'Approved by ':'Changes asked by ')+r.answer.name:r.notes?r.notes+(r.notes===1?' open note':' open notes'):'No answer yet'
  let links=[]
  const linkCards=()=>links.length?`<ul class="reviewList">${links.map(r=>`<li data-review="${r.id}"><a href="/review/${r.key}">${r.cover?`<img src="/api/review-picture?key=${r.key}&id=${r.cover}" alt="" loading="lazy">`:'<i></i>'}<span><strong>${esc(r.title)}${r.fresh?`<em>${r.fresh} new</em>`:''}</strong><small>${esc(told(r))} · ${r.pictures} ${r.pictures===1?'picture':'pictures'}</small></span></a><button class="outline" data-link="copy">Copy link</button><button class="outline" data-link="drop">Delete</button></li>`).join('')}</ul>`:`<div class="mockupEmpty"><h2>No review links yet</h2><p>Open a project and choose “Send for review” in the Publish window. Your client can put notes on the pictures and approve them, without an account.</p></div>`
  const names=()=>[...new Set(items.filter(inside.folders).map(p=>p.shelf.folder))].sort((a,b)=>a.localeCompare(b))
  const paint=()=>{
   if(!list.isConnected)return
   const word=words.trim().toLowerCase(),has=p=>!word||(p.name+' '+(p.shelf?.folder||'')).toLowerCase().includes(word);if(folder&&!names().includes(folder))folder=''
   for(const b of bar.querySelectorAll('[data-shelf]')){const on=b.dataset.shelf===shelf;b.setAttribute('aria-pressed',String(on))}
   bar.hidden=!items.length&&!links.length;const fresh=links.reduce((n,r)=>n+r.fresh,0);bar.querySelector('[data-shelf=reviews]').textContent='Reviews'+(fresh?' ('+fresh+')':'');if(shelf==='reviews'){list.innerHTML=linkCards();return}let show=items.filter(inside[shelf]).filter(has),top=''
   if(shelf==='recent'&&!word)show=show.slice(0,12);if(shelf==='all')show.sort((a,b)=>a.name.localeCompare(b.name));if(shelf==='deleted')show.sort((a,b)=>b.shelf.deleted-a.shelf.deleted)
   if(shelf==='folders'&&show.length&&!word&&!folder){list.innerHTML=names().map(n=>{const got=items.filter(p=>inside.folders(p)&&p.shelf.folder===n);return `<button class="mockupFolder" data-folder="${esc(n)}"><span>${got.slice(0,4).map(p=>`<img src="${esc(p.thumb||'/mockup-'+p.garment+'.webp')}" alt="">`).join('')}</span><strong>${esc(n)}</strong><small>${got.length} ${got.length===1?'project':'projects'}</small></button>`}).join('');return}
   if(shelf==='folders'&&folder){show=show.filter(p=>p.shelf.folder===folder);top=`<div class="mockupPath"><button class="link" data-folder="">All folders</button><h2>${esc(folder)}</h2></div>`}
   if(shelf==='deleted'&&show.length)top='<p>These projects wait here until you restore them or delete them for good. They still count toward your space.</p>'
   const [title,text]=word?['Nothing found','No project here has “'+esc(words.trim())+'” in its name.']:nothing[items.length&&['recent','all'].includes(shelf)?'':shelf]||(items.length?['No projects here','They are all in the archive or deleted.']:nothing.recent)
   list.innerHTML=top+(show.map(p=>card(p,true)).join('')||`<div class="mockupEmpty"><h2>${title}</h2><p>${text}</p>${items.length?'':`<div class="row"><a class="primary" href="${newMockup}?start">Start designing</a><a class="outline" href="/tools/design-studio">See how it works</a></div>`}</div>`)
  }
  const refresh=async()=>{const [r,q]=await Promise.all([s.allProjects(),s.reviews.list().catch(()=>({items:[]}))]);if(mine!==turn)return;items=r.items;links=q.items;paint();return r}
  const go=(to,name='')=>{shelf=to;folder=name;const a=new URLSearchParams();if(to!=='recent')a.set('view',to);if(name)a.set('folder',name);history.replaceState(history.state,'',location.pathname+(a.size?'?'+a:''));tell('');paint()}
  bar.onclick=e=>{const b=e.target.closest('[data-shelf]');if(b)go(b.dataset.shelf)}
  bar.querySelector('input').oninput=e=>{words=e.target.value;paint()}
  $('heading').querySelector('.mockupFile input').onchange=e=>{const f=e.target.files[0];if(f)create([f])}
  const change=async(p,what,text)=>{await s.shelveProject(p.id,what,p.rev);await refresh();tell(text)}
  const askFor=(title,label,value,yes,options=[])=>new Promise(done=>{let answer=null;openSheet(title,`<form class="mockupAskName"><label>${label}<input name="value" maxlength="80" value="${esc(value)}"${options.length?' list="mockupNames"':''} autocomplete="off"></label>${options.length?`<div class="row">${options.map(o=>`<button type="button" class="pick" data-pick="${esc(o)}">${esc(o)}</button>`).join('')}</div>`:''}<button class="primary">${yes}</button></form>`);const f=modal.querySelector('form'),i=f.elements.value;f.onclick=e=>{const b=e.target.closest('[data-pick]');if(b){i.value=b.dataset.pick;f.requestSubmit()}};f.onsubmit=e=>{e.preventDefault();answer=i.value.trim();modal.close()};modal.addEventListener('close',()=>done(answer),{once:true});i.focus();i.select()})
  const does={
   fav:p=>change(p,{fav:!p.shelf?.fav},p.shelf?.fav?'No longer a favorite.':'Added to your favorites.'),
   copy:async p=>{await s.copyProject(p.id);await refresh();tell('A copy of “'+p.name+'” was made.')},
   use:async p=>{location.href='/tools/design-studio/project/'+await s.copyProject(p.id,p.name)},
   publish:p=>{location.href='/tools/design-studio/project/'+p.id+'?publish'},
   async save(p){tell('Making the project file');const {packStored}=await import('/design-save.js'),f=await packStored(p.id),a=document.createElement('a');a.href=URL.createObjectURL(f.blob);a.download=(p.name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'project')+'.stak';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);tell('Project file saved. Keep it somewhere safe.'+(f.ownFonts.length?' Your own fonts are not in it, because fonts have licenses.':''))},
   async name(p){const n=await askFor('Rename the project','Name',p.name,'Save');if(!n||n===p.name)return;await s.renameProject(p.id,n);await refresh();tell('Renamed to “'+n+'”.')},
   async move(p){const n=await askFor('Move to a folder','Folder name. Leave it empty to take the project out.',p.shelf?.folder||'','Move',names().filter(x=>x!==p.shelf?.folder));if(n===null||n===(p.shelf?.folder||''))return;await change(p,{folder:n.slice(0,40)},n?'Moved to “'+n.slice(0,40)+'”.':'Taken out of the folder.')},
   pattern:p=>change(p,{pattern:!p.shelf?.pattern},p.shelf?.pattern?'No longer a template.':'“'+p.name+'” is a template now. Find it under Templates.'),
   archive:p=>change(p,{archived:Date.now()},'“'+p.name+'” is in the archive now.'),
   restore:p=>change(p,p.shelf.deleted?{deleted:0}:{archived:0},'“'+p.name+'” is back.'),
   bin:p=>change(p,{deleted:Date.now()},'“'+p.name+'” is under Deleted now. You can restore it there.'),
   async erase(p){if(!confirm('Delete “'+p.name+'” for good? Its artwork and earlier versions are deleted too. This cannot be undone.'+(p.published?.length?' Designs you published stay online.':'')))return;await s.removeProject(p.id,p.rev);await refresh();tell('“'+p.name+'” is gone.')}
  }
  list.onclick=async e=>{
   const l=e.target.closest('[data-link]');if(l){
    const r=links.find(x=>x.id===l.closest('li').dataset.review),address=s.reviews.link(r)
    if(l.dataset.link==='copy'){try{await navigator.clipboard.writeText(address);tell('Link copied.')}catch{prompt('Copy this link',address)}return}
    if(!confirm('Delete “'+r.title+'”? The link stops working, and its pictures and notes are deleted. Your project stays.'))return;try{await s.reviews.remove(r.id);await refresh();tell('The review link is gone.')}catch(err){tell(err.message)}return
   }
   const f=e.target.closest('[data-folder]');if(f)return go('folders',f.dataset.folder)
   const b=e.target.closest('[data-act]');if(!b)return
   const p=items.find(x=>x.id===b.closest('article').dataset.id);b.closest('details')?.removeAttribute('open');b.disabled=true
   try{await does[b.dataset.act](p)}catch(err){console.warn(err);tell(err.message||'That did not work. Try again.')}
   b.disabled=false;if(!b.isConnected)list.querySelector(`[data-id="${p.id}"] ${b.dataset.act==='fav'?'.cardStar':'summary'}`)?.focus()
  }
  // One menu at a time. A click beside it or Escape closes it.
  const shut=e=>{if(!list.isConnected)return ['click','keydown'].forEach(k=>document.removeEventListener(k,shut));if(e.type==='keydown'&&e.key!=='Escape')return;for(const d of list.querySelectorAll('details[open]'))if(e.type==='keydown'||!d.contains(e.target)){d.open=false;if(e.type==='keydown')d.querySelector('summary').focus()}}
  document.addEventListener('click',shut);document.addEventListener('keydown',shut)
  try{
   s=await load();const r=await refresh();if(!r)return
   $('mockupPlace').innerHTML=r.login?'Projects are saved to your account. Only you can see them.':items.length?'These projects are stored in this browser only. <button class="link" id="mockupLogin">Log in to keep them safe</button>':''
   if($('mockupLogin')){$('mockupLogin').hidden=!account.enabled;$('mockupLogin').onclick=()=>openAccount()}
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
 async function create(files=[],title='',garment='',model='',intent='',purpose=''){
  if(files.length){const s=await load();await s.local.put('handoff','artwork',{files,title,at:Date.now()})}
  location.href=newMockup+'?'+new URLSearchParams({...(files.length&&{from:'artwork'}),...(garment&&{garment}),...(model&&{model}),...(intent&&{intent}),...(purpose&&{purpose})})
 }
 const studioHTML=()=>`<section id="studioMockups"><div class="row split"><h2>Design Studio projects</h2><div class="row"><a class="outline" href="${prototypeMode?'#mockup-studio':'/tools/design-studio'}">About the studio</a><a class="primary" href="${newMockup}?start">New project</a></div></div><div class="mockupGrid"><p>Draw a graphic, see it on a 3D T-shirt, hoodie, cap or tote bag, then publish the pictures here.</p></div></section>`
 async function studio(){
  const host=$('studioMockups')?.querySelector('.mockupGrid');if(!host||prototypeMode)return
  try{const items=(await (await load()).allProjects()).items.filter(p=>!away(p));if(!items.length||!host.isConnected)return;host.innerHTML=items.slice(0,4).map(p=>card(p)).join('');if(items.length>4)host.insertAdjacentHTML('afterend','<a href="/tools/design-studio/projects">See all '+items.length+' projects</a>')}catch{}
 }
 // Clears this browser's copies when somebody logs out or deletes the account.
 const forget=everything=>prototypeMode?Promise.resolve():load().then(s=>s.forget(everything)).catch(()=>{})
 // For the campaign form: own projects to choose from, and the photos that came back from one.
 const recentProjects=async()=>(await (await load()).allProjects()).items.filter(p=>!away(p)).slice(0,12)
 async function taken(name){
  const {local}=await load(),wait=await local.get('handoff',name)
  if(!wait||Date.now()-wait.at>864e5)return []
  await local.drop('handoff',name)
  return wait.files
 }
 return {forget,home,intro,photoshoot,projects,leave,create,studioHTML,studio,recentProjects,taken}
})()
