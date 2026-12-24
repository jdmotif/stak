import './dist/market.js'
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import sharp from 'sharp'
const b=await chromium.launch({channel:process.env.BROWSER||'msedge'})
try{
 const page=await b.newPage({viewport:{width:1366,height:860}})
 page.setDefaultTimeout(4500)
 const errors=[]
 page.on('pageerror',err=>{errors.push(err.message);console.error(err)})
 await page.goto('http://127.0.0.1:3111/?prototype')
 for(const id of [4,0,1,2,3]){
  const piece=(id+1)%5+15
  const img=page.locator('#hero.cutout[data-art="'+piece+'"] .displayArt img')
  await img.evaluate(el=>el.decode())
  assert.equal(await img.getAttribute('src'),'/cut-'+piece+'.webp')
  const pic=sharp('dist/cut-'+piece+'.webp')
  assert((await pic.metadata()).hasAlpha)
  assert.equal((await pic.stats()).channels[3].min,0)
  // the 3D product takes the picture's place
  await page.waitForSelector('.displayArt.live canvas',{timeout:20000})
  await page.click('[aria-label="Next designer"]')
 }
 await page.click('.jump')
 await page.waitForTimeout(1000)
 const y=await page.evaluate(()=>scrollY)
 assert(y>280)
 await page.locator('#grid .cover').first().click()
 await page.waitForSelector('.listing')
 await page.click('#close')
 await page.waitForSelector('#hero.cutout')
 assert(Math.abs(await page.evaluate(()=>scrollY)-y)<3)
 for(const [route,selector] of [['designers','.talentCard'],['artist/4','.brandHero'],...(globalThis.marketTools.assetsOpen?[['assets','.assetHero'],['asset/speed','.assetZoom']]:[]),['design/4','.photos button'],['studio','.shopSetup'],['account','.accountGroup'],['faq','.questionGroup'],['contact','.pitch']]){
  await page.evaluate(key=>location.hash=key,route)
  await page.locator(selector).first().waitFor()
  await page.waitForTimeout(250)
  await sharp(await page.screenshot()).resize(830).png().toFile('data/view-'+route.split('/')[0]+'.png')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth===innerWidth),route)
 }
 // The interface itself uses only the four palette colors, at any opacity. Availability dots may be green and orange, and the home banner has its own colors.
 for(const route of ['explore','designers','design/4','studio','account',...(globalThis.marketTools.assetsOpen?['assets']:[]),'contact','faq']){
  await page.evaluate(key=>location.hash=key,route)
  await page.waitForTimeout(250)
  const strays=await page.evaluate(()=>{
   const allowed=['245, 245, 247','29, 29, 31','170, 170, 170','0, 122, 255'],found=new Set()
   for(const el of document.querySelectorAll('body,body *'))for(const pseudo of [null,'::before','::after']){
    const css=getComputedStyle(el,pseudo)
    for(const key of ['color','backgroundColor','borderTopColor','backgroundImage','boxShadow'])for(const [,rgb,alpha] of css[key].matchAll(/rgba?\((\d+, \d+, \d+)(?:, ([\d.]+))?\)/g))
     if(alpha!=='0'&&!el.closest('#hero')&&!allowed.includes(rgb)&&!(pseudo&&el.closest('.availability')))found.add(el.tagName+'.'+el.className+' '+key+' '+rgb)
   }
   return [...found]
  })
  assert.deepEqual(strays,[],route)
 }
 await page.evaluate(()=>location.hash='explore')
 await page.waitForSelector('#hero.cutout')
 await page.mouse.move(70,170)
 await page.mouse.wheel(0,460)
 await page.waitForTimeout(85)
 const mid=await page.evaluate(()=>scrollY)
 await page.waitForTimeout(1100)
 const end=await page.evaluate(()=>scrollY)
 assert(mid>0&&mid<end&&Math.abs(end-460)<3,[mid,end].join('/'))
 // Rolling the wheel over the filters keeps gliding one way.
 await page.locator('#filters').hover()
 await page.waitForTimeout(1100)
 await page.evaluate(()=>{window.path=[];const note=()=>{path.push(scrollY);requestAnimationFrame(note)};note()})
 for(let i=0;i<3;i++){await page.mouse.wheel(0,20);await page.waitForTimeout(100)}
 await page.waitForTimeout(900)
 const path=await page.evaluate(()=>window.path)
 assert(path.at(-1)>path[0]&&path.every((at,i)=>!i||at>=path[i-1]),'the page jumped back over the filters')
 await page.emulateMedia({reducedMotion:'reduce'})
 await page.waitForTimeout(120)
 assert(!await page.evaluate(()=>document.documentElement.classList.contains('lenis')))
 assert.deepEqual(errors,[])
 console.log('5 products in 3D, route restoration, 8 views, the palette and smooth wheel passed',mid,end)
}finally{await b.close()}
