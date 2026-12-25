// STAK Design Studio: the rules of an artboard, and everything a designer does with one in a browser.
// Parts can run on their own: node design-qa.mjs tools. Several at once need a port each: QA_PORT=3201.
import {chromium} from '@playwright/test'
import assert from 'node:assert/strict'
import {cpSync,mkdirSync,mkdtempSync,readFileSync,readdirSync} from 'node:fs'
import {spawn} from 'node:child_process'
import {unzipSync} from 'fflate'
import sharp from 'sharp'
import {cleanProject,limits,newProject,uid} from './mockup-core.mjs'
import {cleanDesign,designLimits,presets,sizeProblem,toPixels} from './design-core.mjs'

// ----- Rules without a browser
{
 const art=uid(),paint=uid(),g=uid(),k=uid(),arts={[art]:{name:'x',type:'image/png',w:10,h:10},[paint]:{name:'p',type:'image/png',w:256,h:256,paint:true,ox:-256,oy:512}}
 const layers=[{id:g,type:'group',parent:k},{id:k,type:'group',parent:g},{id:uid(),type:'image',art},{id:uid(),type:'image',art:uid()},{id:uid(),type:'paint',art:paint},{id:uid(),type:'paint',art},{id:uid(),type:'text',text:{value:'A',size:1e9}},{id:'bad',type:'shape'},{id:uid(),type:'shape',m:[0,0,0,0,5,5],shape:'<svg>',fill:null,blend:'evil'}]
 const board={id:uid(),name:'Front\u0000',w:4500,h:5400,ppi:300,background:null,layers,evil:1},p=newProject({art:arts,designs:[board,{...board,id:uid(),w:1e9}],layers:[{id:uid(),type:'design',design:board.id},{id:uid(),type:'design',design:uid()}]}),[d]=p.designs
 assert.deepEqual([p.v,p.designs.length,p.layers.length,d.layers.length,d.name,d.evil],[2,1,1,7,'Front',undefined],'impossible artboards, broken layers and prints without an artboard are dropped')
 assert(d.layers.some(l=>l.type==='group'&&!l.parent),'a group can’t be inside itself');assert.equal(d.layers.filter(l=>l.type==='paint')[1].art,null,'an ordinary picture can’t pose as paint')
 const shape=d.layers.at(-1);assert.deepEqual([shape.m,shape.shape,shape.fill,shape.blend],[[1,0,0,1,5,5],'rect',null,'normal']);assert.equal(d.layers.find(l=>l.text).text.size,8000);assert.deepEqual([p.art[paint].ox,p.art[paint].oy],[-256,512])
 assert.deepEqual(cleanProject(p),p,'cleaning twice changes nothing');assert.equal(newProject().v,1,'a project without artboards keeps the old format');assert.equal(newProject().designs,undefined)
 for(const x of presets)assert.equal(sizeProblem(x.w,x.h),'',x.id);for(const [w,h] of [[0,10],[NaN,100],[12001,100],[12000,12000],[8,8]])assert(sizeProblem(w,h),w+'x'+h)
 assert.equal(cleanDesign({...board,w:12000,h:12000}),null);assert.deepEqual([toPixels(12,'in',300),toPixels(2.54,'cm',300),toPixels(25.4,'mm',150)],[3600,300,150]);assert(cleanDesign({...board,layers:Array.from({length:500},()=>({id:uid(),type:'fill'}))}).layers.length===designLimits.layers)
}
mkdirSync('data',{recursive:true})
const temp=mkdtempSync('data/test-'),port=process.env.QA_PORT||'3198',url='http://127.0.0.1:'+port,studio=url+'/tools/design-studio'
for(const f of readdirSync('.').filter(f=>f==='dist'||f.endsWith('.mjs')&&!f.includes('qa')))cpSync(f,temp+'/'+f,{recursive:true})
const server=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.mjs'],{cwd:temp,env:{...process.env,DATABASE_URL:'',SITE_URL:'',PORT:port},stdio:'inherit'})
process.on('exit',()=>server.kill())
for(let i=0;i<60;i++)try{await fetch(url);break}catch{await new Promise(r=>setTimeout(r,100))}
const b=await chromium.launch(process.env.BROWSER_PATH?{executablePath:process.env.BROWSER_PATH}:{channel:process.env.BROWSER||'msedge'}),errors=[]
const open=async(o={})=>{const c=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce',...o}),p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(e.stack));p.on('dialog',d=>d.accept());return p}
const png=async(w,h,background)=>sharp({create:{width:w,height:h,channels:4,background}}).png().toBuffer()
const start=async(p,preset,more='')=>{await p.goto(studio+'/project/new?start'+more);await p.waitForSelector('dialog.start');if(preset)await p.click('dialog [data-preset='+preset+']');await p.click('dialog button:has-text("Start designing")');await p.waitForFunction(()=>mockupApp.state.design&&mockupApp.space.desk.w)}
const spot=async(p,x,y)=>{const m=await p.locator('#marks').boundingBox(),v=await p.evaluate(([x,y])=>{const d=mockupApp.space.desk,m=d.matrix;return [(m[0]*x+m[4])/d.d,(m[3]*y+m[5])/d.d]},[x,y]);return [m.x+v[0],m.y+v[1]]}
const stroke=async(p,points,steps=8)=>{await p.mouse.move(...await spot(p,...points[0]));await p.mouse.down();for(const q of points.slice(1))await p.mouse.move(...await spot(p,...q),{steps});await p.mouse.up()}
const pixel=(p,x,y)=>p.evaluate(([x,y])=>[...mockupApp.painter.pixel(mockupApp.state.design,x,y)],[x,y])
const layers=p=>p.evaluate(()=>mockupApp.state.design.layers.map(l=>({...l})))
const ready=p=>p.waitForSelector('body[data-ready]',{timeout:90000}),saved=p=>p.waitForFunction(()=>mockupApp.saver.now==='saved'&&!mockupApp.space.unsaved)
const near=(a,b,n,why)=>assert(a.every((v,i)=>Math.abs(v-b[i])<=n),(why||'')+' '+a+' is not '+b)

// From a blank artboard to a published mockup: the whole way through, as one designer would do it.
async function whole(){
 const p=await open({acceptDownloads:true});await start(p,'oversized')
 assert.deepEqual(await p.evaluate(()=>{const {w,h,ppi,background,layers}=mockupApp.state.design;return [w,h,ppi,background,layers.length]}),[4500,5400,300,null,0]);assert.equal((await pixel(p,2000,2000))[3],0,'the artboard starts transparent')
 const choose=p.waitForEvent('filechooser');await p.click('#tools [aria-label="Import a picture"]');await (await choose).setFiles({name:'eagle.png',mimeType:'image/png',buffer:await png(1500,1500,'#d02040')});await p.waitForFunction(()=>mockupApp.state.design.layers.length===1)
 near(await pixel(p,2250,2700),[208,32,64,255],1,'the picture is in the middle')
 await p.keyboard.press('t');await p.mouse.click(...await spot(p,700,700));await p.waitForSelector('#words:not([hidden])');await p.keyboard.type('NIGHT SHIFT');await p.keyboard.press('Escape')
 let l=await layers(p);assert.deepEqual([l.length,l[1].type,l[1].text.value,l[1].name],[2,'text','NIGHT SHIFT','NIGHT SHIFT'],'the words are still words')
 await p.keyboard.press('b');await p.evaluate(()=>{mockupApp.space.tune({size:240,smooth:0});mockupApp.space.setInk('#00ff00')});await stroke(p,[[600,4600],[3900,4600]]);l=await layers(p);assert.deepEqual(l.map(x=>x.type),['image','text','paint']);near(await pixel(p,2250,4600),[0,255,0,255],1,'paint')
 // Move and resize the picture.
 await p.keyboard.press('v');await p.mouse.click(...await spot(p,2250,2700));assert.equal(await p.evaluate(()=>mockupApp.state.picked[0].name),'eagle');await stroke(p,[[2250,2700],[2600,2300]]);l=await layers(p);assert(l[0].m[4]>2500&&l[0].m[5]<2400,'dragging moves the picture')
 await p.keyboard.press('Control+z');assert.deepEqual((await layers(p))[0].m,[1,0,0,1,2250,2700],'one drag is one step back');await p.keyboard.press('Control+Shift+z');assert((await layers(p))[0].m[4]>2500);const c=(await layers(p))[0].m;await stroke(p,[[c[4]+750,c[5]+750],[c[4]+1050,c[5]+1050]]);l=await layers(p);assert(Math.abs(l[0].m[0]-1.2)<.02&&Math.abs(l[0].m[0]-l[0].m[3])<1e-9,'a corner keeps the proportions')
 // On the garment, live.
 await p.click('#space [data-space=split]');await ready(p);assert.deepEqual(await p.evaluate(()=>[mockupApp.state.project.garment,mockupApp.state.project.layers.map(l=>[l.type,l.panel])]),['tee',[['design','back']]]);
 const print=()=>p.evaluate(()=>{const s=mockupApp.sheets.get(mockupApp.state.ui.design),k=s.width/4500;return [...s.getContext('2d').getImageData(2250*k,4600*k,1,1).data]});near(await print(),[0,255,0,255],2,'the garment prints the stroke')
 const cloth=()=>p.evaluate(()=>{const t=mockupApp.stage.engine.textures.get('back').art.image,d=t.getContext('2d').getImageData(0,0,t.width,t.height).data;let red=0,green=0,blue=0;for(let i=0;i<d.length;i+=16){if(d[i+3]<200)continue;if(d[i]>150&&d[i+1]<90)red++;if(d[i+1]>200&&d[i]<90)green++;if(d[i+2]>200&&d[i]<90)blue++}return {red,green,blue}});let seen=await cloth();assert(seen.red>500&&seen.green>200&&!seen.blue,JSON.stringify(seen))
 await p.keyboard.press('b');await p.evaluate(()=>mockupApp.space.setInk('#0000ff'));const at=await spot(p,600,3900),to=await spot(p,3900,3900);await p.mouse.move(...at);await p.mouse.down();await p.mouse.move(...to,{steps:10});await p.waitForTimeout(700);seen=await cloth();assert(seen.blue>200,'the garment follows before the stroke is finished '+JSON.stringify(seen));await p.mouse.up()
 // Another color, another garment, and artwork of its own on the front.
 await p.click('#tools [data-present=colors]');await p.click('#left .garmentColors .swatch >> nth=2');const backId=await p.evaluate(()=>mockupApp.state.ui.design);assert.notEqual(await p.evaluate(()=>mockupApp.state.colorway.colors.front),'#1b1b1d')
 await p.click('#tools [data-present=garments]');await p.click('#left .card:has-text("oodie") >> nth=0');await p.waitForFunction(()=>mockupApp.stage.model?.id==='hoodie'&&!mockupApp.stage.loading,null,{timeout:90000});assert.equal(await p.evaluate(()=>mockupApp.state.project.layers[0].panel),'back')
 await p.click('#boards [aria-label="New artboard"]');await p.click('dialog [data-preset=standard]');await p.click('dialog button:has-text("Make artboard")');await p.waitForFunction(()=>mockupApp.state.project.designs.length===2);assert.deepEqual(await p.evaluate(()=>mockupApp.state.project.layers.map(l=>l.panel)),['back','front']);await p.keyboard.press('u');await stroke(p,[[1000,1000],[2600,2600]]);assert.deepEqual((await layers(p)).map(x=>x.type),['shape']);assert.equal(await p.evaluate(id=>mockupApp.state.project.designs.find(d=>d.id===id).layers.length,backId),4,'the back is a design of its own')
 // Turning the garment changes nothing in the artwork.
 const before=await p.evaluate(()=>JSON.stringify(mockupApp.state.project.designs)),booth=await p.locator('#booth').boundingBox(),yaw=await p.evaluate(()=>mockupApp.stage.view.yaw);await p.mouse.move(booth.x+40,booth.y+booth.height-90);await p.mouse.down();await p.mouse.move(booth.x+190,booth.y+booth.height-90,{steps:8});await p.mouse.up();assert.notEqual(await p.evaluate(()=>mockupApp.stage.view.yaw),yaw);assert.equal(await p.evaluate(()=>JSON.stringify(mockupApp.state.project.designs)),before)
 // Saved, closed and opened again.
 await p.waitForTimeout(400);await p.keyboard.press('Control+s');await saved(p);const address=p.url();assert.match(address,/\/tools\/design-studio\/project\/[\da-f-]{36}$/);await p.goto('about:blank');await p.goto(address);await p.waitForFunction(()=>globalThis.mockupApp?.state.design&&mockupApp.space.desk.w)
 assert.equal(await p.evaluate(()=>JSON.stringify(mockupApp.state.project.designs)),before,'everything is where it was');assert.equal(await p.evaluate(()=>mockupApp.space.on),'split','and so is the workspace');await p.click('#boards [role=tab] >> nth=0');await p.waitForFunction(()=>mockupApp.painter.pixel(mockupApp.state.design,2250,4600)[1]===255);near(await pixel(p,2250,4600),[0,255,0,255],1)
 // The print file.
 const file=async fn=>{const wait=p.waitForEvent('download');await fn();const d=await wait;return {name:d.suggestedFilename(),data:readFileSync(await d.path())}}
 await p.click('#top [data-export]');let out=await file(()=>p.click('dialog footer .primary')),info=await sharp(out.data).metadata();assert.deepEqual([info.format,info.width,info.height,info.channels,info.hasAlpha,Math.round(info.density)],['png',4500,5400,4,true,300]);const raw=await sharp(out.data).raw().toBuffer(),dot=(x,y)=>[...raw.subarray((y*4500+x)*4,(y*4500+x)*4+4)];assert.equal(dot(20,20)[3],0,'the background is transparent');near(dot(2250,4600),[0,255,0,255],1);near(dot(2250,3900),[0,0,255,255],1)
 // A mockup picture, and the way to the portfolio.
 await ready(p);await p.click('#space [data-space=mockup]');await p.click('#top [data-export]');await p.click('dialog button:has-text("Small square")');out=await file(()=>p.click('dialog footer .primary'));info=await sharp(out.data).metadata();assert.deepEqual([info.width,info.height],[1080,1080])
 await p.click('#top .primary:has-text("Publish")');await p.click('dialog button:has-text("Continue")');await p.waitForURL('**/projects?publish**',{timeout:90000}).catch(()=>{});await p.waitForSelector('#modal[open] [name=title],dialog[open] [name=title]',{timeout:60000});assert.equal(new URL(p.url()).pathname,'/tools/design-studio/projects')
 // Only finished pictures go to the form. The artwork itself has no public address.
 const art=await p.evaluate(async id=>Object.keys((await (await fetch('/api/mockups?id='+id)).json()).project.art),address.split('/').pop());assert(art.length>=2);for(const id of art)assert.equal((await fetch(url+'/api/mockup-art?id='+id)).status,404);assert.equal((await fetch(url+'/api/mockups?id='+address.split('/').pop())).status,404)
 await p.context().close()
}
// Layers, groups, order, blending and transforming, checked against numbers.
async function stack(){
 const p=await open();await start(p,'square')
 const E=(name,...a)=>p.evaluate(([name,a])=>{const run=mockupApp.space.commands.find(c=>c.id===name);return run.run(...a)},[name,a]),make=(...list)=>p.evaluate(list=>mockupApp.space.make(list),list)
 const box=(color,x,y,w,h,more={})=>({type:'shape',shape:'rect',fill:color,w,h,m:[1,0,0,1,x+w/2,y+h/2],...more})
 await make(box('#ff0000',100,100,400,400,{name:'A'}));await make(box('#0000ff',300,300,400,400,{name:'B'}));near(await pixel(p,400,400),[0,0,255,255],0);await E('down');near(await pixel(p,400,400),[255,0,0,255],0,'behind');await E('up')
 // Blend modes give the numbers everyone agrees on.
 await p.evaluate(()=>{});const set=c=>p.evaluate(c=>mockupApp.space.alter(c),c);for(const [blend,want] of [['multiply',[0,0,0,255]],['screen',[255,0,255,255]],['difference',[255,0,255,255]],['normal',[0,0,255,255]]]){await set({blend});near(await pixel(p,400,400),want,1,blend)}
 await set({opacity:.5});near(await pixel(p,400,400),[128,0,128,255],2,'half');near(await pixel(p,600,600),[0,0,255,128],2)
 // A group fades as one thing: where its layers overlap, nothing shows through.
 await set({opacity:1});await E('all');await E('group');let l=await layers(p);assert.deepEqual([l.length,l.filter(x=>x.parent).length],[3,2]);assert.equal(l.filter(x=>x.type==='group').length,1);await set({opacity:.5,blend:'normal'});near(await pixel(p,400,400),[0,0,255,128],2,'a closed group');await set({blend:'through'});near(await pixel(p,400,400),[0,0,255,128],2,'a group that is seen through')
 await set({opacity:1});await E('double');l=await layers(p);assert.equal(l.length,6);assert.equal(new Set(l.map(x=>x.id)).size,6);await E('delete');assert.equal((await layers(p)).length,3);await p.keyboard.press('Control+z');assert.equal((await layers(p)).length,6);await p.keyboard.press('Control+Shift+z')
 // Hide, lock and pull a layer out of its group by dragging in the list.
 await p.click('#stack [aria-label="Hide B"]');near(await pixel(p,600,600),[0,0,0,0],0);await p.click('#stack [aria-label="Show B"]');await p.click('#stack [aria-label="Lock A"]');await p.click('#stack .name:has-text("A")');await p.keyboard.press('Delete');assert.equal((await layers(p)).length,3,'a locked layer stays');await p.click('#stack [aria-label="Unlock A"]')
 await p.dragAndDrop('#stack li:has(span:text-is("A"))','#stack li:has(.name:has-text("Group"))',{targetPosition:{x:60,y:2}});l=await layers(p);assert.deepEqual([l.at(-1).name,l.at(-1).parent],['A',null],'dropped above the group');await E('all');await E('ungroup');assert(!(await layers(p)).some(x=>x.type==='group'))
 // Rename and labels.
 await p.dblclick('#stack .name:has-text("B")');await p.fill('#stack .rename','Badge');await p.keyboard.press('Enter');assert((await layers(p)).some(x=>x.name==='Badge'))
 // The transform frame: turning, free edges and snapping.
 await p.evaluate(()=>{const s=mockupApp.state;s.choose(s.design.layers.map(l=>l.id));mockupApp.space.commands.find(c=>c.id==='delete').run()});await make(box('#ffffff',200,400,200,100,{name:'Bar'}));await p.keyboard.press('v')
 await stroke(p,[[400,450],[600,450]]);[l]=await layers(p);near([l.w,l.h,l.m[4]],[400,100,400],3,'an edge stretches one side');assert.deepEqual(l.m.slice(0,4),[1,0,0,1],'a shape keeps its corners sharp')
 const g=await p.evaluate(()=>{const d=mockupApp.space.desk,t=d.grips(d.frame()).at(-1),r=d.marks.getBoundingClientRect();return [r.x+t.x/d.d,r.y+t.y/d.d]}),mid=await spot(p,l.m[4],l.m[5]);await p.mouse.move(...g);await p.mouse.down();await p.mouse.move(mid[0]+200,mid[1],{steps:8});await p.mouse.up();[l]=await layers(p);near(l.m.slice(0,4),[0,1,-1,0],.02,'turned by a quarter')
 await stroke(p,[[l.m[4],l.m[5]],[l.m[4]+140+3,l.m[5]+93]]);[l]=await layers(p);near([l.m[4],l.m[5]],[540,540],1,'snaps to the middle')
 await p.fill('#look [aria-label=X]','100');await p.keyboard.press('Enter');[l]=await layers(p);near([l.m[4]-l.h/2],[100],1,'X is the left side of what you see');await E('flipx');await E('right90');[l]=await layers(p);near([Math.abs(l.m[0]),Math.abs(l.m[1])],[1,0],1e-6)
 const align=await p.evaluate(()=>{document.querySelector('#bar [aria-label^="Align left"]').click();return mockupApp.state.design.layers[0]});near([align.m[4]-align.w/2],[0],1e-6)
 // Arrow keys, copy and paste, select all, deselect, history.
 const x=(await layers(p))[0].m[4];await p.focus('#marks');await p.keyboard.press('Shift+ArrowRight');near([(await layers(p))[0].m[4]],[x+10],1e-6);await p.keyboard.press('Control+j');assert.equal((await layers(p)).length,2);await p.keyboard.press('Control+a');assert.equal(await p.evaluate(()=>mockupApp.state.pick.length),2);await p.keyboard.press('Control+x');assert.equal((await layers(p)).length,0,'cut');await p.keyboard.press('Control+v');await p.waitForFunction(()=>mockupApp.state.design.layers.length===2);await p.keyboard.press('Control+d');assert.equal(await p.evaluate(()=>mockupApp.state.pick.length),0)
 await p.click('#foot button:has-text("History")');const steps=await p.locator('.steps2 button').count();assert(steps>10);await p.click('.steps2 li:nth-last-child(2) button');assert.equal((await layers(p)).length,0,'back to the start');await p.click('.steps2 li:first-child button');assert.equal((await layers(p)).length,2,'and forward again');await p.keyboard.press('Escape')
 // The search over all actions.
 await p.keyboard.press('Control+k');await p.keyboard.type('merge');await p.keyboard.press('Escape');await p.keyboard.press('Control+a');await p.keyboard.press('Control+k');await p.keyboard.type('merge');await p.keyboard.press('Enter');await p.waitForFunction(()=>mockupApp.state.design.layers.length===1);assert.equal((await layers(p))[0].type,'paint')
 await p.context().close()
}
// Brush, eraser, type and shapes.
async function tools(){
 const p=await open();await start(p,'square');await p.keyboard.press('b')
 const tune=c=>p.evaluate(c=>{mockupApp.space.tune(c);if(c.ink)mockupApp.space.setInk(c.ink)},c),undo=()=>p.keyboard.press('Control+z');await tune({size:80,hardness:1,opacity:1,flow:1,smooth:0,ink:'#ff0000'})
 await stroke(p,[[200,300],[800,300]]);near(await pixel(p,500,300),[255,0,0,255],0);assert.equal((await pixel(p,500,345))[3],0,'the size is right');assert((await pixel(p,500,337))[3]>200);await undo();assert.equal((await layers(p)).length,0,'the layer and its first stroke are one step');await p.keyboard.press('Control+Shift+z');near(await pixel(p,500,300),[255,0,0,255],0,'redo')
 // A stroke never gets darker than its opacity, also where it crosses itself.
 await tune({opacity:.5,ink:'#0000ff'});await stroke(p,[[300,600],[700,600],[300,600],[500,500],[500,700]],6);const one=await pixel(p,400,600);near(one,[0,0,255,128],3);near(await pixel(p,500,600),one,2);assert.equal((await layers(p)).length,1,'it went on the same layer')
 await stroke(p,[[300,600],[700,600]]);assert((await pixel(p,400,600))[3]>180,'a second stroke adds to it')
 // The eraser, transparency lock and drawing past the edge.
 await p.keyboard.press('e');await tune({size:80,hardness:1,opacity:1,flow:1,smooth:0});await stroke(p,[[500,200],[500,400]]);assert.equal((await pixel(p,500,300))[3],0);near(await pixel(p,250,300),[255,0,0,255],0);await undo();near(await pixel(p,500,300),[255,0,0,255],0)
 await p.keyboard.press('b');await tune({opacity:1,ink:'#00ff00'});await p.evaluate(()=>mockupApp.space.alter({alphaLock:true}));await stroke(p,[[200,320],[800,320]]);near(await pixel(p,500,325),[0,255,0,255],0);assert.equal((await pixel(p,500,350))[3],0,'transparent parts stay transparent');await p.evaluate(()=>mockupApp.space.alter({alphaLock:false}))
 await stroke(p,[[900,900],[1200,900]]);const art=await p.evaluate(()=>{const a=mockupApp.state.design.layers[0].art;return mockupApp.sources.surface(a).edges});assert(art.x+art.w<=1080,'nothing is painted outside the artboard')
 // Paint on a layer that was turned and made smaller lands under the pointer.
 await p.evaluate(()=>{const {space,state}=mockupApp;space.commands.find(c=>c.id==='right90').run()});await stroke(p,[[540,980],[600,980]]);near(await pixel(p,570,980),[0,255,0,255],3,'under the pointer')
 for(const kind of ['soft','ink','spray','dry']){await p.keyboard.press('Control+Shift+n');await tune({kind,size:120,opacity:1,flow:1,hardness:.5});await stroke(p,[[200,150],[800,150]]);const e=await p.evaluate(()=>mockupApp.sources.surface(mockupApp.state.picked[0].art).edges);assert(e.w>400&&e.h>20&&e.h<160,kind+' '+JSON.stringify(e))}
 // Dry ink leaves streaks along the stroke, with room between them. The ring is round all the way.
 const across=await p.evaluate(()=>Array.from({length:120},(_,i)=>mockupApp.painter.pixel(mockupApp.state.design,500,90+i,new Set(mockupApp.state.pick))[3]));let streaks=0;for(let i=1;i<across.length;i++)if((across[i]>128)!==(across[i-1]>128))streaks++;assert(streaks>=6,'dry ink has streaks '+streaks)
 // Escape in the middle of a stroke leaves no trace.
 const n=(await layers(p)).length,past=await p.evaluate(()=>mockupApp.state.past.length);await p.evaluate(()=>mockupApp.state.choose([]));await p.mouse.move(...await spot(p,300,800));await p.mouse.down();await p.mouse.move(...await spot(p,500,800),{steps:4});await p.keyboard.press('Escape');await p.mouse.up();assert.deepEqual([(await layers(p)).length,await p.evaluate(()=>mockupApp.state.past.length)],[n,past])
 // Text: many lines, fonts, a path, editing again, and an empty text goes away.
 await p.evaluate(()=>mockupApp.space.commands.find(c=>c.id==='all').run());await p.keyboard.press('Delete');await p.keyboard.press('t');await p.mouse.click(...await spot(p,200,300));await p.waitForSelector('#words:not([hidden])');await p.keyboard.type('ONE');await p.keyboard.press('Enter');await p.keyboard.type('b v e');await p.keyboard.press('Escape');let [l]=await layers(p);assert.equal(l.text.value,'ONE\nb v e','shortcuts are letters while typing');assert.equal(await p.evaluate(()=>mockupApp.space.tool),'select')
 const ink=()=>p.evaluate(()=>{const b=mockupApp.space.desk.frame();return [b.w,b.h]}),was=await ink();await p.selectOption('#look select[aria-label=Font]','Anton');await p.waitForFunction(()=>mockupApp.state.design.layers[0].text.font==='Anton');assert.notDeepEqual(await ink(),was);await p.selectOption('#look select[aria-label=Path]','arc');await p.waitForFunction(()=>mockupApp.state.design.layers[0].text.shape==='arc')
 const at=await p.evaluate(()=>mockupApp.state.design.layers[0].m.slice(4));await p.mouse.dblclick(...await spot(p,...at));await p.waitForSelector('#words.plain:not([hidden])');await p.keyboard.press('Control+a');await p.keyboard.press('Delete');await p.keyboard.press('Escape');assert.equal((await layers(p)).length,0,'empty text is removed')
 // The letters you type sit exactly on the letters that are drawn.
 await p.evaluate(()=>mockupApp.space.keep({type:{}}));await p.keyboard.press('t');await p.mouse.click(...await spot(p,150,500));await p.waitForSelector('#words:not([hidden])');await p.keyboard.type('HILL');const over=await p.evaluate(()=>{const w=document.getElementById('words').getBoundingClientRect(),d=mockupApp.space.desk,f=d.frame(),c=d.matrix,r=d.marks.getBoundingClientRect();return [w.left-(r.left+(c[0]*(f.m[4]+f.x)+c[4])/d.d),w.width/(f.w*c[0]/d.d)]});assert(Math.abs(over[0])<4&&Math.abs(over[1]-1)<.12,over.join());await p.keyboard.press('Escape')
 // Every shape draws something, and the picker reads it back.
 await p.evaluate(()=>mockupApp.space.commands.find(c=>c.id==='all').run());await p.keyboard.press('Delete')
 for(const shape of await p.evaluate(()=>[...document.querySelectorAll('#nothing')].concat(['rect','ellipse','triangle','polygon','star','line','burst','ring','bolt','sigil']))){await p.evaluate(s=>{mockupApp.space.keep({shape:s});mockupApp.space.setInk('#123456')},shape);await p.keyboard.press('u');await stroke(p,[[300,300],[780,780]]);const [s]=await layers(p);assert.equal(s.shape,shape);assert(await p.evaluate(()=>{const c=mockupApp.painter.picture(mockupApp.state.design,270).getContext('2d').getImageData(0,0,270,270).data;let n=0;for(let i=3;i<c.length;i+=4)if(c[i]>128)n++;return n})>40,shape);await p.keyboard.press('Delete')}
 for(const turn of [0,.4,2,4]){await p.evaluate(()=>{mockupApp.space.make([{type:'shape',shape:'ring',w:800,h:800,fill:'#ffffff',m:[1,0,0,1,540,540]}])});assert.equal((await pixel(p,540+Math.cos(turn)*325,540+Math.sin(turn)*325))[3],0,'inside the ring');assert.equal((await pixel(p,540+Math.cos(turn)*370,540+Math.sin(turn)*370))[3],255,'on the ring');await p.keyboard.press('Delete')}
 // Words in a font that has not arrived yet are measured again once it is there.
 await p.evaluate(()=>mockupApp.space.make([{type:'text',text:{value:'WIDE',size:200,font:'Racing Sans One'},m:[1,0,0,1,540,540]}]));const first=await ink();await p.waitForFunction(w=>mockupApp.space.desk.frame().w!==w,first[0]);await p.keyboard.press('Delete')
 await p.evaluate(()=>{mockupApp.space.keep({shape:'rect'});mockupApp.space.setInk('#abcdef')});await p.keyboard.press('u');await p.mouse.click(...await spot(p,540,540));await p.evaluate(()=>mockupApp.space.setInk('#000000'));await p.keyboard.press('i');await p.mouse.click(...await spot(p,540,540));assert.equal(await p.evaluate(()=>mockupApp.space.ink),'#abcdef')
 // The eraser explains itself on a layer without paint and offers a way.
 await p.keyboard.press('e');await p.mouse.click(...await spot(p,540,540));await p.click('.toast button:has-text("Make it paintable")');await p.waitForFunction(()=>mockupApp.state.design.layers[0].type==='paint');await tune({size:60,hardness:1,opacity:1,flow:1});await stroke(p,[[500,540],[600,540]]);assert.equal((await pixel(p,550,540))[3],0);near(await pixel(p,550,620),[171,205,239,255],1)
 await p.context().close()
}
// Files, exports, older projects and links.
async function files(){
 for(const [from,to] of [['','' ],['/projects','/projects'],['/project/new?garment=hoodie&x=1','/project/new?garment=hoodie&x=1'],['?show=models','?show=models']]){const r=await fetch(url+'/tools/mockup-studio'+from,{redirect:'manual'});assert.deepEqual([r.status,r.headers.get('location')],[301,'/tools/design-studio'+to],from)}
 assert.equal((await fetch(url+'/tools/mockup-studios')).status,404);assert.match((await fetch(studio+'/project/new')).headers.get('x-robots-tag')||'',/noindex/)
 const p=await open({acceptDownloads:true});await p.goto(studio+'/project/new');await p.waitForFunction(()=>globalThis.mockupApp?.state);assert.equal(await p.evaluate(()=>mockupApp.space.on),'mockup','the old way in still opens the mockup')
 // A project from before, saved in the old format, opens as it was and can become an artboard.
 const old=await p.evaluate(async()=>{const c=document.createElement('canvas');c.width=600;c.height=300;const x=c.getContext('2d');x.fillStyle='#ff8800';x.beginPath();x.arc(300,150,100,0,7);x.fill();const blob=await new Promise(r=>c.toBlob(r)),a=await mockupApp.pictures.keep(blob),id=crypto.randomUUID(),l=crypto.randomUUID();mockupApp.state.edit('x',p=>{p.art[a]={name:'dot.png',type:'image/png',w:600,h:300,size:9,alpha:true};p.layers.push(mockupApp.cleanLayer({id:l,type:'art',art:a,panel:'front',x:1,y:2,w:20,h:10}))});await mockupApp.saver.save();return {id:mockupApp.state.project.id,l}});await saved(p)
 const kept=await p.evaluate(async id=>(await (await fetch('/api/mockups?id='+id)).json()).project,old.id);assert.equal(kept.v,1);assert.equal(kept.designs,undefined)
 await p.goto(url+'/tools/mockup-studio/project/'+old.id);await p.waitForFunction(()=>globalThis.mockupApp?.state.project.layers.length===1);assert.equal(p.url(),studio+'/project/'+old.id);assert.equal(await p.evaluate(()=>mockupApp.space.on),'mockup');await ready(p);await p.evaluate(id=>mockupApp.state.select([id]),old.l);await p.click('#right button:has-text("Draw on this artwork")')
 const made=await p.evaluate(()=>{const {design,project}=mockupApp.state,[l]=project.layers;return {size:[design.w,design.h],place:[l.type,l.x,l.y,l.w,l.h,l.id],past:mockupApp.state.past.length}});assert.deepEqual(made.size,[600,300]);assert.deepEqual(made.place,['design',1,2,20,10,old.l],'it stays in its place');await p.waitForFunction(()=>mockupApp.painter.pixel(mockupApp.state.design,300,150)[3]===255);near(await pixel(p,300,150),[255,136,0,255],1);await p.keyboard.press('Control+z');assert.equal(await p.evaluate(()=>mockupApp.state.project.layers[0].type),'art','one step back');await p.keyboard.press('Control+Shift+z')
 // SVG files are cleaned, and broken ones are refused in plain words.
 const pick=async(name,data,type)=>{const wait=p.waitForEvent('filechooser');await p.evaluate(()=>mockupApp.chooseFiles('design'));await (await wait).setFiles({name,mimeType:type,buffer:Buffer.from(data)})};await pick('a.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10" onload="globalThis.bad=1"><script>globalThis.bad=1</script><rect width="10" height="10" fill="#0f0"/></svg>','image/svg+xml');await p.waitForFunction(()=>mockupApp.state.design.layers.length===2);assert.equal(await p.evaluate(()=>globalThis.bad),undefined);await pick('no.png','hello','image/png');await p.waitForSelector('.toast.bad:has-text("no.png")')
 // A stroke, then the project as a file and back, and as a copy.
 await p.evaluate(()=>{const s=mockupApp.space;s.use('brush');s.tune({size:60,hardness:1,opacity:1,flow:1});s.setInk('#0000ff');mockupApp.state.choose([])});await stroke(p,[[60,40],[540,40]]);const down=p.waitForEvent('download');await p.evaluate(()=>mockupApp.download());const pack=readFileSync(await (await down).path()),inside=unzipSync(pack);assert.equal(Object.keys(inside).filter(k=>k.startsWith('art/')).length,3);const pic=async()=>p.evaluate(()=>{const c=mockupApp.painter.picture(mockupApp.state.design,300).getContext('2d').getImageData(0,0,300,150).data;let n=0;for(const v of c)n=(n*31+v)|0;return n}),print=await pic()
 const choose=p.waitForEvent('filechooser');await p.evaluate(()=>mockupApp.openFile());await (await choose).setFiles({name:'x.stakmockup',mimeType:'application/zip',buffer:pack});await p.waitForFunction(id=>globalThis.mockupApp?.state.design&&mockupApp.state.project.id!==id&&mockupApp.space.desk.w,old.id);await p.evaluate(()=>mockupApp.sources.all(mockupApp.state.project.designs));assert.equal(await pic(),print,'the opened file looks the same');await saved(p)
 const second=await p.evaluate(()=>mockupApp.state.project.id);await p.goto(studio+'/projects');await p.click('[data-id="'+second+'"] [data-act=copy]');await p.waitForFunction(()=>document.querySelectorAll('#mockupList article').length===3);const third=await p.evaluate(()=>document.querySelector('#mockupList article').dataset.id);await p.goto(studio+'/project/'+third);await p.waitForFunction(()=>globalThis.mockupApp?.state.design&&mockupApp.space.desk.w);await p.evaluate(()=>mockupApp.sources.all(mockupApp.state.project.designs));assert.equal(await pic(),print,'a copy looks the same')
 // Painted layers replace their own files on the server, and undo sends an older one again.
 const count=()=>readdirSync(temp+'/data/mockups/art').filter(f=>f.endsWith('.json')).length;await saved(p);const files0=count();for(let i=0;i<3;i++){await p.evaluate(()=>{mockupApp.space.use('brush');mockupApp.state.choose([mockupApp.state.design.layers.at(-1).id])});await stroke(p,[[100,100+i*50],[500,100+i*50]]);await p.keyboard.press('Control+s');await saved(p)}assert.equal(count(),files0,'three strokes leave one file');await p.keyboard.press('Control+z');await p.keyboard.press('Control+s');await saved(p);assert.equal(count(),files0)
 // The other formats, a smaller size and more artboards in one ZIP.
 await p.evaluate(()=>{mockupApp.space.commands.find(c=>c.id==='board').run()});await p.click('dialog [data-preset=portrait]');await p.click('dialog button:has-text("Make artboard")');await p.waitForFunction(()=>mockupApp.state.project.designs.length===2)
 const save=async(fn)=>{const w=p.waitForEvent('download');await fn();const d=await w;return {name:d.suggestedFilename(),data:readFileSync(await d.path())}},exporting=async act=>{await p.click('#top [data-export]');await act();return save(()=>p.click('dialog footer .primary'))}
 let f=await exporting(async()=>{await p.click('dialog button:has-text("50%")')});let i=await sharp(f.data).metadata();assert.deepEqual([i.width,i.height,Math.round(i.density)],[540,675,36]);f=await exporting(async()=>{await p.click('dialog button:has-text("Full size")');await p.click('dialog button:has-text("JPG")')});i=await sharp(f.data).metadata();assert.deepEqual([i.format,i.width,i.hasAlpha],['jpeg',1080,false]);near([...(await sharp(f.data).raw().toBuffer()).subarray(0,3)],[255,255,255],2)
 f=await exporting(async()=>{await p.click('dialog button:has-text("Transparent PNG")');await p.click('dialog .pick:has(input:not(:checked))')});assert.equal(Object.keys(unzipSync(f.data)).length,2)
 // Changing the size, keeping the layers or growing them.
 await p.evaluate(()=>{const {space}=mockupApp;space.make([{type:'shape',shape:'rect',fill:'#ffffff',w:100,h:100,m:[1,0,0,1,540,675]}]);space.commands.find(c=>c.id==='size').run()});await p.fill('dialog [aria-label=Width]','2160');await p.fill('dialog [aria-label=Height]','2700');await p.click('dialog button:has-text("Scale the layers too")');await p.click('dialog footer .primary');assert.deepEqual(await p.evaluate(()=>{const d=mockupApp.state.design,[l]=d.layers;return [d.w,d.h,l.w,l.m[4]]}),[2160,2700,200,1080]);await p.evaluate(()=>mockupApp.space.commands.find(c=>c.id==='size').run());await p.fill('dialog [aria-label=Width]','99999');assert(await p.isDisabled('dialog footer .primary'));assert.match(await p.innerText('dialog .note[data-level=low]'),/12,000/)
 await p.context().close()
}
// Every screen size, with a finger and with a mouse.
async function sizes(){
 for(const width of [320,375,390,430,768,1024,1440,1920]){
  const phone=width<=900,p=await open({viewport:{width,height:phone?width>500?1024:760:900},hasTouch:phone,isMobile:phone&&width<500});await start(p,'standard')
  for(const space of ['design','split','mockup']){
   await p.click('#space [data-space='+space+']');if(space!=='design')await ready(p);await p.waitForTimeout(150)
   const bad=await p.evaluate(()=>{const out=[];if(document.documentElement.scrollWidth>innerWidth)out.push('page is too wide');for(const e of document.querySelectorAll('#top button,#space button,#tools button,#rail button')){const r=e.getBoundingClientRect(),s=e.closest('#rail,#tools');if(r.width&&!s&&(r.right>innerWidth+1||r.left<-1))out.push((e.title||e.textContent)+' is outside');if(r.width&&!(e.textContent.trim()||e.getAttribute('aria-label')))out.push('no name')}const w=document.getElementById('work').getBoundingClientRect();if(w.height<200||w.width<200)out.push('no room '+w.width+'×'+w.height);const top=[...document.querySelectorAll('#top>*')].filter(e=>e.offsetWidth).map(e=>e.getBoundingClientRect()).sort((a,b)=>a.x-b.x);for(let i=1;i<top.length;i++)if(top[i].x<top[i-1].right-1)out.push('the top bar overlaps');return out});assert.deepEqual(bad,[],width+' '+space)
  }
  if(phone){
   await p.click('#space [data-space=split]');for(const s of ['create','modify','layers']){await p.tap('#tools [data-sheet='+s+']');await p.waitForTimeout(150);const r=await p.locator(s==='create'?'#create':'#side').boundingBox();assert(r&&r.height>100&&r.y+r.height<=(await p.evaluate(()=>innerHeight)),width+' '+s);if(s==='create')assert(await p.locator('#work').boundingBox().then(b=>b.height>150));await p.evaluate(()=>mockupApp.space.open(mockupApp.space.sheet))}
   if(width===390){
    // One finger paints, two fingers move the view and never leave paint behind.
    await p.click('#space [data-space=design]');await p.tap('#tools [data-sheet=create]');await p.tap('.makers button:has-text("Brush")');const cdp=await p.context().newCDPSession(p),touch=(type,...points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([x,y],id)=>({x,y,id}))}),A=await spot(p,900,1500),B=await spot(p,2400,1500);await p.waitForTimeout(200)
    await touch('touchStart',A);for(let i=1;i<=6;i++)await touch('touchMove',[A[0]+(B[0]-A[0])*i/6,A[1]]);await touch('touchEnd');await p.waitForFunction(()=>mockupApp.state.design.layers.length===1);assert((await pixel(p,1600,1500))[3]>200,'a finger paints')
    const k=await p.evaluate(()=>mockupApp.space.desk.view.k),past=await p.evaluate(()=>mockupApp.state.past.length);await touch('touchStart',A);await touch('touchMove',[A[0]+9,A[1]+9]);await touch('touchStart',[A[0]+9,A[1]+9],B);for(let i=1;i<=5;i++)await touch('touchMove',[A[0]+9-i*6,A[1]+9],[B[0]+i*8,B[1]]);await touch('touchEnd');assert(await p.evaluate(()=>mockupApp.space.desk.view.k)>k*1.2,'pinching zooms');assert.equal(await p.evaluate(()=>mockupApp.state.past.length),past,'and paints nothing')
   }
  }else if(width===1440){
   // The line between the halves moves and is remembered, and typing never triggers a tool.
   await p.click('#space [data-space=split]');const s=await p.locator('#splitter').boundingBox();await p.mouse.move(s.x+3,s.y+200);await p.mouse.down();await p.mouse.move(s.x-150,s.y+200,{steps:4});await p.mouse.up();const cut=await p.evaluate(()=>mockupApp.space.set.cut);await p.waitForTimeout(400);assert(cut<.5);await p.fill('#name','bevel');await p.focus('#name');await p.keyboard.type('bet');assert.equal(await p.evaluate(()=>mockupApp.space.tool),'select');await p.keyboard.press('Enter');await p.waitForFunction(()=>mockupApp.state.project.name.includes('bet'));await saved(p);await p.reload();await p.waitForFunction(()=>globalThis.mockupApp?.space.desk?.w);assert.equal(await p.evaluate(()=>mockupApp.space.set.cut),cut);assert.equal(await p.evaluate(()=>mockupApp.space.on),'split')
  }
  await p.context().close()
 }
}
const parts={whole,stack,tools,files,sizes},wanted=process.argv.slice(2).filter(x=>parts[x])
try{for(const [name,run] of Object.entries(parts))if(!wanted.length||wanted.includes(name)){const t=Date.now();await run();console.log('design '+name+' ok, '+Math.round((Date.now()-t)/1000)+' s')}assert.deepEqual(errors,[]);console.log('PASS Design Studio')}
finally{await b.close();server.kill()}
