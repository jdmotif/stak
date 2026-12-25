import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdtempSync,cpSync,readdirSync,appendFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {finish} from './qa-kit.mjs'
// Runs on a copy, so nothing in data or dist changes.
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')))cpSync(f,temp+'/'+f,{recursive:true})
const server=spawn(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',PORT:'3194'},stdio:'inherit'})
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
try{
 const url='http://127.0.0.1:3194'
 for(let i=0;i<50;i++){try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}}
 const page=await b.newPage({viewport:{width:1366,height:860},reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.setDefaultTimeout(20000)
 const update=()=>appendFileSync(temp+'/dist/join.js','\n// newer')
 const mark=()=>page.evaluate(()=>{window.before=true})
 const check=()=>page.evaluate(()=>checkVersion()).catch(()=>{})
 const reloaded=()=>page.waitForFunction(()=>!window.before&&document.querySelector('#grid article,.storefront'))
 const stayed=async why=>{await check();await page.waitForTimeout(300);assert(await page.evaluate(()=>window.before),why)}

 await page.goto(url)
 await page.waitForSelector('#grid article')
 await mark()
 await stayed('reloaded without an update')
 // The search, the filters and the place on the page survive.
 await page.fill('#query','denim')
 await page.evaluate(()=>document.activeElement.blur())
 const total=await page.innerText('#total')
 await page.evaluate(()=>scrollTo(0,300))
 await page.waitForTimeout(200)
 const y=await page.evaluate(()=>scrollY)
 assert(y>100)
 update();await check();await reloaded()
 await page.waitForFunction(()=>document.querySelector('#query').value==='denim')
 assert.equal(await page.innerText('#total'),total)
 await page.waitForFunction(y=>Math.abs(scrollY-y)<5,y)
 await mark()
 await stayed('reloaded twice for one update')

 // Nothing someone is writing gets lost.
 await page.goto(url+'/contact')
 await page.fill('#business [name=message]','A long message')
 await page.evaluate(()=>document.activeElement.blur())
 await mark();update()
 await stayed('reloaded over a message')
 await page.goto(url)
 await page.waitForSelector('#grid article')
 await mark();update()
 await page.evaluate(()=>modal.showModal())
 await stayed('reloaded over an open window')
 await page.evaluate(()=>modal.close())
 await check();await reloaded()

 // The sample designers have the same full page as in the prototype, clearly marked as samples.
 for(const id of ['0','1','2','3','4']){
  await page.goto(url+'/designers/'+id)
  await page.waitForSelector('.storefront .shopBio p')
  assert.match(await page.locator('.brandContent small').innerText(),/sample designer/i)
  assert((await page.innerText('.shopBio')).length>30)
  assert.equal(await page.locator('.networks svg').count(),3)
  assert.match(await page.innerText('.networks'),/sample socials/i)
  // No made-up availability. The note says it is a sample before anyone writes a request, and there is no form.
  assert.equal(await page.locator('.storefront .availability').count(),0)
  assert.match(await page.innerText('.shopBio .sampleNote'),/can’t be hired/)
  await page.click('.storefront [data-inquire]')
  await page.waitForSelector('.sheet [data-brief]')
  assert.equal(await page.locator('.collabForm').count(),0)
  await page.click('#closeSheet')
  assert(await page.locator('.storefront [data-region=designs] article').count()>=2)
 }
 assert.equal(await page.locator('[data-shop=files]').count(),0,'STAK Assets is hidden')
 await page.click('[data-shop=reposts]')
 await page.waitForSelector('text=No reposts yet.')

 await page.goto(url+'/?prototype')
 await page.waitForSelector('#demoBar')
 await page.waitForSelector('#grid article')
 await mark();update()
 await stayed('the prototype reloaded')
 assert.deepEqual(errors,[])
 console.log('Update reload, kept search and place, unsaved work and sample designers passed.')
}finally{if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1}
