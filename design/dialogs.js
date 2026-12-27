import {addGarment} from '../mockup/range.js'
import {accept,acceptMore} from '../mockup/art.js'
import {models} from '../mockup/models.js'
import {smartPrep} from './prep.js'
// The windows of the drawing table: start, new artboard, size, export, history and the search over all actions.
import {designCards,openDesign,openLibrary} from './library.js'
import {limits} from '../mockup-core.mjs'
import {artOf,cmOf,fromPixels,presets,sizeProblem,toPixels} from '../design-core.mjs'
import {zipSync} from 'fflate'
import {canvasOf} from '../mockup/noise.js'
import {kinds,save,slug,Stopped,toBlob} from '../mockup/export.js'
import {garments,blankIds,blanksFor} from '../mockup/garments.js'
import {templates} from '../mockup/templates.js'
import {allProjects} from '../mockup/storage.js'
import {ask,button,choice,dialog,h,icon,note,section,select,slider,toggle,tool} from '../mockup/ui.js'
import {keyName,pressed,rekey} from './commands.js'
import {printCheck} from './check.js'
import {produce} from './produce.js'
import {separation} from './separate.js'
import {makeWays} from './ways.js'
import * as E from './edit.js'
import {fontsOf} from './painter.js'
import {rgbOf} from './adjust.js'
import {inkSwapper} from '../mockup/inks.js'
import {drawAway} from './away.js'
import {drawFile} from './filed.js'
import {askText} from './sides.js'
import {noteList} from './bring.js'
import {psdNotes,toPsd} from './psd.js'
import {toPDF,toSVG,vectorNotes} from './vector-out.js'

const HOME='/tools/design-studio',units=[['px','Pixels'],['in','Inches'],['cm','Centimeters'],['mm','Millimeters']]
const megabytes=(w,t)=>Math.round(w*t*4/1e6)
// Width, height and PPI with a unit. Nothing is made until the numbers are possible.
export function sizeFields(o,onChange){
 const f=(name,get,set)=>{const i=h('input',{type:'text',inputmode:'decimal','aria-label':name}),paint=()=>{if(document.activeElement!==i)i.value=String(+get().toFixed(o.unit==='px'||name==='PPI'?0:3))};i.oninput=()=>{const v=parseFloat(i.value.replace(',','.'));set(Number.isFinite(v)?v:0);all()};i.onblur=paint;return {node:h('label.number',{},h('span',{},name),i,name!=='PPI'&&(u[name]=h('i'))),paint}}
 const u={},w=f('Width',()=>fromPixels(o.w,o.unit,o.ppi),v=>{o.w=toPixels(v,o.unit,o.ppi)}),t=f('Height',()=>fromPixels(o.h,o.unit,o.ppi),v=>{o.h=toPixels(v,o.unit,o.ppi)})
 const p=f('PPI',()=>o.ppi,v=>{const n=Math.min(1200,Math.max(0,v));if(o.unit!=='px'&&n>=30&&o.ppi){o.w=Math.round(o.w*n/o.ppi);o.h=Math.round(o.h*n/o.ppi)}if(n>=30)o.ppi=n;o.badPPI=n<30})
 const unit=h('select',{'aria-label':'Unit'},units.map(([v,n])=>h('option',{value:v},n)));unit.value=o.unit;unit.onchange=()=>{o.unit=unit.value;all()}
 const swap=tool('swap','Swap width and height',()=>{[o.w,o.h]=[o.h,o.w];all()}),info=h('p.note',{role:'status'}),problem=()=>o.badPPI?'The PPI has to be between 30 and 1200.':sizeProblem(o.w,o.h)
 const all=()=>{for(const x of [w,t,p])x.paint();u.Width.textContent=u.Height.textContent=o.unit;const bad=problem();info.dataset.level=bad?'low':'';info.textContent=bad||o.w+' × '+o.h+' px, '+(o.w/o.ppi).toFixed(1)+' × '+(o.h/o.ppi).toFixed(1)+' in or '+cmOf(o.w,o.ppi).toFixed(1)+' × '+cmOf(o.h,o.ppi).toFixed(1)+' cm in print. About '+megabytes(o.w,o.h)+' MB of memory for each full layer.';onChange?.(!bad)}
 return {node:h('div',{},h('div.numbers.four',{},w.node,swap,t.node,p.node,h('label.field.unit',{},h('span',{},'Unit'),unit)),info),paint:all,problem}
}
// Illustrate the print position separately from the canvas aspect ratio.
function printSpot(p){
 const box={standard:[14,14,12,15],oversized:[11,10,18,22],chest:[23,13,5,5],hoodie:[14,14,12,10],sleeve:[32,10,4,8],neck:[17,9,6,4]}[p.id]
 if(!box)return h('i',{style:{'--r':p.w/p.h}})
 const [x,y,w,height]=box
 const collar=p.id==='hoodie'?'M12 5Q20 -3 28 5L20 12ZM13 26H27L29 32H11Z':p.id==='oversized'?'M14 5Q20 7 26 5':'M14 5Q20 13 26 5'
 return h('span.printSpot',{'aria-hidden':'true',html:'<svg viewBox="0 0 40 40"><path d="M14 5H26L37 9L39 19L31 21V36H9V21L1 19L3 9Z '+collar+'"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+height+'"/></svg>'})
}
function boardForm(app,{ready}={}){
 const first=presets[1],o={name:'',w:first.w,h:first.h,ppi:first.ppi,unit:'px',background:null,garment:!app.state.project.layers.length&&!app.state.project.designs&&blankIds.includes(app.space.set.garment)?app.space.set.garment:app.state.project.garment,place:first.place,preset:first.id},s=app.state,open=s.project.designs?.length||0
 const cards=h('div.presets',{role:'group','aria-label':'Size'},presets.map(p=>h('button',{type:'button','data-preset':p.id,onclick:()=>{o.preset=p.id;Object.assign(o,{w:p.w,h:p.h,ppi:p.ppi,badPPI:false,place:p.place||''});if(p.garment&&!s.project.layers.length)o.garment=p.garment;paint()}},printSpot(p),h('b',{},p.name),h('small',{},p.w+' × '+p.h),h('small',{},p.use))))
 const size=sizeFields(o,ok=>{for(const b of cards.children){const p=presets.find(x=>x.id===b.dataset.preset);b.setAttribute('aria-pressed',String(p.w===o.w&&p.h===o.h&&p.ppi===o.ppi&&p.id===o.preset))}ready?.(ok)})
 const ground=choice('Background',[['','Transparent'],['#ffffff','White'],['#1b1b1d','Black']],{get:()=>o.background||'',set:v=>{o.background=v||null;mark()}}),mark=()=>[...ground.children].forEach((b,i)=>b.setAttribute('aria-pressed',String([null,'#ffffff','#1b1b1d'][i]===o.background)))
 const cloth=h('select',{'aria-label':'Garment'},blanksFor(o.garment).map(g=>h('option',{value:g.id},g.name))),spot=h('select',{'aria-label':'Place on the garment'}),spots=()=>{const {places}=garments[o.garment];spot.replaceChildren(h('option',{value:''},'Not on the garment yet'),...places.map(p=>h('option',{value:p.id},p.name)));spot.value=(places.find(p=>p.id===o.place)||places.find(p=>p.panel===o.place)||places.find(p=>o.place&&p.id.includes(o.place)))?.id||(o.place?places[0].id:'')}
 cloth.onchange=()=>{o.garment=cloth.value;spots()};spot.onchange=()=>{o.place=spot.value}
 const paint=()=>{cloth.value=o.garment;spots();size.paint();mark()};paint()
 const node=h('div.boardForm',{},section('Size',cards,size.node,note('These are starting sizes, not rules. Ask your printer which size and file they want.')),h('div.duo',{},section('Background',ground),section('Show it on',h('div.pair',{},h('label.field.flat',{},cloth),h('label.field.flat',{},spot)))))
 return {node,options:o,make(more={}){
  if(size.problem())return null
  const p=presets.find(x=>x.id===o.preset&&x.w===o.w&&x.h===o.h),place=spot.value;if(o.garment!==s.project.garment)app.garment(o.garment,true)
  return E.newDesign(app,{name:p?.name||'Artboard',w:o.w,h:o.h,ppi:o.ppi,background:o.background,place,...more})
 }}
}
export function newBoard(app){
 const go=button('Make artboard',()=>{if(form.make()){d.close();app.space.go(app.space.on==='mockup'?'design':app.space.on);app.space.desk.reset()}},{cls:'primary'}),form=boardForm(app,{ready:ok=>{go.disabled=!ok}}),d=dialog('New artboard',form.node,{cls:'wide',actions:[button('Cancel',()=>d.close(),{cls:'outline'}),go]})
}
// The first window. Every way to begin leads to the same editor.
// The first few designs, and a way to all of them.
const designRow=(app,close)=>{const list=designCards(t=>{close();openDesign(app,t)}).slice(0,7);return section('Designs to start from',h('div.cards.many',{},list),button('All designs',()=>{close();openLibrary(app)},{name:'templates',cls:'outline'}))}
export function start(app,{files,linked=false}={}){
 const {state}=app,used=()=>!app.fresh||state.project.layers.length||state.project.designs,go=button('Start designing',()=>begin(),{cls:'primary'}),form=boardForm(app,{ready:ok=>{go.disabled=!ok}})
 const begin=async()=>{if(!form.make())return;d.close();app.space.go('design');app.space.desk.reset();if(files){await app.space.import(files)}}
 const title=h('h3.big',{},files?'Make an artboard for it':'Choose a print area')
 const card=(id,name,text,pics,run)=>h('button.way',{type:'button','data-job':id,onclick:run},
  h('span.jobArt',{},pics.map(src=>h('img',{src:'/'+src+'.webp',alt:''}))),h('b',{},name),h('small',{},text))
 const upload=prep=>{
  const picker=h('input',{type:'file',accept:prep?accept:acceptMore})
  picker.onchange=async()=>{
   if(!picker.files.length)return
   const before=state.design?.id
   d.close()
   await app.files([...picker.files],'board')
   if(!state.design||state.design.id===before)return
   if(prep)await smartPrep(app)
   else if(state.design.layers.length===1)state.choose([state.design.layers[0].id])
  }
  picker.click()
 }
 const collection=()=>{
  if(used())return app.leave(null,HOME+'/project/new?start&collection')
  if(state.project.garment!=='tee')app.garment('tee',true)
  if(!E.newDesign(app,{name:'Collection graphic',w:3600,h:4500,place:'full-front'}))return
  addGarment(state,'hoodie')
  d.close();app.space.go('split');app.space.desk.reset()
  app.tell('Your T-shirt and hoodie share one front graphic. Edit the artwork to update both.')
 }
 const jobs=h('div.studioJobs',{},
  card('create','Create a graphic','Choose a print area below',['mockup-art-street'],()=>{
   const selected=form.node.querySelector('.presets [aria-pressed=true]')||form.node.querySelector('.presets button')
   selected.focus({preventScroll:true});title.scrollIntoView({block:'start'})
  }),
  card('edit','Upload artwork','Edit at its original size',['mockup-art-doberman'],()=>upload(false)),
  card('prep','Prepare for print','Upload a graphic for guided print prep',['mockup-art-butterfly'],()=>upload(true)),
  card('model','Try a model','See your design on a person',['mockup-model-towers-small'],()=>{
   d.close();app.space.go('mockup');app.open('models');app.onModel(models.find(m=>m.garment===state.project.garment)||models[0])
  }),
  card('collection','Build a collection','Link a tee and a hoodie',['mockup-tee','mockup-hoodie'],collection))
 const shortcuts=h('div.startLinks',{},
  button('Garment mockup',()=>{d.close();app.space.go('mockup');if(used())app.leave(null,HOME+'/project/new')},{name:'garments'}),
  button('Open a file',()=>app.openFile(),{name:'download'}),
  button('My projects',()=>app.leave(null,HOME+'/projects'),{name:'templates'}))
 const recents=h('div.recents',{hidden:true}),d=dialog(files?'Where should it go?':'Start a project',h('div',{},!files&&jobs,!files&&shortcuts,
  title,form.node,!files&&recents,!files&&designRow(app,()=>d.close()),!files&&section('Mockup templates',h('div.cards.many',{},templates.map(t=>h('button.card',{type:'button',onclick:()=>{d.close();app.space.go('mockup');app.template(t.id)}},h('img',{src:'/mockup-template-'+t.id+'.webp',alt:'',loading:'lazy',width:'320',height:'320'}),h('b',{},t.name)))))),{cls:'wide start',actions:[note('Your work is private. Nothing is shared until you publish it.'),button('Cancel',()=>d.close(),{cls:'outline'}),go]})
 if(linked&&!used())return collection()
 if(!files)allProjects().then(({items:all})=>{const items=all.filter(p=>!p.shelf?.deleted&&!p.shelf?.archived);if(!items.length)return;recents.hidden=false;recents.append(section('Recent projects',h('div.cards.many',{},items.slice(0,6).map(p=>h('button.card',{type:'button',onclick:()=>app.leave(null,HOME+'/project/'+p.id)},h('img',{src:p.thumb||'/mockup-'+p.garment+'.webp',alt:'',width:'320',height:'320'}),h('b',{},p.name))))))}).catch(()=>{})
}
export function boardMenu(app){
 const s=app.state,b=s.design,all=s.project.designs,i=all.indexOf(b),run=fn=>()=>{d.close();fn()}
 const shift=by=>run(()=>s.edit('Move artboard',p=>{const [x]=p.designs.splice(i,1);p.designs.splice(i+by,0,x)}))
 const d=dialog(b.name,h('div.options',{},button('Change size',run(()=>app.space.find('size').run()),{name:'ratio'}),button('Duplicate',run(()=>E.copyDesign(app)),{name:'copy'}),button(b.part?'Show as an ordinary artboard':'Mark as reusable',run(()=>E.edit(app,'Reusable',q=>{if(q.part)delete q.part;else q.part=true})),{name:'reuse'}),button('Export this artwork',run(()=>exportArt(app)),{name:'download'}),i>0&&button('Move left',shift(-1),{name:'left1'}),i<all.length-1&&button('Move right',shift(1),{name:'right1'}),
  button('Delete',run(async()=>{const on=s.project.layers.filter(l=>l.design===b.id).length;if(await ask('Delete “'+b.name+'”?',(on?'It also goes off the garment. ':'')+'You can bring it back with Undo until you close this tab.',{yes:'Delete',danger:true}))E.dropDesign(app,b.id)}),{name:'trash'})),{cls:'small'})
}
export function history(app){
 const s=app.state,list=h('ol.steps2'),shots=h('ul.where'),go=fn=>{app.space.desk.stop();fn();paint()},time=t=>new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}),paint=()=>{
  // Newest on top. Each row is the project after that change.
  const rows=[...s.future.map((x,i)=>[x.name,s.future.length-i,true]),[s.past.at(-1)?.name||'Opened',0,false],...s.past.map((x,i)=>[i?s.past[i-1].name:'Opened',i-s.past.length,false]).reverse()]
  list.replaceChildren(...rows.map(([n,by,ahead])=>h('li',{},h('button',{type:'button','aria-current':by?null:'step','data-ahead':ahead||null,onclick:()=>{if(by)go(()=>s.jump(by))}},n))))
  shots.replaceChildren(...s.snaps.map(x=>h('li',{},h('button',{type:'button',onclick:()=>go(()=>s.recall(x.id))},h('b',{},x.name),h('small',{},time(x.at))),x.id!=='start'&&tool('trash','Delete “'+x.name+'”',()=>{s.snaps=s.snaps.filter(y=>y!==x);paint()}))))
 };paint();const d=dialog('History',h('div',{},section('Snapshots',shots,h('div.pair',{},button('Take a snapshot',async()=>{const n=await askText('Take a snapshot','Name','Version '+(s.snaps.length));if(n){s.snap(n);paint()}},{name:'camera',cls:'outline'}),button('Before and after',()=>{d.close();compare(app)},{cls:'outline',disabled:!s.past.length}))),section('Steps',list),note('Click a step to go back to it. Going to a snapshot is a step too, so you can undo it. Closing this tab clears the history, not your work.')),{cls:'small'})
}
// The artboard as it was and as it is, with a line to pull across.
export async function compare(app,id=''){
 const s=app.state,now=s.design;if(!now)return;const from=id||s.snaps[0]?.id,box=h('div.beforeAfter'),old=h('canvas'),fresh=h('canvas'),line=h('input',{type:'range',min:'0',max:'100',value:'50','aria-label':'Before and after'}),info=h('p.note',{role:'status'}),pick=h('select',{'aria-label':'Compare with'},[...s.snaps.map(x=>[x.id,x.name]),['last','Before the last step']].map(([v,t])=>h('option',{value:v},t)))
 pick.value=from||'last';box.append(fresh,old,line,h('b',{},'Before'),h('b',{},'After'));line.oninput=()=>box.style.setProperty('--at',line.value+'%')
 const project=()=>pick.value==='last'?s.past.at(-1)?.project:s.snaps.find(x=>x.id===pick.value)?.project
 const paint=async()=>{const k=Math.min(1,900/now.w,900/now.h);for(const [c,p] of [[fresh,s.project],[old,project()]]){const d=p?.designs?.find(x=>x.id===now.id);c.width=Math.round(now.w*k);c.height=Math.round(now.h*k);if(!d)continue;await app.sources.all([d]);const keep=s.project;s.project={...keep,designs:p.designs,art:{...keep.art,...p.art}};try{app.painter.draw(c.getContext('2d'),d,[k,0,0,k,0,0])}finally{s.project=keep}}info.textContent=project()?.designs?.some(x=>x.id===now.id)?'':'This artboard did not exist then.'}
 pick.onchange=paint;dialog('Before and after',h('div',{},h('label.field',{},h('span',{},'Compare with'),pick),box,info),{cls:'wide'});await paint()
}
// Every action can get a shortcut of its own.
export function keysOf(app){
 const {space}=app,list=space.commands,rows=h('ul.keyList'),find=h('input',{type:'search',placeholder:'Find an action','aria-label':'Find an action'}),taken=['mod+w','mod+t','mod+n','mod+r','mod+l','f5','tab','escape',' ','enter'],keep=keys=>{space.keep({keys});rekey(list,keys);paint()}
 const listen=(c,b)=>{b.textContent='Press keys';b.dataset.on='';const end=()=>{removeEventListener('keydown',on,true);removeEventListener('pointerdown',end,true);paint()},on=e=>{e.preventDefault();e.stopPropagation();if(['Shift','Control','Alt','Meta'].includes(e.key))return;if(e.key==='Escape')return end();const k=pressed(e);if(taken.includes(k)||e.metaKey&&k==='mod+q')return app.tell('The browser or the studio needs '+keyName(k)+' for itself.',true);const other=list.find(x=>x!==c&&x.keys.includes(k)&&x.name!==c.name),keys={...space.set.keys,[c.id]:[k]};if(other){keys[other.id]=other.keys.filter(x=>x!==k);app.tell(keyName(k)+' was used for “'+other.name+'”. That action has no such shortcut now.')}removeEventListener('keydown',on,true);removeEventListener('pointerdown',end,true);keep(keys)};addEventListener('keydown',on,true);setTimeout(()=>addEventListener('pointerdown',end,true))}
 const paint=()=>{const w=find.value.toLowerCase();rows.replaceChildren(...list.filter(c=>c.name.toLowerCase().includes(w)).map(c=>h('li',{},h('span',{},c.name),h('button.outline',{type:'button','aria-label':'Shortcut for '+c.name,onclick:e=>listen(c,e.currentTarget)},c.keys.map(keyName).join(', ')||'None'),c.keys.length>0&&tool('close','Take the shortcut off '+c.name,()=>keep({...space.set.keys,[c.id]:[]})))))}
 find.oninput=paint;paint();const d=dialog('Change shortcuts',h('div',{},note('Click a shortcut, then press the new keys. They are kept in this browser.'),find,rows),{cls:'wide slim',actions:[button('Back to the standard set',()=>keep({}),{cls:'outline'}),button('Done',()=>d.close(),{cls:'primary'})]})
}
// ----- Artwork files
export const artKinds={png:['Transparent PNG','png'],solid:['PNG with background','png'],jpg:['JPG','jpg'],webp:['WebP','webp'],svg:['SVG','svg'],pdf:['PDF','pdf'],psd:['PSD with layers','psd']}
const whole=['svg','pdf','psd']
// Large files are drawn by a worker where the browser can do that, the others here.
export const artFile=async(app,d,o={},here=false)=>{const f=here?null:await drawAway(app,d,o);if(app.queue)app.queue.by=f?'worker':'page';return f||drawFile(app,d,o)}
export async function layered(app,x,{kind,signal,step}){
 const more={step,stopped:()=>signal.aborted};if(kind==='svg')return {name:slug(x.name)+'.svg',blob:await toSVG(app,x,more)}
 await Promise.all([app.sources.all([x]),fontsOf([x])]);const {writePsdUint8Array}=await import('/design-formats.js');return {name:slug(x.name)+'.psd',blob:new Blob([writePsdUint8Array(await toPsd(app,x,more),{noBackground:true})],{type:'image/vnd.adobe.photoshop'})}
}
export {makeWays,printCheck,produce,separation}
export function exportArt(app){
 const s=app.state,all=s.project.designs||[];if(!all.length)return app.exportMockup()
 const o=app.artSet||={kind:'png',scale:1,ground:'#ffffff',quality:.92},chosen=new Set([s.design.id]),info=h('p.note',{role:'status'}),bar=h('progress',{max:'1',value:'0',hidden:true}),stop=new AbortController(),go=button('Export',()=>run(),{cls:'primary'})
 const row=(label,list,k,after)=>{const c=choice(label,list,{get:()=>o[k],set:v=>{o[k]=v;[...c.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(list[i][0]===v)));paint()}});return c}
 const told=h('div'),row2=section('Size',row('Size',[[.25,'25%'],[.5,'50%'],[1,'Full size']],'scale')),quality=slider('Quality',{get:()=>o.quality,set:v=>{o.quality=v},min:.5}),ground=h('label.field.flat',{},h('span',{},'Background color'),h('input',{type:'color',value:o.ground,oninput:e=>{o.ground=e.target.value}}))
 const paint=()=>{const list=all.filter(d=>chosen.has(d.id));go.disabled=!list.length;quality.hidden=!['jpg','webp'].includes(o.kind);row2.hidden=whole.includes(o.kind);const notes=o.kind==='psd'?list.flatMap(psdNotes):whole.includes(o.kind)?list.flatMap(x=>vectorNotes(x,o.kind==='pdf')):[];told.replaceChildren(...(notes.length?[noteList(notes.filter((n,i)=>notes.findIndex(m=>m.title===n.title&&m.text===n.text)===i).slice(0,8))]:[]));ground.hidden=!['solid','jpg'].includes(o.kind)||list.every(d=>d.background);info.textContent=!list.length?'Choose at least one artboard.':list.map(d=>o.kind==='pdf'||o.kind==='svg'?cmOf(d.w,d.ppi).toFixed(1)+' × '+cmOf(d.h,d.ppi).toFixed(1)+' cm':Math.round(d.w*(o.kind==='psd'?1:o.scale))+' × '+Math.round(d.h*(o.kind==='psd'?1:o.scale))+' px'+(['png','solid'].includes(o.kind)?', '+Math.round(d.ppi*o.scale)+' PPI':'')).filter((v,i,a)=>a.indexOf(v)===i).join('; ')+(list.length>1?o.kind==='pdf'?', one page each':', in one ZIP file':'')+'. No watermark.'+(o.kind==='png'&&list.some(d=>d.background)?' An artboard here has a background color, so that is not transparent.':'')}
 const d=dialog('Export artwork',h('div.exporter',{},all.length>1&&section('Artboards',h('div.picks',{},all.map(x=>h('label.pick',{},h('input',{type:'checkbox',checked:chosen.has(x.id),onchange:e=>{e.target.checked?chosen.add(x.id):chosen.delete(x.id);paint()}}),h('span',{},x.name))))),section('Format',row('Format',Object.entries(artKinds).map(([k,[n]])=>[k,n]),'kind'),ground,quality),told,row2,note('Only the artwork is saved, without the garment. Colors are sRGB. If your printer asks for CMYK, they convert the file.'),bar),{cls:'wide slim',onclose:()=>stop.abort(),actions:[info,button('Files for a printer',()=>{d.close();produce(app)},{cls:'link'}),button('Mockup pictures instead',()=>{d.close();app.exportMockup()},{cls:'link'}),go]});paint()
 const run=()=>{
  const ids=[...chosen],set={...o},one=all.find(x=>x.id===ids[0]);stop.abort();d.close()
  app.queue.add({name:ids.length>1?s.project.name+', '+ids.length+' artboards':one.name,what:artKinds[set.kind][0]+(ids.length>1?'':', '+Math.round(one.w*(whole.includes(set.kind)?1:set.scale))+' × '+Math.round(one.h*(whole.includes(set.kind)?1:set.scale))+' px'),run:async({app,signal,step,say})=>{
   const p=app.state.project,list=p.designs.filter(x=>ids.includes(x.id)),files=[],used=new Set()
   if(set.kind==='pdf'){say('Making the PDF');return {name:slug(list.length>1?p.name:list[0].name)+'.pdf',blob:await toPDF(app,list,{title:list.length>1?p.name:list[0].name,step,stopped:()=>signal.aborted})}}
   for(const [i,x] of list.entries()){say('Drawing “'+x.name+'”');const f=await (whole.includes(set.kind)?layered:artFile)(app,x,{...set,signal,step:v=>step((i+v)/list.length)});let [base,end]=f.name.split(/\.(?=\w+$)/),n=base,k=2;while(used.has(n))n=base+'-'+k++;used.add(n);files.push({name:n+'.'+end,blob:f.blob})}
   if(files.length===1)return files[0];const pack={};for(const f of files)pack[f.name]=new Uint8Array(await f.blob.arrayBuffer());return {name:slug(p.name)+'-artwork.zip',blob:new Blob([zipSync(pack,{level:0})],{type:'application/zip'}),count:files.length}
  }})
 }
}
