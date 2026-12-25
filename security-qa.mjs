// Accounts for uploads, limits that a new cookie can't get around, and frame protection. Needs the local accounts database (npm run setup).
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync,readdirSync,readFileSync,writeFileSync} from 'node:fs'
import {spawn,spawnSync} from 'node:child_process'
import {randomUUID} from 'node:crypto'
import http from 'node:http'
import pg from 'pg'
import sharp from 'sharp'
import {finish} from './qa-kit.mjs'

assert(process.env.DATABASE_URL,'Run npm run setup first.')
const db=new pg.Client({connectionString:process.env.DATABASE_URL})
await db.connect()
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')&&!f.includes('qa')))cpSync(f,temp+'/'+f,{recursive:true})
// STAK Assets is hidden for now. This copy turns it on, so the hidden code stays tested.
writeFileSync(temp+'/dist/market.js',readFileSync(temp+'/dist/market.js','utf8').replace('assetsOpen=false','assetsOpen=true'))
const stamp=Date.now(),password='correct horse '+stamp,mail=name=>name+'-'+stamp+'@security.example'
const start=(port,site)=>spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,SITE_URL:site,PORT:port},stdio:'inherit'})
const ready=async url=>{
 for(let i=0;i<50;i++)try{return await fetch(url)}catch{await new Promise(r=>setTimeout(r,100))}
 throw Error('Server did not start')
}
const stop=async server=>{server.kill();await new Promise(r=>server.once('exit',r))}
const local='http://127.0.0.1:3195',site='https://stak.example'
const preview=await sharp({create:{width:300,height:300,channels:3,background:'#007AFF'}}).png().toBuffer()
const design=name=>({title:'Tee',name,city:'',link:'',category:'T-Shirts',photos:['data:image/png;base64,'+preview.toString('base64')]})
function visitor(origin,address){
 const cookies={}
 const ask=async(path,body,method='POST')=>{
  const form=body instanceof FormData
  const r=await fetch(local+path,{method,headers:{Origin:origin,Cookie:Object.entries(cookies).map(c=>c.join('=')).join('; '),...(form?{}:{'Content-Type':'application/json'}),...(address&&{'X-Forwarded-For':address})},body:method==='GET'?undefined:form?body:JSON.stringify(body)})
  for(const c of r.headers.getSetCookie()){const [k,v]=c.split(';')[0].split('=');cookies[k]=v}
  return r
 }
 return {ask,cookies}
}
function file(name='Texture'){
 const form=new FormData()
 for(const [k,v] of Object.entries({name,description:'Grain',group:'Textures',license:'Personal use',consent:'on'}))form.set(k,v)
 form.set('original',new Blob([preview]),'x.png')
 form.set('preview',new Blob([preview],{type:'image/png'}),'p.png')
 return form
}
// A public address without an accounts database would let anyone upload.
assert.equal(spawnSync(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:site,PORT:'3195'},timeout:10000}).status,1)

let server=start('3195','')
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const home=await ready(local)
 assert.equal(home.headers.get('x-frame-options'),'DENY')
 assert.equal(home.headers.get('strict-transport-security'),null)
 for(const path of ['/style.css','/api/designs','/missing'])assert.match((await fetch(local+path)).headers.get('content-security-policy'),/frame-ancestors 'none'/)

 // Nothing can be shared without an account. Own work from before can still be removed.
 const guest=visitor(local)
 for(const [path,body] of [['/api/designs',design('Nobody')],['/api/profile',{name:'Nobody'}],['/api/theme',{action:'draft'}],['/api/market',file()]])assert.equal((await guest.ask(path,body)).status,401,path)
 assert.equal((await guest.ask('/api/designs',{id:'x'},'DELETE')).status,403)

 // The upload button asks for an account first, then goes on to the upload form.
 const page=await browser.newPage(),errors=[]
 page.setDefaultTimeout(8000)
 page.on('pageerror',err=>errors.push(err.message))
 await page.goto(local)
 await page.click('#upload')
 await page.waitForSelector('dialog :text("Create a free account to upload your designs.")')
 if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/upload-account.png'})
 await page.fill('dialog [name=email]',mail('ana'))
 await page.fill('dialog [name=password]',password)
 await page.fill('#confirmPassword',password)
 await page.click('dialog form .primary')
 await page.waitForSelector('dialog .uploadForm')
 await page.setInputFiles('#photo','dist/4.webp')
 await page.fill('dialog [name=title]','First tee')
 await page.check('dialog [name=category][value="T-Shirts"]',{force:true})
 await page.fill('dialog [name=name]','Ana '+stamp)
 await page.click('#publish')
 await page.waitForSelector('#heading :text("Ana '+stamp+'")')
 // Logged out, the studio offers an account instead of a profile form.
 const other=await (await browser.newContext()).newPage()
 await other.goto(local+'/#studio')
 await other.waitForSelector('#studioSignup')
 assert.equal(await other.locator('#edit').count(),0)
 if(process.env.SHOTS)await other.screenshot({path:process.env.SHOTS+'/studio-guest.png'})
 // Another site can't show STAK in a frame.
 await other.route('https://elsewhere.example/**',r=>r.fulfill({contentType:'text/html',body:'<iframe src="'+local+'"></iframe>'}))
 await other.goto('https://elsewhere.example/')
 await other.waitForTimeout(500)
 assert.notEqual(other.frames()[1]?.url(),local+'/')
 assert.deepEqual(errors,[])

 // Limits per person.
 const bo=visitor(local)
 await bo.ask('/api/designs',null,'GET')
 assert.equal((await bo.ask('/api/account',{action:'signup',email:mail('bo'),password})).status,201)
 let last
 for(let i=0;i<40;i++)last=await bo.ask('/api/designs',design('Bo '+stamp))
 assert.equal(last.status,200)
 assert.equal((await bo.ask('/api/designs',design('Bo '+stamp))).status,429)
 // A slow upload blocks a second one. Failed uploads don't use up the daily limit.
 const slow=http.request(local+'/api/market',{method:'POST',headers:{Origin:local,Cookie:'stak_session='+bo.cookies.stak_session,'Content-Type':'multipart/form-data; boundary=x','Content-Length':5000}})
 slow.on('error',()=>{})
 slow.write('--x\r\n')
 await new Promise(r=>setTimeout(r,300))
 assert.equal((await bo.ask('/api/market',file())).status,409)
 slow.destroy()
 await new Promise(r=>setTimeout(r,300))
 const wrong=file()
 wrong.delete('consent')
 for(let i=0;i<20;i++)assert.equal((await bo.ask('/api/market',wrong)).status,400)
 for(let i=0;i<20;i++)assert.equal((await bo.ask('/api/market',file())).status,200)
 assert.equal((await bo.ask('/api/market',file())).status,429)
 await stop(server)

 // Full profiles. The file space counts what is already saved.
 const rows=JSON.parse(readFileSync(temp+'/data/market/listings.json'))
 rows[0].bytes=5e9
 writeFileSync(temp+'/data/market/listings.json',JSON.stringify(rows))
 const works=JSON.parse(readFileSync(temp+'/data/designs.json')),one=works.find(d=>d.owner===rows[0].seller)
 writeFileSync(temp+'/data/designs.json',JSON.stringify([...works,...Array.from({length:460},()=>({...one,id:randomUUID()}))]))

 // On a public address the limits follow the connection that the proxy reports, not the cookie or what a visitor makes up.
 server=start('3195',site)
 assert.match((await ready(local)).headers.get('strict-transport-security'),/max-age/)
 const back=visitor(site,'198.51.100.1')
 assert.equal((await back.ask('/api/account',{action:'login',email:mail('bo'),password})).status,200)
 const full=await back.ask('/api/market',file())
 assert.equal(full.status,413)
 assert.match(await full.text(),/5 GB/)
 assert.equal((await back.ask('/api/designs',design('Bo '+stamp))).status,409)

 // One password on many emails stops, for this connection only. A correct login doesn't give the tries back.
 const login=(address,email,secret='password12')=>visitor(site,address).ask('/api/account',{action:'login',email,password:secret})
 for(let i=0;i<30;i++)assert.equal((await login('203.0.113.'+i+', 198.51.100.2',mail('guess'+i))).status,401)
 assert.equal((await login('198.51.100.2',mail('guess30'))).status,429)
 for(let i=0;i<9;i++)last=await login('198.51.100.3',mail('bo'))
 assert.equal(last.status,429)
 assert.equal((await login('198.51.100.4',mail('bo'),password)).status,200,'a stranger cannot lock the owner out')

 const signup=async(address,i)=>{
  const v=visitor(site,address)
  await v.ask('/api/designs',null,'GET')
  return (await v.ask('/api/account',{action:'signup',email:mail('bulk'+i),password})).status
 }
 // Addresses in one IPv6 block are one connection.
 for(let i=0;i<10;i++)assert.equal(await signup('2001:db8:1:2::'+(i+1),i),201)
 assert.equal(await signup('2001:db8:1:2:ffff::9',10),429)
 assert.equal(await signup('2001:db8:1:3::1',11),201)

 const target=works.find(d=>d.title==='First tee').id
 const report=address=>visitor(site,address).ask('/api/report',{kind:'design',id:target,reason:'Stolen artwork'})
 for(let i=0;i<20;i++)assert.equal((await report('198.51.100.5')).status,204)
 assert.equal((await report('198.51.100.5')).status,429)
 assert.equal((await report('198.51.100.6')).status,204)
 console.log('Security checks passed')
}finally{
 if(!await finish({browser:browser,servers:[server],folders:[temp]}))process.exitCode=1
 await db.query('delete from accounts where email like $1',['%-'+stamp+'@security.example'])
 await db.end()
}
