let assetSection='browse'
const demoFiles=new Map([['speed',{preview:'/speed-mark.svg',file:'/speed-mark.svg'}]])
const testShop=marketStore([
 {id:'speed',name:'Speed Mark',format:'SVG',bytes:660,artist:'1',active:true,group:'Graphics',license:'Commercial use',cents:1200,description:'Editable orbit and lightning artwork for racing-inspired prints. Sample listing for demo checkout.',seller:'sample',orders:[]}],()=>{})
const usd=cents=>cents?'$'+(cents/100).toFixed(2):'Free'
function assetURL(x,preview=false){
 if(prototypeMode)return demoFiles.get(x.id)[preview?'preview':'file']
 return '/api/market?id='+x.id+(preview?'&preview=1':'')
}
async function marketRequest(action='browse',id,form){
 if(prototypeMode){
  const ctx={actor:designerView?'label':'visitor',designer:me,people:[demoProfile,{artist:'1',name:'Sora Ink'}],isPremium:actor=>actor==='sample'||premiumActive(),action,id}
  if(form){
   const fields=listingFields(form),key=crypto.randomUUID()
   const image=await createImageBitmap(form.get('preview'))
   image.close()
   ctx.upload={...fields,id:key}
   demoFiles.set(key,{preview:URL.createObjectURL(form.get('preview')),file:URL.createObjectURL(form.get('original'))})
  }
  return testShop(ctx)
 }
 const request=form?{method:'POST',body:form}:action==='browse'?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,id})}
 const response=await fetch('/api/market',request)
 if(!response.ok)throw Error(await response.text())
 return response.json()
}
function saleCards(rows){
 return rows.map(x=>`<article>
 <a href="${assetHref(x)}" class="assetArt" data-sale="${x.id}" aria-label="Preview ${esc(x.name)}"><img src="${assetURL(x,true)}" alt="${esc(x.name)}" loading="lazy"><span>${x.format}</span></a>
 <div class="row"><div><a href="${assetHref(x)}" class="assetName" data-sale="${x.id}">${esc(x.name)}</a>
 <p>${esc(x.group)} · <a href="${prototypeMode?'#artist/':'/designers/'}${x.artist}">${esc(x.creator)}</a></p></div>
 <a href="${assetHref(x)}" class="assetPrice" data-sale="${x.id}">${x.owned?'Owned':usd(x.cents)}</a></div>
 ${x.mine?`<p>${x.hidden?'Hidden by STAK':x.paused?'Premium paused':x.active?'Published':'Unlisted'} · ${x.sales} demo order${x.sales===1?"":"s"} · ${x.sales*x.cents?usd(x.sales*x.cents):'$0'} simulated</p>`:''}</article>`).join('')
}
function sellAsset(design=null){
 if(prototypeMode&&!designerView){changeView(true);showAssets()}
 if(!me){
  modal.innerHTML='<h2>Create a designer profile</h2><p>Your label and profile will appear on your asset listings.</p><div class="row"><button id="createSeller" class="primary">Create profile</button><button class="outline" id="cancelSale">Cancel</button></div>'
  $('createSeller').onclick=()=>{modal.close();editProfile(()=>sellAsset())}
  $('cancelSale').onclick=()=>modal.close()
  modal.showModal()
  return
 }
 modal.innerHTML=`<small>STAK Assets · ${esc(me.name)}</small><h2>Sell an asset</h2>
 <form id="assetForm">
 <label>Listing title<input required name="name" maxlength="70" placeholder="Vintage wash texture pack"></label>
 <div class="saleFields"><label>Category<select name="group">${assetGroups.map(g=>'<option>'+g+'</option>').join('')}</select></label>
 <label>Price in USD · 0 for free<input required type="number" name="price" min="0" max="9999.99" step="0.01" placeholder="12.00"></label></div>
 <label>Portfolio design (optional)<select name="designId"><option value="">Standalone asset</option>${(prototypeMode&&me?storeWorks(me):posts.filter(d=>d.mine)).map(d=>`<option value="${d.id}">${esc(d.title)}</option>`).join('')}</select></label>
 <div id="premiumGate"><p>Premium is required for paid apparel graphics. Other asset sales are included in Free.</p><button class="outline" type="button" id="upgradeListing">Upgrade · $9.99 USD</button></div>
 <label>License<select name="license">${assetLicenses.map(l=>'<option>'+l+'</option>').join('')}</select></label>
 <label>Description and usage terms<textarea required name="description" rows="3" maxlength="700" placeholder="What’s included, required software and how buyers can use it"></textarea></label>
 <label>Public preview · PNG, JPG or WebP up to 5 MB<input required name="preview" type="file" accept="image/png,image/jpeg,image/webp"></label>
 <label>Original file · up to ${maxOriginalBytes/1e6} MB<input required name="original" type="file" accept=".png,.jpg,.jpeg,.svg,.psd,.ai,.eps,.zip,.pdf,.webp"></label>
 <p>PNG, JPG, SVG, PSD, AI, EPS, ZIP, PDF or WebP. Use a separate preview for paid work.</p>
 <label class="row consent"><input required type="checkbox" name="consent">I can distribute this file and understand that demo buyers can download it without paying. No money changes hands.</label>
 <p role="alert"></p><div class="row"><button class="primary">Publish demo listing</button><button class="outline" type="button" id="cancelSale">Cancel</button></div></form>`
 modal.showModal()
 modal.scrollTop=0
 const fields=$('assetForm').elements
 if(design){
  fields.designId.value=design.id
  fields.name.value=(design.title+' · Artwork').slice(0,70)
  fields.group.value='Graphics'
  fields.license.value='Commercial use'
  fields.price.min='0.01'
  fields.price.parentElement.firstChild.textContent='License price in USD'
  fields.description.value=design.description||''
 }
 function checkPlan(){
  const blocked=requiresPremium({cents:Number(fields.price.value)*100,group:fields.group.value,designId:fields.designId.value})&&!premiumActive()
  $('premiumGate').hidden=!blocked
  $('assetForm').querySelector('button.primary').disabled=blocked
 }
 $('assetForm').oninput=checkPlan
 $('upgradeListing').onclick=()=>openPlan(checkPlan)
 checkPlan()
 $('cancelSale').onclick=()=>modal.close()
 $('assetForm').onsubmit=async e=>{
  e.preventDefault()
  const form=e.target,submit=form.querySelector('button.primary'),error=form.querySelector('[role=alert]')
  submit.disabled=true
  error.textContent=''
  try{
   const data=new FormData(form)
   listingFields(data)
   submit.textContent='Uploading…'
   await marketRequest('publish',null,data)
   modal.close();assetSection='selling';assetFilters=null
   if(routeKey()!=='assets'){render();document.querySelector('[data-shop=files]')?.click();return}
   showAssets()
   $('marketNotice').scrollIntoView({block:'center'})
  }catch(err){error.textContent=err.message}finally{submit.disabled=false;submit.textContent='Publish demo listing'}
 }
}
