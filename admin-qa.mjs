// The admin area, designer setup, private links and reports. Needs the local accounts database (npm run setup).
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync,readFileSync} from 'node:fs'
import {spawn,spawnSync} from 'node:child_process'
import pg from 'pg'
import {finish,launchOptions} from './qa-kit.mjs'

assert(process.env.DATABASE_URL,'Run npm run setup first.')
const db=new pg.Client({connectionString:process.env.DATABASE_URL})
await db.connect()
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','limits.mjs','themes.mjs','market.mjs','studio.mjs','directory.mjs','ratings.mjs','seo.mjs','social.mjs','brief-files.mjs','designs.mjs','moderation.mjs','erase.mjs','admin.mjs','make-admin.mjs','mockups.mjs','reviews.mjs','mockup-core.mjs','design-core.mjs','design-fx.mjs','print-core.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3192/',env={...process.env,SITE_URL:'',PORT:'3192'}
const server=spawn(process.execPath,['server.mjs'],{cwd:temp,env,stdio:'inherit'})
const makeAdmin=email=>spawnSync(process.execPath,['make-admin.mjs',email],{cwd:temp,env,encoding:'utf8'})
const browser=await chromium.launch(launchOptions())
const stamp=Date.now(),boss='boss-'+stamp+'@stak.example',artist='artist-'+stamp+'@stak.example',label='Label '+stamp,password='correct horse '+stamp
const errors=[]
const post=(path,body,cookie='')=>fetch(url+'api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),Cookie:cookie},body:JSON.stringify(body)})
const cookieOf=async context=>(await context.cookies()).filter(c=>c.name.startsWith('stak')).map(c=>c.name+'='+c.value).join('; ')
const gallery=async(cookie='')=>(await fetch(url+'api/designs',{headers:{Cookie:cookie}})).json()
const shots=process.env.SHOTS
const shot=async(page,name)=>{if(shots){await page.waitForTimeout(400);await page.screenshot({path:shots+'/'+name+'.png'})}}
const fits=async page=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),page.url()+' is too wide')
try{
 for(let i=0;i<50;i++){
  try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
 }
 const contexts=[]
 for(const viewport of [{width:1440,height:900},{width:390,height:844},{width:1280,height:800}])contexts.push(await browser.newContext({viewport}))
 const [admin,designer,visitor]=contexts
 const [a,d,v]=await Promise.all(contexts.map(c=>c.newPage()))
 for(const page of [a,d,v]){
  page.setDefaultTimeout(8000)
  page.on('pageerror',err=>errors.push(err.message))
  page.on('dialog',box=>box.accept())
 }

 // The public test account can't become an admin. A new admin gets a private link.
 assert.equal(makeAdmin('test@stak.example').status,1)
 const link=makeAdmin(boss).stdout.match(/http\S+/)[0]
 await a.goto(link)
 await a.fill('.claim [name=password]',password)
 await a.fill('#confirmPassword',password)
 await shot(a,'admin-claim')
 await a.click('.claim .primary')
 await a.waitForSelector('.adminStats')
 await shot(a,'overview-empty')

 // Nobody else can reach the admin area, or learn that it exists.
 for(const view of ['overview','users','content','reports'])assert.equal((await fetch(url+'api/admin?view='+view)).status,404)
 assert.equal((await post('admin',{action:'designerAdd',name:'Nope',agreed:'on'})).status,404)
 await v.goto(url+'#admin')
 await v.waitForSelector('#adminLogin')
 assert(!await v.locator('#adminLink').isVisible())

 // Add a designer, with designs, before they have a login.
 await a.click('#addDesigner')
 await a.fill('dialog [name=name]',label)
 await a.fill('dialog [name=city]','Montreal')
 await a.fill('dialog [name=bio]','Hand-drawn lettering.')
 await a.fill('dialog [name=email]',artist)
 await a.selectOption('dialog [name=availability]','limited')
 await a.check('dialog [name=agreed]')
 await shot(a,'add-designer')
 await a.click('dialog form .primary')
 await a.waitForSelector('#makeLink')
 const id=a.url().split('/').pop()
 for(const [title,file] of [['First tee','dist/4.webp'],['Second tee','dist/5.webp']]){
  await a.click('#designerUpload')
  await a.setInputFiles('#photo',file)
  await a.fill('dialog [name=title]',title)
  await a.check('dialog [name=category][value="T-Shirts"]',{force:true})
  await a.click('#publish')
  await a.waitForSelector('.adminRow :text-is("'+title+'")')
 }
 await a.setInputFiles('#designerPicture','dist/4.webp')
 await a.waitForSelector('.userTop .face img')
 await a.click('#designerEdit')
 assert.equal(await a.inputValue('dialog [name=bio]'),'Hand-drawn lettering.')
 assert.equal(await a.inputValue('dialog [name=availability]'),'limited')
 await a.fill('dialog [name=country]','Canada')
 await a.click('dialog form .primary')
 await a.waitForSelector('dd:text-is("Montreal, Canada")')
 const seen=await gallery()
 assert.equal(seen.posts.filter(p=>p.name===label).length,2)
 assert.equal(seen.profiles.find(p=>p.name===label).country,'Canada')

 // An owner id would open a profile without a login, so it never leaves the server, and it would not work here either.
 const boss_=await cookieOf(admin),answers=[]
 for(const view of ['overview','users','reports','content&kind=design','user&id='+id])answers.push(await (await fetch(url+'api/admin?view='+view,{headers:{Cookie:boss_}})).text())
 const owner=JSON.parse(readFileSync(temp+'/data/studio.json')).profiles.find(p=>p.name===label).owner
 assert(!answers.join().includes(owner))
 assert.equal((await gallery('stak='+owner)).me,null)

 // A new link turns off the old one.
 await a.click('#makeLink')
 const old=await a.inputValue('#claimLink')
 await a.click('#makeLink')
 await a.waitForFunction(was=>document.getElementById('claimLink').value!==was,old)
 const fresh=await a.inputValue('#claimLink')
 await a.evaluate(()=>scrollTo(0,0))
 await shot(a,'designer-page')
 await d.goto(old)
 await d.waitForSelector('h1:text("This link does not work")')
 await d.goto(url)
 await d.goto(fresh)
 await d.waitForSelector('.claim h1:text("'+label+'")')
 assert.equal(await d.inputValue('.claim [name=email]'),artist)
 await fits(d)
 await shot(d,'claim-phone')
 const token=fresh.split('/').pop()
 assert.equal((await post('account',{action:'claim',token,email:artist,password:'short'})).status,400)
 assert.equal((await post('account',{action:'claim',token,email:boss,password})).status,409)
 await d.fill('.claim [name=password]',password)
 await d.fill('#confirmPassword','something else')
 await d.click('.claim .primary')
 await d.waitForSelector('.claim .problem:text("The passwords do not match.")')
 await d.click('[aria-label="Show password"]')
 assert.equal(await d.getAttribute('#confirmPassword','type'),'text')
 await shot(d,'claim-mismatch')
 await d.fill('#confirmPassword',password)
 await d.click('.claim .primary')
 await d.waitForSelector('#heading h2:text-is("'+label+'")')
 assert.equal((await post('account',{action:'claim',token,email:'late-'+artist,password})).status,404)
 const hers=await cookieOf(designer)
 assert.equal((await gallery(hers)).posts.filter(p=>p.mine).length,2)
 assert.equal((await fetch(url+'api/admin?view=users',{headers:{Cookie:hers}})).status,404)
 // From here on the admin can moderate the page, but not act as the designer.
 for(const action of ['designerUpload','designerEdit','designerPicture','designerLink','designerRemove'])assert.equal((await post('admin',{action,id},boss_)).status,409,action)

 // A visitor without an account reports a design. The admin hides it, then shows it again.
 const work=(await gallery()).posts.find(p=>p.title==='First tee')
 await v.goto(url+'designs/'+work.id)
 await v.click('.reportLink')
 await v.fill('dialog [name=note]','The original is <b>mine</b>')
 await shot(v,'report')
 await v.click('dialog form .primary')
 await v.waitForSelector('#toast:text("Thanks.")')
 assert.equal((await post('report',{kind:'design',id:work.id,reason:'Stolen artwork'},hers)).status,403)
 assert.equal((await post('report',{kind:'design',id:'nope',reason:'Stolen artwork'})).status,404)
 await a.goto(url+'#admin/reports')
 await a.waitForSelector('.reasonList :text("The original is <b>mine</b>")')
 await shot(a,'reports')
 await a.click('[data-act=hide]')
 await a.waitForSelector('.adminIntro:text("No open reports")')
 const image=url+work.image
 assert.equal((await fetch(image)).status,404)
 assert.equal((await fetch(image,{headers:{Cookie:hers}})).status,200)
 assert.equal((await fetch(url+'designs/'+work.id)).status,404)
 assert(!(await (await fetch(url+'sitemap.xml')).text()).includes(work.id))
 assert(!(await gallery()).posts.some(p=>p.id===work.id))
 await d.goto(url+'#design/'+work.id)
 await d.reload()
 await d.waitForSelector('.hiddenNote')
 await a.goto(url+'#admin/content')
 await a.waitForSelector('.adminRow .state:text("Hidden")')
 await shot(a,'content')
 await a.click('[data-act=show]')
 await a.waitForSelector('.state',{state:'detached'})
 assert.equal((await fetch(image)).status,200)

 // Comments can go from the admin area.
 assert.equal((await post('social',{action:'comment',design:work.id,body:'Nice lettering'},hers)).status,200)
 await a.goto(url+'#admin/content/comment')
 await a.click('.adminRow:has-text("Nice lettering") [data-act=remove]')
 await a.waitForSelector('.adminRow:has-text("Nice lettering")',{state:'detached'})
 assert.equal((await post('social',{action:'comment',design:work.id,body:'Second comment'},hers)).status,200)

 // A reported brief shows its brand and terms. Hiding and removing work from the same row.
 const terms={brand:'Northline',title:'Back print '+stamp,kind:'Custom apparel graphic',garments:['Hoodies'],styles:['Vintage'],count:1,outputs:['Back graphics'],usage:['Commercial usage'],description:'One large print for the back of a hoodie',fixed:true,min:900,deadline:new Date(Date.now()+9e8).toISOString().slice(0,10),delivery:new Date(Date.now()+3e9).toISOString().slice(0,10)}
 const brief=await (await post('social',{action:'briefPost',...terms},hers)).json()
 const open=async(cookie='')=>(await fetch(url+'briefs/'+brief.id,{headers:{Cookie:cookie}})).status
 await v.goto(url+'briefs/'+brief.id)
 await v.click('.reportLink')
 await v.click('dialog form .primary')
 await v.waitForSelector('#toast:text("Thanks.")')
 await a.goto(url+'#admin/reports')
 await a.waitForSelector('.adminRow:has-text("Brief from Northline · $900")')
 await shot(a,'reported-brief')
 await a.click('[data-act=hide]')
 await a.waitForSelector('.adminIntro:text("No open reports")')
 assert.deepEqual([await open(),await open(hers),await open(boss_)],[404,200,200])
 assert.equal((await (await fetch(url+'api/social?view=briefs')).json()).total,0)
 await a.goto(url+'#admin/content/brief')
 await a.click('[data-act=show]')
 await a.waitForSelector('.state',{state:'detached'})
 assert.equal(await open(),200)
 await a.click('[data-act=remove]')
 await a.waitForSelector('.adminList:has-text("Nothing here yet.")')
 assert.equal(await open(hers),404)
 const kept=await (await post('social',{action:'briefPost',...terms},hers)).json()

 // The first campaign of a brand waits for a yes, and only then others see it. The next one is live at once.
 const {image:shoot}=await (await post('brief-image',{photo:'data:image/webp;base64,'+readFileSync('dist/4.webp').toString('base64')},hers)).json()
 const campaign=title=>({action:'campaignPost',brand:label,title,about:'A campaign about one print on one long road.',photos:[{image:shoot}],prints:[{id:'p1',design:'',name:'Zed',photo:shoot}],rights:true,consent:true})
 const first=await (await post('social',campaign('First campaign'),hers)).json(),reach=async(cookie='')=>(await fetch(url+'campaigns/'+first.slug,{headers:{Cookie:cookie}})).status
 assert.deepEqual([first.state,await reach(),await reach(hers),await reach(boss_)],['review',404,200,200])
 await a.goto(url+'#admin')
 await a.reload()
 await a.waitForSelector('#adminLink:has-text("(1)")',{state:'attached'})
 await a.goto(url+'#admin/content/campaign')
 await a.click('.adminList a:text-is("Check")')
 await a.waitForSelector('#checkNote')
 await shot(a,'campaign-check')
 await a.click('[data-check=no]')
 assert.equal(await a.locator('#checkNote').count(),1)
 await a.click('[data-check=yes]')
 await a.waitForSelector('#checkNote',{state:'detached'})
 assert.equal(await reach(),200)
 assert.equal((await (await post('social',campaign('Second campaign'),hers)).json()).state,'live')
 await a.goto(url+'#admin/content/campaign')
 await a.click('.adminRow:has-text("First campaign") [data-act=hide]')
 await a.waitForSelector('.state')
 assert.deepEqual([await reach(),await reach(hers)],[404,200])

 // Suspending logs the designer out and takes everything out of sight. Reactivating brings it back.
 await a.goto(url+'#admin/users')
 await a.fill('#adminQuery',artist)
 await a.click('.adminRow a:text-is("'+label+'")')
 // A pick for Designers to Watch reaches the directory. Only admins can make one.
 const picked=async()=>Object.values((await gallery()).directory).filter(d=>d.watch).length
 assert.equal(await picked(),0)
 await a.click('#watch')
 await a.waitForSelector('#watch[aria-pressed=true]')
 assert.equal(await picked(),1)
 await a.click('#watch')
 await a.waitForSelector('#watch[aria-pressed=false]')
 assert.equal(await picked(),0)
 assert.equal((await post('admin',{action:'designerWatch',id:artist,on:true},hers)).status,404)
 await a.click('#suspend')
 await a.waitForSelector('.userTop .state:text("Suspended")')
 const gone=await gallery()
 assert(!gone.posts.some(p=>p.name===label)&&!gone.profiles.some(p=>p.name===label))
 const talk=async()=>(await (await fetch(url+'api/social?view=comments&id='+work.id)).text())
 assert(!(await talk()).includes('Second comment'))
 assert.equal((await fetch(url+'briefs/'+kept.id)).status,404)
 assert.equal((await gallery(hers)).me,null)
 const login=await post('account',{action:'login',email:artist,password})
 assert.equal(login.status,403)
 await a.click('#suspend')
 await a.waitForSelector('.userTop .state',{state:'detached'})
 assert.equal((await post('account',{action:'login',email:artist,password})).status,200)
 assert((await talk()).includes('Second comment'))
 assert.equal((await fetch(url+'briefs/'+kept.id)).status,200)
 // An admin account can't be suspended.
 const me=JSON.parse(await (await fetch(url+'api/admin?view=users&q='+boss,{headers:{Cookie:boss_}})).text()).items[0]
 assert.equal((await post('admin',{action:'suspend',id:me.id,on:true},boss_)).status,403)

 // Deleting a designer who never took over removes the page and the files.
 const extra=await (await post('admin',{action:'designerAdd',name:'Extra '+stamp,agreed:'on'},boss_)).json()
 assert.equal((await post('admin',{action:'designerAdd',name:label,agreed:'on'},boss_)).status,400)
 assert.equal((await post('admin',{action:'designerAdd',name:'No consent '+stamp},boss_)).status,400)
 assert.equal((await post('admin',{action:'designerAdd',name:'Bad link '+stamp,agreed:'on',social:'instagram'},boss_)).status,400)
 await a.goto(url+'#admin/user/'+extra.id)
 await a.click('#designerRemove')
 await a.waitForSelector('#adminQuery')
 assert(!(await gallery()).profiles.some(p=>p.name==='Extra '+stamp))

 // Every admin page fits on a phone.
 await a.goto(url+'#admin')
 await a.waitForSelector('.adminStats')
 await shot(a,'overview')
 await a.setViewportSize({width:390,height:844})
 for(const page of ['admin','admin/users','admin/content','admin/reports','admin/user/'+me.id]){
  await a.goto(url+'#'+page)
  await a.waitForSelector('#adminBody>:not([role=status])')
  await fits(a)
  await shot(a,'phone-'+page.replaceAll('/','-').slice(0,20))
 }
 await a.setViewportSize({width:1000,height:800})
 await fits(a)
 await shot(a,'narrow')
 assert.deepEqual(errors,[])
 console.log('Admin checks passed')
}finally{
 if(!await finish({browser:browser,servers:[server],folders:[temp]}))process.exitCode=1
 await db.query('delete from accounts where email=any($1)',[[boss,artist]])
 await db.query('delete from claims where email=any($1)',[[boss,artist]])
 await db.end()
}
