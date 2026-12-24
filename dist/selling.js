let assetSection='browse'
const demoFiles=new Map([['speed',{preview:'/speed-mark.svg',file:'/speed-mark.svg'}]])
const testShop=marketStore([
 {id:'speed',name:'Speed Mark',format:'SVG',bytes:660,artist:'1',active:true,group:'Graphics',license:'Commercial use',cents:0,description:'Editable orbit and lightning artwork for racing-inspired prints.',seller:'sample',orders:[]}],()=>{})
function assetURL(x,preview=false){
 if(prototypeMode)return demoFiles.get(x.id)[preview?'preview':'file']
 return '/api/market?id='+x.id+(preview?'&preview=1':'')
}
async function marketRequest(action='browse',id,form){
 if(prototypeMode){
  const ctx={actor:designerView?'label':'visitor',designer:me,people:[demoProfile,{artist:'1',name:'Sora Ink'}],action,id}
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
 <p>${esc(x.group)} · <a href="${prototypeMode?'#artist/'+x.artist:publicPath('artist/'+x.artist)}">${esc(x.creator)}</a></p></div>
 <a class="assetDownload" aria-label="Download ${esc(x.name)}" href="${assetURL(x)}" download="STAK-${x.id}.${x.format.toLowerCase()}">${assetArrow}</a></div>
 ${x.mine?`<p>${fileStatus(x)}</p>`:''}</article>`).join('')
}
function sellAsset(design=null){
 if(needsAccount('to share files',()=>sellAsset(design)))return
 if(prototypeMode&&!designerView){changeView(true);showAssets()}
 if(!me){
  modal.innerHTML='<h2>Create a designer profile</h2><p>Your label and profile will appear on your asset listings.</p><div class="row"><button id="createSeller" class="primary">Create profile</button><button class="outline" id="cancelSale">Cancel</button></div>'
  $('createSeller').onclick=()=>{modal.close();editProfile(()=>sellAsset())}
  $('cancelSale').onclick=()=>modal.close()
  modal.showModal()
  return
 }
 modal.innerHTML=`<small>STAK Assets · ${esc(me.name)}</small><h2>Share a file</h2>
 <form id="assetForm">
 <label>Listing title<input required name="name" maxlength="70" placeholder="Vintage wash texture pack"></label>
 <label>Category<select name="group">${assetGroups.map(g=>'<option>'+g+'</option>').join('')}</select></label>
 <label>Portfolio design (optional)<select name="designId"><option value="">Standalone asset</option>${(prototypeMode&&me?storeWorks(me):posts.filter(d=>d.mine)).map(d=>`<option value="${d.id}">${esc(d.title)}</option>`).join('')}</select></label>
 <label>License<select name="license">${assetLicenses.map(l=>'<option>'+l+'</option>').join('')}</select></label>
 <label>Description and usage terms<textarea required name="description" rows="3" maxlength="700" placeholder="What’s included, required software and how people can use it"></textarea></label>
 <label>Public preview · PNG, JPG or WebP up to 5 MB<input required name="preview" type="file" accept="image/png,image/jpeg,image/webp"></label>
 <label>Original file · up to ${maxOriginalBytes/1e6} MB<input required name="original" type="file" accept=".png,.jpg,.jpeg,.svg,.psd,.ai,.eps,.zip,.pdf,.webp"></label>
 <p>PNG, JPG, SVG, PSD, AI, EPS, ZIP, PDF or WebP.</p>
 <label class="row consent"><input required type="checkbox" name="consent">I have the right to share this file, and anyone can download it for free.</label>
 <p role="alert"></p><div class="row"><button class="primary">Publish file</button><button class="outline" type="button" id="cancelSale">Cancel</button></div></form>`
 modal.showModal()
 modal.scrollTop=0
 const fields=$('assetForm').elements
 if(design){
  fields.designId.value=design.id
  fields.name.value=(design.title+' · Artwork').slice(0,70)
  fields.group.value='Graphics'
  fields.license.value='Commercial use'
  fields.description.value=design.description||''
 }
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
  }catch(err){error.textContent=err.message}finally{submit.disabled=false;submit.textContent='Publish file'}
 }
}
// Free files on a design's page.
async function designOffers(d){
 if(!assetsOpen)return
 const root=$('designOffers')
 let rows
 try{rows=await marketRequest()}catch{root.textContent='Files unavailable.';return}
 if(!root.isConnected)return
 const offers=rows.filter(x=>x.group==="Graphics"&&x.designId===d.id&&x.artist===d.artist&&(x.active||x.mine))
 if(!offers.length&&!d.mine)return
 root.innerHTML=`<small>Digital artwork</small>${offers.map(x=>`<a class="outline row" href="${assetHref(x)}">${esc(x.license)} · ${x.active?'Free download':fileStatus(x)} ↗</a>`).join('')}
 ${d.mine?'<button class="primary" id="licenseDesign">Share this graphic for free</button>':''}`
 if(d.mine)$('licenseDesign').onclick=()=>sellAsset(d)
}
