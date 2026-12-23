import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const page=await browser.newPage()
 page.setDefaultTimeout(5000)
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 const q=page.locator('#query')
 const titles=()=>page.locator('#grid article strong').allTextContents()
 for(const path of ['/?prototype','/']){
  await page.goto((process.env.STAK_URL||'http://127.0.0.1:3126')+path)
  await page.waitForSelector('#grid article')
  const baseline=await titles()
  for(const width of [320,390,768,960,961,1024,1180,1181,1440,1905]){
   await page.setViewportSize({width,height:844})
   assert((await q.boundingBox()).width>130)
   await q.pressSequentially('pit crew')
   assert(await q.evaluate(el=>document.activeElement===el&&getComputedStyle(el).color==='rgb(245, 245, 247)'&&getComputedStyle(el.closest('header')).backgroundColor==='rgb(29, 29, 31)'))
   assert((await titles()).includes('Pit Crew'))
   assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
   await q.press('Escape')
   assert.deepEqual(await titles(),baseline)
   assert(await page.isVisible('#hero'))
  }
 }
 await page.goto((process.env.STAK_URL||'http://127.0.0.1:3126')+'/?prototype')
 await page.waitForSelector('#grid article')
 await q.fill('afterburn')
 assert.deepEqual(await titles(),['Afterburn'])
 await q.fill('tee')
 assert(await page.locator('#grid .kind').evaluateAll(nodes=>nodes.length>0&&nodes.every(n=>n.textContent.startsWith('T-Shirts'))))
 await q.fill('void hoodie')
 assert.deepEqual(await titles(),['Cyber Cherub'])
 await q.fill('zzzzzz')
 assert.equal((await titles()).length,0)
 await page.click('#resetBrowse')
 assert.equal(await q.inputValue(),'')
 assert.deepEqual(errors,[])
 console.log('Search passed at 10 widths in normal and prototype modes')
}finally{await browser.close()}
