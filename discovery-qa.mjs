import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const url=process.env.STAK_URL||'http://127.0.0.1:3111'
const browser=await chromium.launch({channel:'msedge'})
try{
 const page=await browser.newPage()
 const errs=[]
 page.on('pageerror',err=>{console.error(err.message);errs.push(err)})
 page.setDefaultTimeout(4500)
 await page.goto(url+'/')
 const shot=async(name,w)=>sharp(await page.screenshot()).resize(w).png().toFile('data/'+name+'.png')
 await page.waitForSelector('#hero .collective')
 await page.waitForTimeout(800)
 for(const width of [1440,390,320,768,1024]){
  await page.setViewportSize({width,height:width>900?960:840})
  await page.waitForTimeout(300)
  await shot('home'+width,Math.min(width,1000))
  assert(await page.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 await page.goto(url+'/?prototype')
 await page.waitForSelector('#hero .collective')
 assert.equal(await page.locator('#hero .platformActs > *').count(),2)
 assert.equal(await page.getAttribute('#hero .platformActs a','href'),'#designers')
 await page.locator('#hero .collective').evaluate(img=>img.decode())
 assert.equal(await page.locator('#hero canvas, #hero .controls').count(),0)
 await page.click('.jump')
 await page.waitForTimeout(1300)
 await shot('shelf',850)
 await page.click('#adjust');await page.locator('#sort').click();await page.keyboard.press('Escape')
 await page.locator('#lookbook').scrollIntoViewIfNeeded()
 await shot('fit',850)
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.evaluate(()=>window.scrollTo(0,0))
 await page.waitForTimeout(100)
 const transform=()=>page.locator('#hero .collective').evaluate(el=>getComputedStyle(el).transform)
 const initial=await transform()
 await page.mouse.wheel(0,240)
 await page.waitForTimeout(300)
 assert.equal(await transform(),initial)
 assert.deepEqual(errs,[])
 console.log('Discovery checks passed')
}finally{await browser.close()}
