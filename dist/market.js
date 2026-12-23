// Shared listing validation and demo order rules.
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
 if(!/^\d{1,4}(\.\d{1,2})?$/.test(value('price')))throw Error('Enter a USD price from 0 to 9999.99.')
 if(!form.has('consent'))throw Error('Confirm the demo terms before publishing.')
 return {name,description,group,license,format,designId:value('designId'),cents:Math.round(Number(value('price'))*100),bytes:original.size}
}
function requiresPremium(x){return x.cents>0&&x.group==="Graphics"}
function marketStore(initial,save,withheld=()=>false){
 let rows=initial
 return ({actor,designer,people,action,id,upload,isPremium})=>{
  const allowed=x=>!withheld(x)&&(!requiresPremium(x)||isPremium(x.seller))
  const item=rows.find(x=>x.id===id)
  let next=rows
  if(action==='publish'){
   if(!designer)throw Error('Create a designer profile first.')
   if(requiresPremium(upload)&&!isPremium(actor))throw Error('STAK Premium is required to sell apparel graphics.')
   next=[{...upload,artist:designer.artist,seller:actor,orders:[],active:true},...rows]
  }else if(action==='checkout'){
   if(!item?.active||!allowed(item)||!item.cents||item.seller===actor)throw Error('This asset cannot be purchased.')
   if(!item.orders.includes(actor))next=rows.map(x=>x===item?{...x,orders:[...x.orders,actor]}:x)
  }else if(action==='toggle'){
   if(!item||item.seller!==actor)throw Error('Only the seller can manage this listing.')
   if(withheld(item))throw Error('The STAK team hid this listing. Contact us if you think this is a mistake.')
   if(!item.active&&!allowed(item))throw Error('Upgrade to Premium to relist.')
   next=rows.map(x=>x===item?{...x,active:!x.active}:x)
  }else if(action==='remove'){
   // Only the admin area sends this.
   next=rows.filter(x=>x!==item)
  }else if(action!=='browse')throw Error('Unknown action.')
  if(next!==rows){save(next);rows=next}
  if(action==='remove')return
  return rows.filter(x=>(x.active&&allowed(x))||x.seller===actor||x.orders.includes(actor)&&!withheld(x)).map(({seller,orders,...x})=>({
   active:x.active&&allowed({...x,seller}),hidden:withheld({...x,seller})||undefined,paused:x.active&&!withheld({...x,seller})&&!allowed({...x,seller}),
   ...x,creator:people.find(p=>p.artist===x.artist)?.name||'STAK designer',
   mine:seller===actor,owned:orders.includes(actor),sales:seller===actor?orders.length:undefined
  }))
 }
}
globalThis.marketTools={marketStore,listingFields,requiresPremium,maxOriginalBytes}
