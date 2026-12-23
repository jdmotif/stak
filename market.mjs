import './dist/market.js'
import {isPremium} from './premium.mjs'
import {mkdirSync,writeFileSync,readFileSync,existsSync,renameSync,rmSync,readdirSync,statSync,createReadStream} from 'node:fs'
import {open} from 'node:fs/promises'
import {pipeline} from 'node:stream/promises'
import {Busboy} from '@fastify/busboy'
import {randomUUID} from 'node:crypto'
import sharp from 'sharp'
import {withheld,forget} from './moderation.mjs'
const {marketStore,listingFields,requiresPremium,maxOriginalBytes}=globalThis.marketTools
const dir='data/market/'
mkdirSync(dir,{recursive:true})
// Uploads cut short by a restart.
for(const file of readdirSync(dir))if(file.endsWith('.part'))rmSync(dir+file)
const db=dir+'listings.json'
let listings=existsSync(db)?JSON.parse(readFileSync(db)):[]
const store=marketStore(listings,rows=>{
 writeFileSync(db+'.tmp',JSON.stringify(rows))
 renameSync(db+'.tmp',db)
 listings=rows
},x=>withheld('asset',x.id,x.seller))
export const allListings=()=>listings
export function removeListing(id){
 store({action:'remove',id})
 for(const ext of ['.bin','.webp'])rmSync(dir+id+ext,{force:true})
 forget('asset',id)
}
const maxPreviewBytes=5000000
// Reads the listing form. The original goes straight to disk because it can be too large for memory.
async function receive(req,path){
 const form=new Map(),files=[],jobs=[]
 // One byte over the limit is enough for listingFields to refuse the file.
 const parser=new Busboy({headers:req.headers,limits:{fileSize:maxOriginalBytes+1,files:2,fields:20,fieldSize:10000}})
 async function store(file,entry,disk){
  let failure
  const out=disk?await open(path,'w').catch(err=>{failure=err}):null
  try{
   // Keeps reading after a failed write so the browser still gets an answer.
   for await(const chunk of file){
    entry.size+=chunk.length
    if(entry.head.length<20)entry.head=Buffer.concat([entry.head,chunk.subarray(0,20)])
    if(!disk){if(entry.size<=maxPreviewBytes)entry.chunks.push(chunk)}
    else if(!failure)await out.writeFile(chunk).catch(err=>{failure=err})
   }
  }finally{await out?.close()}
  if(failure)throw failure
 }
 parser.on('field',(name,value)=>{if(!form.has(name))form.set(name,value)})
 parser.on('file',(name,file,filename,encoding,type)=>{
  // A broken form is reported by the parser too.
  file.on('error',()=>{})
  if(!['original','preview'].includes(name)||form.has(name))return file.resume()
  const entry={name:filename,type,size:0,head:Buffer.alloc(0),chunks:[]}
  form.set(name,entry)
  files.push(file)
  const job=store(file,entry,name==='original')
  // Checked below, once the whole form is read.
  job.catch(()=>{})
  jobs.push(job)
 })
 const saved=()=>Promise.allSettled(jobs)
 try{await pipeline(req,parser)}
 catch(err){
  for(const file of files)file.destroy()
  await saved()
  throw err
 }
 const failed=(await saved()).find(job=>job.status==='rejected')
 if(failed)throw failed.reason
 return form
}
export async function market(req,res,send,{owner:actor,admin},people,designs){
 const url=new URL(req.url,'http://localhost')
 const designer=people.find(p=>p.owner===actor)
 const context={actor,people,designer,isPremium}
 const list=()=>store({...context,action:'browse'})
 const json=rows=>send(200,JSON.stringify(rows),'application/json')
 if(req.method==='GET'){
  const id=url.searchParams.get('id')
  if(!id)return json(list())
  // The admin can check a hidden or reported file.
  const row=list().find(x=>x.id===id)||admin&&listings.find(x=>x.id===id)
  if(!row)return send(404,'Listing unavailable.')
  if(url.searchParams.has('preview'))return send(200,readFileSync(dir+id+'.webp'),'image/webp')
  if(row.cents&&!row.mine&&!row.owned&&!admin)return send(403,'Complete demo checkout first.')
  res.setHeader('Content-Disposition','attachment; filename="STAK-'+id+'.'+row.format.toLowerCase()+'"')
  res.setHeader('Content-Security-Policy',"sandbox; default-src 'none'")
  const original=dir+id+'.bin'
  res.writeHead(200,{'Content-Type':'application/octet-stream','Content-Length':statSync(original).size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
  // A failure here means the download was cancelled, or the headers are already sent.
  return pipeline(createReadStream(original),res).catch(()=>res.destroy())
 }
 if(req.method!=='POST'||req.headers.origin!==(process.env.SITE_URL?new URL(process.env.SITE_URL).origin:'http://'+req.headers.host))return send(403,'Invalid request.')
 const type=req.headers['content-type']||''
 const multipart=type.startsWith('multipart/form-data;')
 if(!multipart){
  let raw=''
  for await(const chunk of req){
   raw+=chunk
   if(raw.length>1024)return send(413,'File too large.')
  }
  try{
   const {action,id}=JSON.parse(raw)
   if(!['checkout','toggle'].includes(action))return send(400,'Unknown action.')
   return json(store({...context,action,id}))
  }catch(err){return send(400,err.code?'Unable to save this listing.':err.message)}
 }
 if(!designer)return send(403,'Create a designer profile first.')
 // Browsers always send the length, and Node stops reading the body there.
 if(!(Number(req.headers['content-length'])<=maxOriginalBytes+maxPreviewBytes+100000))return send(413,'File too large.')
 const id=randomUUID(),part=dir+id+'.part'
 try{
  const form=await receive(req,part)
  const fields=listingFields(form)
  if(requiresPremium(fields)&&!isPremium(actor))return send(403,'Upgrade to STAK Premium to sell apparel graphics.')
  if(fields.designId&&!designs.some(d=>d.owner===actor&&d.id===fields.designId))return send(403,'Choose a design from your own portfolio.')
  const {head}=form.get('original')
  const signatures={PSD:'8BPS',PDF:'%PDF',ZIP:'PK',PNG:'89504e470d0a1a0a',JPG:'ffd8',WEBP:'RIFF'}
  const sig=signatures[fields.format]
  if(sig&&!head.toString().startsWith(sig)&&!head.toString('hex',0,10).startsWith(sig))return send(400,'The file contents do not match the selected format.')
  const preview=await sharp(Buffer.concat(form.get('preview').chunks),{limitInputPixels:30000000})
   .rotate().resize(900,900,{fit:'inside',withoutEnlargement:true}).webp({quality:83}).toBuffer()
  try{
   renameSync(part,dir+id+'.bin')
   writeFileSync(dir+id+'.webp',preview)
   return json(store({...context,action:'publish',upload:{...fields,id}}))
  }catch(err){
   for(const ext of ['.bin','.webp'])rmSync(dir+id+ext,{force:true})
   throw err
  }
 }catch(err){return send(400,err.code?'Unable to save this listing.':err.message)}
 finally{rmSync(part,{force:true})}
}

export const catalogFor=(actor,people)=>store({actor,people,action:'browse',isPremium})
