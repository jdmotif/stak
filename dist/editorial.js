// Show an equal number of slots per label. Rotate ties once a week.
function labelsToWatch(all){
 const week=Math.floor(Date.now()/604800000)
 const labels=new Map()
 for(const d of all){
  if(!labels.has(d.artist))labels.set(d.artist,{work:[],views:0})
  const label=labels.get(d.artist)
  label.work.push(d)
  label.views+=d.reach||0
 }
 const entries=[...labels.values()]
 const offset=week%entries.length
 const picks=entries.slice(offset).concat(entries.slice(0,offset))
  .sort((a,b)=>Number(!!a.work[0].demo)-Number(!!b.work[0].demo)||a.views-b.views)
  .slice(0,3)
 if(!picks.length)return ''
 return `<section class="labelEdit homeEdit" aria-label="Labels to watch">
 <div class="editTitle"><h2>Labels to watch</h2><a href="#designers">All designers ↗</a></div>
 <div class="labelList">${picks.map(({work})=>{
  const d=work[0]
  const pieces=work.slice(0,2)
  return `<a href="#artist/${d.artist}" class="labelPick">
  <div class="pickImages">${pieces.map(w=>{
   const {src,kind}=coverImage(w)
   return '<img loading="lazy" class="'+kind+'" src="'+esc(src)+'" alt="'+esc(w.title)+'">'
  }).join('')}</div>
  <div><strong>${esc(d.name)}</strong><span>${esc(d.city||d.country||d.style||'Independent designer')}</span><span class="hireLine">${hireStatus(d)}</span></div>
  <b aria-hidden="true">↗</b></a>`
 }).join('')}</div>
 <button id="openPicks">Explore Underground Picks ↓</button></section>`
}
function assetEdit(){
 const selected=resources.filter(x=>['washed-tee.png','halftone.png','orbit-stars.svg'].includes(x.file))
 return `<section class="homeEdit assetEdit" aria-label="Featured design files">
 <div class="editTitle"><h2>STAK Assets</h2><a href="#assets">Browse all assets ↗</a></div>
 <div class="fileList">${selected.map(x=>`<a href="${assetHref(x)}"><img loading="lazy" src="/${x.file}" alt=""><div><span>${x.group} / ${x.format}</span><strong>${esc(x.name)}</strong></div></a>`).join('')}</div>
 </section>`
}
function homepageEdits(cards,all,layout){
 // Complete each group before inserting a full-width feature.
 const groups=assetsOpen?[cards.slice(0,8),cards.slice(8,16),cards.slice(16)]:[cards.slice(0,8),cards.slice(8)]
 for(const group of groups)layout(group)
 const at=(index,html)=>cards[Math.min(index,cards.length)-1]?.insertAdjacentHTML('afterend',html)
 if(assetsOpen)at(16,assetEdit())
 at(8,labelsToWatch(all))
 const picks=$('openPicks')
 if(picks)picks.onclick=()=>{
  $('sort').selectedIndex=4
  render()
  document.querySelector('.modes [aria-pressed=true]')?.focus({preventScroll:true})
  siteDepth.go($('browse'))
 }
 const shelf=$('grid').querySelector('.assetEdit')
 if(!shelf)return
 marketRequest().then(rows=>{
  if(!shelf.isConnected)return
  const offers=rows.filter(x=>x.designId&&x.active&&x.group==='Graphics'&&all.some(d=>d.artist===x.artist&&d.id===x.designId))
  if(!offers.length)return
  const x=offers[0]
  shelf.insertAdjacentHTML('afterbegin',`<a class="licensingPick" href="${assetHref(x)}">
   <img loading="lazy" src="${esc(assetURL(x,true))}" alt="">
   <div><small>Free artwork / ${esc(x.format)}</small>
   <h2>${esc(x.name)}</h2><p>${esc(x.creator)} · ${esc(x.license)}</p></div>
   <span>Download free ↗</span></a>`)
 }).catch(()=>{}) // A marketplace outage must not block browsing designs.
}
