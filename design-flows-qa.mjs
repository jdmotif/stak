// Whole jobs of a designer, done only with clicks, taps and keys on what can be seen. The studio's own code is asked nothing but the outcome.
// node design-flows-qa.mjs [logo] [vintage] [motorsport] [layers] [phone] [print], and the acceptance jobs [badge] [borders] [prepared] [shirt] [pocket] [heavy]. BROWSER_PATH and QA_PORT work as in design-qa.mjs.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {cpSync,mkdirSync,mkdtempSync,readdirSync,readFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import {finish} from './qa-kit.mjs'
import {unzipSync} from 'fflate'
import {drawFixture,score} from './design-fixtures.mjs'
import sharp from 'sharp'

mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-'),port=process.env.QA_PORT||'3197',url='http://127.0.0.1:'+port,studio=url+'/tools/design-studio'
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')&&!f.includes('qa')))cpSync(f,temp+'/'+f,{recursive:true})
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:port},stdio:'inherit'})
process.on('exit',()=>server.kill())
for(let i=0;i<60;i++)try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'}),errors=[]
const open=async(o={})=>{const c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',...o}),p=await c.newPage();p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(e.stack));p.on('dialog',d=>{errors.push('A browser dialog opened: '+d.message());d.dismiss()});return p}
// What a person ends up with.
const layers=p=>p.evaluate(()=>mockupApp.state.design.layers.map(l=>({name:l.name,type:l.type,mask:!!l.mask,hides:l.mask?.show===false,clip:!!l.clip,in:l.parent,fx:(l.fx||[]).map(f=>f.kind),shape:l.text?.shape,size:l.text?.size})))
const names=async p=>(await layers(p)).map(l=>l.name),svg=s=>sharp(Buffer.from(s)).png().toBuffer()
const badge='<path d="M200 300h600L560 620h200L380 980l90-280H300z"/><circle cx="500" cy="170" r="85" fill="none" stroke="#000" stroke-width="40"/>',logo=await svg('<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1100"><rect width="1000" height="1100" fill="#fff"/>'+badge+'</svg>')
const start=async(p,name,garment)=>{await p.goto(studio+'/project/new?start');await p.locator('dialog .preset, dialog button').filter({hasText:name}).first().click();if(garment)await p.locator('dialog select').filter({has:p.locator('option[value=hoodie]')}).first().selectOption(garment);await p.click('dialog footer .primary');await p.waitForSelector('dialog',{state:'detached'});const no=p.getByRole('button',{name:'Not now'});if(await no.isVisible())await no.click()}
const upload=async(p,name,buffer,by=()=>p.getByRole('button',{name:'Upload artwork'}).first().click())=>{const before=(await layers(p)).length,[f]=await Promise.all([p.waitForEvent('filechooser'),by()]);await f.setFiles({name:name+'.png',mimeType:'image/png',buffer});await p.waitForFunction(n=>mockupApp.state.design.layers.length>n,before);await p.waitForTimeout(200)}
const rail=(p,id)=>p.click('#ownRail [data-act='+id+']'),hand=(p,name)=>p.locator('#ownRail button').filter({hasText:new RegExp('^'+name+'$')}).click(),apply=async p=>{await p.waitForFunction(()=>{const x=document.querySelector('dialog footer .primary');return x&&!x.disabled});await p.waitForTimeout(150);await p.click('dialog footer .primary');await p.waitForSelector('dialog',{state:'detached'})}
const search=async(p,words)=>{await p.keyboard.press('Control+k');await p.keyboard.type(words);await p.waitForSelector('.palette li[aria-selected=true]');await p.keyboard.press('Enter')}
const middle=async(p,x=.5,y=.5)=>{const m=await p.locator('#marks').boundingBox();return [m.x+m.width*x,m.y+m.height*y]}
const drag=async(p,from,to)=>{await p.mouse.move(...from);await p.mouse.down();await p.mouse.move(...to,{steps:8});await p.mouse.up();await p.waitForTimeout(200)}
const write=async(p,words,y,size)=>{await hand(p,'Text');await p.mouse.click(...await middle(p,.5,y));await p.keyboard.type(words);await p.waitForFunction(w=>mockupApp.state.design.layers.some(l=>l.text?.value===w),words);await p.keyboard.press('Escape');if(size){const f=p.getByLabel('Letter size').last();if(!await f.isVisible())await p.locator('#look summary').filter({hasText:/^Text$/}).click();await f.fill(String(size));await f.press('Enter')}await p.waitForTimeout(150)}
const garment=async p=>{await rail(p,'onGarment');await p.waitForSelector('.spots, [data-spot]').catch(()=>{});await p.waitForFunction(()=>mockupApp.state.project.layers.some(l=>l.design===mockupApp.state.ui.design))}
const saveAs=async(p,kind,click='click')=>{await p.locator('#top [data-export]')[click]();await p.locator('[data-out='+kind+']')[click]();await p.waitForFunction(()=>{const x=document.querySelector('dialog footer .primary');return x&&!x.disabled});await p.waitForTimeout(300);const [d]=await Promise.all([p.waitForEvent('download',{timeout:90000}),p.locator('dialog footer .primary')[click]({timeout:90000})]);return {name:d.suggestedFilename(),bytes:readFileSync(await d.path())}}
const alphaAt=async(bytes,x,y)=>{const {width}=await sharp(bytes).metadata(),raw=await sharp(bytes).ensureAlpha().extract({left:x,top:y,width:1,height:1}).raw().toBuffer();return width&&raw[3]}
// Saves with the button, opens the project again from the list, and gives back what is on the artboard before and after.
const reopen=async p=>{const all=()=>p.evaluate(()=>JSON.stringify(mockupApp.state.design.layers,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort()):v));await p.locator('#top button').filter({hasText:/^Save$/}).click();await p.waitForFunction(()=>document.querySelector('#status').dataset.state==='browser');const was=await all();await p.goto(studio+'/projects');await p.locator('a,button').filter({hasText:/untitled project/i}).first().click();await p.waitForFunction(()=>window.mockupApp?.state.design);return [was,await all()]}

const flows={
 async audiences(){
  const p=await open({acceptDownloads:true,viewport:{width:390,height:844}})
  for(const path of ['portfolio','brand']){
   await p.goto(url)
   await p.click('#onModels [data-purpose='+path+']')
   await p.click('#onModels [data-demo]')
   const ready=()=>p.waitForSelector('[data-output=campaign]:enabled')
   await ready()
   assert.match(await p.innerText('.outputOption'),path==='brand'?/Square/:/PREVIEW/)
   const original=await p.locator('.shotGrid img').first().getAttribute('src')
   await p.check('.outputOption input')
   await ready()
   const pic=p.locator('.shotGrid img').first()
   assert.notEqual(await pic.getAttribute('src'),original)
   await pic.evaluate(i=>i.decode())
   assert.deepEqual(await pic.evaluate(i=>[i.naturalWidth,i.naturalHeight]),path==='brand'?[1080,1080]:[1600,2000])
  }
  await p.context().close()
 },
 async campaign(){
  const p=await open({acceptDownloads:true})
  await p.goto(studio)
  const file=p.waitForEvent('filechooser')
  await p.click('[data-intent=campaign]')
  await (await file).setFiles('dist/mockup-art-tokyo.webp')
  await p.waitForSelector('[data-output=campaign]:enabled')
  await p.locator('.shotGrid label').first().click()
  const download=p.waitForEvent('download')
  await p.click('[data-output=campaign]')
  const photos=Object.values(unzipSync(readFileSync(await(await download).path())))
  assert.equal(photos.length,2)
  for(const photo of photos){
   const info=await sharp(photo).metadata()
   assert.deepEqual([info.width,info.height,info.format],[1600,2000,'jpeg'])
  }
  await p.click('[data-output=review]')
  await p.click('dialog:has(.sendReview) footer .primary')
  const link=await (await p.waitForSelector('.linkField')).inputValue()
  const data=await (await p.request.get(url+'/api/review?key='+link.split('/').pop())).json()
  assert.equal(data.pictures.length,2)
  await p.keyboard.press('Escape')
  await p.click('[data-output=post]')
  await p.waitForSelector('#picks li:not(.add) ~ li:not(.add)')
  assert.equal(await p.locator('#picks li:not(.add)').count(),2)
  await p.context().close()
 },
 // A brand without a shoot: photos from the studio land in the campaign that was already started.
 async publish(){
  const p=await open()
  await p.request.get(url+'/api/designs')
  await p.goto(url+'/?purpose=brand')
  await p.goto(studio+'?purpose=brand')
  const file=p.waitForEvent('filechooser')
  await p.click('[data-intent=campaign]')
  await (await file).setFiles('dist/mockup-art-tokyo.webp')
  await p.waitForSelector('[data-output=publish]:enabled')
  const count=await p.locator('.shotGrid input:checked').count()
  await p.click('[data-output=publish]')
  await p.waitForFunction(n=>document.querySelectorAll('.photoEdit li').length===n,count)
  assert.match(p.url(),/#post-campaign/)
  assert.doesNotMatch(await p.innerText('.photoEdit'),/made with ai/i)
  // From the form back to the same project, and the words stay.
  await p.fill('[name=title]','Night road')
  await p.waitForFunction(()=>document.getElementById('campaignSaved').textContent==='Draft saved')
  await p.click('[data-studio]')
  await p.click('#studioPicks [data-project]')
  await p.waitForSelector('[data-output=publish]:enabled')
  await p.click('[data-output=publish]')
  await p.waitForFunction(n=>document.querySelectorAll('.photoEdit li').length>n,count)
  assert.equal(await p.inputValue('[name=title]'),'Night road')
  await p.context().close()
 },
 async launch(){
  const p=await open({viewport:{width:390,height:844},hasTouch:true})
  const begin=async job=>{
   await p.goto(studio+'/project/new?start')
   await p.waitForSelector('dialog.start')
   assert(await p.locator('dialog.start .body').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
   await p.locator('[data-job='+job+']').tap()
  }
  await begin('collection')
  await p.waitForSelector('.collectionPick')
  await upload(p,'logo',logo)
  await p.selectOption('.collectionPick',{index:1})
  assert(await p.evaluate(()=>{
   const {design,project}=mockupApp.state
   return project.garment==='tee'&&project.others[0].garment==='hoodie'&&
    [project,project.others[0]].every(g=>g.layers.some(l=>l.design===design.id))
  }),'tee and hoodie share one editable design')
  await begin('model')
  await p.waitForSelector('dialog.models')
  for(const job of ['edit','prep']){
   const file=p.waitForEvent('filechooser')
   await begin(job)
   await (await file).setFiles({name:'logo.png',mimeType:'image/png',buffer:logo})
   await p.waitForSelector(job==='prep'?'dialog.prep':'#bar [data-quick=cutout]')
  }
  await begin('create')
  await p.waitForSelector('.presets button:focus')
  await p.context().close()
 },
 async logo(){
  const p=await open({acceptDownloads:true});await start(p,'Oversized back print');await upload(p,'logo',logo);await rail(p,'cutout');await p.waitForFunction(()=>/found and removed/.test(document.querySelector('.cutSays')?.textContent||''));await apply(p);assert((await layers(p))[0].mask,'the background is a mask, nothing is deleted')
  await rail(p,'contour');await p.getByRole('button',{name:'Add another contour'}).click();assert.deepEqual((await layers(p))[0].fx.filter(k=>k==='contour').length,2);const inks=await p.evaluate(()=>mockupApp.state.design.layers[0].fx.filter(f=>f.kind==='contour').map(f=>f.set.ink));assert.deepEqual(inks,['#f5f5f7','#1d1d1f'],'white first, then black')
  await garment(p);const {bytes,name}=await saveAs(p,'dtf'),m=await sharp(bytes).metadata();assert.deepEqual([m.width,m.height,m.hasAlpha],[4500,5400,true]);assert.match(name,/dtf.*cm\.png$/);assert.equal(await alphaAt(bytes,20,20),0);const {info}=await sharp(bytes).trim().toBuffer({resolveWithObject:true});assert(info.width<1200,'only the logo and its contours are left')
  const [was,now]=await reopen(p);assert.equal(now,was,'everything is still editable');await p.context().close()
 },
 async vintage(){
  const p=await open({acceptDownloads:true}),photo=await sharp('dist/mockup-model-locs.webp').resize(1000).png().toBuffer();await start(p,'Hoodie graphic','hoodie');await upload(p,'photo',photo);await search(p,'select subject');await apply(p)
  await p.click('.floating .moreKey');await p.locator('.menu button').filter({hasText:'Refine'}).click();await p.locator('.menu button').filter({hasText:'Smooth the edge'}).click();await p.locator('.floating').getByRole('button',{name:'Create mask'}).click();await p.waitForFunction(()=>mockupApp.state.design.layers[0].mask)
  await rail(p,'effects');await p.locator('dialog .fxShelf button').filter({hasText:'Aged photocopy'}).click();await apply(p);await search(p,'halftone');await p.waitForSelector('dialog .loupe');await p.waitForTimeout(400);assert(await p.locator('.unseen').isHidden(),'the dots can be seen on the garment without changing anything');await apply(p)
  await rail(p,'effects');await p.locator('dialog .fxShelf button').filter({hasText:'Distressed'}).first().click();await apply(p);let [l]=await layers(p);assert(['oldcopy','halftone','worn'].every(k=>l.fx.includes(k)),'effects add up');assert(l.fx.indexOf('oldcopy')<l.fx.indexOf('halftone')&&l.fx.indexOf('edges')<l.fx.indexOf('halftone')&&l.fx.indexOf('halftone')<l.fx.indexOf('worn'),'in an order that keeps the picture')
  await write(p,'GOOD DAYS',.25);await p.click('.floating .moreKey');await p.locator('.menu button').filter({hasText:'Curve'}).first().click();await p.locator('.menu button').filter({hasText:'Arched'}).click();assert.equal((await layers(p))[1].shape,'arc')
  await garment(p);await p.locator('[aria-label="Washed Black"]').first().click();const {bytes}=await saveAs(p,'shot-square');assert.equal((await sharp(bytes).metadata()).width,1080);await p.context().close()
 },
 async motorsport(){
  const p=await open({acceptDownloads:true});await start(p,'Standard graphic','tee');await write(p,'RACING DIVISION',.25,400);await write(p,'27',.5,1500);await rail(p,'contour');await p.getByRole('button',{name:'Add another contour'}).click();await p.locator('.stack .name').filter({hasText:'RACING'}).click();await rail(p,'contour')
  let all=await layers(p);assert.deepEqual(all.map(l=>[l.name,l.fx.length]),[['RACING DIVISION',1],['27',2]],'not one letter is lost, and each text has contours of its own')
  await search(p,'speed lines');await p.locator('dialog .fxShelf button').filter({hasText:'Speed lines'}).click();await apply(p);assert((await layers(p))[0].fx.includes('trails'))
  await upload(p,'logo',logo,()=>rail(p,'import'));assert.equal((await layers(p)).at(-1).name,'logo','a new picture is not hidden below the number');await p.locator('.floating button').filter({hasText:'Remove BG'}).click();await apply(p);await drag(p,await middle(p,.5,.49),await middle(p,.5,.8))
  for(const n of ['27','RACING','logo'])await p.locator('.stack .name').filter({hasText:n}).click(n==='27'?{}:{modifiers:['Control']});await p.locator('#stack footer button').filter({hasText:'Group'}).click();all=await layers(p);assert.equal(all.filter(l=>l.in).length,3)
  await garment(p);const {bytes}=await saveAs(p,'shot-pair'),m=await sharp(bytes).metadata();assert.equal(m.width/m.height>1.5,true,'front and back side by side');await p.context().close()
 },
 async layers(){
  const p=await open();await start(p,'Social square');for(let i=0;i<5;i++)await p.locator('#stack button').filter({hasText:'New layer'}).click();const rows=p.locator('.stack li'),called=['Top','Fourth','Third','Second','Base']
  for(let i=0;i<5;i++){await rows.nth(i).locator('.name').dblclick();await p.waitForSelector('.rename');await p.keyboard.type(called[i]);await p.keyboard.press('Enter');await p.waitForSelector('.rename',{state:'detached'})}assert.deepEqual(await names(p),[...called].reverse(),'a double click renames, also on a layer that was not selected')
  const box=i=>rows.nth(i).boundingBox(),a=await box(0),z=await box(1);await p.mouse.move(a.x+110,a.y+a.height/2);await p.mouse.down();await p.mouse.move(z.x+110,z.y+z.height*.6,{steps:6});await p.mouse.move(z.x+110,z.y+z.height*.8,{steps:3});await p.mouse.up();await p.waitForTimeout(200);assert.deepEqual((await names(p)).slice(-2),['Top','Fourth'])
  await rows.last().locator('.name').click();await upload(p,'picture',await svg('<svg xmlns="http://www.w3.org/2000/svg" width="900" height="900"><rect width="900" height="900" fill="#d8352a"/><rect x="450" width="450" height="900" fill="#205040"/></svg>'),()=>rail(p,'import'));await p.click('[data-level-key=full]');await hand(p,'Select');await drag(p,await middle(p,.4,.35),await middle(p,.55,.55));await p.locator('.floating').getByRole('button',{name:'Create mask'}).click()
  let l=(await layers(p)).find(l=>l.name==='picture');assert(l.mask);await p.locator('#look').getByRole('button',{name:'Invert',exact:true}).last().click();const at=async()=>p.evaluate(()=>[540,140].map(x=>mockupApp.painter.pixel(mockupApp.state.design,x,820)[3]));await p.locator('.maskBar button').filter({hasText:'Hide'}).click();const seen=await at();assert.deepEqual(seen,[255,255],'inverted: everything around the area shows')
  const y=await p.evaluate(()=>{const d=mockupApp.space.desk,m=d.matrix,r=document.querySelector('#marks').getBoundingClientRect();return [r.x+(m[0]*100+m[4])/d.d,r.x+(m[0]*980+m[4])/d.d,r.y+(m[3]*820+m[5])/d.d]});await drag(p,[y[0],y[2]],[y[1],y[2]]);assert.deepEqual(await at(),[0,0],'painted away');await p.locator('.maskBar button').filter({hasText:'Reveal'}).click();await drag(p,[y[0],y[2]],[(y[0]+y[1])/2-30,y[2]]);assert.deepEqual(await at(),[0,255],'and partly brought back');await p.locator('.maskBar button').filter({hasText:'Done'}).click()
  await p.locator('.stack .name').filter({hasText:'Second'}).click({button:'right'});await p.locator('.menu button').filter({hasText:'Clip to the layer below'}).click();await p.locator('.stack .name').filter({hasText:'picture'}).click({modifiers:['Control']});await p.locator('#stack footer button').filter({hasText:'Group'}).click();const all=await layers(p);assert(all.find(l=>l.name==='Second').clip);assert.equal(all.filter(l=>l.in).length,2)
  const [was,now]=await reopen(p);assert.equal(now,was,'names, order, mask, clipping and group are all there after opening it again');await p.context().close()
 },
 async phone(){
  const p=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,acceptDownloads:true}),tap=(name,o={})=>p.getByRole('button',{name,exact:true,...o}).last().tap();await p.goto(studio+'/project/new?start');await p.locator('dialog footer .primary').tap();await p.waitForSelector('dialog',{state:'detached'})
  await upload(p,'logo',logo,()=>p.getByRole('button',{name:'Upload artwork'}).first().tap());await p.locator('#bar button').filter({hasText:'Remove BG'}).tap();await p.waitForFunction(()=>document.querySelector('.cutDialog footer .primary')?.disabled===false);assert(await p.evaluate(()=>{const e=document.querySelector('.cutDialog .cutout');return e.scrollWidth<=e.clientWidth+1}),'the window fits the phone');await p.locator('dialog footer .primary').tap();await p.waitForSelector('dialog',{state:'detached'})
  await p.locator('#bar button').filter({hasText:'Contour'}).tap();assert((await layers(p))[0].fx.includes('contour'));assert.equal(await p.locator('.toast .link').count(),0,'no advice to do what was just done')
  await tap('Add');await p.locator('button').filter({hasText:/^Text$/}).last().tap();const m=await p.locator('#marks').boundingBox();await p.touchscreen.tap(m.x+m.width/2,m.y+m.height*.3);await p.waitForSelector('#words:not([hidden])');await p.keyboard.type('NIGHT RUN');await p.waitForFunction(()=>mockupApp.state.design.layers.some(l=>l.text?.value==='NIGHT RUN'));await p.keyboard.press('Escape')
  await tap('Edit');const size=p.getByLabel('Letter size').last();await size.scrollIntoViewIfNeeded();await size.fill('700');await size.press('Enter');assert.equal(Math.round((await layers(p))[1].size),700);await tap('Layers');await p.locator('#stack button').filter({hasText:'New layer'}).tap();await p.waitForFunction(()=>mockupApp.state.design.layers.length===3)
  const cdp=await p.context().newCDPSession(p),q=await p.locator('#marks').boundingBox(),go=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:q.x+q.width*x,y:q.y+q.height*y}]});await go('touchStart',.35,.6);for(let i=1;i<=6;i++)await go('touchMove',.35+i*.05,.6);await go('touchEnd');await p.waitForTimeout(300);assert.equal(await p.evaluate(()=>!!mockupApp.state.design.layers[2].art),true,'a finger draws')
  await p.locator('#space [data-space=mockup]').tap();await p.waitForFunction(()=>mockupApp.state.ui.space==='mockup');assert.equal(await p.evaluate(()=>mockupApp.state.ui.face),await p.evaluate(()=>mockupApp.state.project.layers[0].panel),'the side with the print faces the viewer')
  const {bytes}=await saveAs(p,'dtg','tap'),i=await sharp(bytes).metadata();assert.deepEqual([i.width,i.height,i.hasAlpha],[4500,5400,true]);await p.context().close()
 },
 async print(){
  const p=await open({acceptDownloads:true});await start(p,'Oversized back print');const dirty=await svg('<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="2000"><circle cx="1000" cy="1000" r="640" fill="#007aff"/><circle cx="1000" cy="1000" r="650" fill="none" stroke="#fff" stroke-width="14"/><circle cx="300" cy="300" r="5"/><circle cx="1700" cy="350" r="4"/></svg>');await upload(p,'badge',dirty)
  await rail(p,'check');await p.waitForSelector('dialog .findings, dialog ol, dialog ul');await p.waitForTimeout(1500);assert.match(await p.locator('dialog').innerText(),/30[01] PPI at/);await p.keyboard.press('Escape');await p.locator('.floating button').filter({hasText:'More'}).click();await p.locator('.menu button').filter({hasText:'Clean'}).first().click();await p.getByRole('button',{name:'Clean it for me'}).click();await apply(p)
  await search(p,'halftone');await p.waitForSelector('dialog .loupe');await apply(p);assert((await layers(p)).some(l=>l.fx.includes('halftone')));await garment(p);const w=p.getByLabel('Width',{exact:true}).first();await w.fill('30');await w.press('Enter');await p.locator('#top [data-export]').click();await p.locator('[data-out=dtf]').click();await p.waitForTimeout(2500);const says=await p.locator('dialog').innerText();assert.match(says,/30\.0 cm/);assert.doesNotMatch(says,/See-through parts/,'solid dots are not called see-through');await p.keyboard.press('Escape')
  const {bytes,name}=await saveAs(p,'dtf'),m=await sharp(bytes).metadata();assert.match(name,/30\.0x36\.0cm/);assert.deepEqual([m.width,m.height,m.hasAlpha,m.density],[4500,5400,true,381],'its own pixels, and the real size in the file');assert.equal(await alphaAt(bytes,10,10),0);await p.context().close()
 }
}
// The acceptance jobs of the refinement. The pictures come from design-fixtures.mjs, where the right answer is known to the pixel.
const fixture=async(p,id)=>{const f=await p.evaluate(drawFixture,id),bytes=u=>Buffer.from(u.split(',')[1],'base64');return {png:bytes(f.png),truth:bytes(f.truth),w:f.w}},raw=(b,q)=>{const i=sharp(b).ensureAlpha();return (q?i.extract(q):i).raw().toBuffer()}
const cutReady=async(p,t=60000)=>{await p.waitForFunction(()=>{const x=document.querySelector('.cutDialog footer .primary');return x&&!x.disabled&&!document.querySelector('.cutStage[data-busy]')},null,{timeout:t});await p.waitForTimeout(250)},once=async(p,by)=>{const [d]=await Promise.all([p.waitForEvent('download',{timeout:90000}),by()]);return {name:d.suggestedFilename(),bytes:readFileSync(await d.path())}}
const art=p=>p.evaluate(async()=>{const l=mockupApp.state.design.layers[0],b=await (await mockupApp.pictures.source(l.art)).arrayBuffer();return l.art+':'+[...new Uint8Array(await crypto.subtle.digest('SHA-256',b))].map(x=>x.toString(16)).join('')}),onBoard=async(p,x,y)=>p.evaluate(([x,y])=>{const d=mockupApp.space.desk,m=d.matrix,r=document.querySelector('#marks').getBoundingClientRect();return [r.x+(m[0]*x+m[4])/d.d,r.y+(m[3]*y+m[5])/d.d]},[x,y])
const jobs={
 // 1. A blue badge with a white bolt: only the outside goes.
 async badge(){
  const p=await open({acceptDownloads:true});await start(p,'Social square');const f=await fixture(p,'bolt-badge');await upload(p,'badge',f.png);const was=await art(p);await rail(p,'cutout');await cutReady(p);const say=await p.locator('.cutDialog').innerText();assert.match(say,/logo/i);assert.doesNotMatch(say,/\d+ ?% (sure|confident|match)|confidence/i)
  await p.click('.cutDialog [data-result=all]');await cutReady(p);await p.click('.cutDialog [data-result=smart]');await cutReady(p);for(const n of ['Before','Compare','After'])await p.locator('.cutDialog button').filter({hasText:new RegExp('^'+n+'$')}).first().click();assert.equal((await layers(p))[0].mask,false,'nothing changes before it is applied');await apply(p)
  assert((await layers(p))[0].mask);assert.equal(await art(p),was,'the original is the same file');const {bytes}=await once(p,()=>search(p,'transparent png')),m=await sharp(bytes).metadata();assert.deepEqual([m.width,m.height],[1080,1080]);const r=score(await raw(bytes,{left:90,top:90,width:900,height:900}),await raw(f.truth),900,900);assert(r.kept>.998&&r.removed>.998&&r.edge>.93,'like the right answer: '+JSON.stringify(r))
  for(const [x,y,c] of [[540,540,[255,255,255,255]],[540,236,[255,255,255,255]],[540,205,[11,79,214,255]]]){const q=await raw(bytes,{left:x,top:y,width:1,height:1});assert(c.every((v,i)=>Math.abs(v-q[i])<4),x+','+y+' is '+[...q])}assert.equal(await alphaAt(bytes,100,100),0);await p.context().close()
 },
 // 2. A white border, a black one around it, everything about them, on a black garment, and all of it again after opening.
 async borders(){
  const p=await open({acceptDownloads:true});await start(p,'Social square');const f=await fixture(p,'clear');await upload(p,'star',f.png);await rail(p,'contour');const sets=()=>p.evaluate(()=>mockupApp.state.design.layers[0].fx.filter(f=>f.kind==='contour').map(f=>f.set)),wide=async(i,v)=>{const field=p.locator('.contours li').nth(i).locator('[aria-label="Thickness value"]');if(!await field.count())await p.locator('.contours .fxName').nth(i).click();await field.fill(String(v));await field.press('Enter');await p.waitForTimeout(120)}
  await wide(0,14);await p.getByRole('button',{name:'Add another contour'}).click();await wide(1,30);let q=await sets();assert.deepEqual(q.map(x=>Math.round(x.width)),[14,30],'each has its own thickness');assert.deepEqual(q.map(x=>x.ink),['#f5f5f7','#1d1d1f']);for(const [n,v] of [['Sharp','sharp'],['Beveled','bevel'],['Round','round']]){const more=p.locator('.contours li[data-on] summary').first(),pick=p.locator('.contours li[data-on] select').filter({has:p.locator('option[value='+v+']')}).first();if(!await pick.isVisible()&&await more.count())await more.click();await pick.selectOption(v);await p.waitForTimeout(80);assert.equal((await sets())[1].corner,v)}
  await p.locator('.contours [aria-label="Move contour 1 further out"]').click();assert.deepEqual((await sets()).map(x=>x.ink),['#1d1d1f','#f5f5f7']);await p.locator('.contours [aria-label="Move contour 2 closer to the artwork"]').click();assert.deepEqual((await sets()).map(x=>x.ink),['#f5f5f7','#1d1d1f'])
  await p.getByRole('button',{name:'Save preset'}).click();await p.locator('dialog input').last().fill('My double');await p.locator('dialog footer .primary').click();await p.waitForSelector('dialog',{state:'detached'});assert(await p.locator('.setGrid button').filter({hasText:'My double'}).count(),'the preset is there')
  const {bytes}=await once(p,()=>search(p,'transparent png')),px=await raw(bytes),at=y=>[...px.subarray((y*1080+540)*4,(y*1080+540)*4+4)];let seen='';for(let y=0;y<400;y++){const c=at(y),n=c[3]<200?'':c[0]>230&&c[1]>230?'w':c[0]<50&&c[1]<50?'k':c[0]>200&&c[1]<120?'p':'';if(n&&seen.at(-1)!==n)seen+=n}assert.equal(seen,'kwp','from outside: black, white, artwork')
  await garment(p);await p.locator('[aria-label="Jet Black"]').first().click();const shot=await saveAs(p,'shot-square');assert.equal((await sharp(shot.bytes).metadata()).width,1080);const [before,now]=await reopen(p);assert.equal(now,before);await p.context().close()
 },
 // 3. A picture that is too small, made ready for film transfers in the guided window.
 async prepared(){
  const p=await open({acceptDownloads:true});await start(p,'Social square');const small=await svg('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><rect width="420" height="420" fill="#fff"/><circle cx="210" cy="210" r="150" fill="#d8352a"/><path d="M150 150h120v36h-42v108h-36V186h-42z" fill="#fff"/><circle cx="30" cy="36" r="2" fill="#777"/><circle cx="392" cy="70" r="1.5" fill="#999"/><circle cx="60" cy="380" r="2" fill="#555"/></svg>');await upload(p,'small',small);const was=await art(p),first=JSON.stringify(await layers(p));await rail(p,'prep')
  const next=async()=>{await p.waitForFunction(()=>{const x=document.querySelector('dialog footer .primary');return x&&!x.disabled&&!x.getAttribute('aria-busy')});await p.waitForTimeout(500);await p.locator('dialog footer .primary').click();await p.waitForTimeout(500)};await next();await p.locator('dialog [data-method=dtf]').click();await next();const w=p.locator('dialog').getByLabel('Width').first();await w.fill('28');await w.press('Enter');await p.waitForTimeout(500);assert.match(await p.locator('dialog').innerText(),/too few|too small|smaller|larger original/i,'it says that the picture is too small');await next();await p.waitForFunction(()=>document.querySelector('dialog [data-fix=cut]'))
  assert(await p.locator('dialog [data-fix=cut]').isChecked());await next();await p.waitForTimeout(1500);assert(await p.locator('dialog canvas').count()>=2,'before and after, also on the garment');await next();await p.waitForTimeout(500)
  const {bytes,name}=await once(p,()=>p.locator('dialog footer .primary').click()),file=/\.zip$/.test(name)?Buffer.from(Object.entries(unzipSync(new Uint8Array(bytes))).find(([n])=>/\.png$/.test(n))[1]):bytes,m=await sharp(file).metadata(),px=await raw(file);assert(m.hasAlpha);const ink=(await sharp(file).trim().toBuffer({resolveWithObject:true})).info.width;assert(Math.abs(ink/m.density*2.54-28)<.8,'the artwork is 28 cm wide: '+ink+' at '+m.density);assert.equal(px[3],0);let loose=0;for(const [x,y] of [[.03,.05],[.97,.12],[.06,.96]])loose+=px[(Math.floor(y*m.height)*m.width+Math.floor(x*m.width))*4+3];assert.equal(loose,0,'the specks are gone');const mid=(Math.floor(m.height*.5)*m.width+Math.floor(m.width*.5))*4;assert(px[mid]>240&&px[mid+1]>240&&px[mid+3]===255,'the white letter stays')
  await p.keyboard.press('Escape');await p.evaluate(()=>{const s=mockupApp.state;s.set({design:s.project.designs[0].id})});assert.equal(await art(p),was);assert.equal(JSON.stringify(await layers(p)),first,'the original artboard did not change');await p.context().close()
 },
 // 4. A photo of a shirt: the subject by itself, with its white print, then the edge and the shadow.
 async shirt(){
  const p=await open({acceptDownloads:true});await start(p,'Social square');const f=await fixture(p,'garment');await upload(p,'shirt',f.png);await rail(p,'cutout');await cutReady(p);await p.waitForFunction(()=>!/Looking|first time/.test(document.querySelector('.cutSays').textContent),null,{timeout:60000});assert.equal(await p.locator('.cutDialog button').filter({hasText:/^Photo$/}).first().getAttribute('aria-pressed'),'true')
  await p.locator('.cutDialog button').filter({hasText:'Refine edge'}).click();const m=await p.locator('.cutDialog canvas').first().boundingBox();await drag(p,[m.x+m.width*.26,m.y+m.height*.55],[m.x+m.width*.26,m.y+m.height*.7]);await cutReady(p);const shade=p.locator('.cutDialog button').filter({hasText:/^(Keep|Remove) shadow$/});for(let i=0;i<await shade.count();i++){await shade.nth(i).click();await cutReady(p)}
  for(const n of ['White','Black','Garment','Clear']){await p.locator('.cutDialog').getByRole('button',{name:n,exact:true}).last().click();await p.waitForTimeout(120)}await apply(p);const l=(await layers(p));assert(l.find(x=>x.name==='shirt').mask);const {bytes}=await once(p,()=>search(p,'transparent png')),r=score(await raw(bytes,{left:90,top:90,width:900,height:900}),await raw(f.truth),900,900);assert(r.kept>.97&&r.removed>.97,'the shirt with its print, without the wall: '+JSON.stringify(r));await p.context().close()
 },
 // 5. The same kind of work with a thumb on a phone of 390 pixels (simulated).
 async pocket(){
  const p=await open({viewport:{width:390,height:844},hasTouch:true,isMobile:true,acceptDownloads:true}),wrong=[],read=async at=>{const t=await p.evaluate(()=>document.body.innerText);for(const l of t.split('\n'))if(/\b(Ctrl|Alt|Shift|right-click|double-click|click|mouse|hover)\b/i.test(l))wrong.push(at+': '+l)},tap=l=>l.tap(),cdp=await p.context().newCDPSession(p),swipe=async(box,a,z)=>{const go=(type,t)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:box.x+box.width*(a[0]+(z[0]-a[0])*t),y:box.y+box.height*(a[1]+(z[1]-a[1])*t)}]});await go('touchStart',0);for(let i=1;i<=8;i++)await go('touchMove',i/8);await go('touchEnd');await p.waitForTimeout(250)}
  await p.goto(studio+'/project/new?start');await tap(p.locator('dialog [data-preset=square]'));await tap(p.locator('dialog footer .primary'));await p.waitForSelector('dialog',{state:'detached'});const f=await fixture(p,'ring-logo');await upload(p,'ring',f.png,()=>p.getByRole('button',{name:'Upload artwork'}).first().tap());await read('artboard')
  await tap(p.locator('#bar button').filter({hasText:'Remove BG'}));await cutReady(p);await tap(p.locator('.cutDialog [data-result=all]'));await cutReady(p);await tap(p.locator('.cutDialog button').filter({hasText:'Restore'}).first());const c=await p.locator('.cutDialog canvas').first().boundingBox(),kept=()=>p.evaluate(()=>document.querySelector('.cutSays').textContent);await swipe(c,[.42,.5],[.58,.5]);await cutReady(p);await read('remove background');await kept();await apply(p)
  await tap(p.locator('#bar button').filter({hasText:'Contour'}));assert((await layers(p))[0].fx.includes('contour'));await read('contour');await tap(p.getByRole('button',{name:'Layers',exact:true}).last());await tap(p.locator('#stack button').filter({hasText:'New layer'}));await p.waitForFunction(()=>mockupApp.state.design.layers.length===2);await swipe(await p.locator('#marks').boundingBox(),[.3,.45],[.7,.5]);assert(await p.evaluate(()=>!!mockupApp.state.design.layers[1].art),'painted with a finger');await read('layers')
  await tap(p.getByRole('button',{name:'Add',exact:true}).last());await tap(p.locator('button').filter({hasText:/^Text$/}).last());const m=await p.locator('#marks').boundingBox();await p.touchscreen.tap(m.x+m.width/2,m.y+m.height*.25);await p.waitForSelector('#words:not([hidden])');await p.keyboard.type('OPEN LATE');await p.waitForFunction(()=>mockupApp.state.design.layers.some(l=>l.text?.value==='OPEN LATE'));await p.keyboard.press('Escape');await read('text')
  await tap(p.locator('#boards [data-zen]'));await tap(p.locator('.focusBar button').filter({hasText:'Show controls'}));await tap(p.locator('button').filter({hasText:'MOCKUP'}).first());await p.waitForFunction(()=>mockupApp.state.ui.space==='mockup');await read('garment');const {bytes}=await saveAs(p,'dtg','tap'),i=await sharp(bytes).metadata();assert(i.width>=1080&&i.hasAlpha);assert.deepEqual(wrong,[],'no words for a mouse or a keyboard');await p.context().close()
 },
 // 6. A large print with many layers of every kind, exported twice while the work goes on, saved and opened again.
 async heavy(){
  const p=await open({acceptDownloads:true});await start(p,'Oversized back print');const f=await fixture(p,'garment');for(const [n,id] of [['badge','bolt-badge'],['scene','gradient'],['marks','parts']])await upload(p,n,(await fixture(p,id)).png,()=>rail(p,'import'));const row=n=>p.locator('.stack .name').filter({hasText:n}).first(),size=async(w,x,y)=>{for(const [k,v] of [['Width',w],['X',x],['Y',y]]){const i=p.locator('#look').getByLabel(k,{exact:true}).first();await i.fill(String(v));await i.press('Enter')}}
  await row('scene').click();await size(3600,450,600);await rail(p,'cutout');await cutReady(p);await apply(p);await search(p,'halftone');await p.waitForSelector('dialog .loupe');await p.waitForTimeout(500);await apply(p);await row('badge').click();await size(1500,1500,3500);await rail(p,'cutout');await cutReady(p);await apply(p);await rail(p,'contour');await p.getByRole('button',{name:'Add another contour'}).click();await row('marks').click();await size(1200,300,300)
  let y=.12;for(const [t,s] of [['NORTHSIDE',760],['ATHLETIC',420],['EST. 2026',260],['CITY LEAGUE',300],['NO. 09',340]]){await write(p,t,y,s);y+=.16}await rail(p,'contour');await row('NORTHSIDE').click();await rail(p,'contour');await p.getByRole('button',{name:'Add another contour'}).click()
  for(let i=0;i<4;i++){await p.locator('#stack button').filter({hasText:'New layer'}).click();await hand(p,'Brush');await drag(p,await onBoard(p,600+i*300,4800),await onBoard(p,2600+i*300,5000+i*60))}await hand(p,'Move');await row('marks').click();for(let i=0;i<2;i++)await p.locator('#stack footer button').filter({hasText:'Duplicate'}).click();const top=(await layers(p)).filter(l=>l.type==='paint').at(-1).name;await row(top).click({button:'right'});await p.locator('.menu button').filter({hasText:'Clip to the layer below'}).click();await row('CITY').click();await row('EST.').click({modifiers:['Control']});await p.locator('#stack footer button').filter({hasText:'Group'}).click()
  const all=await layers(p);assert(all.length>=15,all.length+' layers');assert(all.some(l=>l.clip)&&all.some(l=>l.mask)&&all.filter(l=>l.in).length===2&&all.some(l=>l.fx.includes('halftone'))&&all.filter(l=>l.fx.filter(k=>k==='contour').length>1).length>=2);await garment(p);await p.locator('[aria-label="Navy"]').first().click()
  // The file is asked for, then the work goes on.
  const t=Date.now(),got=once(p,()=>search(p,'transparent png'));await p.waitForSelector('.exportChip[data-busy]');await p.locator('#space [data-space=design]').click();await row('NO.').click();await p.keyboard.press('ArrowDown');const {bytes}=await got,m=await sharp(bytes).metadata();assert.deepEqual([m.width,m.height,m.hasAlpha,m.density],[4500,5400,true,300]);console.log('   the large PNG took',Date.now()-t,'ms, with',all.length,'layers')
  const shot=await saveAs(p,'shot-large'),g=await sharp(shot.bytes).metadata();assert.equal(g.width,4096);const [was,now]=await reopen(p);assert.equal(now,was,'nothing changed by saving and opening');await p.context().close()
 }
}
Object.assign(flows,jobs)
let code=0
try{for(const n of process.argv.slice(2).length?process.argv.slice(2):Object.keys(flows)){const t=Date.now();await flows[n]();console.log('flow',n,'ok,',Math.round((Date.now()-t)/1000),'s')}assert.deepEqual(errors,[]);console.log('PASS whole jobs')}
catch(e){console.error(e,errors);code=1}
process.exit(await finish({browser:b,servers:[server],folders:[temp]})?code:1)
