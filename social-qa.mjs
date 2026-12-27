// Likes, reposts, comments, moodboards, requests, notifications and analytics. Needs Edge, or set BROWSER to chrome.
import './dist/talent.js'
import './dist/brief-core.js'
import './dist/brief-store.js'
import './dist/campaign-core.js'
import './dist/campaign-store.js'
import './dist/social-core.js'
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync} from 'node:fs'
import {spawn,execFileSync} from 'node:child_process'
import {finish,launchOptions} from './qa-kit.mjs'
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','limits.mjs','themes.mjs','market.mjs','studio.mjs','directory.mjs','ratings.mjs','seo.mjs','social.mjs','brief-files.mjs','designs.mjs','moderation.mjs','erase.mjs','admin.mjs','moderate.mjs','mockups.mjs','reviews.mjs','mockup-core.mjs','design-core.mjs','design-fx.mjs','print-core.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3193/',env={...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3193'}
const start=()=>spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env,stdio:'inherit'})
const ready=async()=>{for(let i=0;i<50;i++)try{await fetch(url);return}catch{await new Promise(r=>setTimeout(r,100))};throw Error('Server did not start')}
let server=start()
const b=await chromium.launch(launchOptions())
// One person on the API, known by their cookie.
class Person{
 async call(path,body,method='POST'){
  const res=await fetch(url+path,{method:body?method:'GET',headers:{...(body&&{'Content-Type':'application/json'}),Origin:url.slice(0,-1),...(this.cookie&&{Cookie:this.cookie})},body:body&&JSON.stringify(body)})
  this.cookie??=res.headers.get('set-cookie')?.split(';')[0]
  const text=await res.text()
  return {status:res.status,text,data:res.ok&&text?JSON.parse(text):null}
 }
 act(action,input){return this.call('api/social',{action,...input})}
 async read(view,params){return this.call('api/social?'+new URLSearchParams({view,...params}))}
 async ok(action,input){const r=await this.act(action,input);assert.equal(r.status,200,action+': '+r.text);return r.data}
 async no(status,action,input){const r=await this.act(action,input);assert.equal(r.status,status,action+': '+r.text);return r.text}
}
const pixel='data:image/png;base64,'+(await sharp({create:{width:60,height:80,channels:3,background:'#456'}}).png().toBuffer()).toString('base64')
try{
 await ready()
 // The rules without a login: reading is open, everything else is refused.
 const guest=globalThis.socialTools.socialStore({})
 const nobody={actor:'x',signedIn:false,directory:{design:()=>({id:'4'}),person(){},owner(){},owned:()=>[],taken(){}}}
 for(const action of ['like','comment','boardCreate','collab','read','import'])assert.throws(()=>guest.act(action,nobody,{design:'4',on:true}),{status:401})
 for(const view of ['notices','collabs','analytics'])assert.throws(()=>guest.read(view,nobody),{status:401})
 assert.equal(guest.read('design',nobody,{id:'4'}).likes,0)
 assert.throws(()=>guest.act('constructor',nobody),{status:400})

 const [ada,bo,cy]=[new Person,new Person,new Person]
 for(const p of [ada,bo,cy])await p.call('api/designs')
 const made=await ada.call('api/designs',{title:'<b>Loud</b>',name:'Ada Label',city:'Oslo',link:'',category:'Hoodies',photos:[pixel]})
 const design=made.data.posts[0].id,artist=made.data.posts[0].artist
 await bo.call('api/profile',{name:'Bo Prints'})

 // Nothing starts with invented activity.
 assert.deepEqual((await bo.read('design',{id:'4'})).data,{likes:0,reposts:0,comments:0,liked:false,reposted:false,mine:false,reachable:false})

 // Likes and reposts count once, never for the creator, and can be undone.
 for(let i=0;i<3;i++)assert.equal((await bo.ok('like',{design,on:true})).likes,1)
 await ada.no(403,'like',{design,on:true})
 await ada.no(403,'repost',{design,on:true})
 await bo.no(404,'like',{design:'missing',on:true})
 await bo.no(400,'like',{design,on:'yes'})
 assert.equal((await bo.ok('like',{design,on:false})).likes,0)
 await bo.ok('like',{design,on:true})
 await cy.ok('like',{design,on:true})
 await Promise.all([1,2,3].map(()=>bo.ok('repost',{design,on:true})))
 assert.equal((await cy.read('design',{id:design})).data.reposts,1)
 const seen=(await cy.call('api/designs')).data
 const boArtist=seen.profiles.find(p=>p.name==='Bo Prints').artist
 assert.deepEqual((await cy.read('reposts',{artist:boArtist})).data.map(r=>r.design),[design])
 assert.equal(seen.posts.length,1)
 assert.equal(seen.posts[0].name,'Ada Label')
 assert(!JSON.stringify(seen).includes(bo.cookie.split('=')[1]))

 // Comments
 assert.match(await cy.no(409,'comment',{design,body:'Hi'}),/display name/)
 await cy.no(409,'name',{name:'ada label'})
 await cy.ok('name',{name:'Cy <i>'})
 const first=await cy.ok('comment',{design,body:'  <img src=x onerror=alert(1)>\u202e Strong\u0000 back print  '})
 assert.equal(first.body,'<img src=x onerror=alert(1)> Strong  back print')
 await cy.no(409,'comment',{design,body:'<img src=x onerror=alert(1)> Strong  back print'})
 await cy.no(400,'comment',{design,body:' \u200b '})
 await cy.no(400,'comment',{design,body:'x'.repeat(1001)})
 await cy.no(400,'comment',{design,body:'http://a.b http://c.d http://e.f'})
 const reply=await ada.ok('comment',{design,body:'Thank you',to:first.id})
 assert.equal(reply.creator,true)
 assert.equal(reply.parent,first.id)
 const deeper=await bo.ok('comment',{design,body:'Agreed',to:reply.id})
 assert.equal(deeper.parent,first.id)
 await bo.no(403,'commentEdit',{design,id:first.id,body:'Changed'})
 await bo.no(403,'commentDelete',{design,id:first.id})
 await cy.no(403,'commentLike',{design,id:first.id,on:true})
 assert.equal((await bo.ok('commentLike',{design,id:first.id,on:true})).likes,1)
 assert((await cy.ok('commentEdit',{design,id:first.id,body:'Strong back print'})).edited)
 await bo.ok('comment',{design,body:'Second thread'})
 const order=async sort=>(await bo.read('comments',{id:design,sort})).data.items.map(c=>c.body)
 assert.deepEqual(await order('new'),['Second thread','Strong back print'])
 assert.deepEqual(await order('top'),['Strong back print','Second thread'])
 // Too many comments in a minute are refused.
 let last;for(let i=0;i<6;i++)last=await bo.act('comment',{design,body:'Note '+i})
 assert.equal(last.status,429)
 const page=(await cy.read('comments',{id:design,sort:'new'})).data
 assert.equal(page.total,(await cy.read('design',{id:design})).data.comments)
 // Removing a comment with replies leaves an empty placeholder. Removing the replies clears it.
 await ada.ok('report',{design,id:deeper.id,reason:'Something else'})
 await ada.no(400,'report',{design,id:deeper.id,reason:'Nope'})
 assert.equal((await ada.read('replies',{id:design,parent:first.id})).data.find(c=>c.id===deeper.id).body,'')
 await cy.ok('commentDelete',{design,id:first.id})
 const gone=(await cy.read('comments',{id:design,sort:'top'})).data.items.find(c=>c.id===first.id)
 assert(gone.gone&&!gone.body&&!gone.by&&gone.replies.length===2)
 // The moderation command works next to the running server.
 const reports=(...args)=>execFileSync(process.execPath,['--disable-warning=ExperimentalWarning','moderate.mjs',...args],{cwd:temp,env}).toString()
 assert(reports().includes(deeper.id))
 reports('remove',deeper.id)
 assert(reports().includes('0 reported'))
 assert.equal((await cy.read('replies',{id:design,parent:first.id})).data.length,1)
 await ada.ok('commentDelete',{design,id:reply.id})

 // Notifications go to the right people, once each.
 const kinds=async p=>(await p.read('notices')).data.map(n=>n.kind).sort()
 const adaKinds=await kinds(ada)
 assert.equal(adaKinds.filter(k=>k==='like').length,2)
 assert.equal(adaKinds.filter(k=>k==='repost').length,1)
 assert(adaKinds.includes('comment'))
 await cy.ok('like',{design,on:false})
 assert.equal((await kinds(ada)).filter(k=>k==='like').length,1)
 const [note]=(await ada.read('notices')).data
 const unread=(await ada.read('me')).data.unread
 assert.equal((await ada.ok('read',{id:note.id})).unread,unread-1)
 assert.equal((await ada.ok('read',{})).unread,0)

 // Moodboards: private ones exist only for their owner.
 const secret=await bo.ok('boardCreate',{name:'Secret <drop>',public:false,design})
 await bo.no(409,'boardCreate',{name:'secret <DROP>'})
 await bo.no(400,'boardCreate',{name:' '})
 assert.equal((await cy.read('board',{id:secret.id})).status,404)
 assert.equal((await fetch(url+'boards/'+secret.id)).status,404)
 assert.equal((await fetch(url+'boards/'+secret.id,{headers:{Cookie:bo.cookie}})).status,200)
 for(const [action,input] of [['boardEdit',{name:'Mine',public:true}],['boardDelete',{}],['boardSave',{design:'4',on:true}]])await cy.no(404,action,{board:secret.id,...input})
 await bo.ok('boardSave',{board:secret.id,design:'17',on:true})
 await bo.ok('boardSave',{board:'quick',design,on:true})
 await bo.no(404,'boardSave',{board:secret.id,design:'nope',on:true})
 await bo.no(400,'boardEdit',{board:(await bo.read('me')).data.boards.find(x=>x.quick).id,name:'Open',public:true})
 await bo.ok('boardEdit',{board:secret.id,name:'Open drop',public:true})
 const shared=await fetch(url+'boards/'+secret.id)
 assert.equal(shared.status,200)
 assert.match(shared.headers.get('x-robots-tag'),/noindex/)
 assert.match(await shared.text(),/Open drop — Moodboard by Bo Prints/)
 assert.equal((await cy.read('board',{id:secret.id})).data.mine,false)
 assert.deepEqual((await cy.ok('import',{designs:['4','17','4','bad']})).boards[0].designs.sort(),['17','4'])

 // Collaboration requests
 const ask={design,title:'Team hoodies',kind:'Custom graphic design',description:'Forty pieces',budget:'1500',deadline:new Date(Date.now()+9e8).toISOString().slice(0,10),email:'cy@example.com'}
 await ada.no(403,'collab',ask)
 await cy.no(409,'collab',{...ask,design:'4'})
 for(const bad of [{title:''},{kind:'Party'},{description:''},{budget:'-4'},{budget:'1e5'},{deadline:'2020-01-01'},{deadline:'2027-02-31'},{email:'nope'}])await cy.no(400,'collab',{...ask,...bad})
 const [sent]=(await cy.ok('collab',ask)).outgoing
 await cy.no(409,'collab',ask)
 const [incoming]=(await ada.read('collabs')).data.incoming
 assert.equal(incoming.email,'cy@example.com')
 assert.deepEqual((await bo.read('collabs')).data,{incoming:[],outgoing:[]})
 await bo.no(404,'collabAnswer',{id:sent.id,status:'accepted'})
 await cy.no(403,'collabAnswer',{id:sent.id,status:'accepted'})
 await ada.no(403,'collabAnswer',{id:sent.id,status:'withdrawn'})
 await ada.ok('collabAnswer',{id:sent.id,status:'accepted'})
 await cy.no(409,'collabAnswer',{id:sent.id,status:'withdrawn'})
 assert((await cy.read('notices')).data.some(n=>n.kind==='answer'&&n.accepted))
 const [second]=(await cy.ok('collab',{...ask,title:'Again'})).outgoing
 await cy.ok('collabAnswer',{id:second.id,status:'withdrawn'})
 assert.equal((await ada.read('collabs')).data.incoming.find(r=>r.id===second.id).email,null)

 // Analytics hold counts only, and one save per person.
 const stats=await ada.read('analytics',{days:7})
 assert.equal(stats.data.total.like,1)
 assert.equal(stats.data.total.repost,1)
 assert.equal(stats.data.total.save,1)
 assert.equal(stats.data.total.collab,2)
 assert.equal(stats.data.designs[0].id,design)
 assert.equal(stats.data.daily.length,7)
 for(const secretText of ['Open drop','Secret','cy@example.com','Team hoodies','Bo Prints'])assert(!stats.text.includes(secretText))

 // Requests from other sites, other methods and huge bodies.
 assert.equal((await fetch(url+'api/social',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://elsewhere.example',Cookie:bo.cookie},body:'{"action":"like"}'})).status,403)
 assert.equal((await bo.call('api/social',{action:'like',design,on:true,pad:'x'.repeat(120000)})).status,413)
 assert.equal((await bo.call('api/social',{action:'like'},'DELETE')).status,405)
 assert.equal((await fetch(url+'social.db')).status,404)

 // Everything survives a restart.
 server.kill();await new Promise(r=>server.once('exit',r));server=start();await ready()
 const kept=(await bo.read('design',{id:design})).data
 assert(kept.liked&&kept.reposted&&kept.likes===1)
 assert.equal((await bo.read('me')).data.boards.length,2)
 console.log('Server rules passed')

 // The same in a browser.
 const errors=[]
 const context=await b.newContext({viewport:{width:1280,height:900}})
 const p=await context.newPage()
 p.setDefaultTimeout(5000)
 p.on('pageerror',e=>errors.push(e.stack))
 p.on('dialog',d=>d.accept())
 await p.goto(url+'designs/'+design)
 const like=p.locator('[data-social=like]')
 await p.waitForSelector('[data-social=like] .count:text-is("1")')
 await like.click()
 await p.waitForSelector('[data-social=like][aria-pressed=true] .count:text-is("2")')
 await p.waitForTimeout(300)
 assert.equal(await like.locator('svg').evaluate(el=>getComputedStyle(el).fill),'rgb(0, 122, 255)')
 // Five fast clicks end in one agreed state.
 for(let i=0;i<5;i++)await like.click()
 await p.waitForTimeout(400)
 await p.reload()
 await p.waitForSelector('[data-social=like][aria-pressed=false] .count:text-is("1")')
 await p.focus('[data-social=like]')
 await p.keyboard.press('Enter')
 await p.waitForSelector('[data-social=like][aria-pressed=true]')
 // A failure puts everything back.
 await p.route('**/api/social',r=>r.request().method()==='POST'?r.abort():r.continue())
 await p.click('[data-social=repost]')
 await p.waitForSelector('#toast:has-text("offline")')
 await p.waitForSelector('[data-social=repost][aria-pressed=false] .count:text-is("1")')
 await p.fill('.composer [name=displayName]','Dee')
 await p.fill('.composer textarea','Kept after an error')
 await p.click('.composer .primary')
 await p.waitForSelector('.composer [role=alert]:not(:empty)')
 assert.equal(await p.inputValue('.composer textarea'),'Kept after an error')
 await p.unroute('**/api/social')
 await p.click('.composer .primary')
 await p.waitForSelector('.comment:not(.sending) .said:text-is("Kept after an error")')
 const own=p.locator('.comment',{hasText:'Kept after an error'})
 await own.locator('[data-do=edit]').click()
 await p.fill('.inline textarea','<script>window.hacked=1</script> edited')
 await p.click('.inline .primary')
 await p.waitForSelector('.said:has-text("<script>window.hacked=1</script> edited")')
 const mine=p.locator('.comment',{hasText:'edited'}).first()
 await mine.locator('[data-do=reply]').click()
 await p.fill('.inline textarea','A reply')
 await p.click('.inline .primary')
 await p.waitForSelector('.replies .said:has-text("A reply")')
 await p.locator('.replies .comment',{hasText:'A reply'}).locator('[data-do=delete]').click()
 await p.waitForSelector('.replies .said:has-text("A reply")',{state:'detached'})
 await p.click('[data-sort=top]')
 await p.waitForSelector('[data-sort=top][aria-pressed=true]')
 assert.equal(await p.evaluate(()=>window.hacked),undefined)
 // Boards
 await p.click('[data-social=board]')
 await p.fill('.newBoard [name=name]','Browser board')
 await p.click('.newBoard .primary')
 await p.waitForSelector('.boardPicks [aria-pressed=true]:has-text("Browser board")')
 await p.click('#boardsDone')
 await p.click('#saved')
 await p.click('.shelf a:has-text("Browser board")')
 await p.waitForURL('**/boards/*')
 await p.waitForSelector('.masonry article')
 await p.click('#editBoard')
 await p.fill('.sheet [name=name]','Renamed board')
 await p.check('.sheet [value=public]')
 await p.click('.sheet .primary')
 await p.waitForSelector('#shareBoard')
 const stranger=await b.newPage()
 await stranger.goto(p.url())
 await stranger.waitForSelector('h1:text-is("Renamed board")')
 assert.equal(await stranger.locator('[data-unpin],#editBoard').count(),0)
 await p.click('[data-unpin]')
 await p.waitForSelector('.boardNote:visible')
 await p.click('#deleteBoard')
 await p.waitForSelector('.boardNote:has-text("No moodboards yet")')
 await stranger.reload()
 assert.equal(await stranger.locator('.masonry').count(),0)
 // A request reaches the designer, who answers it from the notification.
 await p.goto(url+'designs/'+design)
 await p.click('#requestCollab')
 await p.fill('.collabForm [name=title]','Browser request')
 await p.selectOption('.collabForm [name=kind]','Brand collaboration')
 await p.fill('.collabForm [name=description]','Two pieces')
 await p.fill('.collabForm [name=email]','dee@example.com')
 await p.click('.collabForm .collabCta')
 await p.click('.sheet a:has-text("Track")')
 await p.waitForSelector('.request .status.pending')
 const designer=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 await designer.addCookies([{name:'stak',value:ada.cookie.split('=')[1],url}])
 const q=await designer.newPage()
 q.setDefaultTimeout(5000)
 q.on('pageerror',e=>errors.push(e.stack))
 await q.goto(url+'designs/'+design)
 assert(await q.locator('[data-social=like]').isDisabled())
 assert.equal(await q.locator('#requestCollab').count(),0)
 await q.waitForSelector('#bell b:not(:empty)')
 await q.tap('#bell')
 await q.click('#notices a:has-text("Browser request")')
 await q.click('.request:has-text("Browser request") [data-answer=accepted]')
 await q.waitForSelector('.request:has-text("Browser request") .status.accepted')
 await q.waitForSelector('.engage strong')
 assert.equal(await q.locator('.engage>div').count(),6)
 await q.tap('#bell')
 await q.click('#readAll')
 await q.waitForSelector('#readAll',{state:'detached'})
 await q.keyboard.press('Escape')
 assert(!await q.locator('#notices').evaluate(el=>el.matches(':popover-open')))
 // Reposts on a profile, with and without a published storefront.
 await p.goto(url+'designers/'+boArtist)
 await p.click('.profileTabs button:text-is("Reposts")')
 await p.waitForSelector('#grid .repostTag')
 assert.equal(await p.locator('#grid article .by').innerText(),'ADA LABEL')
 await p.click('#grid article .cover')
 await p.waitForURL('**/designs/'+design)
 // A removed design takes its activity along.
 assert.equal((await ada.call('api/designs',{id:design},'DELETE')).status,200)
 assert.equal((await bo.read('design',{id:design})).status,404)
 assert(!(await bo.read('me')).data.boards.some(x=>x.designs.includes(design)))
 assert((await cy.read('collabs')).data.outgoing.length>0)
 console.log('Browser flows passed')

 // Prototype: every size, empty at first, activity in memory, nothing sent.
 await Promise.all([[320,375],[390,430],[768,1024],[1440]].map(async widths=>{
  const page=await b.newPage({viewport:{width:widths[0],height:844},reducedMotion:'reduce'})
  page.setDefaultTimeout(6000)
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('request',r=>{if(r.url().includes('/api/'))errors.push('Prototype request '+r.url())})
  await page.goto(url+'?prototype#design/4')
  const sized=async(width,run)=>{
   await page.setViewportSize({width,height:844})
   const check=async view=>{
    const bad=await page.evaluate(()=>{
     const wide=[document.documentElement,...document.querySelectorAll('.socialBar,.acts,.discussion,.comment,dialog[open],#notices:popover-open,#boards,.boardTop,.request,.engage,.panel,.shopNav,header>.wrap')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>e.id||e.className||e.tagName)
     const small=[...document.querySelectorAll('.socialBar :is(button,a),.commentActs button,.sorts button,.sheet button,#notices button,#bell,.request button,.boardTop button,.masonry button,#boards button')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&(r.height<43.5||r.width<43.5)&&!e.disabled}).map(e=>(e.id||e.className||e.textContent)+' '+Math.round(e.getBoundingClientRect().width)+'×'+Math.round(e.getBoundingClientRect().height))
     const row=[...document.querySelectorAll('#bell,#menuToggle,.shopNav button')].filter(e=>e.getClientRects().length).map(e=>[e.matches('.shopNav button')?'tabs':'header',e.getBoundingClientRect().top])
     for(const kind of ['tabs','header'])if(new Set(row.filter(r=>r[0]===kind).map(r=>Math.round(r[1]/9))).size>1)wide.push(kind+' on two lines')
     return [...wide.map(x=>'wide '+x),...small.map(x=>'small '+x)]
    })
    errors.push(...bad.filter(x=>!(width>960&&x.startsWith('small bell'))).map(x=>width+' '+view+': '+x))
   }
   const go=async(key,wait)=>{await page.evaluate(k=>{location.hash=k},key);await page.waitForSelector(wait)}
   await run(check,go)
  }
  const zeros=async selector=>assert(await page.locator(selector).evaluateAll(all=>all.length>0&&all.every(e=>/^(0%?|–)$/.test(e.textContent.trim()))),selector+' starts at zero')
  for(const width of widths)await sized(width,async(check,go)=>{
   await go('design/4','.socialBar .count')
   await page.waitForSelector('[data-social=like]:not(:disabled)')
   await zeros('.socialBar .count')
   assert.equal(await page.locator('.comment,.act[aria-pressed=true],.act.kept').count(),0)
   await check('empty design')
   await go('saved','.boardNote')
   assert.equal(await page.locator('.shelf li,article').count(),0)
   await check('empty boards')
   await page.click('#creator');await page.waitForSelector('.engage')
   // Looking at designs counts as opens, so only saves and follows are sure to be zero here.
   await zeros('.stats div:nth-child(n+4) strong');await zeros('.engage strong')
   assert.equal(await page.locator('.request').count(),0)
   assert.equal(await page.locator('#bell b').textContent(),'')
   await check('empty studio')
   await page.click('#bell');await page.waitForSelector('#notices .quiet');await check('empty notifications');await page.click('#closeNotices')
   await page.click('#visitor')
  })
  // The person's own activity fills the same screens.
  const board=await page.evaluate(async()=>{
   await demoSocial.act('like',{design:'4',on:true})
   await demoSocial.act('repost',{design:'4',on:true})
   await demoSocial.act('comment',{design:'4',body:'The tiger sits a little high for me. Drop it two centimeters and the headline gets room to breathe.'})
   await demoSocial.act('collab',{design:'4',title:'Karting team jerseys',kind:collabKinds[0],description:'Forty long-sleeve jerseys with our numbers on the back.',budget:'2400',deadline:'',email:'theo@example.com'})
   await demoSocial.act('boardCreate',{name:'Ink and waves',public:true,design:'21'})
   const id=(await demoSocial.read('me')).boards.find(b=>b.name==='Ink and waves').id
   await demoSocial.act('boardSave',{board:id,design:'17',on:true})
   changeView(true)
   await demoSocial.act('repost',{design:'17',on:true})
   changeView(false)
   return id
  })
  for(const width of widths)await sized(width,async(check,go)=>{
   await go('design/4','.comment')
   await check('design')
   assert.equal(await page.locator('[data-social=like] .count').innerText(),'1')
   await page.click('[data-social=board]');await check('board sheet');await page.click('#closeSheet')
   await page.click('#requestCollab');await check('request sheet');await page.click('#closeSheet')
   await page.locator('[data-do=reply]').first().click();await check('reply')
   await go('saved','.shelf li');await check('boards')
   await go('board/'+board,'.masonry article');await check('board')
   await go('artist/4','[data-shop=reposts]')
   await page.click('[data-shop=reposts]');await page.waitForSelector('.repostTag');await check('reposts')
   await page.click('#creator');await page.waitForSelector('.engage');await check('studio')
   await page.click('#bell');await page.waitForSelector('#notices li');await check('notifications');await page.click('#closeNotices')
   await page.click('#visitor')
  })
  await page.close()
 }))
 assert.deepEqual(errors,[])
 console.log('Seven screen sizes passed')
}finally{
 if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1
}
