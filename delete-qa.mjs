// Deleting an account: everything the person made goes, and everything other people made stays. Needs the local accounts database (npm run setup).
import {chromium} from '@playwright/test'
import sharp from 'sharp'
import pg from 'pg'
import assert from 'node:assert/strict'
import {cpSync,mkdirSync,mkdtempSync,readFileSync,readdirSync,writeFileSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {newProject} from './mockup-core.mjs'
import {finish} from './qa-kit.mjs'

assert(process.env.DATABASE_URL,'Run npm run setup first.')
const db=new pg.Client({connectionString:process.env.DATABASE_URL})
await db.connect()
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')&&!f.includes('qa')))cpSync(f,temp+'/'+f,{recursive:true})
// Files are hidden on the site for now, but people may still have some.
const rules=temp+'/dist/market.js'
writeFileSync(rules,readFileSync(rules,'utf8').replace('const assetsOpen=false','const assetsOpen=true'))
const site='http://127.0.0.1:3197',stamp=Date.now(),password='correct horse '+stamp
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,SITE_URL:'',PORT:'3197'},stdio:'inherit'})
const browser=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
const day=n=>new Date(Date.now()+n*86400000).toISOString().slice(0,10)
let color=0
const picture=async()=>'data:image/png;base64,'+(await sharp({create:{width:400,height:500,channels:3,background:{r:++color*9,g:90,b:120}}}).png().toBuffer()).toString('base64')
class Person{
 constructor(name){this.name=name+' '+stamp;this.email=name.toLowerCase()+'-'+stamp+'@delete.example';this.jar={}}
 get cookie(){return Object.entries(this.jar).map(([k,v])=>k+'='+v).join('; ')}
 async call(path,body,method=body?'POST':'GET'){
  const form=body instanceof FormData
  const res=await fetch(site+path,{method,headers:{...(body&&!form&&{'Content-Type':'application/json'}),Origin:site,Cookie:this.cookie},body:form?body:body&&JSON.stringify(body)})
  for(const line of res.headers.getSetCookie()){const [,key,value]=/^(\w+)=([^;]*)/.exec(line);if(value)this.jar[key]=value;else delete this.jar[key]}
  const text=await res.text()
  return {status:res.status,text,data:res.ok&&/^[[{]/.test(text)?JSON.parse(text):null}
 }
 async ok(path,body,method){const r=await this.call(path,body,method);assert(r.status<300,path+' '+(body?.action||'')+': '+r.status+' '+r.text);return r.data}
 act(action,input){return this.ok('/api/social',{action,...input})}
 read(view,params){return this.ok('/api/social?'+new URLSearchParams({view,...params}))}
 async join(){
  await this.ok('/api/designs')
  await this.ok('/api/account',{action:'signup',email:this.email,password})
  const {rows:[row]}=await db.query('select id,owner from accounts where email=$1',[this.email])
  Object.assign(this,row)
 }
 async upload(title,watermark='off'){
  const {posts}=await this.ok('/api/designs',{title,name:this.name,city:'Oslo',link:'',category:'Hoodies',style:'Motorsport',watermark,photos:[await picture(),await picture()]})
  const d=posts.find(d=>d.mine&&d.title===title)
  this.artist=d.artist
  return d
 }
}
const files=(dir=temp+'/data')=>readdirSync(dir,{recursive:true,withFileTypes:true}).filter(f=>f.isFile()).map(f=>f.parentPath+'/'+f.name)
const holding=text=>files().filter(f=>readFileSync(f).includes(text))
const hugePicture='data:image/jpeg;base64,'+(await sharp({create:{width:6000,height:6000,channels:3,background:'#456'}}).jpeg().toBuffer()).toString('base64')
const errors=[]
try{
 for(let i=0;i<50;i++)try{await fetch(site);break}catch{await new Promise(r=>setTimeout(r,100))}
 const ann=new Person('Ann'),bob=new Person('Bob'),cat=new Person('Cat')
 for(const p of [ann,bob,cat])await p.join()

 // What Bob made has to survive, down to the files.
 const his=await bob.upload('Bob hoodie')
 await bob.act('comment',{design:his.id,body:'First'})
 const before=files()

 const hers=await ann.upload('Ann hoodie','on')
 await ann.upload('Ann second')
 for(const w of ['','?w=360'])assert.equal((await ann.call('/'+hers.id+'.webp'+w)).status,200)
 await ann.ok('/api/account',{action:'picture',photo:await picture()})
 await ann.ok('/api/account',{action:'details',name:'Ann Secretname',city:'Bergen',country:'Norway'})
 await ann.ok('/api/profile',{name:ann.name,city:'Bergen',bio:'Annbio',address:'ann'+stamp})
 const media=(await ann.ok('/api/theme',{action:'media',data:await picture()})).id
 await ann.ok('/api/theme',{action:'publish',revision:0,theme:{version:1,slug:'ann-'+stamp,tagline:'',collection:'',global:{logo:media},sections:{}}})
 const file=new FormData()
 for(const [k,v] of Object.entries({name:'Ann grain',description:'Grain',group:'Textures',license:'Personal use',consent:'on'}))file.set(k,v)
 const png=Buffer.from((await picture()).split(',')[1],'base64')
 file.set('original',new Blob([png],{type:'image/png'}),'grain.png')
 file.set('preview',new Blob([png],{type:'image/png'}),'preview.png')
 const asset=(await ann.ok('/api/market',file)).find(x=>x.mine)

 // Private mockup projects with artwork. Without an account they are not kept on STAK.
 const mockup=async p=>{
  const id=crypto.randomUUID(),project=newProject({name:p.name+' mockup',art:{[id]:{name:'Art',type:'image/png',w:400,h:500}}})
  assert.equal((await fetch(site+'/api/mockup-art?id='+id,{method:'POST',body:png,headers:{'Content-Type':'image/png',Origin:site,Cookie:p.cookie}})).status,200)
  await p.ok('/api/mockups',{project});return {id,project:project.id}
 }
 const annMockup=await mockup(ann),bobMockup=await mockup(bob),guest=new Person('Guest')
 await guest.ok('/api/designs');assert.equal((await guest.call('/api/mockups',{project:newProject()})).status,401)
 assert.equal((await fetch(site+'/api/mockup-art?id='+annMockup.id,{headers:{Cookie:bob.cookie}})).status,404)

 // Both sides of everything social.
 for(const [who,design] of [[ann,his.id],[bob,hers.id]]){
  await who.act('like',{design,on:true});await who.act('repost',{design,on:true})
  await who.act('boardSave',{board:'quick',design,on:true})
  await who.act('boardCreate',{name:who.name+' board',public:true,design})
  await who.ok('/api/ratings?kind=design&id='+design,{score:4})
  await who.ok('/api/event',{kind:'open',id:design})
 }
 for(const [who,other] of [[ann,bob],[bob,ann]]){
  await who.act('follow',{artist:other.artist,on:true})
  await who.act('listSave',{list:'quick',artist:other.artist,on:true})
  await who.act('listCreate',{name:who.name+' list',artist:other.artist})
 }
 const comments=async()=>(await bob.read('comments',{id:his.id})).items
 const [root]=await comments()
 await ann.act('commentLike',{design:his.id,id:root.id,on:true})
 const talked=await ann.act('comment',{design:his.id,body:'Annwords with an answer'})
 await bob.act('comment',{design:his.id,body:'Bob answers Ann',to:talked.id})
 await ann.act('comment',{design:his.id,body:'Annwords alone'})
 await ann.act('comment',{design:his.id,body:'Annwords as a reply',to:root.id})
 const catsays=await cat.act('name',{name:'Cat name'}).then(()=>cat.act('comment',{design:his.id,body:'Cat says'}))
 await ann.act('report',{design:his.id,id:catsays.id,reason:'Something else'})
 await ann.ok('/api/report',{kind:'design',id:his.id,reason:'Something else',note:'A report that stays'})
 await bob.ok('/api/report',{kind:'profile',id:ann.artist,reason:'Something else',note:'About Ann'})
 const project={title:'Project',kind:'Other',description:'Annwords in a request',email:ann.email}
 await ann.act('collab',{...project,artist:bob.artist})
 await bob.act('collab',{...project,title:'Bob asks',description:'Bob describes',email:bob.email,artist:ann.artist})

 // Ann is a brand and a designer.
 const image=async p=>(await p.ok('/api/brief-image',{photo:await picture()})).image
 const terms={country:'Norway',city:'Oslo',kind:'Custom apparel graphic',garments:['Hoodies'],styles:['Motorsport'],count:2,description:'One large print for the back of a heavy hoodie, and a small one for the front.',outputs:['Back graphics'],formats:['PSD'],min:900,max:1500,deadline:day(20),delivery:day(50),usage:['Commercial usage']}
 const job=(design,email)=>({message:'Here is how I would draw this print for you.',designs:[design],budget:1000,days:10,email})
 const annCover=await image(ann),bobCover=await image(bob)
 const annBrief=(await ann.act('briefPost',{...terms,brand:'Annbrand',title:'Ann brief',cover:annCover})).id
 await ann.act('briefDraft',{title:'Ann draft',step:1})
 const bobBrief=(await bob.act('briefPost',{...terms,brand:'Bobbrand',title:'Bob brief',cover:bobCover})).id
 const otherBrief=(await bob.act('briefPost',{...terms,brand:'Bobbrand',title:'Bob invites'})).id
 await ann.act('briefInvite',{id:annBrief,artist:bob.artist,message:'Annwords'})
 await bob.act('briefInvite',{id:otherBrief,artist:ann.artist})
 for(const [who,id,design] of [[bob,annBrief,his.id],[ann,bobBrief,hers.id]]){
  await who.act('briefView',{id});await who.act('briefSave',{id,on:true})
  await who.act('briefReply',{id,...job(design,who.email)})
 }
 await bob.act('briefPrefs',{least:100});await ann.act('briefPrefs',{least:100})
 const [applied]=(await bob.read('briefApplicants',{id:bobBrief})).items
 await bob.act('briefAnswer',{id:bobBrief,job:applied.id,answer:'shortlist'})
 await bob.act('briefTalk',{id:bobBrief,job:applied.id,body:'Hello'})
 await ann.act('briefTalk',{id:bobBrief,body:'Annwords in a chat'})
 // Each has a campaign with a design of the other in it.
 const annPhoto=await image(ann),bobPhoto=await image(bob)
 const campaign=(who,title,photo,design)=>who.act('campaignPost',{brand:who===ann?'Annbrand':'Bobbrand',title,about:'A campaign about one print on one long road.',photos:[{image:photo}],prints:[{id:'p1',design,photo},{id:'p2',design:who===ann?hers.id:his.id,photo}],rights:true,consent:true})
 const annCampaign=await campaign(ann,'Ann campaign',annPhoto,his.id),bobCampaign=await campaign(bob,'Bob campaign',bobPhoto,hers.id)
 for(const text of [ann.owner,ann.artist,'Annwords',ann.name,ann.email,'Annbrand'])assert(holding(text).length,text+' should be there before')

 // Only with the password, and not for the only admin.
 const remove=(p,secret=password)=>p.call('/api/account',{action:'delete',password:secret})
 assert.equal((await new Person('Nobody').call('/api/account',{action:'delete',password})).status,401)
 assert.equal((await remove(ann,'not the password')).status,403)
 if(!(await db.query('select 1 from accounts where admin')).rowCount){
  await db.query('update accounts set admin=true where id=$1',[cat.id])
  assert.equal((await remove(cat)).status,409)
  await db.query('update accounts set admin=false where id=$1',[cat.id])
 }

 // The way through the account page, on a phone and on a computer.
 const context=await browser.newContext({viewport:{width:1280,height:900}}),page=await context.newPage()
 page.setDefaultTimeout(8000)
 page.on('pageerror',err=>errors.push(err.message))
 await context.addCookies(Object.entries(ann.jar).map(([name,value])=>({name,value,url:site})))
 const open=async()=>{
  await page.goto(site+'/#account')
  await page.click('[aria-label="Delete your account"]')
  await page.waitForSelector('.goneList :text("your 2 designs")')
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 }
 for(const [name,width,height] of [['phone',390,844],['desktop',1280,900]]){
  await page.setViewportSize({width,height})
  await open()
  if(process.env.SHOTS){await page.waitForTimeout(500);await page.screenshot({path:process.env.SHOTS+'/'+name+'.png'})}
  await page.click('[data-cancel]')
  await page.waitForSelector('.goneList',{state:'detached'})
 }
 await page.evaluate(()=>{localStorage.stakBriefDraft='{}';localStorage.other='1'})
 await open()
 await page.fill('.accountRow [name=password]','not the password')
 await page.click('.accountRow.editing .primary')
 await page.waitForSelector('.problem:text("That is not your current password.")')
 await page.fill('.accountRow [name=password]',password)
 // Something slow that is still on its way must not bring anything back.
 const late=Promise.all(Array.from({length:4},(_,i)=>ann.call('/api/designs',{title:'Late '+i,name:ann.name,city:'',link:'',category:'Hoodies',photos:[hugePicture]})))
 await page.click('.accountRow.editing .primary')
 await page.waitForSelector('h1:text-is("Your account is deleted")')
 if(process.env.SHOTS)await page.screenshot({path:process.env.SHOTS+'/deleted.png'})
 await late
 assert.deepEqual(await page.evaluate(()=>Object.keys(localStorage)),['other'])
 await page.click('#startOver')
 await page.waitForSelector('#account:text-is("Log in")')
 assert(!(await context.cookies()).some(c=>c.name==='stak_session'||c.value===ann.owner))

 // Nothing in data, the database or the site knows Ann.
 for(const text of [ann.owner,ann.artist,ann.email,ann.name,'Annwords','Annbrand','Annbio','Secretname','ann-'+stamp,'ann'+stamp,'Ann hoodie','Ann draft','Ann campaign','Ann grain',hers.id,asset.id,media,annCover,annPhoto,annCampaign.id,annMockup.id,annMockup.project])assert.deepEqual(holding(text),[],text)
 assert.equal((await db.query('select 1 from accounts where owner=$1 union all select 1 from sessions where account=$2',[ann.owner,ann.id])).rowCount,0)
 // Every picture that is left belongs to Bob, smaller copies included.
 const known=[...his.images.map(image=>image.slice(1,37)),bobCover.slice(-41,-5),bobPhoto.slice(-41,-5)]
 const extra=files().filter(f=>/\.(webp|bin)$/.test(f)&&!known.some(id=>f.includes(id)))
 assert.deepEqual(extra,[])
 for(const path of [...hers.images,annCover,'/designs/'+hers.id,'/designers/'+ann.artist,'/ann'+stamp])assert.equal((await fetch(site+path)).status,404,path)
 assert.equal((await new Person('Ann').call('/api/account',{action:'login',email:ann.email,password})).status,401)
 // Her old cookies open nothing, and the browser simply starts over.
 assert.equal((await ann.ok('/api/designs')).me,null)

 // Bob and Cat keep theirs.
 assert(files().some(f=>f.endsWith(annMockup.id))===false&&files().some(f=>f.endsWith(bobMockup.id)))
 assert.equal((await bob.ok('/api/mockups')).items.length,1)
 assert(before.filter(f=>f.endsWith('.webp')).every(f=>files().includes(f)))
 const left=await comments()
 assert.deepEqual(left.map(c=>[c.body,c.gone,c.replies.map(r=>r.body)]).sort(),[['',true,['Bob answers Ann']],['Cat says',false,[]],['First',false,[]]].sort())
 const state=await bob.read('design',{id:his.id})
 assert.deepEqual([state.likes,state.reposts,state.comments],[0,0,3])
 assert.equal((await bob.ok('/api/ratings?kind=design&id='+his.id)).count,0)
 const mine=await bob.read('me')
 assert.deepEqual([mine.following,mine.boards.map(b=>b.designs).flat(),mine.lists.map(l=>l.designers).flat(),mine.boards.length,mine.lists.length],[[],[],[],2,2])
 const requests=await bob.read('collabs')
 assert.equal(requests.incoming.length,0)
 assert.deepEqual(requests.outgoing.map(r=>[r.title,r.status,r.description]),[['Bob asks','closed','Bob describes']])
 assert.equal((await bob.call('/api/social',{action:'collabAnswer',id:requests.outgoing[0].id,status:'withdrawn'})).status,409)
 assert.deepEqual((await bob.read('notices')).map(n=>n.kind).filter(k=>['left','briefLeft','briefQuit'].includes(k)).sort(),['briefLeft','briefQuit','left'])
 assert.equal((await bob.read('briefApplicants',{id:bobBrief})).items.length,0)
 assert.equal((await bob.read('briefs',{search:'?tab=saved'})).total,0)
 assert.equal((await fetch(site+bobCover)).status,200)
 const kept=await bob.read('campaign',{id:bobCampaign.id})
 assert.deepEqual([kept.title,kept.prints.filter(p=>p.design).map(p=>p.design.id||p.design)],['Bob campaign',[his.id]])
 // Reports she sent are still open, from nobody. The one about her is closed.
 assert.deepEqual(holding('A report that stays').length,1)
 assert.deepEqual(holding('About Ann'),[])

 // The same email can start again.
 const again=new Person('Ann')
 await again.join()
 assert.notEqual(again.owner,ann.owner)
 assert.equal((await remove(again)).status,200)

 // Bob sees what happened in his notifications and requests.
 const bobs=await browser.newContext({viewport:{width:1280,height:900}}),b=await bobs.newPage()
 b.setDefaultTimeout(8000)
 b.on('pageerror',err=>errors.push(err.message))
 await bobs.addCookies(Object.entries(bob.jar).map(([name,value])=>({name,value,url:site})))
 await b.goto(site+'/#studio/requests')
 await b.waitForSelector('.status.closed')
 await b.click('#bell')
 await b.waitForSelector('#notices :text("The designer closed their account")')
 if(process.env.SHOTS){await b.waitForTimeout(500);await b.screenshot({path:process.env.SHOTS+'/notices.png'})}
 assert.deepEqual(errors,[])
 console.log('Account deletion checks passed')
}finally{
 if(!await finish({browser:browser,servers:[server],folders:[temp]}))process.exitCode=1
 await db.query('delete from accounts where email like $1',['%-'+stamp+'@delete.example'])
 await db.end()
}
