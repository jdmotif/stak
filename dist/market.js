// Shared listing rules. Files are free: STAK has no payments. Listings saved with a price stay hidden from everyone but their owner.
// STAK Assets is hidden for now. Set this to true to bring back its pages, links, uploads and downloads. Every file is kept meanwhile.
const assetsOpen=false
const assetGroups=['Mockups','Textures','Graphics','Templates','Palettes']
const assetFormats=['PNG','JPG','SVG','PSD','AI','EPS','ZIP','PDF','WEBP']
const maxOriginalBytes=500000000
const assetLicenses=['Personal use','Commercial use']
function listingFields(form){
 const value=k=>String(form.get(k)||'').trim()
 const name=value('name'),description=value('description'),group=value('group'),license=value('license')
 const original=form.get('original'),preview=form.get('preview')
 const format=original?.name?.split('.').pop().toUpperCase().replace(/^JPEG$/,'JPG')
 if(!assetFormats.includes(format)||!original.size||original.size>maxOriginalBytes)throw Error('Choose a supported file up to '+maxOriginalBytes/1e6+' MB.')
 if(!['image/png','image/jpeg','image/webp'].includes(preview?.type)||!preview.size||preview.size>5000000)throw Error('Choose a PNG, JPEG or WebP preview up to 5 MB.')
 if(!name||name.length>70||!description||description.length>700||!assetGroups.includes(group)||!assetLicenses.includes(license))throw Error('Complete the listing details.')
 // A page opened before payments were removed can still send a price. Refuse it instead of giving the file away.
 if(Number(value('price')))throw Error('Paid files are off for now. Reload the page to share this file for free.')
 if(!form.has('consent'))throw Error('Confirm that you can share this file.')
 return {name,description,group,license,format,designId:value('designId'),cents:0,bytes:original.size}
}
function marketStore(initial,save,withheld=()=>false){
 let rows=initial
 return ({actor,designer,people,action,id,upload})=>{
  const allowed=x=>!withheld(x)&&!x.cents
  const item=rows.find(x=>x.id===id)
  let next=rows
  if(action==='publish'){
   if(!designer)throw Error('Create a designer profile first.')
   next=[{...upload,artist:designer.artist,seller:actor,orders:[],active:true},...rows]
  }else if(action==='toggle'){
   if(!item||item.seller!==actor)throw Error('Only the owner can manage this listing.')
   if(withheld(item))throw Error('The STAK team hid this listing. Contact us if you think this is a mistake.')
   if(item.cents)throw Error('Paid files are off for now, so this file stays hidden.')
   next=rows.map(x=>x===item?{...x,active:!x.active}:x)
  }else if(action==='remove'){
   // Only the admin area sends this.
   next=rows.filter(x=>x!==item)
  }else if(action!=='browse')throw Error('Unknown action.')
  if(next!==rows){save(next);rows=next}
  if(action==='remove')return
  return rows.filter(x=>(x.active&&allowed(x))||x.seller===actor).map(({seller,orders,...x})=>({
   ...x,active:x.active&&allowed({...x,seller}),hidden:withheld({...x,seller})||undefined,creator:people.find(p=>p.artist===x.artist)?.name||'STAK designer',
   mine:seller===actor
  }))
 }
}
globalThis.marketTools={assetsOpen,marketStore,listingFields,maxOriginalBytes}
