// The watermark, the rights line and the AI promise. Needs Edge, or set BROWSER to chrome.
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync,readFileSync,readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {finish} from './qa-kit.mjs'
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','limits.mjs','themes.mjs','market.mjs','studio.mjs','directory.mjs','ratings.mjs','seo.mjs','social.mjs','brief-files.mjs','designs.mjs','moderation.mjs','erase.mjs','admin.mjs','mockups.mjs','reviews.mjs','mockup-core.mjs','design-core.mjs','design-fx.mjs','print-core.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3194/'
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3194'},stdio:'inherit'})
for(let i=0;i<50;i++)try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const p=await b.newPage({viewport:{width:1280,height:900}}),visitor=await b.newPage({viewport:{width:390,height:844}})
 for(const page of [p,visitor]){
  page.setDefaultTimeout(8000)
  page.on('pageerror',err=>{throw err})
 }
 const picture=async address=>Buffer.from(await (await fetch(new URL(address,url))).arrayBuffer())
 const same=(x,y)=>x.equals(y)
 // Upload with the watermark on. A name with markup and a broken character must not break the picture.
 await p.goto(url)
 await p.waitForSelector('article')
 await p.click('#upload')
 await p.setInputFiles('#photo',['dist/17.webp','dist/street.webp'])
 assert.equal(await p.isChecked('[name=watermark]'),false)
 await p.check('[name=category][value=Hoodies]')
 await p.fill('[name=title]','Marked piece')
 await p.fill('dialog [name=name]','Ink & <Bone>')
 await p.check('[name=watermark]')
 assert.match(await p.locator('#picks').getAttribute('style'),/svg/)
 assert.match(await p.locator('.uploadForm .protect').innerText(),/never use the work you upload to train AI/)
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/upload.png'})
 await p.click('#publish')
 await p.waitForURL('**/inkbone')
 const saved=()=>JSON.parse(readFileSync(temp+'/data/designs.json'))[0]
 const design=saved(),originals=design.images.map(f=>readFileSync(temp+'/data/'+f))
 assert.equal(design.watermark,true)
 // Every address of the picture gives the marked copy, also the plain one.
 for(const [i,file] of design.images.entries()){
  const marked=await picture(file),size=await sharp(marked).metadata(),first=await sharp(originals[i]).metadata()
  assert(!same(marked,originals[i])&&same(marked,await picture(file+'?x')))
  assert.deepEqual([size.width,size.height],[first.width,first.height])
  const gap=(await sharp(marked).composite([{input:originals[i],blend:'difference'}]).removeAlpha().toColourspace('b-w').stats()).channels[0]
  assert(gap.mean>1,'the watermark is visible')
 }
 for(const path of ['marked/'+readdirSync(temp+'/data/marked')[0],readdirSync(temp+'/data/marked')[0]])assert.notEqual((await fetch(url+path)).status,200)
 // What a visitor sees.
 await visitor.goto(url+'designs/'+design.id)
 await visitor.waitForSelector('.rights')
 assert.equal(await visitor.locator('.rights strong').innerText(),'© '+new Date().getFullYear()+' Ink & <Bone>. All rights reserved.')
 assert.equal(await visitor.locator('#watermark').count(),0)
 assert(await visitor.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 if(process.env.SHOTS)await visitor.screenshot({path:process.env.SHOTS+'/visitor.png'})
 const schema=(await (await fetch(url+'designs/'+design.id)).text()).match(/ld\+json">(.*?)<\/script>/)[1]
 assert.match(JSON.parse(schema).mainEntity.copyrightNotice,/All rights reserved/)
 // Only the designer can change it.
 const patch=(page,data)=>page.request.fetch(url+'api/designs',{method:'PATCH',headers:{Origin:url.slice(0,-1)},data})
 assert.equal((await patch(visitor,{id:design.id,watermark:false})).status(),403)
 assert.equal((await patch(p,{id:design.id,watermark:'no'})).status(),400)
 assert.equal(saved().watermark,true)
 // Off gives the original back, byte for byte. On marks it again.
 await p.goto(url+'designs/'+design.id)
 await p.waitForSelector('#watermark:checked')
 if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/owner.png',fullPage:false})
 await p.click('#watermark')
 await p.waitForSelector('#watermark:not(:checked):not(:disabled)')
 for(const [i,file] of design.images.entries())assert(same(await picture(file),originals[i])&&same(readFileSync(temp+'/data/'+file),originals[i]))
 await p.click('#watermark')
 await p.waitForSelector('#watermark:checked:not(:disabled)')
 const before=await picture(design.image)
 assert(!same(before,originals[0]))
 // A new label name goes on the pictures too, and the old copy is deleted.
 assert.equal((await p.request.post(url+'api/profile',{headers:{Origin:url.slice(0,-1)},data:{name:'Bone & Co'}})).status(),200)
 const renamed=await Promise.all([1,2,3].map(()=>picture(design.image)))
 assert(!same(renamed[0],before)&&renamed.every(r=>same(r,renamed[0])))
 assert.equal(readdirSync(temp+'/data/marked').filter(f=>f.startsWith(design.id)).length,1)
 // Removing the design removes every copy.
 assert.equal((await p.request.delete(url+'api/designs',{headers:{Origin:url.slice(0,-1)},data:{id:design.id}})).status(),200)
 assert.deepEqual(readdirSync(temp+'/data/marked'),[])
 // Samples are not anyone's work, so they carry no rights line.
 await visitor.goto(url+'designs/17')
 await visitor.waitForSelector('.listing')
 assert.equal(await visitor.locator('.rights').count(),0)
 await visitor.goto(url+'faq?answer=ai-training')
 assert.match(await visitor.locator('details[open]').innerText(),/never sell or give it to anyone else/)
 // The prototype does the same without a server.
 await p.goto(url+'?prototype#design/4')
 await p.click('#creator')
 await p.evaluate(()=>{location.hash='design/4'})
 await p.click('#watermark')
 await p.waitForSelector('#watermark:checked:not(:disabled)')
 assert.match(await p.locator('.photos img').last().getAttribute('src'),/^data:image/)
 await p.click('#watermark')
 await p.waitForSelector('#watermark:not(:checked):not(:disabled)')
 assert.equal(await p.locator('.photos img').last().getAttribute('src'),'/4.webp')
 console.log('Protection checks passed')
}finally{if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1}
