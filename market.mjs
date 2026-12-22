import './dist/market.js'
import {isPremium} from './premium.mjs'
import {mkdirSync,writeFileSync,readFileSync,existsSync,renameSync,unlinkSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
const {marketStore,listingFields}=globalThis.marketTools
const dir='data/market/'
mkdirSync(dir,{recursive:true})
const db=dir+'listings.json'
const store=marketStore(existsSync(db)?JSON.parse(readFileSync(db)):[],rows=>{
 writeFileSync(db+'.tmp',JSON.stringify(rows))
 renameSync(db+'.tmp',db)
})
export async function market(req,res,send,actor,people,designs){
 const url=new URL(req.url,'http://localhost')
 const designer=people.find(p=>p.owner===actor)
 const context={actor,people,designer,isPremium}
 const list=()=>store({...context,action:'browse'})
 const json=rows=>send(200,JSON.stringify(rows),'application/json')
 if(req.method==='GET'){
  const id=url.searchParams.get('id')
  if(!id)return json(list())
  const row=list().find(x=>x.id===id)
  if(!row)return send(404,'Listing unavailable.')
  if(url.searchParams.has('preview'))return send(200,readFileSync(dir+id+'.webp'),'image/webp')
  if(row.cents&&!row.mine&&!row.owned)return send(403,'Complete demo checkout first.')
  res.setHeader('Content-Disposition','attachment; filename="STAK-'+id+'.'+row.format.toLowerCase()+'"')
  res.setHeader('Content-Security-Policy',"sandbox; default-src 'none'")
  return send(200,readFileSync(dir+id+'.bin'),'application/octet-stream')
 }
 if(req.method!=='POST'||req.headers.origin!==(process.env.SITE_URL?new URL(process.env.SITE_URL).origin:'http://'+req.headers.host))return send(403,'Invalid request.')
 const type=req.headers['content-type']||''
 const multipart=type.startsWith('multipart/form-data;')
 let size=0
 const chunks=[]
 for await(const chunk of req){
  size+=chunk.length
  if(size>(multipart?55100000:1024))return send(413,'File too large.')
  chunks.push(chunk)
 }
 const raw=Buffer.concat(chunks)
 try{
  if(!multipart){
   const {action,id}=JSON.parse(raw.toString())
   if(!['checkout','toggle'].includes(action))return send(400,'Unknown action.')
   return json(store({...context,action,id}))
  }
  if(!designer)return send(403,'Create a designer profile first.')
  const form=await new Response(raw,{headers:{'Content-Type':type}}).formData()
  const fields=listingFields(form),id=randomUUID()
  if(globalThis.marketTools.requiresPremium(fields)&&!isPremium(actor))return send(403,'Upgrade to STAK Premium to sell apparel graphics.')
  if(fields.designId&&!designs.some(d=>d.owner===actor&&d.id===fields.designId))return send(403,'Choose a design from your own portfolio.')
  const preview=await sharp(Buffer.from(await form.get('preview').arrayBuffer()),{limitInputPixels:30000000})
   .rotate().resize(900,900,{fit:'inside',withoutEnlargement:true}).webp({quality:83}).toBuffer()
  const original=Buffer.from(await form.get('original').arrayBuffer())
  const signatures={PSD:'8BPS',PDF:'%PDF',ZIP:'PK',PNG:'89504e470d0a1a0a',JPG:'ffd8',WEBP:'RIFF'}
  const sig=signatures[fields.format]
  if(sig&&!original.subarray(0,20).toString().startsWith(sig)&&!original.toString('hex',0,10).startsWith(sig))return send(400,'The file contents do not match the selected format.')
  try{
   writeFileSync(dir+id+'.bin',original)
   writeFileSync(dir+id+'.webp',preview)
   return json(store({...context,action:'publish',upload:{...fields,id}}))
  }catch(err){
   for(const ext of ['.bin','.webp'])if(existsSync(dir+id+ext))unlinkSync(dir+id+ext)
   throw err
  }
 }catch(err){return send(400,err.code?'Unable to save this listing.':err.message)}
}

export const catalogFor=(actor,people)=>store({actor,people,action:'browse',isPremium})
