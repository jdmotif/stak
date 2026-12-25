// Short profile addresses, social links and the Stories picture. Runs its own server without accounts.
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {cpSync,mkdirSync,mkdtempSync,readFileSync,readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import './dist/catalog.js'
import './dist/address.js'
import './dist/networks.js'
import {finish} from './qa-kit.mjs'

const {readSocial}=globalThis.networks
const {addressProblem,cleanAddress,plainAddress}=globalThis.addresses
// Links that open a profile, in the forms people paste.
for(const [value,chosen,url] of [
 ['@riot.supply','instagram','https://www.instagram.com/riot.supply'],
 ['riot.supply','instagram','https://www.instagram.com/riot.supply'],
 ['instagram.com/riot/','instagram','https://www.instagram.com/riot'],
 ['http://instagram.com/riot?igsh=abc','tiktok','https://www.instagram.com/riot'],
 ['riot','tiktok','https://www.tiktok.com/@riot'],
 ['https://www.tiktok.com/@riot/video/123','','https://www.tiktok.com/@riot'],
 ['riot','youtube','https://www.youtube.com/@riot'],
 ['https://m.youtube.com/channel/UC1234567890123456789012','','https://www.youtube.com/channel/UC1234567890123456789012'],
 ['https://www.facebook.com/profile.php?id=1000123','','https://www.facebook.com/profile.php?id=1000123'],
 ['https://m.facebook.com/riotsupply','','https://www.facebook.com/riotsupply'],
 ['https://twitter.com/riot','','https://x.com/riot'],
 ['https://www.threads.net/@riot','','https://www.threads.com/@riot'],
 ['riot','linkedin','https://www.linkedin.com/in/riot'],
 ['https://ca.linkedin.com/company/riot','','https://www.linkedin.com/company/riot'],
 ['https://riot.example/shop','','https://riot.example/shop']
])assert.equal(readSocial(value,chosen).url,url,value)
// Links that claim to be a platform but go somewhere else, or don't open a profile.
for(const [value,chosen] of [
 ['https://instagram.com.evil.example/riot','instagram'],['https://instagram.com@evil.example/riot','instagram'],
 ['https://evil.example/instagram.com/riot','instagram'],['https://l.instagram.com/?u=https://evil.example','instagram'],
 ['https://notinstagram.com/riot','instagram'],['https://www.google.com/riot','x'],
 ['https://www.instagram.com/',''],['https://www.instagram.com/p/abc',''],['https://www.instagram.com/explore',''],
 ['https://www.youtube.com/redirect?q=https://evil.example',''],['https://www.youtube.com/watch?v=1',''],
 ['https://www.facebook.com/l.php?u=evil',''],['https://x.com/intent/tweet',''],
 ['javascript:alert(1)',''],['javascript:alert(1)','instagram'],['http://riot.example',''],['two words','instagram'],['..','instagram'],['riot','']
])assert(readSocial(value,chosen).problem,value)
assert.equal(plainAddress('Riot Supply'),'riotsupply')
assert.equal(plainAddress('Café Noir!'),'cafenoir')
assert.equal(cleanAddress('https://stak.example/Riot-Supply/'),'riot-supply')
for(const bad of ['a','admin','for-designers','briefs','designers','api','-riot','riot--supply','riot supply','r'.repeat(31)])assert(addressProblem(bad),bad)

mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of [...readdirSync('.').filter(f=>f.endsWith('.mjs')&&!f.includes('qa')),'dist'])cpSync(f,temp+'/'+f,{recursive:true})
const start=()=>spawn(process.execPath,['server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3194'},stdio:'inherit'})
let server=start()
const url='http://127.0.0.1:3194/'
const ready=async()=>{for(let i=0;i<50;i++){try{return await fetch(url)}catch{await new Promise(r=>setTimeout(r,100))}}throw Error('The server did not start')}
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
try{
 await ready()
 const post=async(cookie,body)=>fetch(url+'api/profile',{method:'POST',headers:{'Content-Type':'application/json',Origin:url.slice(0,-1),Cookie:'stak='+cookie},body:JSON.stringify(body)})
 const one='11111111-1111-4111-8111-111111111111',two='22222222-2222-4222-8222-222222222222'
 const first=await (await post(one,{name:'Night Kiln',social:'https://www.instagram.com/nightkiln/?hl=en'})).json()
 assert.equal(first.me.address,'nightkiln')
 assert.equal(first.me.social,'https://www.instagram.com/nightkiln')
 // Two names that shorten to the same address don't collide, and samples keep theirs.
 assert.equal((await (await post(two,{name:'NightKiln!'})).json()).me.address,'nightkiln2')
 for(const address of ['nightkiln','riotsupply','admin','for-designers','x y'])assert.equal((await post(two,{name:'NightKiln!',address})).status,400,address)
 assert.equal((await post(two,{name:'NightKiln!',social:'https://www.instagram.com/p/abc'})).status,400)
 const html=async path=>{const r=await fetch(url+path);return [r.status,await r.text()]}
 const canonical=text=>text.match(/rel="canonical" href="([^"]+)"/)[1]
 for(const path of ['nightkiln','NightKiln','designers/'+first.me.artist]){
  const [status,text]=await html(path)
  assert.equal(status,200,path)
  assert.equal(canonical(text),url+'nightkiln',path)
 }
 assert.equal((await html('riotsupply'))[0],200)
 assert.equal((await html('nobodyhere'))[0],404)
 // After a change the earlier address still opens the page, nobody else can take it, and a restart keeps it.
 assert.equal((await post(one,{name:'Night Kiln',address:'Night-Kiln',social:first.me.social})).status,200)
 assert.equal((await post(two,{name:'NightKiln!',address:'nightkiln'})).status,400)
 server.kill()
 await new Promise(r=>server.once('exit',r))
 server=start()
 await ready()
 assert.equal(canonical((await html('nightkiln'))[1]),url+'night-kiln')
 assert.equal((await post(one,{name:'Night Kiln Studio',social:first.me.social})).status,200)
 assert.equal(canonical((await html('night-kiln'))[1]),url+'night-kiln','a new name keeps the address')

 const context=await b.newContext({acceptDownloads:true})
 await context.addCookies([{name:'stak',value:one,url}])
 const p=await context.newPage()
 p.setDefaultTimeout(10000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 // An earlier address and an old profile link both turn into the current one, also after going back.
 for(const path of ['nightkiln','designers/'+first.me.artist]){
  await p.goto(url+path)
  await p.waitForURL(url+'night-kiln')
  await p.waitForSelector('h1:text-is("Night Kiln Studio")')
 }
 const link=p.locator('.networks a')
 assert.equal(await link.getAttribute('href'),'https://www.instagram.com/nightkiln')
 assert.equal(await link.getAttribute('target'),'_blank')
 assert.match(await link.getAttribute('rel'),/noopener/)
 assert.equal(await link.locator('.brandLogoMark').count(),1)
 await p.click('#primary a[href="#studio"]')
 await p.waitForSelector('#edit')
 await p.goBack()
 await p.waitForSelector('h1:text-is("Night Kiln Studio")')
 // The form takes a username, spots the platform of a pasted link and explains a wrong one.
 await p.goto(url+'#studio')
 await p.click('#edit:enabled')
 await p.selectOption('.socialField:nth-of-type(2) select','youtube')
 await p.fill('[name=social2]','@nightkiln')
 await p.fill('[name=social3]','https://www.tiktok.com/@nightkiln')
 assert.equal(await p.locator('.socialField:nth-of-type(3) select').inputValue(),'tiktok')
 await p.selectOption('.socialField:nth-of-type(4) select','facebook')
 await p.fill('[name=social4]','https://evil.example/facebook')
 await p.click('dialog form .primary')
 await p.waitForSelector('#message:has-text("doesn’t go to Facebook")')
 await p.fill('[name=social4]','nightkilnstudio')
 await p.click('dialog form .primary')
 await p.waitForSelector('dialog',{state:'hidden'})
 await p.goto(url+'night-kiln')
 await p.waitForSelector('.networks a')
 assert.deepEqual(await link.evaluateAll(all=>all.map(a=>a.href)),['https://www.instagram.com/nightkiln','https://www.youtube.com/@nightkiln','https://www.tiktok.com/@nightkiln','https://www.facebook.com/nightkilnstudio'])
 // The Stories picture.
 await p.click('#share')
 assert.match(await p.locator('.shareLink').textContent(),/\/night-kiln$/)
 const [download]=await Promise.all([p.waitForEvent('download'),p.click('#saveStory')])
 assert.equal(download.suggestedFilename(),'STAK-night-kiln-story.png')
 const {width,height,format}=await sharp(readFileSync(await download.path())).metadata()
 assert.deepEqual([width,height,format],[1080,1920,'png'])
 assert.deepEqual(errors,[])
 console.log('Profile addresses, social links and Stories picture: all checks passed')
}finally{
 if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1
}
