// The mockup side of STAK Design Studio: the rules of a project, private storage, and the whole way from artwork to a published design in a browser.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {cpSync,mkdirSync,mkdtempSync,readFileSync,readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {unzipSync} from 'fflate'
import sharp from 'sharp'
import {activeColorway,cleanProject,dpiGrade,dpiOf,garmentParts,layersIn,limits,newProject,uid} from './mockup-core.mjs'
import {finish} from './qa-kit.mjs'

// The editor's files expect a page, but its rules for models don't draw anything.
globalThis.document={createElement:()=>({getContext:()=>null})}
const {models,cast:persons,posesOf,worn}=await import('./mockup/models.js'),{garments,blankIds,partOf,viewsFor}=await import('./mockup/garments.js'),products=blankIds.filter(id=>!['tee','hoodie'].includes(id)&&(!process.env.QA_GARMENTS||process.env.QA_GARMENTS.split(',').includes(id)));delete globalThis.document

// Rules without a browser.
{
 const p=newProject({layers:[{id:uid(),type:'text',panel:'nowhere',text:{value:'A\u0000B',size:9999}},{id:uid(),type:'art',art:uid()},{id:'x',type:'fill'}],palette:['#FFFFFF','red'],evil:1})
 assert.equal(p.layers.length,1,'layers without a picture or a real id are dropped')
 assert.deepEqual([p.layers[0].panel,p.layers[0].text.value,p.layers[0].text.size,p.palette.join(),p.evil],['front','AB',80,'#ffffff',undefined])
 assert.deepEqual(cleanProject(p),p,'cleaning twice changes nothing')
 for(const bad of [null,[],{},{...p,v:99},{...p,garment:'__proto__'},{...p,id:'../../x'}])assert.equal(cleanProject(bad),null)
 const id=uid(),art={[id]:{name:'x',type:'image/png',w:10,h:10,src:'https://example.com/x.png'}}
 assert.equal(cleanProject({...p,art}).art[id].src,undefined,'artwork can’t point to another site')
 assert.equal(cleanProject({...p,layers:Array.from({length:200},()=>({id:uid(),type:'fill'}))}).layers.length,limits.layers)
 const way=activeColorway(p);way.over={[p.layers[0].id]:{color:'#ff0000',visible:false}}
 assert.deepEqual([layersIn(p,way)[0].text.color,layersIn(p,way)[0].visible,p.layers[0].visible],['#ff0000',false,true])
 assert.equal(Math.round(dpiOf({w:3000,h:3000},{w:25.4,h:25.4})),300)
 assert.deepEqual([300,299,150,149].map(dpiGrade),['good','fair','fair','low'])
 assert(garmentParts.hoodie.panels.includes('pocket'))
 // The list of products and the rules agree, and every product opens with its own cloth, on its own first panel.
 assert.deepEqual(Object.keys(garments),Object.keys(garments).filter(id=>garmentParts[id]));assert.equal(Object.keys(garments).length,Object.keys(garmentParts).length)
 for(const [id,g] of Object.entries(garments)){
  const {panels,parts,own={}}=garmentParts[id],p=newProject({garment:id,layers:[{id:uid(),type:'text',panel:'nowhere'}]})
  assert.deepEqual([Object.keys(g.panels).sort(),Object.keys(g.parts).sort(),g.fabric,p.layers[0].panel],[[...panels].sort(),[...parts].sort(),p.colorways[0].fabric,panels[0]],id);assert(panels.every(n=>parts.includes(partOf(n))),id)
  for(const [k,c] of Object.entries(own))assert.equal(p.colorways[0].colors[k],c);for(const v of ['front','back','left','right','angle'])assert(viewsFor(id).some(c=>c[0]===v),id+' '+v)
  for(const s of g.places){const a=g.panels[s.panel].area;assert(Math.abs(s.x-a.x)+s.w/2<=a.w/2+.01&&Math.abs(s.y-a.y)+s.h/2<=a.h/2+.01||['tee','hoodie'].includes(id),id+' '+s.id+' stays inside its print area')}
 }
 // On a model the design stays inside the print area and keeps its shape, also when it moves to another garment.
 const front=(garment,l)=>newProject({garment,layers:[{id:uid(),type:'shape',panel:'front',...l},{id:uid(),type:'fill',panel:'front',w:60,h:80}]}),hood=models.find(m=>m.garment==='hoodie'),tee=models.find(m=>m.garment==='tee')
 const big=worn(front('tee',{x:0,y:-3,w:30,h:50}),hood),[l]=big.layers;assert.deepEqual([big.skipped,big.layers.length,+l.h.toFixed(3),+(l.w/l.h).toFixed(3),+l.y.toFixed(3)],[1,1,31,.6,5])
 const chest=worn(front('hoodie',{x:9,y:15,w:9,h:9}),tee).layers[0];assert.deepEqual([chest.w,chest.x,+chest.y.toFixed(3)],[9,9,16.5])
 const same=worn(front('tee',{x:3,y:2,w:60,h:9}),tee).layers[0];assert.deepEqual([same.x,same.y,same.w],[3,2,60])
 for(const m of models)for(const end of ['','-small']){const i=await sharp('dist/mockup-model-'+m.id+end+'.webp').metadata();assert.deepEqual([i.width,i.height],end?[480,600]:[2400,3000],m.id)}
 // The outline for shirt colors covers the print and leaves the corners of the photo alone.
 for(const m of models){
  const {data,info}=await sharp('dist/mockup-shirt-'+m.id+'.webp').greyscale().raw().toBuffer({resolveWithObject:true}),at=(x,y)=>data[Math.round(y*.96)*info.width+Math.round(x*.96)]
  assert.deepEqual([info.width,info.height],[960,1200],m.id)
  for(const [x,y] of m.quad.slice(0,2))assert(at(x,y+20)>250,m.id+' has a gap in its shirt')
  for(const [x,y] of [[10,10],[985,10]])assert(at(x,y)<5,m.id+' has shirt outside the shirt')
 }
 // The outline for background colors has the whole print inside the person and leaves the top corners to the background.
 for(const m of models){
  const {data,info}=await sharp('dist/mockup-cutout-'+m.id+'.webp').greyscale().raw().toBuffer({resolveWithObject:true}),at=(x,y)=>data[Math.round(y*1.2)*info.width+Math.round(x*1.2)]
  assert.deepEqual([info.width,info.height],[1200,1500],m.id)
  for(const [x,y] of m.quad)assert(at(x,y)>250,m.id+' has a gap in the person')
  for(const [x,y] of [[10,10],[985,10]])assert(at(x,y)<5,m.id+' has background left in a corner')
 }
 const {setFor}=await import('./mockup/casting.js')
 for(const m of models){
  const set=setFor(m)
  assert.equal(set[0],m.id)
  assert.equal(new Set(set).size,4)
  assert(set.every(id=>models.find(other=>other.id===id).garment===m.garment),'same garment as '+m.id)
 }
 for(const name of persons){const all=models.filter(m=>m.series===name);assert(all.length>1&&new Set(all.map(m=>m.pose)).size===all.length,name+' has poses with their own names')}
}
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-')
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')&&!f.includes('qa')))cpSync(f,temp+'/'+f,{recursive:true})
const port=process.env.QA_PORT||'3199',url='http://127.0.0.1:'+port,studio=url+'/tools/design-studio',env={...process.env,DATABASE_URL:'',SITE_URL:'',PORT:port}
const start=()=>spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env,stdio:'inherit'})
const up=async()=>{for(let i=0;i<60;i++)try{await fetch(url);return}catch{await new Promise(r=>setTimeout(r,100))}throw Error('Server did not start')}
let server=start()
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'})
const png=await sharp({create:{width:900,height:900,channels:4,background:'#e33'}}).png().toBuffer(),errors=[]
const open=async(o={})=>{const c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',...o}),p=await c.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.stack));return p}
const ready=p=>p.waitForSelector('body[data-ready]')
try{
 await up()
 // Storage: private, checked, and safe against older tabs.
 const person=()=>({owner:uid(),call(path,o={}){return fetch(url+path,{...o,headers:{Cookie:'stak='+this.owner,Origin:url,...o.headers}})},save(body){return this.call('/api/mockups',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})}})
 const ann=person(),bob=person(),file=uid(),p=newProject({name:'Mine',art:{[file]:{name:'Red',type:'image/png',w:900,h:900}}})
 assert.deepEqual(await (await ann.save({project:p})).json(),{missing:file})
 const add=(who,id,body,type='image/png',headers={})=>who.call('/api/mockup-art?id='+id,{method:'POST',body,headers:{'Content-Type':type,...headers}})
 assert.equal((await add(ann,uid(),Buffer.from('nonsense'))).status,400)
 assert.equal((await add(ann,uid(),Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'),'image/svg+xml')).status,400)
 assert.equal((await add(ann,uid(),png,'image/jpeg')).status,400,'the type has to match the file')
 assert.equal((await add(ann,'../server',png)).status,400)
 assert.equal((await add(ann,uid(),png,'image/png',{Origin:'https://example.com'})).status,403)
 assert.equal((await add(ann,file,png)).status,200)
 assert.deepEqual(await (await ann.save({project:p})).json(),{rev:1})
 assert(Buffer.from(await (await ann.call('/api/mockup-art?id='+file)).arrayBuffer()).equals(png),'the original is kept unchanged')
 assert.equal((await ann.save({project:p,rev:0})).status,409)
 assert.equal((await ann.save({project:{...p,name:'Newer'},rev:1})).status,200)
 assert.equal((await bob.call('/api/mockups?id='+p.id)).status,404)
 assert.equal((await bob.call('/api/mockup-art?id='+file)).status,404)
 assert.equal((await bob.save({project:p,force:true})).status,404)
 assert.equal((await bob.save({project:newProject({art:p.art})})).status,422,'someone else’s artwork can’t be used')
 assert.equal((await bob.call('/api/mockups',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id})})).status,404)
 for(const path of ['/mockups/'+p.id+'.json','/data/mockups/'+p.id+'.json','/'+file,'/'+file+'.png','/art/'+file])assert.equal((await fetch(url+path)).status,404,path)
 // Sorting on the dashboard and earlier versions belong to the owner alone, and neither changes the project.
 const post=(who,body)=>who.call('/api/mockups',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}),listed=async()=>(await (await ann.call('/api/mockups')).json()).items[0]
 assert.deepEqual(await (await post(ann,{id:p.id,shelf:{fav:true,folder:' Drop <1> ',bad:1,deleted:'x'}})).json(),{shelf:{fav:true,folder:'Drop <1>'}});assert.deepEqual([(await listed()).shelf,(await listed()).rev],[{fav:true,folder:'Drop <1>'},2]);assert.equal((await post(bob,{id:p.id,shelf:{}})).status,404);assert.equal((await post(bob,{id:p.id,keep:'x'})).status,404)
 const {version:kept}=await (await post(ann,{id:p.id,keep:'First'})).json();assert.equal((await ann.save({project:{...p,name:'Newer',art:{}},rev:2})).status,200);assert.deepEqual((await listed()).shelf,{fav:true,folder:'Drop <1>'},'saving keeps the folder');const all=await (await ann.call('/api/mockups?versions&id='+p.id)).json();assert(all.items.some(v=>v.name==='First'))
 const older=await (await ann.call('/api/mockups?id='+p.id+'&version='+kept.id)).json();assert.deepEqual(Object.keys(older.project.art),[file]);assert.equal((await ann.call('/api/mockup-art?id='+file)).status,200,'a version keeps its pictures');for(const q of ['?versions&id='+p.id,'?id='+p.id+'&version='+kept.id])assert.equal((await bob.call('/api/mockups'+q)).status,404,q)
 const drop=(who,version)=>who.call('/api/mockups',{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({id:p.id,version})});assert.equal((await drop(bob,kept.id)).status,404);assert.equal((await drop(ann,kept.id)).status,200);assert.equal((await ann.call('/api/mockups?id='+p.id+'&version='+kept.id)).status,404)
 server.kill();await new Promise(r=>server.once('exit',r));server=start();await up()
 const list=await (await ann.call('/api/mockups')).json()
 assert.deepEqual([list.items.length,list.items[0].name],[1,'Newer'],'projects survive a restart')
 // Search engines see the introduction, not the projects.
 const map=await (await fetch(url+'/sitemap.xml')).text()
 assert(map.includes('/tools/design-studio</loc>')&&!map.includes('design-studio/project')&&!map.includes('mockup-studio'))
 const intro=await (await fetch(studio)).text()
 for(const part of ['<title>STAK Design Studio | Apparel campaigns, client reviews and mockups</title>','"SoftwareApplication"','"FAQPage"','rel="canonical" href="'+studio+'"','Is it really free?','mockup-share.webp'])assert(intro.includes(part),part)
 for(const path of ['/projects','/project/new','/project/'+p.id])assert.match((await fetch(studio+path)).headers.get('x-robots-tag')||'',/noindex/,path)
 assert.equal((await fetch(studio+'/project/nothing')).status,404)

 const whole=async()=>{ // from the upload form to a published design
  const q=await open();await q.goto(url);await q.waitForFunction(()=>online)
  assert(!(await q.evaluate(()=>performance.getEntriesByType('resource').some(r=>/mockup(-view|-store)?\.js|mockup-.*\.glb|mockup-model/.test(r.name)))),'the home page loads nothing of the studio')
  await q.click('#upload');await q.setInputFiles('#modal input[type=file]',{name:'flat.png',mimeType:'image/png',buffer:png});await q.fill('#modal [name=title]','Red tee')
  await q.click('#makeMockup:has-text("with this artwork")');await ready(q);
  // A solid picture may be a photo of a product, so the studio asks before it prints one.
  await q.waitForSelector('dialog:has-text("Is this only the graphic?")');assert.equal(await q.evaluate(()=>mockupApp.state.project.layers.length),0);await q.click('dialog button:has-text("Print the whole picture")');await q.waitForFunction(()=>mockupApp.state.project.layers.length===1)
  assert.equal(await q.inputValue('#name'),'Red tee')
  const at=()=>q.evaluate(()=>{const l=mockupApp.state.project.layers[0];return [l.x,l.y].map(v=>+v.toFixed(3))}),was=await at(),box=await q.locator('#over').boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
  await q.mouse.move(x,y);await q.mouse.down();await q.mouse.move(x+60,y+50,{steps:8});await q.mouse.up()
  const moved=await at();assert(moved[0]>was[0]+2&&moved[1]<was[1]-2,'dragging moves the print')
  await q.keyboard.press('Control+z');assert.deepEqual(await at(),was,'one drag is one step back');await q.keyboard.press('Control+Shift+z');assert.deepEqual(await at(),moved)
  await q.evaluate(()=>mockupApp.open('artwork'));await q.waitForTimeout(100)
  const choose=q.waitForEvent('filechooser');await q.click('#left button:has-text("Upload artwork")')
  await (await choose).setFiles({name:'bad.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" onload="window.bad=1"><script>window.bad=1</script><rect width="10" height="10"/></svg>')})
  await q.waitForFunction(()=>mockupApp.state.project.layers.length===2);assert.equal(await q.evaluate(()=>window.bad),undefined)
  // An ink swatch gives a real color.
  await q.evaluate(()=>mockupApp.text());await q.waitForTimeout(300);await q.locator('#right input[type=color]').first().click();await q.locator('.picker button[aria-label="STAK Blue"]').first().click();await q.keyboard.press('Escape')
  assert.equal(await q.evaluate(()=>mockupApp.state.layer().text.color),'#007aff')
  for(let i=0;i<60;i++)await q.evaluate(i=>mockupApp.state.edit('Step',p=>{p.name='Step '+i}),i)
  for(let i=0;i<55;i++)await q.evaluate(()=>mockupApp.state.undo());assert.equal(await q.evaluate(()=>mockupApp.state.project.name),'Step 4')
  await q.evaluate(()=>mockupApp.state.edit('Name',p=>{p.name='Red tee'}));await q.click('#top button:has-text("Save")');await q.waitForSelector('#status:is([data-state=saved],[data-state=browser])')
  const layers=()=>q.evaluate(()=>JSON.stringify(mockupApp.state.project.layers)),before=await layers();await q.reload();await ready(q);assert.equal(await layers(),before,'a saved project opens the same')
  const get=async set=>{await q.click('#top button:has-text("Export")');await q.click('[data-out=shots]');await set?.();const wait=q.waitForEvent('download');await q.click('dialog[open] .primary');const d=await wait;return {name:d.suggestedFilename(),data:readFileSync(await d.path())}}
  const size=async(w,h)=>{for(const [i,v] of [w,h].entries()){const f=q.locator('dialog[open] input[inputmode=numeric]').nth(i);await f.fill(String(v));await f.press('Tab')}}
  const one=await get(async()=>{await size(4096,3000);await q.click('dialog[open] .choice button:has-text("Transparent PNG")')}),m=await sharp(one.data).metadata(),s=await sharp(one.data).stats()
  assert.deepEqual([m.format,m.width,m.height,s.channels[3].min,s.channels[3].max],['png',4096,3000,0,255])
  const zip=await get(async()=>{await size(600,750);await q.locator('dialog[open] label.pick',{hasText:/^Back$/}).click();await q.click('dialog[open] .choice button:has-text("JPG")')}),all=Object.values(unzipSync(zip.data))
  assert.equal(all.length,2);for(const f of all){const i=await sharp(f).metadata();assert.deepEqual([i.format,i.width,i.height],['jpeg',600,750])}
  await q.click('#top button:has-text("Publish")');await q.click('dialog[open] .primary');await q.waitForURL(/projects/);await q.waitForSelector('#modal[open] form img')
  assert.deepEqual([await q.inputValue('#modal [name=title]'),await q.inputValue('#modal [name=category]')],['Red tee','T-Shirts']);assert.equal(await q.evaluate(()=>posts.filter(p=>p.mine).length),0,'nothing is public before Publish is pressed')
  await q.fill('#modal [name=name]','Mockup label');await q.click('#modal form button.primary:visible');await q.waitForFunction(()=>posts.some(p=>p.mine&&p.title==='Red tee'))
  await q.waitForFunction(async()=>(await (await fetch('/api/mockups')).json()).items[0]?.published.length===1)
  await q.goto(studio+'/projects');await q.waitForSelector('.mockupCard:has-text("Published")');await q.click('.cardMenu summary');await q.click('[data-act=copy]');await q.waitForFunction(()=>document.querySelectorAll('.mockupCard').length===2)
  q.on('dialog',d=>d.accept());const cards=n=>q.waitForFunction(n=>document.querySelectorAll('.mockupCard').length===n,n),act=async(name,a)=>{const c=q.locator('.mockupCard',{hasText:name}).first();await c.locator('summary').click();await c.locator('[data-act='+a+']').click()},view=s=>q.click('[data-shelf='+s+']')
  // The list of projects: names, favorites, folders, templates, the archive, and a bin that gives things back.
  await act('copy','name');await q.fill('.mockupAskName input','Blue <b>tee</b>');await q.click('.mockupAskName .primary');await q.waitForSelector('.mockupCard:has-text("Blue <b>tee</b>")');await q.locator('.mockupCard',{hasText:'Blue'}).locator('.cardStar').click();await q.waitForSelector('.cardStar[aria-pressed=true]');await view('favorites');await cards(1)
  await act('Blue','move');await q.fill('.mockupAskName input','Drop one');await q.keyboard.press('Enter');await q.waitForSelector('#mockupTold:has-text("Drop one")');await view('folders');await q.click('.mockupFolder:has-text("Drop one")');await cards(1);assert.match(q.url(),/view=folders&folder=Drop/);await act('Blue','pattern');await q.waitForSelector('#mockupTold:has-text("template")');await view('templates');await cards(1)
  await act('Blue','archive');await cards(0);await view('archived');await cards(1);await act('Blue','restore');await cards(0);await view('all');await cards(2);await q.fill('.mockupFind input','blue');await cards(1);await q.fill('.mockupFind input','')
  const kept=q.waitForEvent('download');await act('Red','save');const pack=unzipSync(readFileSync(await (await kept).path()));assert(pack['manifest.json']&&pack['document.json']);assert.equal(Object.keys(pack).filter(k=>k.startsWith('sources/')).length,2)
  await act('Blue','bin');await cards(1);await view('deleted');await cards(1);assert.equal(await q.locator('.mockupCard a').count(),0,'a deleted project does not open');await act('Blue','restore');await cards(0);await view('all');await cards(2);await act('Blue','bin');await cards(1);await q.reload();await cards(1);await view('deleted');await act('Blue','erase');await cards(0);await view('recent');await cards(1)
  await q.goto(url+'/#studio');await q.waitForSelector('#studioMockups .mockupCard')
 }
 const sizes=async()=>{
  for(const width of [320,375,390,430,768,961,1024,1180,1440,1920]){
   const q=await open({viewport:{width,height:width<800?760:900},isMobile:width<800,hasTouch:width<800})
   const fits=async where=>assert.deepEqual(await q.evaluate(()=>[document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll('header a,header button,#top button,#top a,main a,main button')].filter(e=>{const r=e.getBoundingClientRect();return e.checkVisibility()&&!e.closest('#views')&&r.width&&(r.right>innerWidth+1||r.left<-1)}).map(e=>e.textContent)]),[false,[]],where+' at '+width)
   await q.goto(studio);await q.waitForSelector('.mockupView.live canvas');await fits('introduction')
   await q.goto(studio+'/projects');await q.waitForSelector('.mockupEmpty');await fits('projects')
   await q.goto(studio+'/project/new?template=desert');await ready(q);await fits('editor')
   // Preview fills the window with the garment, and Close brings the tools back.
   await q.click('#top button[title="Preview (P)"]');await q.waitForTimeout(400)
   const seen=await sharp(await q.locator('#gl').screenshot()).stats(),place=await q.locator('#gl').boundingBox()
   assert(place.width>width*.95&&place.height>400&&seen.channels.some(c=>c.stdev>8),'the garment shows in Preview at '+width+' '+JSON.stringify(place))
   await q.click('#quit button');await q.waitForSelector('#top button[title="Preview (P)"]:visible');assert.equal(await q.locator('#quit').isVisible(),false)
   if(width<900){await q.tap('#rail [data-tool=colors]');await q.waitForSelector('#left h2:text-is("Garment colors")');await fits('panel')}
   await q.context().close()
  }
 }
 const rest=async()=>{ // every template, two tabs, and a browser without 3D
  const q=await open()
  for(const id of ['racing','gothic','tokyo','athletics','chrome','desert','club','minimal']){await q.goto(studio+'/project/new?template='+id);await ready(q);assert(await q.evaluate(()=>mockupApp.state.project.layers.length>1),id)}
  await q.evaluate(()=>mockupApp.state.edit('Name',p=>{p.name='First'}));await q.waitForSelector('#status:is([data-state=saved],[data-state=browser])')
  const two=await q.context().newPage();await two.goto(q.url());await ready(two);await two.evaluate(()=>mockupApp.state.edit('Name',p=>{p.name='Second'}));await two.waitForSelector('#status:is([data-state=saved],[data-state=browser])')
  await q.evaluate(()=>mockupApp.state.edit('Name',p=>{p.name='Late'}));await q.click('dialog[open] button:has-text("Keep both")');await q.waitForSelector('#status:is([data-state=saved],[data-state=browser])')
  const names=(await q.evaluate(async()=>(await (await fetch('/api/mockups')).json()).items.map(i=>i.name))).sort();assert.deepEqual(names,['Late copy','Second'])
  const none=await open();await none.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:get.call(this,k,...a)}})
  await none.goto(studio+'/project/new?template=racing');await none.waitForSelector('body[data-started]');assert.equal(await none.evaluate(()=>mockupApp.state.ui.view),'flat');await none.goto(studio);assert(await none.locator('.mockupView img').isVisible())
 }
 const people=async()=>{ // the design on every model, without 3D, from an empty project to a download
  const q=await open();await q.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:get.call(this,k,...a)}})
  await q.goto(studio+'/project/new');await q.waitForSelector('body[data-started]');await q.click('#rail [data-tool=models]');await q.waitForSelector('#left [data-model]');assert.equal(await q.locator('#left [data-model]').count(),persons.length)
  const pick=async id=>{const m=models.find(m=>m.id===id);await q.click('dialog .cards [data-model^='+posesOf(m)[0].id+']');await q.click('dialog [data-pose='+id+']');await q.waitForSelector('dialog [data-model='+id+'][aria-pressed=true]');await q.waitForSelector('.worn:not([data-busy])')}
  await q.click('#left [data-model='+models[0].id+']');await q.waitForSelector('dialog .outline:has-text("Upload artwork"):visible');assert(await q.locator('dialog footer .primary').isDisabled(),'nothing to download without a design')
  const blank=[];for(const m of models){await pick(m.id);blank.push(await q.locator('.worn canvas').evaluate(c=>{const d=document.createElement('canvas');d.width=240;d.height=300;const x=d.getContext('2d');x.drawImage(c,0,0,240,300);return [...x.getImageData(0,0,240,300).data]}))}
  const choose=q.waitForEvent('filechooser');await q.click('dialog button:has-text("Upload artwork")');await (await choose).setFiles({name:'red.png',mimeType:'image/png',buffer:png})
  const other=q.waitForEvent('filechooser');await q.click('dialog button:has-text("Choose another file")');assert.equal(await q.evaluate(()=>mockupApp.state.project.layers.length),0,'a refused picture is not printed');await (await other).setFiles({name:'red.png',mimeType:'image/png',buffer:png});await q.click('dialog button:has-text("Print the whole picture")');await q.waitForSelector('dialog.models footer .primary:enabled');await q.waitForSelector('dialog button:has-text("Swap artwork")')
  for(const [i,m] of models.entries()){
   await pick(m.id);const now=await q.locator('.worn canvas').evaluate(c=>{const d=document.createElement('canvas');d.width=240;d.height=300;const x=d.getContext('2d');x.drawImage(c,0,0,240,300);return [...x.getImageData(0,0,240,300).data]}),xs=[],ys=[];let red=0
   for(let p=0;p<now.length;p+=4)if(Math.abs(now[p]-blank[i][p])+Math.abs(now[p+1]-blank[i][p+1])+Math.abs(now[p+2]-blank[i][p+2])>40){xs.push(p/4%240);ys.push(Math.floor(p/960));if(now[p]>now[p+1]*1.8)red++}
   const w=Math.max(...xs)-Math.min(...xs),t=Math.max(...ys)-Math.min(...ys),x0=Math.min(...xs),y0=Math.min(...ys),[l,r]=[Math.min,Math.max].map(f=>f(...m.quad.map(c=>c[0]*.24))),[top,end]=[Math.min,Math.max].map(f=>f(...m.quad.map(c=>c[1]*.24)))
   assert(red>w*t*.7&&red>xs.length*.95&&x0>l-4&&x0+w<r+4&&y0>top-3&&y0+t<end+2&&Math.abs(w-(r-l))<11&&Math.abs(w-t)<9,'the print sits on the chest of '+m.id+' '+[red,xs.length,w,t,x0,y0])
  }
  const wait=q.waitForEvent('download');await q.click('dialog .choice button:has-text("Small")');await q.click('dialog footer .primary');const d=await wait,i=await sharp(readFileSync(await d.path())).metadata();assert.deepEqual([i.format,i.width,i.height,d.suggestedFilename()],['jpeg',1080,1350,'untitled-project-'+models.at(-1).id+'.jpg'])
  // A link can open the studio with a model.
  const link=await open();await link.goto(studio+'/project/new?template=racing&model=bob');await link.waitForSelector('dialog.models [data-model=bob][aria-pressed=true]');assert(await link.evaluate(()=>mockupApp.state.project.layers.length>1));await link.goto(studio+'/project/new?model=bob');await link.waitForSelector('dialog.models');assert.equal(await link.evaluate(()=>mockupApp.state.project.garment),'hoodie');await link.goto(studio+'/project/new?model=nobody');await link.waitForSelector('body[data-started]');assert.equal(await link.locator('dialog[open]').count(),0);await link.close()
  for(const [width,height] of [[320,640],[390,844],[844,390],[1024,768]]){await q.setViewportSize({width,height});await q.waitForTimeout(150);assert(await q.evaluate(()=>{const d=document.querySelector('dialog[open]'),r=d.getBoundingClientRect(),b=d.querySelector('footer .primary').getBoundingClientRect(),y=d.querySelector('.body');return r.left>=0&&r.right<=innerWidth&&b.bottom<=innerHeight&&b.right<=innerWidth&&y.scrollWidth<=y.clientWidth}),'the model box fits at '+width)}
 }
 const shown=async()=>{ // the models on the home page and in the introduction
  const cast=JSON.parse(/wornModels=([^]*)/.exec(readFileSync('dist/worn.js','utf8'))[1]),arts=['apex','relic','panther','chrome','fox','saint','dragon','medusa','ronin','veil'];assert.deepEqual(cast.map(m=>m.id),models.filter(m=>!m.studio).map(m=>m.id),'run mockup/prepare/worn.mjs')
  for(const m of cast)for(const end of ['',...arts.map(a=>'-'+a)])assert((await sharp('dist/worn-'+m.id+end+'.webp').metadata()).width,m.id+end)
  assert(intro.includes('Put it on a model.')&&!intro.includes('made with AI'),'the introduction shows them without JavaScript')
  for(const width of [320,390,768,1024,1440]){
   const q=await open({viewport:{width,height:900}}),fits=async where=>assert.equal(await q.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false,where+' at '+width),prints=()=>q.locator('#onModels .print').evaluateAll(a=>a.map(i=>i.getAttribute('src').replace(/.*-|\.webp/g,'')))
   await q.goto(url);await q.waitForSelector('#onModels .wornRow a');await fits('home');assert.equal(await q.locator('#onModels .wornRow a').count(),2);assert.equal(await q.locator('#onModels:has-text("made with AI")').count(),0)
   const first=await prints();assert.deepEqual(first,Array(2).fill('relic'))
   await q.click('#onModels .blankView')
   await q.waitForFunction(()=>[...document.querySelectorAll('#onModels .print')].every(i=>getComputedStyle(i).opacity==='0'))
   await q.click('#onModels [data-print=panther]');await q.waitForFunction(()=>{const a=[...document.querySelectorAll('#onModels .print')];return a.length===2&&a.every(i=>i.src.includes('-panther'))})
   assert.match(await q.getAttribute('#onModels [data-demo]','href'),/sample=panther/);await q.click('#onModels [data-print=relic]');await q.waitForFunction(want=>JSON.stringify([...document.querySelectorAll('#onModels .print')].map(i=>i.getAttribute('src').replace(/.*-|\.webp/g,'')))===want,JSON.stringify(first))
   await q.click('#onModels a:has-text("See all models")');await q.waitForSelector('#mockupPeople');await fits('introduction')
   await q.waitForFunction(()=>{const t=document.querySelector('#mockupPeople').getBoundingClientRect().top;return t>-20&&t<140})
   assert.equal(await q.locator('#mockupPeople [data-person]').count(),cast.length)
   const calm=models.find(m=>m.id==='hijab');await q.click('#mockupPeople [data-print=medusa]:enabled');await q.click('#mockupPeople [data-person='+calm.id+']')
   assert.equal(await q.locator('.wornStage .print').getAttribute('src'),'/worn-'+calm.id+'-dragon.webp','a statue is not put on the woman in the hijab');assert.match(await q.getAttribute('#wornUse','href'),new RegExp('model='+calm.id+'$'))
   if(width===1440){
    await q.click('#wornUse');await ready(q);await q.waitForSelector('dialog[open] [data-model='+calm.id+'][aria-pressed=true]')
    await q.waitForSelector('dialog.models footer .primary:enabled')
    assert.equal(await q.evaluate(()=>Object.values(mockupApp.state.project.art)[0].src),'/mockup-art-dragon.webp')
    const picture=()=>q.locator('dialog.models canvas').evaluate(c=>c.toDataURL('image/jpeg',.9))
    const original=await picture()
    await q.click('dialog.models [data-compare]')
    await q.waitForSelector('dialog.models [data-compare][aria-pressed=true]')
    assert.notEqual(await picture(),original,'comparison shows both lighting treatments')
    await q.click('dialog.models [data-compare]')
    assert.equal(await picture(),original,'comparison leaves the finished photo untouched')
    await q.click('dialog.models [aria-label="Vintage"]')
    await q.waitForSelector('dialog.models footer .primary:enabled')
    assert((await picture())!==original,'finish changes the print')
    await q.fill('dialog.models [aria-label="Realism value"]','0')
    await q.press('dialog.models [aria-label="Realism value"]','Enter')
    await q.waitForSelector('dialog.models footer .primary:enabled')
    const flat=await picture()
    await q.click('dialog.models button:has-text("Inspect print")')
    assert((await picture())!==flat,'inspect zooms in')
    await q.click('dialog.models button:has-text("Show full photo")')
    assert((await picture())===flat,'zoom preserves the preview')
    const replace=q.waitForEvent('filechooser')
    await q.click('dialog.models button:has-text("Replace sample")')
    await (await replace).setFiles('dist/mockup-art-fox.webp')
    await q.waitForFunction(()=>!document.querySelector('dialog.models .worn[data-busy]')&&Object.values(mockupApp.state.project.art).every(a=>!a.src))
    assert.equal(await q.evaluate(()=>mockupApp.state.project.layers.length),1)
    await q.goto(studio);await q.setInputFiles('.wornOwn input','dist/mockup-art-saint.webp');await ready(q);await q.waitForSelector('dialog[open] .worn:not([data-busy])');await q.waitForSelector('dialog footer .primary:enabled');assert.equal(await q.evaluate(()=>mockupApp.state.project.layers.length),1)
   }
   await q.context().close()
  }
 }
 const live=async()=>{ // the design on a 3D person: open, turn, look closer, save, export, and back to the garment alone
  const q=await open();await q.goto(studio+'/project/new?template=racing');await ready(q);assert.equal(await q.locator('#views button:has-text("Full body"):visible').count(),0)
  const there=()=>q.waitForFunction(()=>mockupApp.stage.model?.person?.id==='inked'&&!mockupApp.stage.loading)
  await q.click('#rail [data-tool=models]');await q.click('#left [data-person=inked]');await there()
  // Every pose loads its own body and shirt, and the print keeps its place and size on the cloth.
  const print=()=>q.evaluate(()=>{const m=mockupApp.stage.model,size=n=>m.pieces.find(p=>p.name===n).geometry.boundingBox;for(const p of m.pieces)p.geometry.computeBoundingBox();return {pose:m.person.pose,art:mockupApp.stage.engine.materials.get('front').userData.u.uRegion.value.toArray().map(v=>+v.toFixed(1)),wide:size('sleeveL').max.x,parts:m.body.map(p=>p.name)}}),poses=[]
  for(const [id,name] of [['open','Arms out'],['relaxed','Relaxed'],['pocket','Hand in pocket']]){await q.click('#left button:has-text("'+name+'")');await q.waitForFunction(id=>mockupApp.stage.model?.person?.pose===id&&!mockupApp.stage.loading,id);await q.waitForTimeout(300);const now=await print();assert.equal(now.pose,id);assert(now.parts.includes('hair')&&now.parts.includes('head'));poses.push(now)}
  assert.deepEqual(poses[0].art,poses[1].art);assert.deepEqual(poses[0].art,poses[2].art);assert(poses[0].wide>poses[1].wide+.03,'the arms come down')
  const seen=()=>q.evaluate(()=>({...mockupApp.stage.view})),was=await seen()
  for(const name of ['Full body','Face','Back'])await q.click('#views button:has-text("'+name+'")');await q.waitForTimeout(1200);assert.notDeepEqual(await seen(),was)
  // Skin comes from the photo, so the face is neither black nor flat.
  await q.click('#views button:has-text("Face")');await q.waitForTimeout(1200);const box=await q.locator('#gl').boundingBox(),face=await sharp(await q.screenshot({clip:{x:box.x+box.width/2-60,y:box.y+box.height/2-60,width:120,height:120}})).stats();assert(face.channels[0].mean>face.channels[2].mean+15&&face.channels[0].stdev>8,'the face shows '+JSON.stringify(face.channels.map(c=>[c.mean,c.stdev])))
  await q.waitForSelector('#status:is([data-state=saved],[data-state=browser])');await q.evaluate(()=>mockupApp.state.edit('Name',p=>{p.name='Worn'}));await q.waitForSelector('#status:is([data-state=saved],[data-state=browser])');await q.reload();await ready(q);await there();assert.equal(await q.evaluate(()=>mockupApp.state.project.scene.person),'inked','the person is saved with the project')
  await q.click('#top button:has-text("Export")');await q.click('[data-out=shots]');const wait=q.waitForEvent('download',{timeout:60000});await q.click('dialog[open] footer .primary');assert.match((await wait).suggestedFilename(),/\.(png|jpg|webp|zip)$/)
  await q.keyboard.press('Escape');if(!await q.locator('#left [data-person]').first().isVisible())await q.click('#rail [data-tool=models]');await q.click('#left [data-person=""]');await q.waitForFunction(()=>mockupApp.stage.model&&!mockupApp.stage.model.person&&!mockupApp.stage.loading)
  const bad=cleanProject(newProject({scene:{person:'../x',pose:'../x'}}));assert.equal(bad.scene.person,'');assert.equal(bad.scene.pose,'pocket')
 }
 const goods=async()=>{ // caps, bags and other products: their own print areas and views, exact places on the cloth, moving a design between them
  const q=await open(),none=await open();await none.addInitScript(()=>{const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(k,...a){return /webgl/.test(k)?null:get.call(this,k,...a)}})
  assert.deepEqual(blankIds,['tee','hoodie','cap','dadcap','tote'])
  await q.goto(studio)
  assert.deepEqual(await q.locator('.mockupKinds a').evaluateAll(cards=>cards.map(a=>new URL(a.href).searchParams.get('garment'))),blankIds)
  await q.goto(studio+'/project/new?start&garment=tracksuit')
  await q.waitForSelector('dialog.start')
  assert.deepEqual(await q.locator('dialog.start select[aria-label="Garment"] option').evaluateAll(items=>items.map(o=>o.value)),blankIds)
  assert.equal(await q.evaluate(()=>mockupApp.state.project.garment),'tee')
  for(const id of products){
   await q.goto(studio+'/project/new?garment='+id);await ready(q);const g=garments[id],names=await q.evaluate(()=>mockupApp.stage.model.pieces.map(p=>p.name));assert.equal(await q.evaluate(()=>mockupApp.state.project.garment),id)
   assert.deepEqual([...new Set(names.map(partOf))].sort(),Object.keys(g.parts).sort(),id+': every part of the model has a color')
   for(const s of g.places){
    // The middle of each placement faces its camera, inside the window, and the pointer finds the same spot on the cloth again.
    const r=await q.evaluate(async s=>{const a=mockupApp,e=a.stage.engine;a.stage.engine.draw(undefined,s.camera);const at=e.toPage(s.panel,s.x,s.y,0);return {at,hit:at&&e.pick(at.x,at.y),area:e.area}},s)
    assert(r.at&&r.at.facing>.35&&r.at.x>r.area.x&&r.at.x<r.area.x+r.area.w&&r.at.y>r.area.y&&r.at.y<r.area.y+r.area.h,id+' '+s.id+' is in view '+JSON.stringify(r));assert(r.hit?.panel===s.panel&&Math.hypot(r.hit.x-s.x,r.hit.y-s.y)<.25||r.hit?.part&&!r.hit.panel,id+' '+s.id+' '+JSON.stringify(r))
    // The whole placement lies on cloth.
    const off=await q.evaluate(s=>{const f=mockupApp.stage.model.surfaces[s.panel],v=mockupApp.stage.engine.a;let n=0;for(let i=0;i<=10;i++)for(let j=0;j<=10;j++)if(!f.at(s.x+(i/10-.5)*s.w,s.y+(j/10-.5)*s.h,v))n++;return n},s);assert(off<=6,id+' '+s.id+' has '+off+' of 121 points off the cloth')
   }
   for(const b of ['Back','Left','Right','Perspective','Front'])await q.click('#views button:has-text("'+b+'")')
   await q.click('#rail [data-tool=colors]');await q.click('#left .garmentColors button >> nth=3');const colors=await q.evaluate(()=>mockupApp.state.colorway.colors);for(const [k,c] of Object.entries(garmentParts[id].own||{}))assert.equal(colors[k],c,'its own color stays')
   await q.evaluate(()=>mockupApp.text());await q.waitForTimeout(200);assert.equal(await q.evaluate(()=>mockupApp.state.project.layers[0].panel),garmentParts[id].panels[0])
   await q.click('#top button:has-text("Export")');await q.click('[data-out=shots]');const wait=q.waitForEvent('download',{timeout:60000});await q.click('dialog[open] footer .primary');const m=await sharp(readFileSync(await (await wait).path())).metadata();assert(m.width>1000);await q.keyboard.press('Escape')
   // The design moves to the hoodie and back, and nothing is lost.
   const to=async n=>{await q.evaluate(n=>mockupApp.garment(n),n);await q.waitForFunction(n=>mockupApp.stage.model?.id===n&&!mockupApp.stage.loading,n)};await to('hoodie');await q.evaluate(()=>mockupApp.state.set({view:'flat'}));await to(id);await q.waitForTimeout(200);await q.evaluate(()=>mockupApp.state.set({view:'3d'}));assert(await q.evaluate(()=>mockupApp.stage.model.surfaces[mockupApp.state.ui.face]),'the open piece is on this garment');assert.equal(await q.evaluate(()=>mockupApp.state.project.layers.length),1)
   await none.goto(studio+'/project/new?garment='+id);await none.waitForSelector('body[data-started]');assert.equal(await none.evaluate(()=>mockupApp.state.ui.view),'flat')
  }
 }
 const photoshoot=async()=>{
  const q=await open({viewport:{width:375,height:812},isMobile:true,hasTouch:true})
  await q.goto(studio+'/project/new?sample=ronin&model=nova')
  const box=q.locator('dialog.models'),ready=()=>box.locator('footer .primary:enabled').waitFor()
  const color=()=>box.locator('canvas').evaluate(canvas=>{
   const ctx=canvas.getContext('2d')
   return [[30,70],[470,100],[290,480]].map(([x,y])=>Array.from(ctx.getImageData(x,y,1,1).data))
  })
  await ready()
  const original=await color()
  await box.locator('[aria-label=Cherry]').click();await ready()
  const red=await color()
  // Downsampling a canvas after pixel readback can round an 8-bit channel differently.
  const matchesOriginal=samples=>samples.every((rgba,i)=>rgba.every((v,k)=>Math.abs(v-original[i][k])<=2))
  assert(matchesOriginal(red.slice(0,2)),'background and face stay the same')
  assert(red[2][0]>red[2][2]*2,'shirt changed to red')
  await box.locator('[data-colors=shirt] .dyeInput button').click();await ready()
  assert(matchesOriginal(await color()),'original restores shirt color')
  const hex=box.locator('[aria-label="Shirt hex color"]')
  await hex.fill('#1945DE');await hex.press('Enter');await ready()
  await box.locator('[aria-label="In motion"]').click();await ready()
  await box.locator('[data-model=kaistep]').click();await ready()
  assert.equal(await hex.inputValue(),'#1945DE')
  assert.equal(await box.locator('.cards [aria-pressed=true]').getAttribute('data-model'),'kaistep')
  // The background changes behind the person only, stays with the next one and goes into the campaign.
  const wall=box.locator('[data-colors=background]'),near=(rgba,rgb,by)=>rgb.every((v,k)=>Math.abs(rgba[k]-v)<=by)
  const spot=(x,y)=>box.locator('canvas').evaluate((c,at)=>Array.from(c.getContext('2d').getImageData(...at,1,1).data),[x,y])
  const face=await spot(465,215)
  await wall.locator('[aria-label=Sky]').click();await ready()
  assert(near(await spot(120,60),[165,198,234],24),'sky blue behind the person')
  assert(near(await spot(465,215),face,3),'the face stays the same')
  await box.locator('[data-model=novastep]').click();await ready()
  assert(near(await spot(60,60),[165,198,234],24),'the background stays for the next person')
  assert.equal(await box.locator('[aria-label="Background hex color"]').inputValue(),'#A5C6EA')
  // Every other person works the same way: the pose and the color stay, and the campaign starts with the photo on screen.
  await box.locator('[data-model=bobstep]').click();await ready()
  assert.equal(await hex.inputValue(),'#1945DE')
  const hoodie=await box.locator('canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(480,850,1,1).data))
  assert(hoodie[2]>hoodie[0]*2,'hoodie changed to blue')
  await box.locator('.castFilter button:has-text("Hoodies")').click()
  assert.equal(await box.locator('.cards .card').count(),new Set(models.filter(m=>m.garment==='hoodie').map(m=>m.series)).size)
  await box.locator('button:has-text("☆ Favorite")').click()
  await box.locator('.castFilter button:has-text("Favorites")').click()
  assert.equal(await box.locator('.cards .card').count(),1)
  await box.locator('[data-campaign]').click()
  await q.waitForSelector('dialog.campaign [data-output]:enabled')
  const names=await q.locator('.shotGrid label span').allTextContents()
  assert.deepEqual(names.slice(0,2),['Layla · Side look','Layla · Front'])
  assert.equal(names.length,4)
  assert.equal(new Set(names.map(n=>n.split(' · ')[0])).size,2)
  assert(names.every(n=>models.some(m=>m.series===n.split(' · ')[0]&&m.garment==='hoodie')))
  const corner=await q.locator('.shotGrid img').first().evaluate(async i=>{await i.decode();const c=document.createElement('canvas');c.width=16;c.height=20;const x=c.getContext('2d');x.drawImage(i,0,0,16,20);return Array.from(x.getImageData(0,0,1,1).data)})
  assert(near(corner,[165,198,234],30),'the campaign has the same background')
  await q.context().close()
 }
 const parts={whole,sizes,rest,people,live,shown,goods,photoshoot},only=process.argv.slice(2),done=await Promise.allSettled(Object.entries(parts).filter(([k])=>!only.length||only.includes(k)).map(([,run])=>run())),bad=done.filter(r=>r.reason);for(const r of bad)console.error(r.reason)
 assert.equal(bad.length,0);assert.deepEqual(errors,[])
 console.log('PASS: Mockup Studio '+only.join(' '))
}finally{if(!await finish({browser:b,servers:[server],folders:[temp]}))process.exitCode=1}
