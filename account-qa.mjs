// Runs against the local accounts database. Start it with npm run setup first.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync,writeFileSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
import pg from 'pg'
import {finish} from './qa-kit.mjs'

assert(process.env.DATABASE_URL,'Run npm run setup first.')
const db=new pg.Client({connectionString:process.env.DATABASE_URL})
await db.connect()
const social=(body,headers={})=>fetch(url+'api/social',{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),...headers},body:JSON.stringify(body)})
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','limits.mjs','themes.mjs','market.mjs','studio.mjs','directory.mjs','ratings.mjs','seo.mjs','social.mjs','brief-files.mjs','designs.mjs','moderation.mjs','erase.mjs','admin.mjs','mockups.mjs','reviews.mjs','mockup-core.mjs','design-core.mjs','design-fx.mjs','print-core.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3191/'
const start=()=>spawn(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,SITE_URL:'',PORT:'3191'},stdio:'inherit'})
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
const errors=[]
const stamp=Date.now(),email='qa-'+stamp+'@stak.example',password='correct horse '+stamp,label='QA '+stamp
// A profile from before uploads needed an account.
const oldCookie=randomUUID()
mkdirSync(temp+'/data')
writeFileSync(temp+'/data/studio.json',JSON.stringify({profiles:[{owner:oldCookie,artist:randomUUID(),name:label,available:false,city:'',country:'',bio:'',link:'',cover:'',social:'',social2:'',social3:'',social4:'',social5:''}],events:[]}))
let server=start()
const ready=async()=>{
 for(let i=0;i<50;i++){
  try{await fetch(url);return}catch{await new Promise(r=>setTimeout(r,100))}
 }
 throw Error('Server did not start')
}
const post=(body,headers={})=>fetch(url+'api/account',{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),...headers},body:JSON.stringify(body)})
const logIn=async(page,secret=password)=>{
 await page.click('#account')
 await page.fill('dialog [name=email]',email.toUpperCase())
 await page.fill('dialog [name=password]',secret)
 await page.click('dialog form .primary')
}
try{
 await ready()
 const first=await browser.newContext(),second=await browser.newContext({viewport:{width:390,height:844}})
 const p=await first.newPage(),q=await second.newPage()
 for(const page of [p,q]){
  page.setDefaultTimeout(5000)
  page.on('pageerror',err=>errors.push(err.message))
 }

 // A profile made before signing up moves into the new account.
 await first.addCookies([{name:'stak',value:oldCookie,url}])
 await p.goto(url+'#studio')
 await p.waitForSelector('#heading h2:text-is("'+label+'")')
 assert.equal(await p.locator('#edit').count(),0)
 // With accounts on, a browser cookie is not enough to react. Saves stay in the browser until sign-up.
 assert.equal((await social({action:'like',design:'4',on:true},{Cookie:'stak='+oldCookie})).status,401)
 await p.goto(url+'designs/17')
 await p.click('[data-social=board]')
 await p.click('#deviceSave')
 await p.click('[data-social=like]')
 await p.waitForSelector('dialog :text("Log in to like this design.")')
 await p.click('#cancel')
 await p.goto(url+'#studio')
 await p.click('#studioSignup')
 await p.fill('dialog [name=email]',email)
 await p.fill('dialog [name=password]','short')
 await p.fill('#confirmPassword','short')
 await p.click('dialog form .primary')
 assert(await p.locator('dialog').isVisible())
 // Both passwords have to be the same before anything is sent.
 await p.fill('dialog [name=password]',password)
 await p.fill('#confirmPassword',password+'x')
 await p.click('dialog form .primary')
 await p.waitForSelector('#message:text("The passwords do not match.")')
 assert.equal((await db.query('select 1 from accounts where email=$1',[email])).rowCount,0)
 await p.fill('#confirmPassword',password)
 assert.equal(await p.textContent('#message'),'')
 await p.click('dialog form .primary')
 await p.waitForSelector('dialog',{state:'hidden'})
 await p.waitForSelector('#heading h2:text-is("'+label+'")')
 const session=(await first.cookies()).find(c=>c.name==='stak_session')
 assert(session.httpOnly&&session.sameSite==='Lax')

 await p.click('#saved')
 await p.waitForSelector('article:only-child [href="/designs/17"]')
 assert.equal(await p.evaluate(()=>localStorage.stakSaved),undefined)
 await p.click('nav a[href="#studio"]')
 await p.waitForSelector('#heading h2:text-is("'+label+'")')

 // Neither the password nor the session token is stored as written.
 const {rows:[row]}=await db.query('select a.password,s.token from accounts a join sessions s on s.account=a.id where a.email=$1',[email])
 assert(!row.password.includes(password)&&row.token!==session.value)

 // A second browser gets the same profile, and only with the right password.
 await q.goto(url)
 await q.click('#menuToggle')
 await logIn(q,'not the password')
 await q.waitForSelector('#message:text("Wrong email or password.")')
 await q.click('#cancel')
 await q.click('#menuToggle')
 await logIn(q)
 await q.waitForSelector('#heading h2:text-is("'+label+'")')
 assert(await q.evaluate(()=>document.body.scrollWidth<=innerWidth))

 // Logins survive a restart.
 server.kill()
 await new Promise(r=>server.once('exit',r))
 server=start()
 await ready()
 await p.reload()
 await p.waitForSelector('#heading h2:text-is("'+label+'")')

 // The account page changes one line at a time.
 const edit=async(page,key)=>page.click('[data-setting='+key+'] [data-edit]')
 const save=page=>page.click('.accountRow.editing .primary')
 const shows=(page,key,text)=>page.waitForSelector('[data-setting='+key+'] strong:text-is("'+text+'")')
 await p.click('#account')
 await shows(p,'email',email)
 await edit(p,'name')
 await p.fill('.accountRow [name=name]','Ana <b>Reyes</b>')
 await p.keyboard.press('Enter')
 await shows(p,'name','Ana <b>Reyes</b>')
 await edit(p,'country')
 await p.locator('.accountRow [name=country]').selectOption('Canada')
 await save(p)
 await shows(p,'country','Canada')
 await edit(p,'city')
 await p.fill('.accountRow [name=city]','Somewhere else')
 await p.keyboard.press('Escape')
 await shows(p,'city','Not added yet')
 // Country is on the public profile, the full name is not.
 const open=await (await fetch(url+'api/designs')).text()
 assert.equal(JSON.parse(open).profiles.find(x=>x.name===label).country,'Canada')
 assert(!open.includes('Reyes')&&!open.includes(email))

 // A picture is placed in a square, then shows next to the name everywhere. The old file goes when it changes.
 const pictures=async()=>JSON.parse(await (await fetch(url+'api/designs')).text()).profiles.find(x=>x.name===label).picture
 await p.setInputFiles('#pictureFile','dist/4.webp')
 await p.locator('#pictureZoom').fill('2')
 await p.focus('.pictureCrop')
 await p.keyboard.press('ArrowLeft')
 await p.click('.accountRow.editing .primary')
 await p.waitForSelector('.pictureValue img')
 const firstPicture=await pictures()
 assert.equal((await fetch(url.slice(0,-1)+firstPicture)).headers.get('content-type'),'image/webp')
 await p.setInputFiles('#pictureFile','dist/5.webp')
 await p.click('.accountRow.editing .primary')
 await p.waitForSelector('.pictureValue img:not([src="'+firstPicture+'"])')
 const secondPicture=await pictures()
 assert.notEqual(secondPicture,firstPicture)
 assert.equal((await fetch(url.slice(0,-1)+firstPicture)).status,404)
 await p.goto(url+'designs/17')
 await p.fill('.composer textarea','Nice lettering')
 await p.click('.composer .primary')
 await p.waitForSelector('.comment .face img[src="'+secondPicture+'"]')
 await p.goto(url+'#account')
 await p.click('#pictureRemove')
 await p.waitForSelector('.pictureValue .face:not(:has(img))')
 assert.equal(await pictures(),'')

 // Email and password need the current password.
 const moved='moved-'+email,changed='a new secret '+stamp
 await edit(p,'email')
 await p.fill('.accountRow [name=email]',moved)
 await p.fill('.accountRow [name=password]','not the password')
 await save(p)
 await p.waitForSelector('.problem:text("That is not your current password.")')
 await p.fill('.accountRow [name=password]',password)
 await save(p)
 await shows(p,'email',moved)
 const cookie={Cookie:'stak_session='+(await first.cookies()).find(c=>c.name==='stak_session').value}
 assert.equal((await post({action:'email',email:moved,password},cookie)).status,400)
 assert.equal((await post({action:'password',password,newPassword:'short'},cookie)).status,400)
 assert.equal((await post({action:'details',country:'x'.repeat(51)},cookie)).status,400)
 assert.equal((await post({action:'picture',photo:'data:image/png;base64,bm9wZQ=='},cookie)).status,400)
 assert.equal((await post({action:'picture',photo:null})).status,401)
 assert.equal((await post({action:'details',name:'Nobody'})).status,401)
 await edit(p,'email')
 await p.fill('.accountRow [name=email]',email)
 await p.fill('.accountRow [name=password]',password)
 await save(p)
 await shows(p,'email',email)

 // A new password logs the other browser out and replaces the old one.
 await edit(p,'password')
 await p.fill('.accountRow [name=password]',password)
 await p.fill('.accountRow [name=newPassword]',changed)
 await p.click('[aria-label="Show new password"]')
 assert.equal(await p.getAttribute('.accountRow [name=newPassword]','type'),'text')
 await save(p)
 await p.waitForSelector('[data-setting=password] p:text("Changed on")')
 await q.reload()
 await q.click('#menuToggle')
 await logIn(q)
 await q.waitForSelector('#message:text("Wrong email or password.")')
 await q.fill('dialog [name=password]',changed)
 await q.click('dialog form .primary')
 await q.waitForSelector('#heading h2:text-is("'+label+'")')
 await q.click('#menuToggle')
 await q.click('#account')
 await shows(q,'country','Canada')
 for(const key of ['name','country','email','password']){
  await edit(q,key)
  assert(await q.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key)
 }
 await p.click('#logoutOthers')
 await p.waitForSelector('#toast:text("Logged out 1 other device.")')
 await q.reload()
 await q.waitForSelector('#accountLogin')
 await q.click('#accountLogin')
 await q.fill('dialog [name=email]',email)
 await q.fill('dialog [name=password]',changed)
 await q.click('dialog form .primary')
 await shows(q,'email',email)
 await q.goto(url+'#studio')

 // Logging out closes the profile here, even with the original browser cookie, but not elsewhere.
 await p.click('#logout')
 await p.waitForSelector('#account:text-is("Log in")')
 // Logged out, the desktop bar shows For designers in place of My studio.
 await p.click('footer a[href="#studio"]')
 await p.waitForSelector('#heading h2:text-is("Build your designer profile")')
 for(const cookie of ['stak='+oldCookie,'stak_session='+session.value]){
  const seen=await (await fetch(url+'api/designs',{headers:{Cookie:cookie}})).json()
  assert.equal(seen.me,null)
 }
 await q.reload()
 await q.waitForSelector('#heading h2:text-is("'+label+'")')

 // Bad requests.
 assert.equal((await post({action:'signup',email,password})).status,409)
 assert.equal((await post({action:'signup',email:'nope',password})).status,400)
 assert.equal((await post({action:'login',email,password},{Origin:'https://elsewhere.example'})).status,403)
 let status
 for(let i=0;i<9;i++)status=(await post({action:'login',email:'missing-'+email,password})).status
 assert.equal(status,429)
 assert.deepEqual(errors,[])
 console.log('Account checks passed')
}finally{
 if(!await finish({browser:browser,servers:[server],folders:[temp]}))process.exitCode=1
 await db.query('delete from accounts where email=$1',[email])
 await db.query('delete from accounts where email=$1',['moved-'+email])
 await db.end()
}
