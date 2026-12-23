const resources=[
 ['washed-tee.png','Washed Black Tee','Mockups','887 × 887','Place your graphic on a new layer over the chest. This AI-generated blank is a flat PNG.'],
 ['halftone.png','Wave Halftone','Textures','2048 × 1536','Black dots on a transparent background. Layer over an illustration or use as a mask for a screen-print effect.'],
 ['orbit-stars.svg','Orbital Starburst','Graphics','1200 × 900','Edit the paths, rings and center color in a vector editor. The ivory preview background is transparent in the download.'],
 ['tee-placement.svg','Front Print Guide','Templates','1200 × 900','Use the dashed guides to line up your print on a flat tee. Confirm final measurements with your printer.'],
 ['grey-hoodie.png','Heather Grey Hoodie','Mockups','887 × 887','An AI-generated pullover blank. Add artwork above the pocket in your image editor. Flat PNG.'],
 ['night-shift.svg','Night Shift Palette','Palettes','1200 × 900','Six editable swatches with hex values, from faded charcoal to signal orange.']
].map(([file,name,group,size,description])=>({file,name,group,size,description,license:'Sample file · Usage rights not provided',format:file.split('.')[1].toUpperCase()}))
const assetArrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>'
function assetCards(items){
 return items.map(x=>`<article>
 <a href="/assets/${x.file.split('.')[0]}" class="assetArt" data-preview="${x.file}" aria-label="Preview ${x.name}"><img src="/${x.file}" alt="${x.name}" loading="lazy"><span>${x.format}</span></a>
 <div class="row"><div><a href="/assets/${x.file.split('.')[0]}" class="assetName" data-preview="${x.file}">${x.name}</a><p>${x.group} · ${x.size} px</p></div>
 <a class="assetDownload" aria-label="Download ${x.name}" href="/${x.file}" download>${assetArrow}</a></div></article>`).join('')
}
function assetsHTML(){
 return `<section class="library">
 <div class="assetHero"><small>Designer marketplace</small><h1>STAK <span>Assets</span></h1>
 <p>Find original files from independent designers or sell your own mockups, graphics and templates.</p><button id="sellAsset" class="primary">＋ Sell an asset</button></div>
 <div class="marketTabs row"><button data-section="browse">Marketplace</button><button data-section="owned">My purchases</button><button data-section="selling">My listings</button></div><p id="marketNotice" role="status">Demo checkout · USD · No real charges or payouts</p><div class="assetTools row"><div class="modes row">${['All',...new Set(resources.map(x=>x.group))].map(group=>`<button data-group="${group}" aria-pressed="${group==='All'}">${group}</button>`).join('')}</div>
 <input id="assetSearch" type="search" aria-label="Search assets" placeholder="Search assets…">
 <select aria-label="File format" id="assetFormat"><option value="">All formats</option><option>SVG</option><option>PNG</option><option>JPG</option><option>PSD</option><option>AI</option><option>EPS</option><option>PDF</option><option>ZIP</option><option>WEBP</option></select><select id="priceFilter" aria-label="Price"><option value="">All prices</option><option>Free</option><option>Paid</option></select></div>
 <p id="assetTotal" role="status">${resources.length} assets</p>
 <div id="assetGrid">${assetCards(resources)}</div></section>`
}
let assetFilters=null
function showAssets(){
 const root=$('heading')
 root.innerHTML=assetsHTML()
 const library=root.querySelector('.library'),search=$('assetSearch'),format=$('assetFormat'),price=$('priceFilter')
 let group='All',rows=[]
 if(assetFilters&&assetFilters.section===assetSection){
  group=assetFilters.group;search.value=assetFilters.search;format.value=assetFilters.format;price.value=assetFilters.price
 }
 function filterAssets(){
  if(!library.isConnected)return
  assetFilters={section:assetSection,group,search:search.value,format:format.value,price:price.value}
  const query=search.value.toLowerCase().trim()
  const matches=x=>(group==='All'||group===x.group)&&(!format.value||format.value===x.format)&&(!price.value||price.value===(x.cents?'Paid':'Free'))&&[x.name,x.group,x.format,x.description,x.creator].join(' ').toLowerCase().includes(query)
  const originals=assetSection==='browse'?resources.filter(matches):[]
  const sales=rows.filter(x=>matches(x)&&(assetSection==='browse'?x.active:assetSection==='owned'?x.owned:x.mine))
  library.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.group===group))
  library.querySelectorAll('[data-section]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.section===assetSection))
  const count=originals.length+sales.length
  $('assetTotal').textContent=count+' asset'+(count===1?'':'s')
  const empty=group!=='All'||query||price.value||format.value?'<button class="outline" id="resetAssets">No matches · Reset filters</button>':assetSection==='owned'?'<p>Complete a demo checkout to collect your downloads here.</p>':'<p>Use Sell an asset to publish your first listing.</p>'
  $('assetGrid').innerHTML=count?saleCards(sales)+assetCards(originals):empty
  if(prototypeMode)library.querySelectorAll('a[data-preview]').forEach(a=>a.href='#asset/'+a.dataset.preview.split('.')[0])
 }
 function reset(){group='All';search.value=format.value=price.value='';filterAssets()}
 search.oninput=format.onchange=price.onchange=filterAssets
 library.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.id==='sellAsset')return sellAsset()
  if(b.dataset.section){assetSection=b.dataset.section;return reset()}
  if(b.id==='resetAssets')return reset()
  if(b.dataset.group){group=b.dataset.group;filterAssets();return}

 }
 filterAssets()
 marketRequest().then(data=>{rows=data;filterAssets()}).catch(()=>{if(library.isConnected)$('marketNotice').textContent='Designer listings unavailable. Try refreshing.'})
}
globalThis.assetLibrary={resources,assetsHTML}
