// Availability, requests from a portfolio, the directory, the home page and the menu, from both sides of a job.
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync,readdirSync,writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
import {finish} from './qa-kit.mjs'
// Runs on a copy, so nothing in data changes.
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')))cpSync(f,temp+'/'+f,{recursive:true})
// Two profiles from before the three states: only a yes says something.
const before=(name,available)=>({owner:randomUUID(),artist:randomUUID(),name,available,city:'',country:'',bio:'',link:'',cover:'',social:'',social2:'',social3:'',social4:'',social5:''})
mkdirSync(temp+'/data')
const yes=before('Earlier yes',true),no=before('Earlier no',false)
writeFileSync(temp+'/data/studio.json',JSON.stringify({profiles:[yes,no],events:[]}))
const url='http://127.0.0.1:3197'
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3197'},stdio:'inherit'})
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
class Person{
 async call(path,body,method='POST'){
  const res=await fetch(url+path,{method:body?method:'GET',headers:{...(body&&{'Content-Type':'application/json'}),Origin:url,...(this.cookie&&{Cookie:this.cookie})},body:body&&JSON.stringify(body)})
  this.cookie??=res.headers.get('set-cookie')?.split(';')[0]
  const text=await res.text()
  return {status:res.status,text,data:res.ok&&text?JSON.parse(text):null}
 }
 async is(status,path,body,method){const r=await this.call(path,body,method);assert.equal(r.status,status,path+' '+r.text);return r.data}
}
const piece=async n=>'data:image/webp;base64,'+(await sharp('dist/'+n+'.webp').resize(500).webp().toBuffer()).toString('base64')
try{
 for(let i=0;i<50;i++)try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
 const ada=new Person(),bo=new Person(),cy=new Person(),brand=new Person()
 for(const [who,name,city,works] of [[ada,'Ada Prints','Lisbon',['20','21','27']],[bo,'Bo Works','Austin',['24']],[cy,'Cy Threads','Seoul',['28']]]){
  await who.is(200,'/api/designs',{title:'Piece '+works[0],name,city,link:'',category:'T-Shirts',style:'Gothic',photos:[await piece(works[0])]})
  for(const n of works.slice(1))await who.is(200,'/api/designs',{title:'Piece '+n,name,city,link:'',category:'Hoodies',style:'Abstract',photos:[await piece(n)]})
 }
 // Availability: three states, only for your own profile, and the rest of the profile stays.
 await ada.is(200,'/api/profile',{name:'Ada Prints',city:'Lisbon',country:'Portugal',bio:'Hand-drawn prints.',availability:'open'})
 assert.equal((await brand.call('/api/profile',{availability:'open'},'PATCH')).status,400)
 await ada.is(400,'/api/profile',{availability:'busy'},'PATCH')
 await ada.is(400,'/api/profile',{name:'Ada Prints',availability:'busy'})
 await bo.is(200,'/api/profile',{availability:'limited'},'PATCH')
 const {me,profiles}=await ada.is(200,'/api/profile',{availability:'closed'},'PATCH')
 assert.deepEqual([me.availability,me.available,me.bio,me.country],['closed',false,'Hand-drawn prints.','Portugal'])
 const stateOf=p=>profiles.find(x=>x.artist===p.artist).availability
 assert.deepEqual([stateOf(yes),stateOf(no)],['open',''])
 await ada.is(200,'/api/profile',{availability:'open'},'PATCH')
 // Requests without a design.
 const ask={action:'collab',title:'Spring drop',kind:'Brand collaboration',description:'Six graphics',budget:'2500',deadline:'',email:'brand@example.com'}
 const [sent]=(await brand.is(200,'/api/social',{...ask,artist:me.artist})).outgoing
 assert.deepEqual([sent.design,sent.designTitle,sent.budget],[null,'',2500])
 await brand.is(409,'/api/social',{...ask,artist:me.artist})
 await brand.is(404,'/api/social',{...ask,artist:randomUUID()})
 await brand.is(404,'/api/social',ask)
 await brand.is(409,'/api/social',{...ask,artist:'2'})
 await ada.is(403,'/api/social',{...ask,artist:me.artist})
 const incoming=(await ada.is(200,'/api/social?view=collabs')).incoming
 assert.deepEqual([incoming.length,incoming[0].email],[1,'brand@example.com'])

 const open=async(who,options)=>{
  const context=await b.newContext({reducedMotion:'reduce',...options}),page=await context.newPage()
  if(who)await context.addCookies([{name:'stak',value:who.cookie.split('=')[1],url}])
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(20000)
  return page
 }
 const errors=[],phone={viewport:{width:390,height:844},isMobile:true,hasTouch:true}
 // A brand on a phone: home page, directory, portfolio, request.
 const client=new Person();await client.call('/api/designs')
 const p=await open(client,phone)
 await p.goto(url)
 await p.waitForSelector('#hero h2')
 assert.match(await p.innerText('#hero h1'),/apparel creativity comes together/i)
 for(const act of await p.locator('.platformActs>*').all()){const box=await act.boundingBox();assert(box.y+box.height<844&&box.height>=44)}
 await p.tap('.platformActs [data-path=portfolio]')
 await p.waitForSelector('#onModels [data-start-campaign]')
 await p.tap('.hirePost [data-brief]')
 await p.waitForSelector('#makerNext')
 await p.goBack()
 await p.waitForSelector('#hero h2')
 await p.locator('.hirePost [data-brief]').tap()
 await p.waitForSelector('.makerForm [name=brand]')
 await p.goBack()
 await p.waitForSelector('#hero h2')
 await p.tap('.platformActs [data-path=brand]')
 await p.tap('#onModels .brandLinks a')
 await p.waitForURL('**/designers')
 await p.waitForSelector('.talentCard')
 // Real designers come first and samples are apart, without a status and without a request button.
 assert.equal(await p.innerText('#findTotal').then(s=>s.toLowerCase()),'3 designers · 5 samples')
 assert.deepEqual([await p.locator('.findResults>.findGrid .talentCard').count(),await p.locator('.findSamples .talentCard .sampleMark').count()],[3,5])
 assert.equal(await p.locator('.talentCard:has(.sampleMark) :is(.availability,[data-collab])').count(),0)
 await p.tap('[data-tab=available]')
 assert.deepEqual((await p.locator('.talentCard h3').allInnerTexts()).map(s=>s.toLowerCase()).sort(),['ada prints','bo works'])
 assert.equal(await p.locator('.sampleSplit').count(),0)
 const card=p.locator('.talentCard',{hasText:/ada prints/i})
 for(const part of ['.talentWho p','.availability.open','.talentTags','.talentMain img','[data-collab]'])assert(await card.locator(part).first().isVisible(),part)
 await card.locator('.talentOpen').tap()
 await p.waitForSelector('#heading [data-inquire]')
 assert(await p.isVisible('.hireLine .availability.open'))
 // The copy at the bottom shows only once the first button is off screen.
 assert(!await p.isVisible('.stickyHire'))
 await p.evaluate(()=>scrollTo(0,document.body.scrollHeight))
 await p.waitForSelector('.stickyHire.on')
 await p.tap('.stickyHire button')
 assert.equal(await p.locator('.collabForm [name=design]').count(),4)
 await p.fill('[name=displayName]','Phone Brand')
 await p.fill('.collabForm [name=title]','Capsule prints')
 await p.selectOption('.collabForm [name=kind]','Full collection design')
 await p.fill('.collabForm [name=description]','Three hoodies')
 await p.locator('.collabForm [name=design]').nth(1).check()
 await p.fill('.collabForm [name=budget]','900')
 await p.fill('.collabForm [name=email]','phone@example.com')
 await p.tap('.collabForm .collabCta')
 await p.waitForSelector('.sheet h2:text-is("Request sent")')
 await p.tap('.sheet a.primary')
 await p.waitForSelector('.request h3:text-is("Capsule prints")')
 // The menu holds what the bar has no room for.
 await p.tap('#menuToggle')
 for(const item of ['#primary [data-brief]','#primary [data-upload]','#primary a[href="#saved"]'])assert(await p.isVisible(item),item)
 await p.tap('#primary [data-brief]')
 await p.waitForSelector('.makerForm [name=brand]')
 // The designer: answers, then changes the status with one press.
 const d=await open(ada,{viewport:{width:1366,height:860}})
 await d.goto(url+'/#studio/requests')
 await d.waitForSelector('.request')
 assert.equal(await d.locator('.request').count(),2)
 assert.match(await d.innerText('.request:has(h3:text-is("Spring drop")) dl'),/none in particular/i)
 await d.click('.request:has(h3:text-is("Capsule prints")) [data-answer=accepted]')
 await d.waitForSelector('.status.accepted')
 assert(await d.isVisible('#primary a[href="#studio"]')&&!await d.isVisible('#primary a[href="/for-designers"]'))
 await d.click('[data-state=limited]')
 await d.waitForSelector('[data-state=limited][aria-pressed=true]')
 await d.waitForFunction(()=>!document.querySelector('.workChoices button:disabled'))
 const design=(await ada.call('/api/designs')).data.posts.find(x=>x.mine).id
 const v=await open(null,{viewport:{width:1366,height:860}})
 await v.goto(url+'/designs/'+design)
 await v.waitForSelector('.maker .availability.limited')
 await v.goto(url+'/designs/16')
 await v.waitForSelector('.socialBar .sampleNote')
 await v.click('#requestCollab')
 await v.waitForSelector('.sheet [data-brief]')
 assert.equal(await v.locator('.collabForm').count(),0)
 await v.click('.sheet a.outline')
 await v.waitForURL('**/designers')
 // Keyboard: the first Tab stops of the banner are its two main actions.
 await v.goto(url)
 await v.waitForSelector('#hero h2')
 await v.focus('#upload');await v.keyboard.press('Tab')
 assert.equal(await v.evaluate(()=>document.activeElement.textContent),'I’m a designer')
 await v.keyboard.press('Tab');await v.keyboard.press('Enter')
 await v.waitForSelector('#onModels [data-purpose=brand]:focus')
 await v.click('#headerBrief')
 await v.waitForSelector('.makerForm [name=brand]')
 await v.goBack()
 // The styles next to the title open the directory with that filter.
 await v.waitForSelector('#hireStyles a')
 const style=await v.locator('#hireStyles strong').first().textContent()
 await v.click('#hireStyles a >> nth=0')
 await v.waitForSelector('.findChips .chip')
 assert.equal((await v.innerText('.findChips .chip')).trim(),style)
 await v.goto(url)
 await v.waitForSelector('#hero h2')
 // Searching hides the hiring section along with the banner.
 await v.fill('#query','hoodie')
 assert(!await v.isVisible('#hire'))
 // Every size: nothing runs off the page and nothing in the bar overlaps.
 for(const page of [v,d])for(const path of ['/','/designers','/designers/'+me.artist,'/designers/0','/designs/'+design]){
  await page.goto(url+path)
  await page.waitForSelector('#hero h2:visible,.talentCard,[data-inquire],#customizeStore,.identity,.listing')
  for(const width of [320,375,390,430,768,961,1024,1280,1440,1920]){
   await page.setViewportSize({width,height:850})
   const bad=await page.evaluate(()=>{
    const wrong=[],seen=[...document.querySelectorAll('header .logo,#primary>a,header .search,#saved,#bell,#headerBrief,#upload,#menuToggle')].filter(el=>el.offsetWidth).map(el=>el.getBoundingClientRect())
    if(document.documentElement.scrollWidth>innerWidth)wrong.push('page')
    seen.forEach((a,i)=>{if(a.right>innerWidth)wrong.push('bar');for(const c of seen.slice(i+1))if(a.left<c.right-1&&c.left<a.right-1&&a.top<c.bottom-1&&c.top<a.bottom-1)wrong.push('overlap')})
    for(const el of document.querySelectorAll('.platformActs>*,.hireCopy .primary,#hireStyles a,.talentActs>*,.findBar button'))if(el.scrollWidth>el.clientWidth+1)wrong.push(el.textContent)
    return wrong
   })
   assert.deepEqual(bad,[],path+' at '+width)
  }
 }
 // Prototype: no label starts out available. The one you can edit shows what you choose, and still says that it is made up.
 await v.goto(url+'/?prototype#artist/4')
 await v.waitForSelector('.shopBio .sampleNote')
 assert.equal(await v.locator('.shopBio .availability').count(),0)
 await v.click('#creator')
 await v.waitForSelector('.workChoices')
 await v.click('.workChoices [data-state=limited]')
 await v.waitForSelector('.workChoices [data-state=limited][aria-pressed=true]')
 await v.click('#visitor')
 await v.evaluate(()=>{location.hash='artist/4'})
 await v.waitForSelector('.shopBio .availability.limited')
 assert(await v.isVisible('.shopBio .sampleNote'))
 await v.goto(url+'/?prototype#artist/0')
 await v.waitForSelector('.shopBio .sampleNote')
 assert.equal(await v.locator('.shopBio .availability').count(),0)
 assert(!/storefront/i.test(await v.innerText('body')))
 assert.deepEqual(errors,[])
 console.log('Availability, direct requests, directory, home page, menu, keyboard and ten widths passed.')
}finally{if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1}
