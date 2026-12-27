// Briefs: the rules, the server, and the whole way from a posted project to a chosen designer. Needs Edge, or set BROWSER to chrome.
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,cpSync} from 'node:fs'
import {spawn} from 'node:child_process'
import './dist/talent.js'
import './dist/brief-core.js'
import './dist/brief-store.js'
import './dist/campaign-core.js'
import './dist/campaign-store.js'
import './dist/social-core.js'
import {finish} from './qa-kit.mjs'
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of ['server.mjs','accounts.mjs','limits.mjs','themes.mjs','market.mjs','studio.mjs','directory.mjs','ratings.mjs','seo.mjs','social.mjs','brief-files.mjs','designs.mjs','moderation.mjs','erase.mjs','admin.mjs','mockups.mjs','reviews.mjs','mockup-core.mjs','design-core.mjs','design-fx.mjs','print-core.mjs','dist'])cpSync(f,temp+'/'+f,{recursive:true})
const url='http://127.0.0.1:3194/'
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:'3194'},stdio:'inherit'})
const browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10)
const shots=process.env.SHOTS
const shot=async(page,name)=>{if(shots){await page.waitForTimeout(400);await page.screenshot({path:shots+'/'+name+'.png'})}}
const fits=async page=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...document.querySelectorAll('header>.wrap,#primary,dialog[open]')].every(e=>e.scrollWidth<=e.clientWidth+1)),page.url()+' is too wide at '+page.viewportSize().width)
class Person{
 async call(path,body){
  const res=await fetch(url+path,{method:body?'POST':'GET',headers:{...(body&&{'Content-Type':'application/json'}),Origin:url.slice(0,-1),...(this.cookie&&{Cookie:this.cookie})},body:body&&JSON.stringify(body)})
  this.cookie??=res.headers.get('set-cookie')?.split(';')[0]
  const text=await res.text()
  return {status:res.status,text,data:res.ok&&text?JSON.parse(text):null}
 }
 read(view,params){return this.call('api/social?'+new URLSearchParams({view,...params}))}
 async ok(action,input){const r=await this.call('api/social',{action,...input});assert.equal(r.status,200,action+': '+r.text);return r.data}
 async no(status,action,input){const r=await this.call('api/social',{action,...input});assert.equal(r.status,status,action+': '+r.text)}
}
const pixel='data:image/png;base64,'+(await sharp({create:{width:60,height:80,channels:3,background:'#456'}}).png().toBuffer()).toString('base64')
const errors=[]
try{
 for(let i=0;i<50;i++)try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
 const R=globalThis.briefRules
 const terms={brand:'Northline',site:'northline.example',country:'Norway',city:'Oslo',title:'Back print <b>for</b> a hoodie',kind:'Custom apparel graphic',garments:['Hoodies'],styles:['Motorsport'],count:2,
  description:'One large print for the back of a heavy hoodie, and a small one for the front.\nTwo colors, drawn by hand, with <i>worn</i> edges like an old racing poster.',outputs:['Back graphics'],formats:['PSD'],min:900,max:1500,deadline:day(20),delivery:day(50),usage:['Commercial usage']}

 // The rules on their own, with a clock that can be moved.
 {
  let clock=Date.now(),rows=[]
  const people={brand:{artist:'b',name:'Brand'},ada:{artist:'a',name:'Ada',styles:['Motorsport'],services:[],garments:['Hoodies'],availability:'open'},bo:{artist:'o',name:'Bo',styles:['Minimalist'],services:[],garments:[],availability:'closed'},cy:{artist:'c',name:'Cy',styles:[],services:[],garments:[]}}
  const works={ada:[{id:'w1',style:'Motorsport',category:'Hoodies'}],cy:[{id:'w2',style:'Minimalist',category:'Headwear'}]}
  const directory={person:o=>people[o],owner:a=>Object.keys(people).find(o=>people[o].artist===a),owned:o=>works[o]||[],design:id=>Object.values(works).flat().find(d=>d.id===id),sample:a=>a==='4',picture:()=>''}
  const as=actor=>({actor,signedIn:true,directory}),nobody={actor:'x',signedIn:false,directory}
  const hidden=new Set
  const make=saved=>globalThis.socialTools.socialStore({rows:saved,now:()=>clock,save:list=>rows.push(...list),withheldBrief:id=>hidden.has(id)})
  const store=make([]),act=(who,action,input)=>store.act(action,as(who),input),read=(who,view,params)=>store.read(view,as(who),params),fails=(status,run)=>assert.throws(run,{status})
  const briefActions=['briefDraft','briefPost','briefEdit','briefState','briefDelete','briefSave','briefReply','briefReplyEdit','briefWithdraw','briefAnswer','briefTalk','briefInvite','briefInviteAnswer','briefPrefs']
  for(const action of briefActions)fails(401,()=>store.act(action,nobody,{}))
  for(const view of ['briefApplicants','briefStudio','briefPrefs'])fails(401,()=>store.read(view,nobody,{}))
  assert.equal(store.read('briefs',nobody).total,0)
  const {id}=act('brand','briefPost',terms),find=(who='x')=>read(who,'briefs').items.find(b=>b.id===id)
  const kinds=who=>read(who,'notices').map(n=>n.kind)

  // Status follows the clock: new, open, closing soon, expired.
  assert.equal(find().status,'new')
  clock+=4*R.day;assert.equal(find().status,'open')
  // A saved brief reminds once when it is about to close.
  assert.equal(act('cy','briefSave',{id,on:true}).total,1)
  act('cy','briefSave',{id,on:true})
  assert(!kinds('cy').includes('briefSoon'))
  clock+=14*R.day;assert.equal(find().status,'closing')
  read('cy','me');clock+=R.day/4;read('cy','me')
  assert.equal(kinds('cy').filter(k=>k==='briefSoon').length,1)

  // Matching gives its reasons, and only to the designer it is about.
  assert.deepEqual(read('ada','briefs',{search:'?tab=foryou'}).items.map(b=>b.id),[id])
  assert.match(find('ada').reasons.join(),/Motorsport/)
  assert.deepEqual(find('brand').reasons,[])
  // Budget preference takes it off the list again.
  act('ada','briefPrefs',{least:'5000'})
  assert(read('ada','briefs',{search:'?tab=foryou'}).fallback)
  act('ada','briefPrefs',{least:''})

  // Invitations reach one person once, and respect a no.
  act('brand','briefInvite',{id,artist:'a',message:'Your racing prints fit.'})
  fails(409,()=>act('brand','briefInvite',{id,artist:'a'}))
  fails(409,()=>act('brand','briefInvite',{id,artist:'o'}))
  fails(409,()=>act('brand','briefInvite',{id,artist:'4'}))
  fails(403,()=>act('brand','briefInvite',{id,artist:'b'}))
  fails(403,()=>act('ada','briefInvite',{id,artist:'c'}))
  assert.equal(read('ada','notices').find(n=>n.kind==='briefInvite').invite.message,'Your racing prints fit.')
  assert.equal(read('cy','brief',{id}).invite,null)
  act('cy','briefPrefs',{invite:false})
  fails(409,()=>act('brand','briefInvite',{id,artist:'c'}))
  act('cy','briefPrefs',{invite:true})
  act('brand','briefInvite',{id,artist:'c'})
  act('cy','briefInviteAnswer',{id,answer:'declined',mute:true})
  assert(kinds('brand').includes('briefPass'))
  const second=act('brand','briefPost',{...terms,title:'Second project',deadline:day(60),delivery:day(90)}).id
  fails(409,()=>act('brand','briefInvite',{id:second,artist:'c'}))
  const {muted}=read('cy','briefPrefs')
  assert.equal(muted.length,1)
  act('cy','briefPrefs',{unmute:muted[0].id})
  act('brand','briefInvite',{id:second,artist:'c'})

  // An application, from sent to accepted, with the rest told that it is over.
  const job={id,designs:['w1'],message:'I would draw it as one worn poster, front and back.',budget:'1200',days:'14',email:'ada@label.example'}
  act('ada','briefReply',job)
  act('cy','briefReply',{...job,designs:['w2'],email:'cy@label.example'})
  assert.equal(read('brand','notices').find(n=>n.kind==='briefReply').count,2)
  let jobs=read('brand','briefApplicants',{id}).items
  const of=name=>jobs.find(r=>r.who.name===name)
  assert.deepEqual([of('Ada').fit,of('Cy').fit,of('Ada').status],[1,0,'submitted'])
  assert.equal(read('brand','briefApplicants',{id}).invites.find(i=>i.name==='Ada').status,'applied')
  fails(403,()=>read('cy','briefApplicants',{id}))
  for(const who of ['ada','cy'])fails(403,()=>act(who,'briefAnswer',{id,job:of('Ada').id,answer:'accepted'}))
  assert(!JSON.stringify(read('cy','brief',{id})).includes('ada@label'))
  act('ada','briefReplyEdit',{...job,budget:'1300'})
  // The brand writes first.
  fails(403,()=>act('ada','briefTalk',{id,body:'Hello?'}))
  jobs=act('brand','briefAnswer',{id,job:of('Ada').id,answer:'review'}).items
  assert.equal(of('Ada').budget,1300)
  fails(409,()=>act('ada','briefReplyEdit',job))
  jobs=act('brand','briefAnswer',{id,job:of('Ada').id,answer:'shortlist'}).items
  assert.equal(read('ada','brief',{id}).application.standing,'shortlisted')
  act('brand','briefTalk',{id,job:of('Ada').id,body:'Can you start in January?'})
  act('ada','briefTalk',{id,body:'Yes, on the 4th.'})
  assert.deepEqual(read('ada','brief',{id}).application.talk.map(m=>m.mine),[false,true])
  assert.equal(read('cy','brief',{id}).application.talk.length,0)
  act('brand','briefAnswer',{id,job:of('Ada').id,answer:'accepted',select:true})
  for(const kind of ['briefShort','briefTalk','briefYes'])assert(kinds('ada').includes(kind),kind)
  assert(kinds('cy').includes('briefOver')&&!kinds('ada').includes('briefOver'))
  assert.deepEqual([read('ada','brief',{id}).application.standing,read('cy','brief',{id}).application.standing,read('x','brief',{id}).status],['accepted','over','selected'])
  const mine=read('ada','briefs',{search:'?tab=applied'})
  assert.deepEqual([mine.stats.submitted,mine.stats.accepted,mine.stats.response],[1,1,100])
  // Taking an application back takes the words and the email along.
  act('cy','briefWithdraw',{id})
  const gone=JSON.stringify(read('brand','briefApplicants',{id}).items.find(r=>r.who.name==='Cy'))
  assert(!gone.includes('cy@label')&&!gone.includes('worn poster'))

  // Changes reach whoever saved or applied, and only changes that matter.
  const later={...terms,id:second,title:'Second project',deadline:day(60),delivery:day(90)}
  act('cy','briefSave',{id:second,on:true})
  act('brand','briefEdit',{...later,intro:'We make hoodies.'})
  assert(!kinds('cy').includes('briefChange'))
  act('brand','briefEdit',{...later,max:2000})
  assert.equal(read('cy','notices').find(n=>n.kind==='briefChange').detail,'budget')

  // Views count people apart from looks, and never the brand.
  for(const who of ['cy','cy','brand'])act(who,'briefView',{id:second})
  store.act('briefView',nobody,{id:second})
  clock+=3600000;act('cy','briefView',{id:second})
  const stats=read('brand','brief',{id:second}).stats
  assert.deepEqual([stats.views,stats.visitors,stats.saves,stats.conversion],[3,2,1,0])
  assert.equal(read('cy','brief',{id:second}).stats,null)

  // Drafts and hidden briefs exist for their owner only.
  const draft=act('brand','briefDraft',{title:'Half an idea',step:1}).id
  fails(404,()=>read('cy','brief',{id:draft}))
  assert(!read('cy','briefs').items.some(b=>b.id===draft)&&read('brand','briefs',{search:'?tab=mine'}).items.some(b=>b.id===draft))
  fails(400,()=>act('brand','briefPost',{id:draft,title:'Half an idea'}))
  hidden.add(second);fails(404,()=>read('cy','brief',{id:second}));assert(read('brand','brief',{id:second}).hidden);hidden.clear()

  // After the deadline nobody can apply, and the brand can only reopen with a new date.
  clock=Date.parse(day(60))+3*R.day
  assert.equal(read('x','brief',{id:second}).status,'expired')
  fails(409,()=>act('ada','briefReply',{...job,id:second}))
  fails(409,()=>act('brand','briefState',{id:second,state:'open'}))
  assert(kinds('brand').length&&(read('brand','me'),kinds('brand').includes('briefPast')))

  // A new start reads the same rows. Briefs and replies from before statuses keep working.
  const old={id:'0ld00000-0000-4000-8000-000000000000',owner:'brand',brand:'Early Brand',title:'Early brief',kind:'Graphic for a garment',site:null,description:'One print.',budget:700,deadline:new Date(clock+9*R.day).toISOString().slice(0,10),at:clock-R.day}
  const again=make([...rows])
  assert.equal(again.read('brief',as('ada'),{id}).application?.standing,'accepted')
  const early=make([['brief','',old.id,old],['briefReply',old.id,'ada',{id:'r1',owner:'ada',message:'Hello',designs:['w1'],email:'ada@label.example',at:clock-1000}]])
  const seen=early.read('brief',as('brand'),{id:old.id})
  assert.deepEqual([seen.kind,seen.min,seen.max,seen.open],['Custom apparel graphic',700,700,true])
  assert.equal(early.read('briefApplicants',as('brand'),{id:old.id}).items[0].status,'submitted')

  // Every search, filter and sort, and the address they make.
  const now=Date.now(),base={...R.modern({id:'11111111-0000',description:'',at:now}),deadline:day(20)}
  const pool=[{...base,id:'a',brand:'Alpha',title:'Racing tee',styles:['Motorsport'],garments:['T-Shirts'],kind:'Custom apparel graphic',min:100,max:200,country:'Norway',formats:['PSD'],methods:['Embroidery'],at:now-1000},
   {...base,id:'b',brand:'Beta',title:'Quiet hoodie',styles:['Minimalist'],garments:['Hoodies'],kind:'Brand identity',min:3000,max:4000,negotiable:true,remote:false,country:'Japan',at:now-20*R.day,deadline:day(2)},
   {...base,id:'c',brand:'Gamma',title:'Pattern set',styles:['Abstract','Minimalist'],garments:['Shorts'],kind:'Pattern design',min:600,max:900,usage:['Exclusive licensing','Ongoing collaboration'],at:now-5*R.day}]
  const get=search=>R.browse(pool,R.read(search),{now}).map(b=>b.id).join('')
  for(const [search,expected] of [['?q=racing','a'],['?q=hoodi','b'],['?q=gamma','c'],['?q=embroidery','a'],['?q=japan','b'],['?q=zzzz',''],['?style=motorsport','a'],['?style=minimalist&sort=recent','cb'],['?garment=shorts','c'],['?kind=brand-identity','b'],['?country=norway','a'],['?format=psd','a'],['?method=embroidery','a'],
   ['?budget=2-500','b'],['?budget=negotiable','b'],['?from=500&sort=low','cb'],['?to=500','a'],['?posted=last-24-hours','a'],['?due=within-3-days','b'],['?more=exclusive-licensing','c'],['?more=exclusive-licensing,long-term-collaboration','c'],['?tab=recent&sort=recent','ac'],['?tab=closing','b'],
   ['?sort=high','bca'],['?sort=low','acb'],['?sort=recent','acb'],['?sort=closing','b'+R.browse(pool,R.read('?sort=closing'),{now}).map(b=>b.id).join('').slice(1)],['?style=motorsport&garment=hoodies','']])assert.equal(get(search),expected,search)
  assert.equal(R.write(R.read('?q=tee&tab=recent&style=minimalist,abstract&sort=high')),'?q=tee&tab=recent&style=minimalist,abstract&sort=high')
  assert.equal(R.write(R.read('?sort=nonsense&tab=x&from=-2')),'')
  // The form explains each mistake at its own step.
  const wrong=(change,step,field)=>{const p=R.check(R.tidy({...terms,...change}));assert(p.some(x=>x.step===step&&x.field===field),field+' '+JSON.stringify(p))}
  assert.deepEqual(R.check(R.tidy(terms)),[])
  for(const x of [[{brand:' '},0,'brand'],[{site:'javascript:alert(1)'},0,'site'],[{site:'https://a:b@c.example'},0,'site'],[{social:'nope'},0,'social'],[{title:''},1,'title'],[{description:'Short'},1,'description'],[{kind:'Party'},1,'kind'],[{garments:['Boats']},1,'garments'],[{count:0},1,'count'],[{styles:[]},2,'styles'],[{outputs:[]},3,'outputs'],[{revisions:21},3,'revisions'],
   [{min:'-4'},4,'min'],[{min:0},4,'min'],[{max:''},4,'max'],[{min:900,max:300},4,'max'],[{deadline:''},4,'deadline'],[{deadline:'2020-01-01'},4,'deadline'],[{deadline:'2027-02-31'},4,'deadline'],[{delivery:day(5)},4,'delivery'],[{usage:[]},5,'usage'],[{usage:['Exclusive licensing','Non-exclusive licensing']},5,'usage']])wrong(...x)
  console.log('Brief rules passed')
 }

 // The same through the server, where people are known by their cookie.
 const [brand,ada,bo]=[new Person,new Person,new Person]
 for(const p of [brand,ada,bo])await p.call('api/designs')
 const upload=async(p,name)=>(await p.call('api/designs',{title:name+' tee',name,city:'Oslo',link:'',category:'T-Shirts',photos:[pixel]})).data.posts.find(d=>d.mine).id
 const hers=await upload(ada,'Ada Label'),his=await upload(bo,'Bo Prints')
 assert.equal((await ada.read('briefs')).data.total,0)
 for(const bad of [{brand:''},{min:0},{site:'http://a.example'},{deadline:'2020-01-01'}])await brand.no(400,'briefPost',{...terms,...bad})

 // Pictures: cleaned, private until the brief is out, and only your own.
 const heavy='data:image/jpeg;base64,'+(await sharp({create:{width:900,height:600,channels:3,background:'#456'}}).withExif({IFD0:{Artist:'secret place'}}).jpeg().toBuffer()).toString('base64')
 const {image}=(await brand.call('api/brief-image',{photo:heavy})).data
 assert.match(image,/^\/brief-images\/[\da-f-]{36}\.webp$/)
 for(const photo of ['x','data:image/svg+xml;base64,PHN2Zy8+','data:image/png;base64,AAAA'])assert.equal((await brand.call('api/brief-image',{photo})).status,400)
 const look=async(cookie='',path=image)=>fetch(url.slice(0,-1)+path,{headers:{Cookie:cookie}})
 assert.deepEqual([(await look()).status,(await look(ada.cookie)).status,(await look(brand.cookie)).status],[404,404,200])
 assert.equal((await sharp(Buffer.from(await (await look(brand.cookie)).arrayBuffer())).metadata()).exif,undefined)
 assert.equal((await sharp(Buffer.from(await (await look(brand.cookie,image+'?w=720')).arrayBuffer())).metadata()).width,720)
 assert.equal((await look(brand.cookie,'/brief-images/..%2Fsocial.db')).status,404)
 assert.equal((await ada.ok('briefDraft',{title:'Borrowed',cover:image})).id.length,36)
 assert.equal((await ada.read('briefs',{search:'?tab=mine'})).data.items[0].cover,'')

 const brief=await brand.ok('briefPost',{...terms,cover:image}),id=brief.id
 assert.equal(brief.site,'https://northline.example/')
 assert.equal((await look()).status,200)
 await brand.no(409,'briefPost',{...terms,cover:image})
 assert.match(brief.slug,/^back-print-[a-z-]*-[\da-f]{8}$/)
 for(const text of [(await ada.read('brief',{id})).text,(await ada.read('briefs')).text])assert(!text.includes(brand.cookie.split('=')[1]))

 const reply={id,designs:[hers],message:'I print in two colors, with worn edges like an old poster.',budget:'1200',days:'12',email:'ada@label.example'}
 await brand.no(403,'briefReply',reply)
 await new Person().no(409,'briefReply',reply)
 for(const bad of [{designs:[]},{designs:[his]},{designs:['4']},{designs:hers},{message:'Hi'},{email:'nope'},{budget:'0'},{days:'999'}])await ada.no(400,'briefReply',{...reply,...bad})
 assert.equal((await ada.ok('briefReply',reply)).application.message,reply.message)
 await ada.no(409,'briefReply',reply)
 const seen=await bo.read('brief',{id})
 assert.deepEqual([seen.data.applications,seen.data.application,seen.data.stats],[1,null,null])
 for(const secret of ['two colors, with','ada@label','Ada Label'])assert(!seen.text.includes(secret),secret)
 for(const person of [ada,bo])assert.equal((await person.read('briefApplicants',{id})).status,403)
 const [answer]=(await brand.read('briefApplicants',{id})).data.items
 assert.deepEqual([answer.email,answer.who.name,answer.designs],['ada@label.example','Ada Label',[hers]])
 assert(!JSON.stringify(answer).includes(ada.cookie.split('=')[1]))
 for(const [action,more] of [['briefEdit',terms],['briefState',{state:'closed'}],['briefDelete',{}],['briefAnswer',{job:answer.id,answer:'accepted'}],['briefInvite',{artist:'x'}]])await bo.no(403,action,{...more,id})

 // An application can only be reported by the brand that got it.
 const report=(who,kind,target)=>who.call('api/report',{kind,id:target,reason:'Spam or advertising'}).then(r=>r.status)
 assert.deepEqual([await report(bo,'application',answer.id),await report(brand,'application',answer.id),await report(bo,'brief',id),await report(brand,'brief',id)],[404,204,204,403])

 // Pages for people without JavaScript and for search engines.
 const get=path=>fetch(url+path,{redirect:'manual'})
 const page=await get('briefs/'+brief.slug),html=await page.text()
 assert.equal(page.status,200)
 assert.equal(page.headers.get('x-robots-tag'),null)
 assert(html.includes('Back print &lt;b&gt;for&lt;/b&gt; a hoodie')&&!html.includes('<b>for</b>')&&!html.includes('<i>worn'))
 assert(html.includes('/briefs/'+brief.slug+'"')&&html.includes('og:image')&&html.includes('application/ld+json'))
 for(const old of ['briefs/'+id,'briefs/an-earlier-title-'+id.slice(0,8)]){const r=await get(old);assert.deepEqual([r.status,r.headers.get('location')],[301,'/briefs/'+brief.slug])}
 assert((await (await get('sitemap.xml')).text()).includes('/briefs/'+brief.slug))
 const list=await get('briefs')
 assert.equal(list.headers.get('x-robots-tag'),null)
 assert((await list.text()).includes('/briefs/'+brief.slug))
 assert.match((await get('briefs?style=motorsport')).headers.get('x-robots-tag'),/noindex/)
 assert.equal((await get('briefs/nothing-'+'0'.repeat(8))).status,404)

 await brand.ok('briefState',{id,state:'closed'})
 assert.equal((await bo.read('briefs')).data.total,0)
 await bo.no(409,'briefReply',{...reply,designs:[his]})
 assert.match((await get('briefs/'+brief.slug)).headers.get('x-robots-tag'),/noindex/)
 assert(!(await (await get('sitemap.xml')).text()).includes(brief.slug))
 await brand.ok('briefDelete',{id})
 assert.equal((await get('briefs/'+brief.slug)).status,404)
 assert.equal((await look()).status,404)
 console.log('Brief server passed')

 // In the browser: a brand posts, a designer applies on a phone, the brand chooses.
 const open=async(person,options)=>{
  const context=await browser.newContext({reducedMotion:'reduce',...options})
  await context.addCookies([{name:'stak',value:person.cookie.split('=')[1],url}])
  const page=await context.newPage()
  page.setDefaultTimeout(10000)
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('dialog',d=>d.accept())
  return page
 }
 const write=async p=>{
  const next=()=>p.click('#makerNext'),pick=(field,name)=>p.click('[data-field='+field+'] .pickBox:has-text("'+name+'")')
  await p.fill('[name=brand]','Northline');await next()
  await p.waitForSelector('[name=title]');await next()
  // Nothing filled in, so it stays and says what is missing.
  await p.waitForSelector('.fieldError:text("Enter a project title.")')
  await p.fill('[name=title]','Night race hoodies')
  await p.fill('textarea[name=description]',terms.description)
  await pick('kind','Custom apparel graphic');await pick('garments','Hoodies');await p.fill('[name=count]','2');await next()
  await pick('styles','Motorsport')
  await p.setInputFiles('[data-image=refs]',['dist/20.webp']);await p.waitForSelector('.refEdit li img');await next()
  await pick('outputs','Back graphics');await next()
  await p.fill('[name=min]','900');await p.fill('[name=max]','1500');await p.fill('[name=deadline]',day(20));await p.fill('[name=delivery]',day(50));await next()
  await pick('usage','Commercial usage');await next()
  await p.waitForSelector('#makerPreview')
 }
 const b=await open(brand,{viewport:{width:1440,height:900}}),d=await open(ada,{viewport:{width:390,height:844},isMobile:true,hasTouch:true})
 await b.goto(url+'briefs')
 await b.waitForSelector('text=/the next project starts here/i')
 await shot(b,'empty')
 await b.click('#heading [data-brief]:visible >> nth=0')
 await b.waitForSelector('#makerNext')
 await write(b)
 // A reload brings the unfinished form back.
 await b.waitForTimeout(1500);await b.reload()
 await b.waitForSelector('.makerForm')
 await b.click('.makerSteps [data-step="1"]')
 assert.equal(await b.inputValue('[name=title]'),'Night race hoodies')
 await b.click('.makerSteps [data-step="6"]')
 await b.click('#makerPreview');await b.waitForSelector('.briefPreview .briefPage');await b.click('#previewDone')
 await shot(b,'review')
 await b.click('#makerSend')
 await b.click('#liveDone')
 await b.waitForSelector('.briefPage h1:text-is("Night race hoodies")')
 const place=b.url()
 assert.match(place,/\/briefs\/night-race-hoodies-[\da-f]{8}$/)

 await d.goto(url+'briefs')
 await d.click('.briefCard a:has-text("Night race hoodies")')
 await d.waitForSelector('.briefHeroActs [data-brief-apply]')
 await fits(d);await shot(d,'phone-brief')
 await d.click('.briefHeroActs [data-brief-save]')
 await d.waitForSelector('.briefHeroActs [data-brief-save][aria-pressed=true]')
 await d.click('.briefHeroActs [data-brief-apply]')
 // Someone with a single design finds it chosen already.
 assert.equal(await d.innerText('#pickCount').then(s=>s.toLowerCase()),'1 of 6')
 await d.fill('dialog [name=message]','I would start with a pencil sketch of the pit lane.')
 await d.fill('dialog [name=budget]','1100');await d.fill('dialog [name=days]','14');await d.fill('dialog [name=email]','ada@label.example')
 await fits(d);await shot(d,'phone-apply')
 await d.click('dialog .collabCta')
 await d.click('#jobSend')
 await d.click('#sentDone')
 await d.waitForSelector('#application .jobState.submitted')

 await b.reload()
 await b.waitForSelector('#bell b:not(:empty)')
 await b.click('#bell')
 await b.click('#notices a:has-text("Night race hoodies")')
 await b.waitForSelector('.applicant,.ownBrief')
 if(!await b.locator('.applicant').count())await b.click('.ownBrief a.primary')
 await b.waitForSelector('.applicant:has-text("Ada Label")')
 await shot(b,'applicants')
 await b.click('.applicant [data-answer=shortlist]')
 await b.waitForSelector('.applicant [data-answer=unlist]')
 await b.click('[data-read]')
 await b.fill('.talkForm textarea','Can you start in January?')
 await b.click('.talkForm button')
 await b.waitForSelector('.talk li.mine')
 await b.click('.sheet [data-answer=accepted]')
 await b.click('#acceptYes')
 await b.waitForSelector('.applicant .jobState:text-is("Accepted")')
 await d.reload()
 await d.waitForSelector('#application .jobState.accepted')
 assert.match(await d.innerText('#application'),/start in January/)
 await d.goto(url+'briefs?tab=applied')
 await d.waitForSelector('.jobRow:has-text("Night race hoodies")')
 await fits(d);await shot(d,'phone-applied')
 await b.goto(url+'briefs?tab=mine')
 await b.waitForSelector('.jobRow.own:has-text("Night race hoodies")')
 for(const tab of ['foryou','saved']){await d.goto(url+'briefs?tab='+tab);await d.waitForSelector('#hubQuery');await fits(d)}

 // Someone without a design is asked to upload one first.
 await bo.ok('briefPost',{...terms,title:'Cap embroidery',garments:['Headwear']})
 const cy=new Person
 await cy.call('api/designs')
 const n=await open(cy,{viewport:{width:1280,height:844}})
 await n.goto(url+'briefs')
 await n.fill('#hubQuery','cap')
 await n.waitForFunction(()=>location.search.includes('q=cap')||location.hash.includes('q=cap'))
 await n.click('.briefCard a:has-text("Cap embroidery")')
 await n.click('.briefHeroActs [data-brief-apply]')
 await n.waitForSelector('#applyUpload')
 await n.click('#closeSheet')
 // Back keeps the search.
 await n.click('#hubBack')
 await n.waitForSelector('.briefCard')
 assert.equal(await n.inputValue('#hubQuery'),'cap')
 await n.fill('#hubQuery','nothing like this')
 await n.waitForSelector('text=/no briefs match your current filters/i')
 for(const width of [320,375,390,430,768,961,1024,1100,1280,1440,1920]){await n.setViewportSize({width,height:844});await fits(n)}

 // The prototype keeps everything in memory and shows twelve marked examples.
 const p=await browser.newPage({viewport:{width:1000,height:844}})
 p.setDefaultTimeout(10000)
 p.on('pageerror',e=>errors.push(e.stack))
 p.on('dialog',d=>d.accept())
 p.on('request',r=>{if(r.url().includes('/api/'))errors.push('Prototype request '+r.url())})
 await p.goto(url+'?prototype#briefs')
 await p.waitForSelector('.briefCard')
 assert.match(await p.innerText('#heading'),/12/)
 assert.equal(await p.locator('.briefCard:not(:has-text("Example brief"))').count(),0)
 await p.evaluate(()=>{location.hash='post-brief'})
 await p.waitForSelector('#makerNext')
 await write(p)
 await p.click('#makerSend')
 await p.click('#liveDone')
 await p.waitForSelector('.ownBrief')
 // Nothing of it reached the real list.
 const real=(await ada.read('briefs')).data
 assert.deepEqual(real.items.map(b=>b.title),['Cap embroidery'])
 assert.deepEqual(errors,[])
 console.log('Brief screens passed')
}finally{
 if(!await finish({browser:browser,servers:[server],folders:[temp]}))process.exitCode=1
}
