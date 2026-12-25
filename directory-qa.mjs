// The designer directory: its rules, what the server stores, and the page from search to request.
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync,readdirSync} from 'node:fs'
import {randomUUID} from 'node:crypto'
import {spawn} from 'node:child_process'
import './dist/talent.js'
import {finish} from './qa-kit.mjs'
const T=globalThis.talent,day=86400000,now=Date.parse('2027-03-01')
// Rules, without a server.
{
 const person=(n,extra={})=>({artist:'a'+n,name:'Name '+n,city:'',country:'',bio:'Bio',...extra})
 const design=(n,extra={})=>({id:'d'+n+Math.random(),artist:'a'+n,name:'Name '+n,title:'Tee',category:'T-Shirts',style:'Gothic',...extra})
 const make=(rows,stats={})=>T.records({profiles:rows.map(([n,p])=>person(n,p)),designs:rows.flatMap(([n,,...works])=>(works.length?works:[{}]).map(w=>design(n,w))),stats,stateOf:p=>p.availability||''})
 const all=make([[1,{name:'José Ñandú',city:'São Paulo',country:'Brazil',availability:'open',services:['Brand identity']}],[2,{city:'Austin',country:'United States',availability:'limited',styles:['Y2K']}],[3,{city:'Miami, USA',country:'us',availability:'closed',remote:true}],[4,{},{title:'Heavy Machinery',category:'Hoodies',style:'Minimal'}]])
 const found=(q,extra={})=>T.browse(all,{...T.blank(),q,...extra},{now}).map(r=>r.artist).sort().join()
 assert.deepEqual([found('jose'),found('SAO'),found('t-shirt'),found('tee nandu'),found('machin'),found('minimalist'),found('identity'),found('remote'),found('nothing here')],['a1','a1','a1,a2,a3','a1','a4','a4','a1','a3',''])
 assert.deepEqual(all.map(r=>r.country),['Brazil','USA','USA',''])
 assert.equal(all[2].city,'Miami')
 const pick=picks=>found('',{picks:{...T.blank().picks,...picks}})
 // More choices in one group widen, more groups narrow.
 assert.deepEqual([pick({country:['usa']}),pick({country:['usa','brazil']}),pick({country:['usa'],style:['y2k']}),pick({open:['available-for-work']})],['a2,a3','a1,a2,a3','a2','a1'])
 const state=T.read('?q=caf%C3%A9&tab=new&style=gothic,y2k&city=sao-paulo&sort=saved')
 assert.deepEqual(T.read(T.write(state)),state)
 assert.deepEqual(T.read('?tab=constructor&sort=toString&style=%3Cb%3E'),{...T.blank(),picks:{...T.blank().picks,style:['b']}})
 assert.equal(T.write(T.blank()),'')
 // Only filters with something behind them.
 const facets=T.options(all,T.blank(),{now})
 assert.deepEqual([facets.service.map(x=>x.name),facets.more.map(x=>x.name),facets.open.length],[['Brand identity'],['Works remotely'],2])
 assert.equal(T.options(make([[9]]),T.blank()).service,undefined)
 // A new designer gets one of the first four places, however well known the others are.
 const many=[...Array(20)].map((_,i)=>[i,{availability:'open',services:['Brand identity'],styles:['Y2K']}])
 const stats=Object.fromEntries(many.map(([i])=>['a'+i,i===19?{joined:now-day,seen:0}:{joined:now-900*day,uploaded:now-day,seen:1,trend:1,saves:1}]))
 const ranked=T.browse(make([...many.slice(0,19),[19,{bio:''}]],stats),T.blank(),{now})
 assert(ranked.findIndex(r=>r.artist==='a19')<4)
 // Designers to watch: an admin's pick leads, unavailable people and thin pages stay out, and two are not enough.
 const three=[{},{},{}],watch=make([[1,{},...three],[2,{},...three],[3,{availability:'closed'},...three],[4,{},{}],[5,{},...three],[6,{},...three]],{a5:{watch:true}})
 const chosen=T.watch(watch,now).map(r=>r.artist)
 assert.equal(chosen.length,3);assert.equal(chosen[0],'a5');assert(!chosen.includes('a3')&&!chosen.includes('a4'))
 assert.deepEqual(T.watch(watch.slice(0,3),now),[])
}
// The site runs on a copy, so nothing in data changes.
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')))cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3198'
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3198'},stdio:'inherit'})
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
class Person{
 async call(path,body,method='POST'){
  const res=await fetch(url+path,{method:body?method:'GET',headers:{...(body&&{'Content-Type':'application/json'}),Origin:url,...(this.cookie&&{Cookie:this.cookie})},body:body&&JSON.stringify(body)})
  this.cookie??=res.headers.get('set-cookie')?.split(';')[0]
  const text=await res.text()
  return {status:res.status,text,data:res.ok&&text?JSON.parse(text):null}
 }
 async is(status,path,body,method){const r=await this.call(path,body,method);assert.equal(r.status,status,path+' '+r.text);return r.data}
}
const piece=async n=>'data:image/webp;base64,'+(await sharp('dist/'+n+'.webp').resize(500).webp().toBuffer()).toString('base64')
try{
 for(let i=0;i<50;i++)try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
 const [ada,bo,cy,brand]=[0,0,0,0].map(()=>new Person())
 for(const [who,name,city,country,style,works] of [[ada,'Ada Prints','São Paulo','Brazil','Gothic',['20','21','27','15']],[bo,'Bo Works','Austin','USA','Vintage',['24','17','18']],[cy,'Cy Threads','Seoul','South Korea','Minimal',['28','16','30']]]){
  for(const n of works)await who.is(200,'/api/designs',{title:'Piece '+n,name,city,link:'',category:n===works[0]?'T-Shirts':'Hoodies',style,photos:[await piece(n)]})
  const {me}=await who.is(200,'/api/profile',{name,city,country,bio:'Prints by '+name+'.'})
  who.artist=me.artist
 }
 const mine=(await ada.is(200,'/api/designs')).posts.filter(d=>d.mine).map(d=>d.id),foreign=(await bo.is(200,'/api/designs')).posts.find(d=>d.mine).id
 // Card settings: checked, only your own, and the rest of the profile stays.
 const {me}=await ada.is(200,'/api/profile',{styles:['Typography','Gothic'],services:['Print-ready artwork'],remote:true,commissions:true,featured:[mine[2],mine[0]],availability:'open'},'PATCH')
 assert.deepEqual([me.styles,me.featured,me.remote,me.collabs,me.bio,me.availability],[['Typography','Gothic'],[mine[2],mine[0]],true,false,'Prints by Ada Prints.','open'])
 for(const bad of [{styles:['Nope']},{styles:'Gothic'},{styles:['Gothic','Gothic']},{styles:T.styles.slice(0,6)},{services:[{}]},{featured:[foreign]},{remote:'yes'},{maker:'robot'}])await ada.is(400,'/api/profile',bad,'PATCH')
 await brand.is(400,'/api/profile',{styles:['Gothic']},'PATCH')
 await bo.is(200,'/api/profile',{availability:'limited'},'PATCH')
 await cy.is(200,'/api/profile',{availability:'closed'},'PATCH')
 // Follows, saves and private shortlists.
 const act=(who,status,action,input)=>who.is(status,'/api/social',{action,...input})
 await act(ada,403,'follow',{artist:ada.artist,on:true})
 await act(brand,404,'follow',{artist:randomUUID(),on:true})
 await act(brand,200,'follow',{artist:bo.artist,on:true});await act(brand,200,'follow',{artist:bo.artist,on:true})
 const lists=async who=>(await who.is(200,'/api/designs')).social.lists
 await act(brand,200,'listCreate',{name:'Hoodie graphics',artist:ada.artist})
 let [kept]=(await lists(brand)).filter(l=>l.name==='Hoodie graphics')
 assert.deepEqual(kept.designers,[ada.artist])
 await act(cy,404,'listEdit',{list:kept.id,name:'Mine now'});await act(cy,404,'listDelete',{list:kept.id})
 assert(!JSON.stringify(await cy.is(200,'/api/designs')).includes('Hoodie graphics'))
 const directory=(await cy.is(200,'/api/designs')).directory
 assert.equal(directory[bo.artist].followers,1)
 for(const row of Object.values(directory))for(const key of ['saves','trend','seen'])assert(row[key]>=0&&row[key]<=1)
 // Without JavaScript: portfolio links, the same filters, one canonical address, structured data without samples.
 const html=async path=>(await fetch(url+path)).text()
 const plain=await html('/designers'),narrow=await html('/designers?city=austin')
 assert(plain.includes('href="/adaprints"')&&narrow.includes('href="/boworks"')&&!narrow.includes('href="/adaprints"'))
 assert(narrow.includes('<link rel="canonical" href="'+url+'/designers">'))
 const list=JSON.parse(plain.match(/ld\+json">(.*?)<\/script>/)[1]).mainEntity.itemListElement
 assert.deepEqual(list.map(x=>x.item.name).sort(),['Ada Prints','Bo Works','Cy Threads'])
 assert.deepEqual(list.find(x=>x.item.name==='Ada Prints').item.address,{'@type':'PostalAddress',addressLocality:'São Paulo',addressCountry:'Brazil'})
 assert.equal((await html('/designers?q=%3Cscript%3Ealert(1)')).includes('<script>alert'),false)

 const errors=[]
 const open=async(who,options={})=>{
  const context=await b.newContext({viewport:{width:1366,height:860},reducedMotion:'reduce',...options}),page=await context.newPage()
  if(who)await context.addCookies([{name:'stak',value:who.cookie.split('=')[1],url}])
  page.on('pageerror',err=>errors.push(err.message));page.setDefaultTimeout(20000)
  return page
 }
 const names=async page=>(await page.locator('.findResults>.findGrid .talentCard h3').allInnerTexts()).map(s=>s.trim().toLowerCase())
 const p=await open(brand)
 await p.goto(url+'/designers');await p.waitForSelector('.talentCard')
 assert.match(await p.innerText('.findHead h1'),/find your next designer/i)
 assert.deepEqual((await p.locator('.findFacts dd').allInnerTexts()),['3','2'])
 // Bo and Ada have three designs and a bio, Cy is unavailable, so there are too few to watch.
 assert.equal(await p.locator('.watchBand').count(),0)
 // The first design a designer chose leads the card, and a small picture takes its place on hover.
 const adaCard=p.locator('.findGrid .talentCard',{hasText:/ada prints/i}),large=adaCard.locator('.talentMain img:not(.off)').last()
 assert((await large.getAttribute('src')).includes((await ada.is(200,'/api/designs')).posts.find(d=>d.id===mine[2]).image.split('?')[0].replace(/^\//,'')))
 const before=await large.getAttribute('src')
 await adaCard.locator('[data-view="1"]').hover()
 await p.waitForFunction(old=>[...document.querySelectorAll('.findGrid .talentMain img:not(.off)')].every(i=>i.getAttribute('src')!==old),before)
 assert((await fetch(url+before)).ok)
 // Search keeps the cursor, and typing in the middle stays in the middle.
 await p.click('#findQuery');await p.keyboard.type('austn')
 await p.keyboard.press('ArrowLeft');await p.keyboard.type('i')
 await p.waitForFunction(()=>location.search==='?q=austin')
 assert.deepEqual(await p.evaluate(()=>[document.activeElement.id,document.activeElement.selectionStart]),['findQuery',5])
 assert.deepEqual(await names(p),['bo works'])
 // A suggestion becomes a filter.
 await p.waitForSelector('#findIdeas [role=option]')
 await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter')
 await p.waitForFunction(()=>location.search==='?city=austin')
 await p.click('.findChips .chip')
 await p.waitForFunction(()=>!location.search)
 await p.fill('#findQuery','zzzz');await p.waitForSelector('.directoryEmpty')
 await p.click('#findClear');await p.waitForSelector('.findGrid .talentCard')
 // Filters, a portfolio and back again.
 await p.click('#findFilters')
 await p.click('#findPanel .pick:has-text("Hoodies")');await p.click('#findPanel .pick:has-text("Available for work")')
 await p.waitForFunction(()=>location.search==='?garment=hoodies&open=available-for-work')
 assert.deepEqual(await names(p),['ada prints'])
 await p.click('.findGrid .talentOpen');await p.waitForSelector('#heading [data-inquire]')
 await p.goBack();await p.waitForSelector('.findChips .chip')
 assert.deepEqual([await names(p),await p.locator('.findChips .chip').count(),new URL(p.url()).search],[['ada prints'],2,'?garment=hoodies&open=available-for-work'])
 const shared=await open()
 await shared.goto(p.url());await shared.waitForSelector('.talentCard')
 assert.deepEqual(await names(shared),['ada prints'])
 await p.click('.findStatus :text("Clear all")');await p.waitForFunction(()=>!location.search)
 // Tabs and sorting.
 await p.click('[data-tab=following]');assert.deepEqual(await names(p),['bo works'])
 await p.click('[data-tab=all]')
 await p.selectOption('#findSort','followed');assert.equal((await names(p))[0],'bo works')
 await p.selectOption('#findSort','published');assert.equal((await names(p))[0],'ada prints')
 await p.selectOption('#findSort','recommended')
 // Quick view by keyboard: focus moves in, the arrows turn pages, and it returns to the same button.
 const peek=adaCard.locator('.talentPeek')
 await peek.focus();await p.keyboard.press('Enter');await p.waitForSelector('.peek')
 assert(await p.evaluate(()=>document.querySelector('dialog').contains(document.activeElement)))
 assert.equal(await p.locator('.peekWorks a').count(),4)
 const first=await p.innerText('.peek h2')
 await p.keyboard.press('ArrowRight');await p.waitForFunction(old=>document.querySelector('.peek h2').innerText!==old,first)
 await p.keyboard.press('ArrowLeft');await p.waitForFunction(old=>document.querySelector('.peek h2').innerText===old,first)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>document.activeElement.dataset.peek),ada.artist)
 // Save, a new shortlist, and the saved page on another device.
 await p.locator('.findGrid .talentCard',{hasText:/cy threads/i}).locator('.talentKeep').click()
 await p.click('#toast button')
 await p.click('.sheet :text("New shortlist")')
 await p.fill('.sheet input[maxlength]','Summer collection')
 await p.click('.sheet :text("Create and add")')
 await p.click('#listsDone')
 const other=await open(brand)
 await other.goto(url+'/#saved');await other.waitForSelector('.keptPeople')
 assert.deepEqual((await other.locator('.keptPeople strong').allInnerTexts()).map(s=>s.toLowerCase()).sort(),['ada prints','cy threads'])
 assert((await lists(brand)).some(l=>l.name==='Summer collection'&&l.designers[0]===cy.artist))
 // A request from a card reaches the designer. Someone unavailable is marked before you write.
 await p.goto(url+'/designers');await p.waitForSelector('.talentCard')
 await adaCard.locator('[data-collab]').click();await p.waitForSelector('.collabForm')
 await p.fill('[name=displayName]','Loud Label').catch(()=>{})
 await p.fill('.collabForm [name=title]','Autumn hoodies');await p.selectOption('.collabForm [name=kind]','Print-ready artwork')
 await p.fill('.collabForm [name=description]','Two back prints');await p.fill('.collabForm [name=email]','brand@example.com')
 await p.click('.collabForm .collabCta');await p.waitForSelector('.sheet h2:text-is("Request sent")')
 assert.equal((await ada.is(200,'/api/social?view=collabs')).incoming[0].title,'Autumn hoodies')
 assert(!(await (await fetch(url+'/api/designs')).text()).includes('brand@example.com'))
 // My Studio: choose, reorder, see the card change, save.
 const s=await open(ada)
 await s.goto(url+'/#studio');await s.waitForSelector('#cardForm')
 await s.click('#cardForm .pick:has-text("Streetwear")')
 await s.waitForSelector('#cardPreview .talentTags:has-text("Streetwear")')
 await s.locator('.cardOrder li').nth(1).locator('button:not(:disabled)').first().click()
 await s.click('.cardSave .primary')
 await s.waitForFunction(()=>/saved/i.test(document.querySelector('#cardStatus').textContent))
 const after=(await ada.is(200,'/api/designs')).me
 assert.deepEqual([after.styles,after.featured],[['Typography','Gothic','Streetwear'],[mine[0],mine[2]]])
 // Every size: nothing runs off the page or out of its button.
 const phone=await open(null,{viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 for(const path of ['/designers','/?prototype#designers'])for(const page of [p,phone]){
  await page.goto(url+path);await page.waitForSelector('.talentCard')
  for(const width of page===p?[768,1024,1440,1920]:[320,375,390,430]){
   await page.setViewportSize({width,height:850})
   const {bad,columns}=await page.evaluate(()=>{
    const bad=document.documentElement.scrollWidth>innerWidth?['page']:[]
    for(const el of document.querySelectorAll('.talentActs>*,#findFilters,.findHead .primary,.talentWho h3,.talentStatus>*'))if(el.offsetWidth&&el.scrollWidth>el.clientWidth+1&&getComputedStyle(el).display!=='inline')bad.push(el.textContent)
    for(const card of document.querySelectorAll('.talentCard')){const edge=card.getBoundingClientRect();for(const el of card.querySelectorAll('button,a,p,h3')){const r=el.getBoundingClientRect();if(r.width&&(r.left<edge.left-1||r.right>edge.right+1))bad.push(card.innerText.slice(0,20)+' '+el.className)}}
    return {bad,columns:getComputedStyle(document.querySelector('.findGrid')).gridTemplateColumns.split(' ').length}
   })
   assert.deepEqual(bad,[],path+' at '+width)
   assert.equal(columns,width<800?2:width<1200?3:4,'columns at '+width)
  }
 }
 // On a phone the filters fill the screen and the button at the bottom counts along.
 await phone.setViewportSize({width:390,height:844})
 await phone.goto(url+'/designers');await phone.waitForSelector('.talentCard')
 await phone.tap('#findFilters');await phone.waitForSelector('.filterSheet')
 await phone.tap('.filterSheet .pick:has-text("Vintage")')
 assert.match(await phone.innerText('#panelDone'),/1 designer/i)
 const box=await phone.locator('#panelDone').boundingBox();assert(box.y+box.height<=844&&box.height>=44)
 await phone.tap('#panelDone');assert.deepEqual(await names(phone),['bo works'])
 await phone.tap('#findView');await phone.waitForSelector('.find.detail')
 // Swiping the large picture shows the next design without opening the page.
 const art=phone.locator('.findGrid .talentMain').first(),shown=()=>art.locator('img:not(.off)').last().getAttribute('src'),old=await shown()
 await art.evaluate(el=>{
  const r=el.getBoundingClientRect(),y=r.top+r.height/2
  const fire=(type,x)=>{const t=new Touch({identifier:1,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent(type,{bubbles:true,cancelable:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}))}
  fire('touchstart',r.right-40);fire('touchmove',r.left+80);fire('touchend',r.left+40)
 })
 await phone.waitForTimeout(500)
 assert.notEqual(await shown(),old);assert(phone.url().includes('/designers'))
 // Prototype: made-up labels, marked as such, with no availability of their own.
 await p.setViewportSize({width:1366,height:860})
 await p.goto(url+'/?prototype#designers');await p.waitForSelector('.watchBand')
 assert.equal(await p.locator('.talentCard').count(),await p.locator('.talentCard .sampleMark').count())
 assert.equal(await p.locator('.talentCard .availability').count(),0)
 await p.locator('.talentPeek').nth(1).click({force:true})
 assert.equal(await p.innerText('.peekTurn span'),'2 / 5')
 await p.keyboard.press('Escape')
 await p.click('.findQuick .pick >> nth=0');await p.waitForFunction(()=>location.hash.startsWith('#designers?style='))
 assert.equal(await p.locator('.watchBand').count(),0)
 assert.deepEqual(errors,[])
 console.log('Directory rules, settings, shortlists, search, filters, quick view, requests, My Studio, eight widths and prototype passed.')
}finally{if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1}
