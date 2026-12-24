import './dist/market.js'
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
if(!globalThis.marketTools.assetsOpen){console.log('Skipped: STAK Assets is hidden');process.exit()}
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const p=await b.newPage({viewport:{width:1905,height:1010}})
 p.setDefaultTimeout(4500)
 await p.goto((process.env.STAK_URL||'http://127.0.0.1:3125')+'/?prototype#studio')
 await p.click('#manageAssets')
 await p.waitForSelector('[data-section=selling][aria-pressed=true]')
 await p.evaluate(()=>document.fonts.ready)
 await sharp(await p.screenshot()).resize(850).png().toFile('data/assets-layout.png')
 for(const w of [1905,2560,1440,1180,1024,768,390,320]){
  await p.setViewportSize({width:w,height:1010})
  for(const tab of ['selling','browse']){
   await p.locator('[data-section='+tab+']').evaluate(el=>el.click())
   const result=await p.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const {left,right}=rect('.assetHero'),content=rect('.marketTabs')
    return [left,right-innerWidth,content.left+content.right-innerWidth,document.body.scrollWidth-innerWidth]
   })
   assert(result.every(x=>Math.abs(x)<=1),JSON.stringify({w,tab,result}))
  }
 }
 console.log('Both tabs fit and align at eight widths')
}finally{await b.close()}
