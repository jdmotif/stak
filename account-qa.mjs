// Runs against the local accounts database. Start it with npm run setup first.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync} from 'node:fs'
import {spawn} from 'node:child_process'
import pg from 'pg'

assert(process.env.DATABASE_URL,'Run npm run setup first.')
const db=new pg.Client({connectionString:process.env.DATABASE_URL})
await db.connect()
const social=(body,headers={})=>fetch(url+'api/social',{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),...headers},body:JSON.stringify(body)})
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','themes.mjs','market.mjs','premium.mjs','studio.mjs','ratings.mjs','seo.mjs','social.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3191/'
const start=()=>spawn(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,SITE_URL:'',PORT:'3191'},stdio:'inherit'})
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
let server=start()
const errors=[]
const stamp=Date.now(),email='qa-'+stamp+'@stak.example',password='correct horse '+stamp,label='QA '+stamp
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
 await p.goto(url+'#studio')
 await p.click('#edit')
 await p.fill('dialog [name=name]',label)
 await p.click('dialog form .primary')
 await p.waitForSelector('dialog',{state:'hidden'})
 const oldCookie=(await first.cookies()).find(c=>c.name==='stak').value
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
 await p.click('dialog form .primary')
 assert(await p.locator('dialog').isVisible())
 await p.fill('dialog [name=password]',password)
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

 // Logging out closes the profile here, even with the original browser cookie, but not elsewhere.
 await p.click('#account')
 await p.click('#logout')
 await p.waitForSelector('dialog',{state:'hidden'})
 await p.click('nav a[href="#studio"]')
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
 await browser.close()
 server.kill()
 await db.query('delete from accounts where email=$1',[email])
 await db.end()
}
