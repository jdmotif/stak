import './dist/market.js'
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {mkdirSync} from 'node:fs'
mkdirSync('data',{recursive:true})
const url=process.env.STAK_URL||'http://127.0.0.1:3124'
const b=await chromium.launch({channel:process.env.BROWSER||'msedge',args:['--enable-unsafe-swiftshader']})
try{
 const p=await b.newPage({reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(7500)
 const shot=async n=>sharp(await p.screenshot()).resize({width:780,withoutEnlargement:true}).png().toFile('data/review-'+n+'.png')
 await p.goto(url+'/?prototype')
 await p.waitForSelector('#grid article')
 await shot('desktop')
 for(const width of [320,390,768,1024,1440]){
  await p.setViewportSize({width,height:850})
  if(width===390)await shot('phone')
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 const ids=()=>p.locator('#grid article').evaluateAll(nodes=>nodes.map(el=>el.dataset.post))
 const newest=await ids()
 await p.click('.modes button:text-is("Trending")')
 assert.notDeepEqual(await ids(),newest)
 await p.click('.modes button:text-is("For you")')
 await p.click('#discoveryNote button:text-is("Gothic")')
 assert.match(await p.locator('#grid article .kind').first().textContent(),/Gothic/)
 await p.click('#adjust')
 if(globalThis.marketTools.assetsOpen){
  await p.click('#licensed')
  await p.waitForSelector('#licensed[aria-pressed=true]')
  assert.equal((await ids()).length,0)
  await p.click('.licenseEmpty button')
 }else await p.click('#available')
 // Sample labels never count as available for work.
 assert.equal((await ids()).length,0)
 assert.equal(await p.getAttribute('#available','aria-pressed'),'true')
 await p.click('#resetBrowse')
 await p.click('#grid [data-post="15"] a.cover')
 await p.click('#spinView')
 await p.waitForSelector('#turntable.live canvas',{timeout:15000})
 await p.click('[data-turn="1"]')
 await shot('spin')
 await p.click('#stillView')
 await p.waitForSelector('.photos')
 await p.click('#close')
 await p.waitForSelector('#hero .displayArt.live canvas')
 await p.click('#creator')
 await p.waitForSelector('.studioIndex')
 await shot('studio')
 await p.click('.studioIndex button:text-is("Analytics")')
 assert(await p.evaluate(()=>document.activeElement.classList.contains('split')))
 if(globalThis.marketTools.assetsOpen){
  await p.route('**/api/market',route=>route.fulfill({json:[{artist:'4',group:'Graphics',active:true,designId:'15'},{artist:'0',group:'Graphics',active:false,designId:'16'}]}))
  await p.goto(url+'/')
  await p.waitForSelector('#grid article')
  await p.click('#adjust')
  await p.click('#licensed')
  await p.waitForSelector('#licensed[aria-pressed=true]')
  assert.deepEqual(await ids(),['15'])
 }
 assert.deepEqual(errors,[])
 console.log('Discovery, licensing, model viewer and studio passed')
}finally{await b.close()}
