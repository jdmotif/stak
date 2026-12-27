// Campaigns: the rules, the server, and the way from a brand's form to a credit that the designer confirms. Needs Edge, or set BROWSER to chrome.
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import './dist/talent.js'
import './dist/brief-core.js'
import './dist/brief-store.js'
import './dist/campaign-core.js'
import './dist/campaign-store.js'
import './dist/social-core.js'
import {finish,launchOptions,serveCopy} from './qa-kit.mjs'

// The rules on their own.
{
 const people={brand:{artist:'b',name:'Brand'},ada:{artist:'a',name:'Ada'},bo:{artist:'o',name:'Bo'},other:{artist:'x',name:'Other'}}
 const works={ada:[{id:'w1',artist:'a',name:'Ada',title:'Wolf',owner:'ada'}],bo:[{id:'w2',artist:'o',name:'Bo',title:'Bird',owner:'bo'}],brand:[{id:'w3',artist:'b',name:'Brand',title:'Own',owner:'brand'}]}
 const sample={id:'s1',artist:'4',name:'Sample',title:'Sample'}
 const directory={person:o=>people[o],owner:a=>Object.keys(people).find(o=>people[o].artist===a),owned:o=>works[o]||[],design:id=>[...Object.values(works).flat(),sample].find(d=>d.id===id),sample:a=>a==='4',picture:()=>''}
 const hidden=new Set,suspended=new Set,store=globalThis.socialTools.socialStore({blocked:o=>suspended.has(o),withheldCampaign:id=>hidden.has(id)})
 const as=(actor,admin=false)=>({actor,admin,signedIn:true,directory}),nobody={actor:'n',signedIn:false,directory}
 const act=(who,action,input)=>store.act(action,as(who),input),read=(who,view,params)=>store.read(view,as(who),params),fails=(status,run)=>assert.throws(run,{status})
 const kinds=who=>read(who,'notices').map(n=>n.kind),total=who=>read(who,'campaigns').total
 for(const image of ['/brief-images/1.webp','/brief-images/2.webp'])store.addBriefFile('brand',image)
 store.addBriefFile('other','/brief-images/3.webp')
 const print=(id,design,name='')=>({id,design,name,photo:'/brief-images/1.webp',x:.4,y:.3})
 const good={brand:'Brand',instagram:'@brand',brandBio:'Printed in house.',title:'Red <b>Moon</b>',about:'Three pieces from one festival night, all in ink.',shop:'brand.example/drop',photos:[{image:'/brief-images/1.webp'},{image:'/brief-images/2.webp',ai:true}],prints:[print('p1','w1'),print('p2','','Zed')],rights:true,consent:true}
 for(const action of ['campaignDraft','campaignPost','campaignDelete','campaignAnswer','campaignClaim','campaignCheck'])fails(401,()=>store.act(action,nobody,{}))
 // What a campaign needs, each on its own.
 for(const wrong of [{photos:[]},{title:''},{about:'Too short'},{shop:'nonsense'},{instagram:'not a handle'},{released:'soon'},{prints:[]},{prints:[print('p1','')]},{rights:false},{consent:false},{prints:[print('p1','s1')]},{prints:[print('p1','gone')]},{title:'x'.repeat(81)},{photos:[{image:'/brief-images/3.webp'}]}])fails(400,()=>act('brand','campaignPost',{...good,...wrong}))
 // The first one waits for an admin. Nobody else sees it, and nobody is asked yet.
 let c=act('brand','campaignPost',good)
 const {id}=c
 assert.equal(c.state,'review')
 assert.equal(c.shop,'https://brand.example/drop')
 assert.equal(total('x'),0)
 for(const who of ['ada','x'])fails(404,()=>read(who,'campaign',{id}))
 assert.deepEqual(kinds('ada'),[])
 assert.equal(store.briefFileOpen('/brief-images/1.webp',{owner:'x'}),false)
 fails(404,()=>act('brand','campaignCheck',{id,ok:true}))
 assert.equal(store.read('me',as('boss',true)).toCheck,1)
 assert.equal(read('brand','me').toCheck,undefined)
 fails(400,()=>store.act('campaignCheck',as('boss',true),{id,ok:false}))
 store.act('campaignCheck',as('boss',true),{id,ok:false,note:'Use a sharper photo.'})
 assert.equal(read('brand','campaign',{id}).note,'Use a sharper photo.')
 assert.equal(act('brand','campaignPost',{...good,id}).state,'review')
 store.act('campaignCheck',as('boss',true),{id,ok:true})
 assert.equal(total('x'),1)
 assert.equal(store.briefFileOpen('/brief-images/1.webp',{owner:'x'}),true)
 assert.deepEqual(kinds('ada'),['campaignAsk'])
 // Until the designer says yes there is a name, but no artwork and no link. The invitation key is only for the brand.
 const plain=read('x','campaign',{id})
 assert.deepEqual(plain.prints.map(p=>[p.name,p.status,p.design,p.artist,p.key]),[['Ada','waiting',undefined,undefined,undefined],['Zed','invited',undefined,undefined,undefined]])
 assert(!JSON.stringify(plain).includes('owner'))
 assert.equal(plain.rights,undefined)
 const {key}=read('brand','campaign',{id}).prints[1]
 assert.match(key,/^[\da-f-]{36}$/)
 for(const action of ['brandFollow','campaignSave'])fails(401,()=>store.act(action,nobody,{id,on:true}))
 act('x','brandFollow',{id,on:true})
 act('x','campaignSave',{id,on:true})
 assert.equal(read('x','campaigns',{feed:'following'}).total,1)
 assert.equal(read('x','campaigns',{feed:'saved'}).total,1)
 assert.equal(read('ada','campaigns',{feed:'saved'}).total,0)
 assert.equal(read('x','brandProfile',{id}).followers,1)
 for(const who of ['x','x','brand'])act(who,'campaignSignal',{id,event:'print'})
 assert.equal(read('x','campaign',{id}).stats,undefined)
 assert.deepEqual(read('brand','campaign',{id}).stats,{view:1,print:1,request:0,shop:0,profile:0,saved:1})
 act('x','campaignSave',{id,on:false})
 assert.equal(read('x','campaigns',{feed:'saved'}).total,0)
 assert.equal(read('x','brandProfile',{id}).instagram,'brand')
 assert.deepEqual(read('x','brandProfile',{id}).people,[])
 assert.equal(read('x','campaignsBy',{artist:'a'}).length,0)
 fails(404,()=>act('bo','campaignAnswer',{id,design:'w1',answer:'yes'}))
 act('ada','campaignAnswer',{id,design:'w1',answer:'yes'})
 assert.deepEqual(read('x','campaign',{id}).prints[0].artist,'a')
 assert.deepEqual(read('x','brandProfile',{id}).people.map(p=>p.artist),['a'])
 assert.equal(read('x','campaignsBy',{artist:'a'}).length,1)
 assert(kinds('brand').includes('campaignYes'))
 // Someone who is invited puts an own design in place of the name, once.
 fails(404,()=>act('bo','campaignClaim',{id,key:'wrong',design:'w2'}))
 fails(400,()=>act('bo','campaignClaim',{id,key,design:'w1'}))
 fails(403,()=>act('brand','campaignClaim',{id,key,design:'w3'}))
 assert.equal(read('bo','campaign',{id,key}).invite.name,'Zed')
 act('bo','campaignClaim',{id,key,design:'w2'})
 fails(404,()=>act('bo','campaignClaim',{id,key,design:'w2'}))
 assert.deepEqual(read('x','campaign',{id}).prints.map(p=>p.status),['yes','yes'])
 // No takes the name off at once, and the brand can't put it back.
 act('ada','campaignAnswer',{id,design:'w1',answer:'no'})
 assert(!JSON.stringify(read('x','campaign',{id})).includes('Ada'))
 fails(409,()=>act('brand','campaignPost',{...good,id}))
 act('bo','campaignAnswer',{id,design:'w2',answer:'no'})
 // Without any designer the page is only for the brand.
 fails(404,()=>read('x','campaign',{id}))
 assert.equal(read('brand','campaign',{id}).out,true)
 // The next campaign of this brand is live at once. Own designs need no question.
 c=act('brand','campaignPost',{...good,title:'Second',prints:[print('p1','w3'),print('p2','w1')]})
 assert.equal(read('x','campaigns',{feed:'following'}).items[0].id,c.id)
 act('x','brandFollow',{id:c.id,on:false})
 assert.equal(read('x','campaigns',{feed:'following'}).total,0)
 assert.deepEqual([c.state,c.prints[0].status],['live','yes'])
 fails(403,()=>act('other','campaignPost',{...good,id:c.id}))
 fails(403,()=>act('ada','campaignDelete',{id:c.id}))
 // Drafts are private, also for an admin.
 const draft=act('brand','campaignDraft',{title:'Draft'})
 fails(404,()=>store.read('campaign',as('boss',true),{id:draft.id}))
 // Hidden and suspended work is out of sight.
 hidden.add(c.id);assert.equal(total('x'),0);fails(404,()=>read('x','campaign',{id:c.id}));hidden.clear()
 suspended.add('brand');assert.equal(total('x'),0);suspended.clear();assert.equal(total('x'),1)
 // A design that is removed, and then a brand that leaves.
 store.forget('w1')
 assert(!JSON.stringify(store.campaigns()).includes('w1'))
 store.erase('brand','b')
 assert.equal(store.campaigns().length,0)
 assert.deepEqual(kinds('ada').concat(kinds('bo')).filter(k=>k.startsWith('campaign')),[])
 console.log('Campaign rules passed')
}

const {folder,url,server}=await serveCopy(3203)
const browser=await chromium.launch(launchOptions()),errors=[],shots=process.env.SHOTS
const shot=async(page,name)=>{if(shots){await page.waitForTimeout(500);await page.screenshot({path:shots+'/'+name+'.png'})}}
const fits=async page=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url()+' is too wide at '+page.viewportSize().width)
class Person{
 async call(path,body){
  const res=await fetch(url+'/'+path,{method:body?'POST':'GET',headers:{...(body&&{'Content-Type':'application/json'}),Origin:url,...(this.cookie&&{Cookie:this.cookie})},body:body&&JSON.stringify(body)})
  this.cookie??=res.headers.get('set-cookie')?.split(';')[0]
  const text=await res.text()
  return {status:res.status,text,data:res.ok&&text?JSON.parse(text):null}
 }
 async open(viewport){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'})
  await context.addCookies([{name:'stak',value:this.cookie.split('=')[1],url}])
  const page=await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('dialog',d=>d.accept())
  return page
 }
}
const picture=(w,h,color)=>sharp({create:{width:w,height:h,channels:3,background:color}}).png().toBuffer()
try{
 const brand=new Person,ada=new Person
 await brand.call('api/designs');await ada.call('api/designs')
 const photo='data:image/png;base64,'+(await picture(300,400,'#456')).toString('base64')
 const made=await ada.call('api/designs',{title:'Ink Wolf',name:'Ada Prints',city:'Oslo',link:'',category:'Hoodies',style:'Motorsport',watermark:'off',photos:[photo]})
 assert.equal(made.status,200,made.text)
 const design=made.data.posts.find(d=>d.title==='Ink Wolf')

 // The brand publishes with the form on a desktop.
 const b=await brand.open({width:1280,height:900})
 await b.goto(url+'/campaigns')
 await b.waitForSelector('.campaignStart')
 await fits(b)
 assert(await b.evaluate(()=>[...document.querySelectorAll('#primary a')].some(a=>a.textContent==='Campaigns'&&a.classList.contains('active'))))
 await b.click('.campaignsHead .primary')
 await b.waitForSelector('.campaignForm')
 await b.click('#campaignSend')
 assert.match(await b.innerText('#campaignMessage'),/photo/)
 await b.setInputFiles('.campaignForm input[type=file]',[{name:'a.png',mimeType:'image/png',buffer:await picture(800,1000,'#742')},{name:'b.png',mimeType:'image/png',buffer:await picture(800,1000,'#247')}])
 await b.waitForSelector('.photoEdit li:nth-child(2)')
 await b.fill('[name=brand]','Northline')
 await b.fill('[name=title]','Wolf <i>Season</i>')
 await b.fill('[name=about]','A winter collection about one wolf and one long road.')
 await b.click('[data-pick-design="0"]')
 await b.fill('#designQuery','ada wolf')
 await b.click('.designPicks button')
 await b.click('[data-spot="0"]',{position:{x:60,y:40}})
 await b.click('[data-add-print]')
 await b.fill('[data-print-name="1"]','Zed Ink')
 await b.check('[name=rights]');await b.check('[name=consent]')
 await shot(b,'form')
 await b.click('#campaignFull')
 await b.waitForSelector('.campaignPreview .printMark')
 await b.click('#previewDone')
 // The draft is kept, also after a refresh.
 await b.waitForFunction(()=>document.getElementById('campaignSaved').textContent==='Draft saved')
 await b.reload()
 await b.waitForSelector('.campaignForm')
 assert.equal(await b.inputValue('[name=title]'),'Wolf <i>Season</i>')
 assert.equal(await b.locator('.photoEdit li').count(),2)
 await b.click('#campaignSend')
 await b.waitForSelector('#liveDone')
 assert.match(await b.innerText('#modal, dialog[open]'),/take a look first/i)
 await b.click('#liveDone')
 assert.match(await b.innerText('.campaignBar'),/first campaign/)
 await shot(b,'waiting')
 const path=new URL(b.url()).pathname,id=(await brand.call('api/social?view=campaigns')).data.mine[0].id
 assert.match(path,/^\/campaigns\/wolf-/)
 const image=(await brand.call('api/social?view=campaign&id='+id)).data.photos[0].image
 // Nobody else sees the page, its photos or a trace in the sitemap while it waits. A brand can't approve itself.
 assert.deepEqual([(await fetch(url+path)).status,(await fetch(url+image)).status],[404,404])
 assert(!(await (await fetch(url+'/sitemap.xml')).text()).includes('wolf-'))
 assert.equal((await brand.call('api/social',{action:'campaignCheck',id,ok:true})).status,404)
 // An admin says yes. This test has no accounts, so the answer is written the way the admin's click stores it.
 {
  const db=new DatabaseSync(folder+'/data/social.db'),{body}=db.prepare("select body from social where kind='campaign' and id=?").get(id)
  db.prepare("update social set body=? where kind='campaign' and id=?").run(JSON.stringify({...JSON.parse(body),state:'live'}),id)
  db.prepare("insert into social(kind,pile,id,body) values('campaignTrust','',?,'{\"at\":1}')").run(JSON.parse(body).owner)
  db.close()
 }
 // The next save of the brand asks the designer.
 await b.goto(url+'/#edit-campaign/'+id)
 await b.waitForSelector('.campaignForm')
 await b.fill('[name=place]','Oslo')
 await b.click('#campaignSend')
 await b.waitForSelector('.campaignState.live')
 const page=await (await fetch(url+path)).text()
 assert.match(page,/<h1>Wolf &lt;i&gt;Season/)
 assert.match(page,/index,follow/)
 assert(!page.includes('/designers/'+design.artist+'">Ada Prints'))
 assert.equal((await fetch(url+image)).status,200)
 assert((await (await fetch(url+'/sitemap.xml')).text()).includes(path))
 assert.equal((await fetch(url+'/campaigns/old-name-'+id.slice(0,8),{redirect:'manual'})).headers.get('location'),path)

 // The designer confirms on a phone.
 const d=await ada.open({width:390,height:844})
 await d.goto(url)
 await d.click('#bell')
 await d.click('#notices a[data-notice]')
 await d.waitForSelector('.campaignBar.ask')
 await fits(d)
 await shot(d,'ask')
 await d.click('[data-credit=yes]')
 await d.waitForSelector('.tapArt .confirmed')
 assert.match(await d.innerText('.tapArt'),/Ink Wolf/i)
 await d.click('.heroBrand a')
 await d.waitForSelector('.brandMast')
 assert.match(await d.innerText('.labelPeople'),/Ada Prints/i)
 await fits(d)
 await d.goto(url+'/designers/'+design.artist)
 await d.waitForSelector('.seenIn .campaignCard')
 await fits(d)
 assert.match(await (await fetch(url+path)).text(),new RegExp('Drawn by <a href="[^"]+">Ada Prints'))

 // Someone who is not on STAK yet comes with the private link.
 const key=(await brand.call('api/social?view=campaign&id='+id)).data.prints[1].key,zed=new Person
 await zed.call('api/designs')
 await zed.call('api/designs',{title:'Zed Bird',name:'Zed Ink',city:'',link:'',category:'Hoodies',style:'Motorsport',watermark:'off',photos:[photo]})
 const z=await zed.open({width:1000,height:800})
 await z.goto(url+path+'?credit='+key)
 await z.click('#claimCredit [data-claim]')
 await z.waitForFunction(()=>!document.getElementById('claimCredit'))
 assert(!z.url().includes(key))
 // Another brand finds the work button, and sees no tools of the owner.
 const x=new Person;await x.call('api/designs')
 const v=await x.open({width:1440,height:900})
 await v.goto(url+'/campaigns')
 await v.click('.campaignLead')
 await v.waitForSelector('.campaignPage')
 assert.equal(await v.locator('.campaignBar').count(),0)
 assert.equal(await v.locator('.campaignCredits .reportLink').count(),1)
 for(const kind of ['brandFollow','campaignSave']){
  await v.click('[data-toggle='+kind+']')
  await v.waitForSelector('[data-toggle='+kind+'][aria-pressed=true]')
 }
 for(const feed of ['following','saved']){
  await v.goto(url+'/campaigns')
  await v.click('.campaignTabs a[href*="'+feed+'"]')
  await v.waitForSelector('.campaignTabs [aria-current][href*="'+feed+'"]')
  await v.click('.campaignLead')
  await v.waitForSelector('[data-toggle=campaignSave][aria-pressed=true]')
 }
 await v.click('.heroActs [data-work-with]')
 await v.waitForSelector('dialog[open] [name=description]')
 await v.click('#closeSheet')
 await v.click('#shareCampaign')
 await v.waitForSelector('#saveStory:not([disabled])')
 await shot(v,'story')
 await v.click('#closeSheet')
 // The designer changes their mind, so the name goes.
 await d.goto(url+path)
 await d.click('[data-credit=no]')
 await d.waitForSelector('.campaignPage')
 await d.waitForFunction(()=>!document.querySelector('.campaignBar.ask'))
 assert(!(await (await fetch(url+path)).text()).includes('Ada Prints'))
 // Deleting takes everything along.
 await b.goto(url+path)
 await b.waitForSelector('.campaignStats')
 await b.click('#deleteCampaign')
 await b.waitForSelector('.campaignStart')
 assert.equal((await fetch(url+path)).status,404)
 // A brief with a chosen designer starts the campaign that belongs to it.
 {
  const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10),social=async(who,input)=>{const r=await who.call('api/social',input);assert.equal(r.status,200,input.action+': '+r.text);return r.data}
  const brief=await social(brand,{action:'briefPost',brand:'Northline',country:'Norway',city:'Oslo',title:'Back print for a hoodie',kind:'Custom apparel graphic',garments:['Hoodies'],styles:['Motorsport'],count:1,description:'One large print for the back of a heavy hoodie, and a small one for the front.',outputs:['Back graphics'],formats:['PSD'],min:500,max:1500,deadline:day(20),delivery:day(50),usage:['Commercial usage']})
  await social(ada,{action:'briefReply',id:brief.id,message:'Here is how I would draw this print for you.',designs:[design.id],budget:1000,days:10,email:'ada@label.example'})
  const [job]=(await brand.call('api/social?view=briefApplicants&id='+brief.id)).data.items
  await social(brand,{action:'briefAnswer',id:brief.id,job:job.id,answer:'accepted',select:true})
  await b.goto(url+'/briefs/'+brief.id)
  await b.click('.ownBrief a[href^="#post-campaign"]')
  await b.waitForSelector('.campaignForm')
  assert.equal(await b.inputValue('[name=brand]'),'Northline')
  assert.equal(await b.inputValue('[name=title]'),'Back print for a hoodie')
  await b.click('[data-pick-design="0"]')
  assert.match(await b.innerText('.designPicks button >> nth=0'),/Ada Prints/)
 }
 console.log('Campaign server and screens passed')

 // The prototype shows marked examples and keeps everything in memory.
 for(const width of [390,1000,1440]){
  const p=await browser.newPage({viewport:{width,height:900}})
  p.setDefaultTimeout(10000)
  p.on('pageerror',e=>errors.push(e.stack))
  p.on('request',r=>{if(r.url().includes('/api/'))errors.push('Prototype request '+r.url())})
  await p.goto(url+'/?prototype#campaigns')
  await p.waitForSelector('.campaignLead')
  assert.equal(await p.locator('.campaignGrid .campaignCard').count(),6)
  await fits(p)
  await p.click('.campaignLead')
  await p.waitForSelector('.printMark')
  await p.click('.tapThumbs button:nth-child(2)')
  assert.match(await p.innerText('.tapArt'),/Sword Dragon/i)
  if(width===390){
   await p.click('.printMark')
   await p.waitForSelector('dialog.printSheet')
   assert.match(await p.innerText('.printSheet'),/Sword Dragon/i)
   await p.click('.printSheet button')
  }
  await p.click('.heroBrand a')
  await p.waitForSelector('.brandPage .labelPeople a')
  assert.match(await p.innerText('.brandMast h1'),/Tokyo Static/i)
  await fits(p)
  await p.close()
 }
 assert.equal((await x.call('api/social?view=campaigns')).data.total,0)
 assert.deepEqual(errors,[])
 console.log('Campaign prototype passed')
}finally{
 if(!await finish({browser,servers:[server],folders:[folder]}))process.exitCode=1
}
