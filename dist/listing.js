let listingOpen=false,returnY=0
history.scrollRestoration='manual'
function listing(id,all){
 observer.disconnect()
 const d=all.find(x=>x.id===id)
 const back=`<a id="close" class="row" href="${esc(previous)}">${icon('M19 12H5M11 6L5 12L11 18')} Back to ${({'#studio':'studio','#saved':'saved designs','#following':'following','#studio/requests':'studio'})[previous]||(previous.startsWith('#designers')&&'designers')||(previous.startsWith('#board/')&&'moodboard')||'gallery'}</a>`
 if(!d){
  $('heading').innerHTML=back+'<h2>Design unavailable</h2>'
  return
 }
 document.title=d.title+' by '+d.name+' — STAK'
 const related=all.filter(x=>x.id!==id)
 const relevance=x=>4*(x.artist===d.artist)+2*(x.category===d.category)+(x.style===d.style)
 related.sort((a,b)=>relevance(b)-relevance(a))
 const facts=[['Garment',d.category],['Aesthetic',d.style],['Collection',d.collection],['Based in',d.city||d.country]]
 const photos=designPhotos(d)
 $('heading').innerHTML=`
 <div class="listingNav row">${back}<div class="row">
 ${!prototypeMode||d.id.length<3?'<button id="copyDesign" class="outline">Copy link</button>':''}</div></div>
 <section class="listing">
 <div class="artwork">${models[id]&&!d.watermark?modelControls():''}${photoGallery(d,photos)}
 ${d.demo?'':`<p class="rights"><strong>${esc(rightsNotice(d))}</strong> Ask the designer before you use this design.${assetsOpen?' Files shared for free have their own license.':''}</p>`}</div>
 <div class="summary">
 <small>${icon(garments[categories.indexOf(d.category)])} ${esc(d.category)}</small>
 <h1>${esc(d.title)}</h1>
 ${d.hidden?'<p class="hiddenNote">The STAK team hid this design. Only you can see it.</p>':''}
 ${d.description?`<p class="bio">${esc(d.description)}</p>`:''}
 <div id="rating"></div>
 <a class="maker row" href="#artist/${d.artist}">${portrait(d)}<div>Designed by<strong>${esc(d.name)}${d.verified?' ✓':''}</strong>${hireStatus(d)}</div></a>
 <div id="designOffers"></div>
 ${socialBar(d)}
 <dl>${facts.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 <a class="outline row" href="#artist/${d.artist}">View portfolio ${icon('M5 12H19M13 6L19 12L13 18')}</a>
 ${d.link?`<a class="outline row" data-out="${d.artist}" href="${esc(d.link)}" target="_blank" rel="noopener noreferrer">Visit store ↗</a>`:''}
 ${socialLinks(d)}
 ${d.bio?`<h3>About ${esc(d.name)}</h3><p class="bio">${esc(d.bio)}</p>`:''}
 ${d.mine?`<div class="protect"><label class="row"><input type="checkbox" id="watermark" ${d.watermark?'checked':''} ${online?'':'disabled'}>Watermark on my pictures</label><p>Repeats your name across the pictures for everyone. Your originals stay unchanged.</p></div>`:''}
 ${d.mine?'<button id="remove" class="outline">Remove design</button>':''}
 <p role="alert" id="listingError"></p>
 </div></section>
 ${discussionShell()}
 <h2>More to explore</h2>
 <div class="related">${related.slice(0,4).map(x=>`<article data-post="${x.id}">${coverLink(x)}<strong><a href="#design/${x.id}">${esc(x.title)}</a></strong>${by(x)}</article>`).join('')}</div>`
 designOffers(d)
 if(!d.mine&&!d.demo)addReport(document.querySelector('.listing .summary'),'design',id,d.title)
 mountRating('design',d.id,d.mine)
 if($('copyDesign'))$('copyDesign').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('copyDesign').textContent='Copied'}
  catch{prompt('Design link',location.href)}
 }
 if($('remove'))$('remove').onclick=async()=>{
  if(confirm('Remove this design permanently?'))try{await api('DELETE',{id});location.replace(previous)}
  catch(e){$('listingError').textContent=e.message}
 }
 mountGallery(d,photos)
 if(models[id]&&!d.watermark)mountModel(d)
 mountWatermark(d)
 mountSocial(d)
 mountDiscussion(d)
 document.querySelectorAll('.related article').forEach(el=>observer.observe(el))
}

function modelControls(){
 return `<div class="modelSwitch" role="group" aria-label="Product view">
 <button aria-pressed="true" id="stillView">Photo</button>
 <button aria-pressed="false" id="spinView">360° view</button>
 <span role="status" id="modelStatus"></span></div>
 <div id="inspect" hidden>
 <div id="turntable" role="img"></div>
 <div class="turnButtons">
 <button data-turn="-1" aria-label="Rotate left">←</button>
 <button data-turn="0">Reset view</button>
 <button data-turn="1" aria-label="Rotate right">→</button>
 </div></div>`
}
function mountModel(d){
 const still=$('stillView'),spin=$('spinView'),host=$('turntable'),panel=$('inspect')
 const status=$('modelStatus'),photos=document.querySelector('.artwork .photos')
 host.setAttribute('aria-label',d.title+' by '+d.name+', interactive 3D model')
 let stage
 function select(active){
  panel.hidden=!active
  photos.hidden=active
  still.setAttribute('aria-pressed',String(!active))
  spin.setAttribute('aria-pressed',String(active))
  status.textContent=active?'Drag to rotate':''
 }
 still.onclick=()=>select(false)
 spin.onclick=async()=>{
  if(!panel.hidden)return
  if(host.querySelector('canvas')&&host.classList.contains('live'))return select(true)
  spin.disabled=true
  status.textContent='Loading model…'
  try{
   // Keep the home carousel intact while inspecting the listing.
   stage=await import('./stage.js?inspect')
   if(!host.isConnected)return
   if(!await stage.show(host,{model:models[d.id],image:coverImage(d).src,inspect:true}))throw Error()
   select(true)
   host.querySelector('canvas').addEventListener('webglcontextlost',()=>{
    select(false)
    status.textContent='3D unavailable'
   },{once:true})
  }catch{status.textContent='3D unavailable · Photo shown'}
  finally{spin.disabled=false}
 }
 panel.querySelectorAll('button').forEach(button=>button.onclick=()=>stage.turn(host,Number(button.dataset.turn)))
}
