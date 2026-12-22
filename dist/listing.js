let listingOpen=false,returnY=0
history.scrollRestoration='manual'
function listing(id,all){
 observer.disconnect()
 const d=all.find(x=>x.id===id)
 const back=`<a id="close" class="row" href="${esc(previous)}">${icon('M19 12H5M11 6L5 12L11 18')} Back to ${({'#studio':'studio','#saved':'saved designs','#following':'following'})[previous]||'gallery'}</a>`
 if(!d){
  $('heading').innerHTML=back+'<h2>Design unavailable</h2>'
  return
 }
 document.title=d.title+' by '+d.name+' — STAK'
 const related=all.filter(x=>x.id!==id)
 const relevance=x=>4*(x.artist===d.artist)+2*(x.category===d.category)+(x.style===d.style)
 related.sort((a,b)=>relevance(b)-relevance(a))
 const facts=[['Garment',d.category],['Aesthetic',d.style],['Collection',d.collection],['Based in',d.city||d.country]]
 const zoomIcon=icon('M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15')
 const campaign=d.id==='4'||d.id==='0'
 const campaignPhotos=d.id==='4'?['/race-day.webp','/afterburn.webp',d.image]:['/void-editorial.webp',d.image,d.image]
 const views=campaign?['On body','Full tee','Print detail']:['Full design','Upper detail','Lower detail']
 const photo=i=>`<img class="${campaign?'campaignPhoto '+(d.id==='0'?'voidShot-':'shot-')+i:'detail-'+i}" src="${campaign?campaignPhotos[i]:d.image}" alt="${esc(d.title)} · ${views[i]}">`
 $('heading').innerHTML=`
 <div class="listingNav row">${back}<div class="row">
 ${!prototypeMode||d.id.length<3?'<button id="copyDesign" class="outline">Copy link</button>':''}
 ${saveButton(d,true)}</div></div>
 <section class="listing">
 <div class="photos">${views.map((v,i)=>`<button data-photo="${i}" aria-label="Enlarge ${v}">${photo(i)}<span>${i? v:zoomIcon}</span></button>`).join('')}</div>
 <div class="summary">
 <small>${icon(garments[categories.indexOf(d.category)])} ${esc(d.category)}</small>
 <h1>${esc(d.title)}</h1>
 ${d.description?`<p class="bio">${esc(d.description)}</p>`:''}
 <div id="rating"></div>
 <a class="maker row" href="#artist/${d.artist}"><b>${esc(d.name[0])}</b><div>Designed by<strong>${esc(d.name)}${d.verified?' ✓':''}</strong></div></a>
 <dl>${facts.filter(([,v])=>v).map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
 ${d.available?'<p class="availability">Open for commissions</p>':''}
 <a class="orange row" href="#artist/${d.artist}">View designer ${icon('M5 12H19M13 6L19 12L13 18')}</a>
 ${d.link?`<a class="outline row" data-out="${d.artist}" href="${esc(d.link)}" target="_blank" rel="noopener noreferrer">Visit store ↗</a>`:''}
 <div id="designOffers"></div>
 ${socialLinks(d)}
 ${d.bio?`<h3>About ${esc(d.name)}</h3><p class="bio">${esc(d.bio)}</p>`:''}
 ${d.mine?'<button id="remove" class="outline">Remove design</button>':''}
 <p role="alert" id="listingError"></p>
 </div></section>
 
 <h2>More to explore</h2>
 <div class="related">${related.slice(0,4).map(x=>`<article data-post="${x.id}"><a href="#design/${x.id}"><span class="cover"><img src="${x.image}" alt="${esc(x.title)}"></span><strong>${esc(x.title)}</strong></a>${by(x)}</article>`).join('')}</div>`
 designOffers(d)
 mountRating('design',d.id,d.mine)
 if($('copyDesign'))$('copyDesign').onclick=async()=>{
  try{await navigator.clipboard.writeText(location.href);$('copyDesign').textContent='Copied'}
  catch{prompt('Design link',location.href)}
 }
 if($('remove'))$('remove').onclick=async()=>{
  if(confirm('Remove this design permanently?'))try{await api('DELETE',{id});location.replace(previous)}
  catch(e){$('listingError').textContent=e.message}
 }
 function enlarge(i){
  modal.innerHTML=`<div class="viewer"><div class="frame">${photo(i)}</div><div class="row"><button id="prev" class="outline" aria-label="Previous view">←</button><span>${views[i]}</span><button id="next" class="outline" aria-label="Next view">→</button><button id="dismiss" class="outline">Close</button></div></div>`
  $('prev').onclick=()=>enlarge((i+2)%3)
  $('next').onclick=()=>enlarge((i+1)%3)
  $('dismiss').onclick=()=>modal.close()
  if(!modal.open)modal.showModal()
  $('dismiss').focus()
 }
 document.querySelectorAll('[data-photo]').forEach(b=>b.onclick=()=>enlarge(Number(b.dataset.photo)))
 document.querySelectorAll('.related article').forEach(el=>observer.observe(el))
}
