// While STAK Assets is hidden: no link leads to it, old addresses go home, and the files are kept for their owner.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import './dist/market.js'
import {finish} from './qa-kit.mjs'
assert.equal(globalThis.marketTools.assetsOpen,false,'STAK Assets is on, so there is nothing to check here.')
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')&&!f.includes('qa')))cpSync(f,temp+'/'+f,{recursive:true})
// A file somebody shared before.
const owner='11111111-1111-4111-8111-111111111111',id='22222222-2222-4222-8222-222222222222'
mkdirSync(temp+'/data/market',{recursive:true})
const saved=JSON.stringify([{id,name:'Old texture',description:'Grain',group:'Graphics',license:'Personal use',format:'PNG',designId:'',cents:0,bytes:3,artist:'a',seller:owner,orders:[],active:true}])
writeFileSync(temp+'/data/market/listings.json',saved)
writeFileSync(temp+'/data/market/'+id+'.bin','abc')
const url='http://127.0.0.1:3196'
const server=spawn(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3196'},stdio:'inherit'})
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
try{
 for(let i=0;i<50;i++){try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}}
 for(const path of ['/assets','/assets/washed-tee','/assets/'+id]){
  const r=await fetch(url+path,{redirect:'manual'})
  assert.deepEqual([r.status,r.headers.get('location')],[302,'/'],path)
 }
 assert(!(await (await fetch(url+'/sitemap.xml')).text()).includes('/assets'))
 const file=url+'/api/market?id='+id,mine={headers:{Cookie:'stak='+owner}}
 assert.deepEqual(await (await fetch(url+'/api/market')).json(),[])
 assert.equal((await fetch(file)).status,404)
 assert.equal(await (await fetch(file,mine)).text(),'abc')
 assert.equal((await fetch(url+'/api/market',{method:'POST',headers:{Origin:url,Cookie:'stak='+owner,'Content-Type':'application/json'},body:JSON.stringify({action:'toggle',id})})).status,403)
 assert.equal((await fetch(url+'/api/ratings?kind=asset&id=washed-tee')).status,404)
 assert.equal(readFileSync(temp+'/data/market/listings.json','utf8'),saved)

 for(const width of [1366,390]){
  const p=await b.newPage({viewport:{width,height:860},reducedMotion:'reduce'}),errors=[],market=[]
  p.setDefaultTimeout(15000)
  p.on('pageerror',err=>errors.push(err.message))
  p.on('request',r=>{if(r.url().includes('/api/market'))market.push(r.url())})
  const clean=async where=>{
   const found=await p.evaluate(()=>({
    links:[...document.querySelectorAll('a[href*="assets"],a[href*="#asset/"],[data-shop=files],#licensed,#manageAssets')].filter(el=>el.checkVisibility()).map(el=>el.outerHTML),
    words:document.body.innerText.match(/.*(stak assets|digital asset|free file|free artwork|free assets|download free).*/gi),
    wide:document.documentElement.scrollWidth>innerWidth}))
   assert.deepEqual(found,{links:[],words:null,wide:false},where+' at '+width)
  }
  for(const start of ['/','/?prototype']){
   await p.goto(url+start)
   await p.waitForSelector('#grid article')
   await p.click('#adjust')
   if(width<=960)await p.click('#menuToggle')
   await clean('home '+start)
   for(const key of ['designers','artist/4','design/4','studio','faq','about','for-designers','briefs','contact']){
    await p.evaluate(k=>location.hash=k,key)
    await p.waitForTimeout(300)
    await clean(key+' '+start)
   }
   for(const key of ['assets','asset/washed-tee']){
    await p.evaluate(k=>location.hash=k,key)
    await p.waitForSelector('#grid article')
    assert.equal(await p.evaluate(()=>routeKey()),'explore',key)
   }
  }
  assert.deepEqual([errors,market],[[],[]])
  await p.close()
 }
 console.log('STAK Assets is hidden everywhere, old links lead home and the files are kept.')
}finally{if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1}
