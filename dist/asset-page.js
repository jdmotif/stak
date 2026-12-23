function assetKey(x){return x.id||x.file.split('.')[0]}
function assetHref(x){return (typeof prototypeMode!=='undefined'&&prototypeMode?'#asset/':'/assets/')+assetKey(x)}
function productHTML(item,items,escape,preview=false,confirming=false){
 const x=item
 const price=x.cents?'$'+(x.cents/100).toFixed(2)+' USD':'Free'
 const image=r=>r.file?'/'+r.file:preview?assetURL(r,true):'/api/market?id='+r.id+'&preview=1'
 const original=x.file?'/'+x.file:preview?assetURL(x):'/api/market?id='+x.id
 const creator=x.creator||'STAK'
 const profile=x.file?(preview?'#about':'/about'):(preview?'#artist/':'/designers/')+x.artist
 const accessible=x.mine||x.owned||!x.cents
 const details=[['File format',x.format],[x.size?'Dimensions':'File size',x.size?x.size+' px':x.bytes<1e6?Math.max(1,Math.round(x.bytes/1000))+' KB':(x.bytes/1e6).toFixed(1)+' MB'],['Category',x.group],['License',x.license||'Not specified']]
 const score=r=>Number(r.group===x.group)*4+Number(x.artist&&x.artist===r.artist||false)*2+Number(r.format===x.format)
 const more=items.filter(r=>r!==x&&r.active!==false).sort((a,b)=>score(b)-score(a)).slice(0,3)
 return `<div class="listingNav row"><a class="row" id="closeSale" href="${preview?'#assets':'/assets'}">← All assets</a>
 ${(!preview||x.file||x.id==='speed')&&x.active!==false?'<button class="outline" id="copyAsset">Copy link ↗</button>':''}</div>
 <section class="listing product">
 <button class="assetArt assetZoom" data-preview="${x.file||''}" aria-label="Enlarge preview"><img fetchpriority="high" src="${image(x)}" alt="${escape(x.name)} by ${escape(creator)}"><span>${x.format}</span><b>↗ Full preview</b></button>
 <div class="summary saleDetails">
 <small>${escape(x.group)} / Digital asset</small>
 <h1>${escape(x.name)}</h1><div id="rating"></div>
 <a class="maker row" href="${profile}"><b>${escape(creator[0])}</b><div>Created by<strong>${escape(creator)} ↗</strong></div></a>
 <div class="priceLine row"><b>${price}</b>${x.owned?'Demo purchase complete':x.mine?(x.hidden?'Hidden by STAK':x.paused?'Premium paused':x.active?'Published':'Unlisted'):x.cents?'Demo checkout':'Instant download'}</div>
 ${accessible?`<a class="primary row" href="${original}" download="${x.file||'STAK-'+x.id+'.'+x.format.toLowerCase()}">↓ Download ${x.format}</a>`:`<button id="buyAsset" class="primary">${confirming?'Confirm demo purchase':'Demo checkout →'}</button>`}
 ${x.cents&&!accessible?'<p class="demoNote">'+(confirming?'Confirm to unlock the original in My purchases. You pay $0.':'Simulation only. No charges or payouts.')+'</p>':''}
 ${x.mine&&!x.hidden?`<button id="toggleSale" class="outline">${x.paused?'Restore Premium':x.active?'Unlist':'Relist'}</button>`:''}
 <p role="alert"></p>
 <dl>${details.map(([label,value])=>`<div><dt>${label}</dt><dd>${escape(value)}</dd></div>`).join('')}</dl>
 ${x.designId&&x.group==='Graphics'?`<a class="outline row" href="${preview?'#design/':'/designs/'}${escape(x.designId)}">View original design ↗</a>`:''}
 <h3>About this asset</h3><p class="bio">${escape(x.description)}</p>
 </div></section>
 <h2>More assets</h2><div class="assetMore">${more.map(r=>`<a href="${assetHref(r)}"><div class="assetArt" data-preview="${r.file||''}"><img loading="lazy" src="${image(r)}" alt="${escape(r.name)}"><span>${r.format}</span></div><strong>${escape(r.name)}</strong><p>${escape(r.group)} · ${r.cents?'$'+(r.cents/100).toFixed(2):'Free'}</p></a>`).join('')}</div>`
}
async function showProduct(id){
 const root=$('heading'),key='asset/'+id
 if(!root.querySelector('.product')||root.dataset.currentProduct)root.innerHTML='<p>Loading asset…</p>'
 root.dataset.currentProduct=id
 let rows=[]
 try{rows=await marketRequest()}catch{if(routeKey()===key&&!resources.some(x=>assetKey(x)===id)){root.innerHTML='<p>Could not load this asset. Please refresh.</p>';return}}
 function paint(confirming=false){
  if(routeKey()!==key)return
  const items=[...rows,...resources]
  const x=items.find(r=>assetKey(r)===id)
  if(!x){root.innerHTML='<h1 class="pageHeading">Asset unavailable</h1><a href="'+(prototypeMode?'#assets':'/assets')+'">Browse assets →</a>';return}
  root.innerHTML=productHTML(x,items,esc,prototypeMode,confirming)
  mountRating('asset',id,x.mine)
  if(!x.file&&!x.mine)addReport(root.querySelector('.saleDetails'),'asset',id,x.name)
  if(!prototypeMode)updatePage(x)
  else document.title=x.name+' | STAK Assets'
  if($('copyAsset'))$('copyAsset').onclick=async()=>{
   try{await navigator.clipboard.writeText(location.href);$('copyAsset').textContent='Copied'}
   catch{prompt('Asset link',location.href)}
  }
  root.querySelector('.assetZoom').onclick=()=>{
   modal.innerHTML='<div class="assetPreview"><button class="outline">Close</button></div>'
   modal.querySelector('div').prepend(root.querySelector('.assetZoom img').cloneNode())
   modal.querySelector('button').onclick=()=>modal.close()
   modal.showModal()
  }
  async function act(action,button){
   button.disabled=true
   try{rows=await marketRequest(action,id);paint()}
   catch(err){if(routeKey()===key)root.querySelector('[role=alert]').textContent=err.message;button.disabled=false}
  }
  if($('buyAsset'))$('buyAsset').onclick=e=>confirming?act('checkout',e.currentTarget):paint(true)
  if($('toggleSale'))$('toggleSale').onclick=e=>x.paused||requiresPremium(x)&&!x.active&&!premiumActive()?openPlan(()=>showProduct(id)):act('toggle',e.currentTarget)
 }
 paint()
}
globalThis.assetPages={productHTML,assetKey}
