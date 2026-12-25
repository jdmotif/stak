// Background removal on eighteen drawn pictures (design-fixtures.mjs) whose right answer is known, through the window a designer sees.
//   node design-cutout-qa.mjs [fixture …]     BROWSER_PATH and QA_PORT as in design-qa.mjs, SHOTS=folder keeps the results as pictures,
//   STUDIO=http://… measures a site that runs already, also an older one, REPORT=file.json writes the numbers.
import assert from 'node:assert/strict'
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {chromium} from 'playwright-core'
import sharp from 'sharp'
import {drawFixture,fixtures,score} from './design-fixtures.mjs'
import {finish,launchOptions,serveCopy} from './qa-kit.mjs'

const own=process.env.STUDIO?null:await serveCopy(process.env.QA_PORT||'3199'),url=process.env.STUDIO||own.url,browser=await chromium.launch({...launchOptions(),args:['--enable-precise-memory-info']}),shots=process.env.SHOTS,want=process.argv.slice(2),rows=[],errors=[];if(shots)mkdirSync(shots,{recursive:true})
// The least that has to be right: artwork kept, background gone, and how close the edge and all of the transparency come to the answer.
const floor={default:{kept:.999,removed:.999,edge:.9,alpha:.995},'worn-type':{kept:.98,removed:.97,edge:.86,alpha:.985},halftone:{kept:.98,removed:.97,edge:.85,alpha:.97},garment:{kept:.99,removed:.99,edge:.7,alpha:.985},person:{kept:.98,removed:.99,edge:.6,alpha:.98},product:{kept:.985,removed:.985,edge:.6,alpha:.98},tiny:{kept:.99,removed:.99,edge:.85,alpha:.985},gradient:{kept:.99,removed:.99,edge:.88,alpha:.99},'white-on-white':{kept:.999,removed:.99,edge:.88,alpha:.99}}
const raw=async b=>(await sharp(b).ensureAlpha().raw().toBuffer({resolveWithObject:true}))
let code=0
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});page.setDefaultTimeout(90000);page.on('pageerror',e=>errors.push(e.stack));await page.goto(url+'/tools/design-studio/project/new?start');await page.click('dialog.start [data-preset=square]');await page.click('dialog[open] footer .primary');await page.waitForFunction(()=>mockupApp.space.desk.w&&mockupApp.state.design)
 for(const f of fixtures.filter(f=>!want.length||want.includes(f.id))){
  const made=await page.evaluate(drawFixture,f.id),bytes=k=>Buffer.from(made[k].split(',')[1],'base64');await page.evaluate(n=>{const s=mockupApp.state;s.edit('Next picture',q=>{const d=q.designs.find(x=>x.id===s.ui.design);d.layers=[];d.w=d.h=n});s.choose([])},made.w)
  const pick=page.waitForEvent('filechooser');await page.evaluate(()=>mockupApp.chooseFiles('design'));await (await pick).setFiles({name:f.id+'.png',mimeType:'image/png',buffer:bytes('png')});await page.waitForFunction(()=>mockupApp.state.design.layers.length===1&&mockupApp.state.pick.length===1);await page.evaluate(n=>mockupApp.state.edit('One to one',q=>{q.designs.find(d=>d.id===mockupApp.state.ui.design).layers[0].m=[1,0,0,1,n/2,n/2]}),made.w);await page.waitForTimeout(120)
  const began=Date.now();await page.evaluate(()=>mockupApp.space.find('cutout').run());await page.waitForFunction(()=>{const b=document.querySelector('dialog.cutDialog footer .primary');return b&&!b.disabled&&!document.querySelector('.cutStage[data-busy]')&&document.querySelector('.cutSays').textContent});const ms=Date.now()-began,says=await page.innerText('.cutSays')
  await page.waitForFunction(()=>!document.querySelector('.others [data-result]:disabled'),null,{timeout:90000}).catch(()=>{});const names=await page.locator('.others button span').allInnerTexts(),out=async()=>{const save=page.waitForEvent('download');await page.click('dialog.cutDialog footer button:has-text("Other ways")');await page.click('.menu button:has-text("Export transparent PNG")');const file=readFileSync(await (await save).path());await page.waitForFunction(()=>!document.querySelector('.cutStage[data-busy]'));return file}
  const truth=(await raw(bytes('truth'))).data,first=await out(),got=await raw(first),r=score(got.data,truth,made.w,made.h),memory=await page.evaluate(()=>Math.round((performance.memory?.totalJSHeapSize||0)/1e6)),row={id:f.id,name:f.name,ms,memory,says,results:names,...r};rows.push(row);if(shots){writeFileSync(shots+'/'+f.id+'.png',first);await page.screenshot({path:shots+'/'+f.id+'-window.png'})}
  if(own){
   const least={...floor.default,...floor[f.id]},bad=Object.entries(least).filter(([k,v])=>r[k]<v);row.bad=bad.map(([k,v])=>k+' '+r[k]+' instead of '+v);const kind=await page.locator('[aria-label="Kind of artwork"] [aria-pressed=true]').innerText().catch(()=>'');row.kind=kind;if(f.kind!=='clear'&&f.id!=='touching'&&kind.toLowerCase()!==f.kind)row.bad.push('read as '+kind)
   // Another result really is another result, and choosing it does not have to be worked out again.
   if(f.id==='bolt-badge'){assert.deepEqual(names,['Recommended','Remove all white'],'choices '+names);const t=Date.now();await page.click('[data-result=all]');await page.waitForFunction(()=>!document.querySelector('dialog.cutDialog footer .primary').disabled);assert(Date.now()-t<900,'choosing is quick');const all=await raw(await out()),mid=(450*900+450)*4+3;assert.equal(all.data[mid],0,'the bolt goes when asked to');assert.equal(got.data[mid],255,'and stays by itself')}
  }
  console.log(f.id.padEnd(15),String(ms).padStart(6)+' ms','kept',r.kept,'removed',r.removed,'edge',r.edge,'alpha',r.alpha,'color',r.color,'|',row.kind||'','|',names.join(', '),row.bad?.length?'  BAD '+row.bad.join(', '):'');await page.click('dialog.cutDialog footer button:has-text("Cancel")').catch(()=>page.keyboard.press('Escape'));await page.waitForSelector('dialog',{state:'detached'})
 }
 if(process.env.REPORT)writeFileSync(process.env.REPORT,JSON.stringify(rows,null,1));assert.deepEqual(errors,[]);if(own)assert.deepEqual(rows.filter(r=>r.bad.length).map(r=>r.id+': '+r.bad.join(', ')),[]);console.log('PASS background removal')
}catch(e){console.error(e,errors);code=1}
if(!await finish({browser,servers:own?[own.server]:[],folders:own?[own.folder]:[]}))code=1
process.exit(code)
