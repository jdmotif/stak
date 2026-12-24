// Briefs from brands and the replies of designers. Needs Edge, or set BROWSER to chrome.
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync} from 'node:fs'
import {spawn} from 'node:child_process'
import './dist/talent.js'
import './dist/social-core.js'
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','limits.mjs','themes.mjs','market.mjs','studio.mjs','directory.mjs','ratings.mjs','seo.mjs','social.mjs','designs.mjs','moderation.mjs','admin.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3194/'
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3194'},stdio:'inherit'})
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10)
const shots=process.env.SHOTS
const shot=async(page,name)=>{if(shots){await page.waitForTimeout(400);await page.screenshot({path:shots+'/'+name+'.png'})}}
const fits=async page=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('header>.wrap,#primary,dialog[open]')].every(e=>e.scrollWidth<=e.clientWidth+1)),page.url()+' is too wide at '+page.viewportSize().width)
class Person{
 async call(path,body){
  const res=await fetch(url+path,{method:body?'POST':'GET',headers:{...(body&&{'Content-Type':'application/json'}),Origin:url.slice(0,-1),...(this.cookie&&{Cookie:this.cookie})},body:body&&JSON.stringify(body)})
  this.cookie??=res.headers.get('set-cookie')?.split(';')[0]
  const text=await res.text()
  return {status:res.status,text,data:res.ok&&text?JSON.parse(text):null}
 }
 read(view,params){return this.call('api/social?'+new URLSearchParams({view,...params}))}
 async ok(action,input){const r=await this.call('api/social',{action,...input});assert.equal(r.status,200,action+': '+r.text);return r.data}
 async no(status,action,input){const r=await this.call('api/social',{action,...input});assert.equal(r.status,status,action+': '+r.text)}
}
const pixel='data:image/png;base64,'+(await sharp({create:{width:60,height:80,channels:3,background:'#456'}}).png().toBuffer()).toString('base64')
const errors=[]
try{
 for(let i=0;i<50;i++)try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
 // Without a login people can read, and nothing else.
 const guest=globalThis.socialTools.socialStore({})
 const nobody={actor:'x',signedIn:false,directory:{}}
 for(const action of ['briefPost','briefReply','briefEdit','briefClose','briefDelete','briefWithdraw'])assert.throws(()=>guest.act(action,nobody,{}),{status:401})
 for(const scope of ['mine','replied'])assert.throws(()=>guest.read('briefs',nobody,{scope}),{status:401})
 assert.deepEqual(guest.read('briefs',nobody),{total:0,more:false,items:[]})

 const [brand,ada,bo]=[new Person,new Person,new Person]
 for(const p of [brand,ada,bo])await p.call('api/designs')
 const upload=async(p,name)=>(await p.call('api/designs',{title:name+' tee',name,city:'Oslo',link:'',category:'T-Shirts',photos:[pixel]})).data.posts.find(d=>d.mine).id
 const hers=await upload(ada,'Ada Label'),his=await upload(bo,'Bo Prints')

 // It starts empty, and the terms have to make sense.
 assert.equal((await ada.read('briefs')).data.total,0)
 const terms={brand:'Northline',site:'northline.example',title:'Back print <b>for</b> a hoodie',kind:'Graphic for a garment',description:'One large print.\nTwo colors.',budget:'1500',deadline:day(20)}
 for(const bad of [{brand:' '},{title:''},{kind:'Party'},{description:''},{budget:''},{budget:'-4'},{budget:'0'},{deadline:''},{deadline:'2020-01-01'},{site:'javascript:alert(1)'},{site:'http://a.example'},{site:'https://a:b@c.example'},{site:'nope'}])await brand.no(400,'briefPost',{...terms,...bad})
 const brief=await brand.ok('briefPost',terms),id=brief.id
 assert.equal(brief.site,'https://northline.example/')
 await brand.no(409,'briefPost',terms)
 const [row]=(await ada.read('briefs')).data.items
 assert.deepEqual([row.budget,row.open,row.mine,row.replies],[1500,true,false,0])
 assert.equal((await ada.read('briefs',{kind:'Full collection'})).data.total,0)
 assert(!JSON.stringify((await ada.read('brief',{id})).data).includes(brand.cookie.split('=')[1]))

 // Replies need the designer's own work, count once and stay between the two.
 const reply={id,designs:[hers],message:'I print in two colors.',email:'ada@label.example'}
 await brand.no(403,'briefReply',reply)
 await new Person().no(409,'briefReply',reply)
 for(const bad of [{designs:[]},{designs:[his]},{designs:['4']},{designs:hers},{message:' '},{email:'nope'}])await ada.no(400,'briefReply',{...reply,...bad})
 assert.equal((await ada.ok('briefReply',reply)).reply.message,reply.message)
 await ada.no(409,'briefReply',reply)
 const seen=await bo.read('brief',{id})
 assert.equal(seen.data.replies,1)
 assert.equal(seen.data.answers,null)
 for(const secret of ['two colors.','ada@label','Ada Label'])assert(!seen.text.includes(secret),secret)
 const [answer]=(await brand.read('brief',{id})).data.answers
 assert.deepEqual([answer.email,answer.who.name,answer.designs],['ada@label.example','Ada Label',[hers]])
 assert(!JSON.stringify(answer).includes(ada.cookie.split('=')[1]))
 const notice=(await brand.read('notices')).data
 assert.deepEqual(notice.map(n=>[n.kind,n.brief]),[['briefReply',id]])
 assert.equal((await ada.read('briefs',{scope:'replied'})).data.total,1)

 // Only the brand changes the brief. A closed one leaves the list and takes no replies.
 for(const action of ['briefEdit','briefClose','briefDelete'])await ada.no(403,action,{...terms,id,on:true})
 assert((await brand.ok('briefEdit',{...terms,id,budget:'1800'})).edited)
 await brand.ok('briefClose',{id,on:true})
 assert.equal((await bo.read('briefs')).data.total,0)
 await bo.no(409,'briefReply',{...reply,designs:[his]})
 await brand.ok('briefClose',{id,on:false})
 await ada.ok('briefWithdraw',{id})
 assert.equal((await brand.read('brief',{id})).data.answers.length,0)
 assert.equal((await brand.read('notices')).data.length,0)
 await ada.ok('briefReply',reply)

 // A brief closes by itself after its deadline.
 let clock=Date.now()
 const store=globalThis.socialTools.socialStore({now:()=>clock}),me={actor:'b',signedIn:true,directory:{person(){},picture:()=>''}}
 const own=store.act('briefPost',me,{...terms,deadline:day(1)})
 assert(own.open)
 clock+=4*86400000
 assert(!store.read('brief',nobody,{id:own.id}).open)
 assert.throws(()=>store.act('briefReply',{...me,actor:'d'},{...reply,id:own.id}),{status:409})

 // Pages
 const page=await fetch(url+'briefs/'+id),html=await page.text()
 assert.equal(page.status,200)
 assert.match(page.headers.get('x-robots-tag'),/noindex/)
 assert(html.includes('Back print &lt;b&gt;for&lt;/b&gt; a hoodie')&&!html.includes('<b>for</b>'))
 assert.equal((await fetch(url+'briefs')).headers.get('x-robots-tag'),null)
 assert.equal((await fetch(url+'briefs/'+crypto.randomUUID())).status,404)
 assert.equal((await bo.call('api/report',{kind:'brief',id,reason:'Spam or advertising'})).status,204)
 assert.equal((await brand.call('api/report',{kind:'brief',id,reason:'Spam or advertising'})).status,403)
 await brand.ok('briefDelete',{id})
 assert.equal((await brand.read('notices')).data.length,0)
 assert.equal((await fetch(url+'briefs/'+id)).status,404)
 console.log('Brief rules passed')

 // A brand posts in the browser, a designer replies on a phone, the brand reads it.
 const open=async(person,viewport)=>{
  const context=await browser.newContext({viewport,reducedMotion:'reduce'})
  await context.addCookies([{name:'stak',value:person.cookie.split('=')[1],url}])
  const page=await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('dialog',d=>d.accept())
  return page
 }
 const b=await open(brand,{width:1440,height:900}),d=await open(ada,{width:390,height:844})
 await b.goto(url+'briefs')
 await b.waitForSelector('#briefStatus:text("No open briefs yet.")')
 await shot(b,'empty')
 await b.click('#postBrief')
 for(const [name,value] of Object.entries(terms))name==='kind'?await b.selectOption('dialog [name=kind]',value):await b.fill('dialog [name='+name+']',value)
 await shot(b,'form')
 await b.click('dialog .collabCta')
 await b.waitForSelector('.briefPage h1:text-is("Back print <b>for</b> a hoodie")')
 const place=b.url()
 assert.match(place,/\/briefs\/[\da-f-]{36}$/)
 await d.goto(url+'briefs')
 await d.click('.briefList a')
 await d.waitForSelector('#replyBrief')
 await fits(d)
 await shot(d,'phone-brief')
 await d.click('#replyBrief')
 await d.fill('dialog [name=message]','I would start with a pencil sketch.')
 await d.fill('dialog [name=email]','ada@label.example')
 await fits(d)
 await shot(d,'phone-reply')
 await d.click('dialog .collabCta')
 await d.waitForSelector('#withdrawReply')
 await b.reload()
 await b.waitForSelector('#bell b:not(:empty)')
 await b.click('#bell')
 await b.click('#notices a:has-text("replied to your brief")')
 await b.waitForSelector('.briefReplies .said:text("pencil sketch")')
 await b.evaluate(()=>scrollTo(0,0))
 await shot(b,'brand-view')
 await b.click('.briefReplies a:text("View portfolio")')
 await b.waitForSelector('body[data-page=artist] #heading h1')
 await b.goto(url+'briefs')
 await b.waitForSelector('.briefList li')
 await shot(b,'list')
 for(const width of [320,390,768,961,1000,1100,1280]){await b.setViewportSize({width,height:844});await fits(b)}
 await b.goto(place)
 await b.click('#closeBrief')
 await b.waitForSelector('dd:text-is("Closed")')
 await b.click('#deleteBrief')
 await b.waitForSelector('#briefStatus:text("You have not posted a brief yet.")')
 // Someone without a design is asked to upload one first.
 await bo.ok('briefPost',{...terms,title:'Cap embroidery'})
 await b.goto(url+'briefs')
 await b.click('.briefList a')
 await b.click('#replyBrief')
 await b.waitForSelector('#replyUpload')

 // The prototype keeps everything in memory and starts empty.
 const p=await browser.newPage({viewport:{width:1000,height:844}})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>errors.push(e.stack))
 p.on('request',r=>{if(r.url().includes('/api/'))errors.push('Prototype request '+r.url())})
 await p.goto(url+'?prototype#briefs')
 await p.waitForSelector('#briefStatus:text("No open briefs yet.")')
 await p.click('#postBrief')
 for(const [name,value] of Object.entries(terms))name==='kind'?await p.selectOption('dialog [name=kind]',value):await p.fill('dialog [name='+name+']',value)
 await p.click('dialog .collabCta')
 await p.waitForSelector('.briefPage #closeBrief')
 assert.deepEqual(errors,[])
 console.log('Brief screens passed')
}finally{
 await browser.close()
 server.kill()
}
