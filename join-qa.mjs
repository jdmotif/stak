import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {mkdtempSync,cpSync,readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {finish} from './qa-kit.mjs'
// Runs on a copy, so nothing in data changes.
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')))cpSync(f,temp+'/'+f,{recursive:true})
const server=spawn(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',PORT:'3193'},stdio:'inherit'})
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
try{
 const url='http://127.0.0.1:3193'
 for(let i=0;i<50;i++){try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}}
 assert((await (await fetch(url+'/sitemap.xml')).text()).includes('/for-designers</loc>'))
 const plain=await b.newPage({javaScriptEnabled:false})
 await plain.goto(url+'/for-designers')
 assert.match(await plain.title(),/^For designers/)
 assert.match(await plain.locator('.joinHero h1').innerText(),/no commission/i)
 assert.equal(await plain.locator('link[rel=canonical]').getAttribute('href').then(h=>new URL(h).pathname),'/for-designers')
 const page=await b.newPage({viewport:{width:1366,height:860},reducedMotion:'reduce'}),errors=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.setDefaultTimeout(20000)
 await page.goto(url)
 await page.waitForSelector('.joinBand')
 // The search field shares the bar on the home page, where space is tightest.
 for(const width of [961,1080,1081,1181,1440,1441]){
  await page.setViewportSize({width,height:860})
  const over=await page.locator('#upload').evaluate(el=>el.getBoundingClientRect().right-(innerWidth-Math.max(20,innerWidth*.04)))
  assert(over<1,'home bar too wide at '+width)
 }
 await page.click('.joinBand a')
 await page.waitForURL('**/for-designers')
 await page.waitForSelector('#primary a.active:text-is("For Designers")')
 for(const width of [320,390,768,961,1000,1180,1366,1920]){
  await page.setViewportSize({width,height:860})
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page too wide at '+width)
  const end=await page.locator('#upload').evaluate(el=>el.getBoundingClientRect().right)
  assert(end<=width,'bar too wide at '+width)
  // The headline must not run under the picture or off the page.
  const cut=await page.locator('.joinHero h1').evaluate(el=>[...el.children].some(line=>{const r=document.createRange();r.selectNodeContents(line);return r.getBoundingClientRect().right>el.getBoundingClientRect().right+1}))
  assert(!cut,'headline too wide at '+width)
 }
 await page.setViewportSize({width:1366,height:860})
 // The page's own links lead to the features it promises.
 await page.click('.joinGets a:text("See the briefs")')
 await page.waitForSelector('#heading [data-brief]')
 await page.goBack()
 await page.click('.joinGets a:text("Read our AI promise")')
 await page.waitForSelector('details[open][data-key=ai-training]')
 await page.goBack()
 await page.waitForSelector('.joinHero')
 const strays=await page.evaluate(()=>{
  const allowed=['245, 245, 247','29, 29, 31','170, 170, 170','0, 122, 255'],found=new Set()
  for(const el of document.querySelectorAll('.join *')){
   const css=getComputedStyle(el)
   for(const key of ['color','backgroundColor','borderTopColor','backgroundImage'])for(const [,rgb,alpha] of css[key].matchAll(/rgba?\((\d+, \d+, \d+)(?:, ([\d.]+))?\)/g))
    if(alpha!=='0'&&!allowed.includes(rgb))found.add(el.tagName+'.'+el.className+' '+key+' '+rgb)
  }
  return [...found]
 })
 assert.deepEqual(strays,[])
 await page.click('.joinHero [data-join]')
 await page.waitForSelector('#edit:text("Create")')
 // Someone with a profile sees My studio instead of the invitation.
 await page.click('#edit')
 await page.fill('dialog [name=name]','Join check')
 await page.click('dialog .primary')
 await page.waitForSelector('dialog',{state:'hidden'})
 assert(await page.isVisible('#primary a[href="#studio"]')&&!await page.isVisible('#primary a[href="/for-designers"]'))
 await page.click('footer a[href="/for-designers"]')
 await page.waitForSelector('.joinHero [data-join]:text("Open my studio")')
 await page.goto(url)
 await page.waitForSelector('.ticker')
 assert.equal(await page.locator('.joinBand').count(),0)
 // The prototype stays inside the prototype.
 await page.goto(url+'/?prototype')
 await page.click('.joinBand a')
 await page.waitForSelector('.joinHero')
 assert(page.url().includes('?prototype#for-designers'))
 assert.equal(await page.locator('.join a[href^="/"]').count(),0)
 assert.deepEqual(errors,[])
 console.log('For designers page, menu, home line, eight widths and prototype passed.')
}finally{if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1}
