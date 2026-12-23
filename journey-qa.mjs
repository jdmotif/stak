import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import './dist/market.js'
const url=process.env.STAK_URL||'http://127.0.0.1:3126'
const {requiresPremium}=globalThis.marketTools
for(const group of ['Graphics','Textures','Mockups','Palettes','Templates']){
 for(const designId of ['','15']){
  assert.equal(requiresPremium({group,designId,cents:2500}),group==='Graphics')
  assert.equal(requiresPremium({group,designId,cents:0}),false)
 }
}
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const p=await b.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'})
 const issues=[]
 p.on('pageerror',err=>{issues.push(err.message);console.log(err.message)})
 p.setDefaultTimeout(5000)
 for(const path of ['/?prototype','/']){
  await p.goto(url+path)
  await p.waitForSelector('.labelEdit')
  await p.fill('#query','hoodie')
  await p.click('#adjust')
  await p.click('.modes button:text-is("For you")')
  const count=await p.locator('#grid article').count()
  const by=p.locator('#grid article .by').last()
  await by.scrollIntoViewIfNeeded()
  const y=await p.evaluate(()=>scrollY)
  await by.click()
  await p.waitForSelector('.identity')
  await p.goBack()
  await p.waitForSelector('#query')
  assert.equal(await p.inputValue('#query'),'hoodie')
  assert.equal(await p.locator('#grid article').count(),count)
  assert.equal(await p.getAttribute('#adjust','aria-expanded'),'true')
  assert.equal(await p.locator('.modes [aria-pressed=true]').first().textContent(),'For you')
  assert(Math.abs(await p.evaluate(()=>scrollY)-y)<10)
 }
 await p.goto(url+'/?prototype#artist/4')
 await p.click('[data-collection=""]')
 await p.click('[data-post="23"] .cover')
 await p.click('#close')
 await p.waitForSelector('[data-post="23"]')
 assert.equal(await p.locator('.collectionLine select').inputValue(),'')
 await p.click('[data-post="15"] .cover')
 // One request button and one board button on the page.
 assert.equal(await p.getByRole('button',{name:'Request collaboration'}).count(),1)
 assert.equal(await p.getByRole('button',{name:/moodboard/i}).count(),1)
 await p.click('#requestCollab')
 await p.waitForSelector('.collabForm')
 await p.click('#closeSheet')
 assert.equal(await p.locator('#designOffers a').count(),0)
 await p.goto(url+'/?prototype#assets')
 await p.click('[data-sale="speed"].assetArt')
 await p.click('#buyAsset')
 await p.click('#buyAsset')
 await p.waitForSelector('.saleDetails [download]')
 await p.click('#creator')
 await p.waitForSelector('.stats strong')
 assert.equal(await p.locator('.stats strong').nth(2).innerText(),'2')
 assert.deepEqual(issues,[])
 console.log('Search, scroll, collection, mobile collaboration, asset checkout and analytics passed.')
}finally{await b.close()}
