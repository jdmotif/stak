import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import {mkdirSync} from 'node:fs'
mkdirSync('data',{recursive:true})
const url=process.env.STAK_URL||'http://127.0.0.1:3125'
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const p=await b.newPage({reducedMotion:'reduce'})
 const errors=[]
 p.on('pageerror',e=>{errors.push(e.message);console.log(e.message)})
 p.setDefaultTimeout(4500)
 const shot=async n=>sharp(await p.screenshot()).resize({width:840,withoutEnlargement:true}).png().toFile('data/shop-'+n+'.png')
 for(const name of ['canvas.html','canvas.js','canvas.css'])assert.equal((await p.request.get(url+'/'+name)).status(),404)
 await p.goto(url+'/?prototype#artist/4')
 await p.waitForSelector('.storePiece')
 await shot('visitor')
 await p.click('[data-collection=""]')
 assert.equal(await p.locator('.storefront article').count(),4)
 await p.click('[data-inquire]')
 await p.waitForSelector('.collabForm')
 assert.equal(await p.locator('.collabForm [name=design]').count(),5)
 await p.locator('.collabForm [name=design]').nth(1).check()
 await p.click('#closeSheet')
 await p.click('#creator')
 await p.click('#customizeStore')
 assert.equal(await p.locator('[name=spotlight] option').count(),5)
 await p.selectOption('[name=spotlight]','15')
 await p.selectOption('[name=collection]','')
 for(const layout of ['Catalog','Showcase','Lookbook']){
  await p.click('[data-layout="'+layout+'"][type=button]')
  await p.waitForSelector('#brandPreview .storefront[data-layout="'+layout+'"]')
  for(const w of [320,390,768,1280]){
   await p.setViewportSize({width:w,height:900})
   assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
  }
 }
 await shot('edit')
 await p.click('#draftTheme')
 await p.click('#exitTheme')
 await p.click('#customizeStore')
 assert.equal(await p.inputValue('[name=spotlight]'),'15')
 await p.click('#publishTheme')
 await p.waitForSelector('#heading .storefront[data-layout=Lookbook]')
 assert.equal(await p.getAttribute('#heading .storePiece','href'),'#design/15')
 for(const width of [1280,768,390,320]){
  await p.setViewportSize({width,height:900})
  await shot(width)
  assert(await p.evaluate(()=>document.body.scrollWidth<=innerWidth))
 }
 assert.deepEqual(errors,[])
 console.log('Storefront layouts, collection filters, collaboration, draft and publishing passed')
}finally{await b.close()}
