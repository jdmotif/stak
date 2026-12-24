import './dist/market.js'
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const page=await browser.newPage({isMobile:true,hasTouch:true})
 page.setDefaultTimeout(4000)
 await page.goto((process.env.STAK_URL||'http://127.0.0.1:3111')+'/?prototype')
 await page.waitForSelector('#demoBar')
 const errors=[]
 for(const width of [320,360,390,430,768,820,960,1024,1280]){
  await page.setViewportSize({width,height:width===820?390:850})
  async function check(view){
   const bad=await page.evaluate(()=>[...document.querySelectorAll('body,header>.wrap,header .search,#primary,.modes,.tools,#filters,.panel,dialog,.assetTools,.listingNav,#demoBar>.row')].filter(e=>e.clientWidth&&e.scrollWidth>e.clientWidth+1).map(e=>[e.id||e.className,e.scrollWidth,e.clientWidth]))
   if(bad.length)errors.push([width,view,bad])
  }
  await page.click('#visitor')
  await check('explore')
  if(width<=800){
   await page.fill('#query','tee riot')
   assert.equal(await page.locator('#grid article').count(),2)
   await page.click('#adjust')
   await page.selectOption('[data-key=country]','Japan')
   assert.equal(await page.locator('#grid article').count(),0)
   assert(await page.locator('[data-key=country]').evaluate(el=>el===document.activeElement))
   await check('expanded filters')
   await page.click('#resetBrowse')
   assert.equal(await page.locator('#grid article').count(),28)
   await page.click('#adjust')
  }
  if(width<=960){
   await page.tap('#menuToggle')
   await check('menu')
   if(width===390)await sharp(await page.screenshot()).resize(320).png().toFile('data/menu.png')
   await page.keyboard.press('Escape')
   assert(!await page.isVisible('#primary'))
   await page.tap('#menuToggle')
   await page.tap('#primary a[href="#designers"]')
   await page.waitForURL('**#designers')
   await page.waitForSelector('.talentCard')
   await check('designer portfolios')
   if(width===390){
    await page.click('.talentPeek')
    await page.click('.peekWorks a')
    await page.waitForSelector('#close')
    assert(!await page.isVisible('#browseBar'))
    await page.click('#close')
    await page.waitForSelector('.talentCard')
   }
   assert(!await page.isVisible('#primary'))
  }
  for(const key of ['design/4','artist/4',...(globalThis.marketTools.assetsOpen?['assets','asset/speed']:[]),'contact','about','faq','saved','following','studio']){
   await page.evaluate(k=>location.hash=k,key)
   if(key==='asset/speed')await page.waitForSelector('.product')
   if(key==='studio')await page.waitForSelector('.stats')
   await check(key)
  }
  for(const selector of ['#edit','#upload']){
   await page.click(selector)
   await check(selector)
   await page.keyboard.press('Escape')
  }
 }
 console.log(JSON.stringify(errors))
 assert.equal(errors.length,0)
}finally{await browser.close()}

