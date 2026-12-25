// Checks original files up to the size limit: saved intact, streamed back, and never held in memory.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdirSync,mkdtempSync,cpSync,readdirSync,readFileSync,rmSync,writeFileSync,openSync,writeSync,closeSync,openAsBlob} from 'node:fs'
import http from 'node:http'
import {setTimeout as wait} from 'node:timers/promises'
import sharp from 'sharp'

mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','limits.mjs','themes.mjs','market.mjs','studio.mjs','directory.mjs','ratings.mjs','seo.mjs','social.mjs','brief-files.mjs','designs.mjs','moderation.mjs','erase.mjs','admin.mjs','mockups.mjs','reviews.mjs','mockup-core.mjs','design-core.mjs','design-fx.mjs','print-core.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
// STAK Assets is hidden for now. This copy turns it on, so the hidden code stays tested.
writeFileSync(temp+'/dist/market.js',readFileSync(temp+'/dist/market.js','utf8').replace('assetsOpen=false','assetsOpen=true'))
const origin='http://127.0.0.1:3190'
const server=spawn(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3190'},stdio:'inherit'})
const limit=500000000
const files=()=>readdirSync(temp+'/data/market').filter(f=>f!=='listings.json')
try{
 let first
 for(let i=0;!first&&i<50;i++){await wait(200);first=await fetch(origin+'/api/designs').catch(()=>null)}
 const cookie=first.headers.get('set-cookie').split(';')[0]
 const headers={Origin:origin,Cookie:cookie}
 const preview=await sharp({create:{width:300,height:300,channels:3,background:'#007AFF'}}).png().toBuffer()
 function psd(name,size,start='8BPS'){
  const path=temp+'/'+name,out=openSync(path,'w'),block=Buffer.alloc(1000000)
  for(let at=0;at<size;at+=block.length){
   block.fill(at/block.length%251)
   if(!at)block.write(start)
   writeSync(out,block,0,Math.min(block.length,size-at))
  }
  closeSync(out)
  return path
 }
 async function form(path,change={}){
  const data=new FormData()
  const values={name:'Layered print',description:'Émbroidery layers',group:'Mockups',license:'Commercial use',designId:'',consent:'on',...change}
  for(const [key,value] of Object.entries(values))if(value!==null)data.set(key,value)
  data.set('original',await openAsBlob(path),'print.psd')
  data.set('preview',new Blob([preview],{type:'image/png'}),'preview.png')
  return data
 }
 const publish=body=>fetch(origin+'/api/market',{method:'POST',headers,body})

 const small=psd('small.psd',2000000)
 assert.equal((await publish(await form(small))).status,403,'a visitor without a profile cannot share files')
 const photo='data:image/png;base64,'+preview.toString('base64')
 const design=await fetch(origin+'/api/designs',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({title:'Tee',name:'Upload test',city:'',link:'',category:'T-Shirts',photos:[photo]})})
 assert.equal(design.status,200)

 const big=psd('big.psd',limit)
 const response=await publish(await form(big))
 assert.equal(response.status,200,'a file at the limit is accepted')
 const listing=(await response.json()).find(x=>x.name==='Layered print')
 assert.equal(listing.bytes,limit)
 assert.equal(listing.format,'PSD')
 assert.equal(listing.description,'Émbroidery layers')
 const digest=async stream=>{
  const hash=createHash('sha256')
  for await(const chunk of stream)hash.update(chunk)
  return hash.digest('hex')
 }
 const download=await fetch(origin+'/api/market?id='+listing.id,{headers})
 assert.equal(download.headers.get('content-length'),String(limit))
 assert.equal(await digest(download.body),await digest((await openAsBlob(big)).stream()),'the download matches the upload')
 if(process.platform==='linux'){
  const peak=Number(readFileSync('/proc/'+server.pid+'/status','utf8').match(/VmHWM:\s+(\d+)/)[1])/1000
  console.log('Peak server memory: '+Math.round(peak)+' MB')
  assert(peak<400,'the file is not held in memory')
 }
 const cancelled=await fetch(origin+'/api/market?id='+listing.id,{headers})
 await cancelled.body.cancel()

 const kept=files()
 const refused=async(body,text)=>{
  const r=await publish(body)
  assert.equal(r.status,400)
  assert.match(await r.text(),text)
  assert.deepEqual(files(),kept,'refused uploads leave nothing behind')
 }
 await refused(await form(psd('big.psd',limit+1)),/up to 500 MB/)
 await refused(await form(psd('fake.psd',1000,'nope')),/do not match/)
 await refused(await form(small,{price:'14.50'}),/Paid files are off/)
 await refused(await form(small,{consent:null}),/can share this file/)

 // Forms that stop early, with and without a file being saved.
 for(const field of ['original','preview','other'])for(const size of [0,10,200000]){
  const broken=await fetch(origin+'/api/market',{method:'POST',headers:{...headers,'Content-Type':'multipart/form-data; boundary=x'},body:'--x\r\nContent-Disposition: form-data; name="'+field+'"; filename="a.psd"\r\n\r\n'+'8'.repeat(size),signal:AbortSignal.timeout(5000)})
  assert.equal(broken.status,400)
  assert.deepEqual(files(),kept)
 }

 // The browser closes halfway through.
 await new Promise(done=>{
  const req=http.request(origin+'/api/market',{method:'POST',headers:{...headers,'Content-Type':'multipart/form-data; boundary=x','Content-Length':9000000}})
  req.on('error',()=>{}).on('close',done)
  req.write('--x\r\nContent-Disposition: form-data; name="original"; filename="a.psd"\r\n\r\n8BPS')
  req.write(Buffer.alloc(3000000))
  setTimeout(()=>{
   assert(files().some(f=>f.endsWith('.part')))
   req.destroy()
  },500)
 })
 await wait(500)
 assert.deepEqual(files(),kept,'a cancelled upload leaves nothing behind')
 const huge=await new Promise((done,fail)=>http.request(origin+'/api/market',{method:'POST',headers:{...headers,'Content-Type':'multipart/form-data; boundary=x','Content-Length':600000000}},done).on('error',fail).flushHeaders())
 assert.equal(huge.statusCode,413)
 huge.destroy()
 assert.equal((await fetch(origin+'/api/market',{headers})).status,200,'the server is still running')
 console.log('Large uploads pass.')
}finally{
 if(server.exitCode===null){server.kill();await new Promise(done=>server.once('exit',done))}
 rmSync(temp,{recursive:true,force:true})
}
