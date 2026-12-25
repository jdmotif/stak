// The windows of the drawing table: start, new artboard, size, export, history and the search over all actions.
import {limits} from '../mockup-core.mjs'
import {artOf,cmOf,fromPixels,presets,sizeProblem,toPixels} from '../design-core.mjs'
import {zipSync} from 'fflate'
import {canvasOf} from '../mockup/noise.js'
import {kinds,save,slug,Stopped,toBlob} from '../mockup/export.js'
import {garments} from '../mockup/garments.js'
import {templates} from '../mockup/templates.js'
import {allProjects} from '../mockup/storage.js'
import {ask,button,choice,dialog,h,icon,note,section,select,slider,toggle,tool} from '../mockup/ui.js'
import {keyName} from './commands.js'
import * as E from './edit.js'
import {fontsOf} from './painter.js'
import {writePNG} from './png.js'

const HOME='/tools/design-studio',units=[['px','Pixels'],['in','Inches'],['cm','Centimeters'],['mm','Millimeters']]
const megabytes=(w,t)=>Math.round(w*t*4/1e6)
// Width, height and PPI with a unit. Nothing is made until the numbers are possible.
function sizeFields(o,onChange){
 const f=(name,get,set)=>{const i=h('input',{type:'text',inputmode:'decimal','aria-label':name}),paint=()=>{if(document.activeElement!==i)i.value=String(+get().toFixed(o.unit==='px'||name==='PPI'?0:3))};i.oninput=()=>{const v=parseFloat(i.value.replace(',','.'));set(Number.isFinite(v)?v:0);all()};i.onblur=paint;return {node:h('label.number',{},h('span',{},name),i,name!=='PPI'&&(u[name]=h('i'))),paint}}
 const u={},w=f('Width',()=>fromPixels(o.w,o.unit,o.ppi),v=>{o.w=toPixels(v,o.unit,o.ppi)}),t=f('Height',()=>fromPixels(o.h,o.unit,o.ppi),v=>{o.h=toPixels(v,o.unit,o.ppi)})
 const p=f('PPI',()=>o.ppi,v=>{const n=Math.min(1200,Math.max(0,v));if(o.unit!=='px'&&n>=30&&o.ppi){o.w=Math.round(o.w*n/o.ppi);o.h=Math.round(o.h*n/o.ppi)}if(n>=30)o.ppi=n;o.badPPI=n<30})
 const unit=h('select',{'aria-label':'Unit'},units.map(([v,n])=>h('option',{value:v},n)));unit.value=o.unit;unit.onchange=()=>{o.unit=unit.value;all()}
 const swap=tool('swap','Swap width and height',()=>{[o.w,o.h]=[o.h,o.w];all()}),info=h('p.note',{role:'status'}),problem=()=>o.badPPI?'The PPI has to be between 30 and 1200.':sizeProblem(o.w,o.h)
 const all=()=>{for(const x of [w,t,p])x.paint();u.Width.textContent=u.Height.textContent=o.unit;const bad=problem();info.dataset.level=bad?'low':'';info.textContent=bad||o.w+' × '+o.h+' px, '+(o.w/o.ppi).toFixed(1)+' × '+(o.h/o.ppi).toFixed(1)+' in or '+cmOf(o.w,o.ppi).toFixed(1)+' × '+cmOf(o.h,o.ppi).toFixed(1)+' cm in print. About '+megabytes(o.w,o.h)+' MB of memory for each full layer.';onChange?.(!bad)}
 return {node:h('div',{},h('div.numbers.four',{},w.node,swap,t.node,p.node,h('label.field.unit',{},h('span',{},'Unit'),unit)),info),paint:all,problem}
}
function boardForm(app,{ready}={}){
 const first=presets[1],o={name:'',w:first.w,h:first.h,ppi:first.ppi,unit:'px',background:null,garment:app.state.project.garment,place:first.place,preset:first.id},s=app.state,open=s.project.designs?.length||0
 const cards=h('div.presets',{role:'group','aria-label':'Size'},presets.map(p=>h('button',{type:'button','data-preset':p.id,onclick:()=>{o.preset=p.id;Object.assign(o,{w:p.w,h:p.h,ppi:p.ppi,badPPI:false,place:p.place||''});if(p.garment&&!s.project.layers.length)o.garment=p.garment;paint()}},h('i',{style:{'--r':p.w/p.h}}),h('b',{},p.name),h('small',{},p.w+' × '+p.h),h('small',{},p.use))))
 const size=sizeFields(o,ok=>{for(const b of cards.children){const p=presets.find(x=>x.id===b.dataset.preset);b.setAttribute('aria-pressed',String(p.w===o.w&&p.h===o.h&&p.ppi===o.ppi&&p.id===o.preset))}ready?.(ok)})
 const ground=choice('Background',[['','Transparent'],['#ffffff','White'],['#1b1b1d','Black']],{get:()=>o.background||'',set:v=>{o.background=v||null;mark()}}),mark=()=>[...ground.children].forEach((b,i)=>b.setAttribute('aria-pressed',String([null,'#ffffff','#1b1b1d'][i]===o.background)))
 const cloth=h('select',{'aria-label':'Garment'},Object.values(garments).map(g=>h('option',{value:g.id},g.name))),spot=h('select',{'aria-label':'Place on the garment'}),spots=()=>{const {places}=garments[o.garment];spot.replaceChildren(h('option',{value:''},'Not on the garment yet'),...places.map(p=>h('option',{value:p.id},p.name)));spot.value=(places.find(p=>p.id===o.place)||places.find(p=>p.panel===o.place)||places.find(p=>o.place&&p.id.includes(o.place)))?.id||(o.place?places[0].id:'')}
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
export function start(app,{files}={}){
 const {state}=app,used=()=>!app.fresh||state.project.layers.length||state.project.designs,go=button('Start designing',()=>begin(),{cls:'primary'}),form=boardForm(app,{ready:ok=>{go.disabled=!ok}})
 const begin=async()=>{if(!form.make())return;d.close();app.space.go('design');app.space.desk.reset();if(files){await app.space.import(files)}}
 const card=(name,text,i,run)=>h('button.way',{type:'button',onclick:run},icon(i),h('b',{},name),h('small',{},text))
 const recents=h('div.recents',{hidden:true}),d=dialog(files?'Where should it go?':'Start something new',h('div',{},!files&&h('div.ways4',{},
   card('Upload artwork','A picture on its own artboard, at its own size','upload',()=>{d.close();app.chooseFiles('board')}),card('Garment mockup','Place finished artwork on a 3D garment','garments',()=>{d.close();app.space.go('mockup');if(used())app.leave(null,HOME+'/project/new')}),card('Open a file','A STAK project file from your computer','download',()=>{app.openFile()}),card('My projects','Everything you saved','templates',()=>app.leave(null,HOME+'/projects'))),
  h('h3.big',{},files?'Make an artboard for it':'Blank artboard'),form.node,!files&&recents,!files&&section('Mockup templates',h('div.cards.many',{},templates.map(t=>h('button.card',{type:'button',onclick:()=>{d.close();app.space.go('mockup');app.template(t.id)}},h('img',{src:'/mockup-template-'+t.id+'.webp',alt:'',loading:'lazy',width:'320',height:'320'}),h('b',{},t.name)))))),{cls:'wide start',actions:[note('Your work is private. Nothing is shared until you publish it.'),button('Cancel',()=>d.close(),{cls:'outline'}),go]})
 if(!files)allProjects().then(({items})=>{if(!items.length)return;recents.hidden=false;recents.append(section('Recent projects',h('div.cards.many',{},items.slice(0,6).map(p=>h('button.card',{type:'button',onclick:()=>app.leave(null,HOME+'/project/'+p.id)},h('img',{src:p.thumb||'/mockup-'+p.garment+'.webp',alt:'',width:'320',height:'320'}),h('b',{},p.name))))))}).catch(()=>{})
}
export function boardMenu(app){
 const s=app.state,b=s.design,all=s.project.designs,i=all.indexOf(b),run=fn=>()=>{d.close();fn()}
 const shift=by=>run(()=>s.edit('Move artboard',p=>{const [x]=p.designs.splice(i,1);p.designs.splice(i+by,0,x)}))
 const d=dialog(b.name,h('div.options',{},button('Change size',run(()=>resize(app)),{name:'ratio'}),button('Duplicate',run(()=>E.copyDesign(app)),{name:'copy'}),button('Export this artwork',run(()=>exportArt(app)),{name:'download'}),i>0&&button('Move left',shift(-1),{name:'left1'}),i<all.length-1&&button('Move right',shift(1),{name:'right1'}),
  button('Delete',run(async()=>{const on=s.project.layers.filter(l=>l.design===b.id).length;if(await ask('Delete “'+b.name+'”?',(on?'It also goes off the garment. ':'')+'You can bring it back with Undo until you close this tab.',{yes:'Delete',danger:true}))E.dropDesign(app,b.id)}),{name:'trash'})),{cls:'small'})
}
export function resize(app){
 const b=app.state.design,o={w:b.w,h:b.h,ppi:b.ppi,unit:app.space.unit};let stretch=false
 const go=button('Change size',()=>{if(f.problem())return;d.close();if(o.w===b.w&&o.h===b.h&&o.ppi===b.ppi)return;E.resizeDesign(app,{w:o.w,h:o.h,ppi:o.ppi,stretch});app.space.desk.reset()},{cls:'primary'}),f=sizeFields(o,ok=>{go.disabled=!ok})
 const way=choice('Layers',[['keep','Keep the layers as they are'],['grow','Scale the layers too']],{get:()=>stretch?'grow':'keep',set:v=>{stretch=v==='grow';mark()}}),mark=()=>[...way.children].forEach((x,i)=>x.setAttribute('aria-pressed',String(!!i===stretch)));f.paint();mark()
 const d=dialog('Change size',h('div',{},f.node,way,note('Layers that end up outside the artboard are kept. You can still move them back.')),{cls:'wide slim',actions:[button('Cancel',()=>d.close(),{cls:'outline'}),go]})
}
export function history(app){
 const s=app.state,list=h('ol.steps2'),paint=()=>{
  // Newest on top. Each row is the project after that change.
  const rows=[...s.future.map((x,i)=>[x.name,s.future.length-i,true]),[s.past.at(-1)?.name||'Opened',0,false],...s.past.map((x,i)=>[i?s.past[i-1].name:'Opened',i-s.past.length,false]).reverse()]
  list.replaceChildren(...rows.map(([n,by,ahead])=>h('li',{},h('button',{type:'button','aria-current':by?null:'step','data-ahead':ahead||null,onclick:()=>{if(by){app.space.desk.stop();s.jump(by);paint()}}},n))))
 };paint();dialog('History',h('div',{},note('Click a step to go back to it. Closing this tab clears the history, not your work.'),list),{cls:'small'})
}
export function palette(app){
 const {commands}=app.space,list=h('ul',{role:'listbox',id:'found','aria-label':'Actions'}),find=h('input',{type:'search',placeholder:'What do you want to do?','aria-label':'Search actions',role:'combobox','aria-expanded':'true','aria-controls':'found',autocomplete:'off'});let at=0,shown=[]
 const paint=()=>{const words=find.value.toLowerCase().trim().split(/\s+/);shown=commands.filter(c=>c.id!=='palette'&&c.when()&&words.every(w=>c.name.toLowerCase().includes(w)));at=Math.min(at,Math.max(0,shown.length-1));list.replaceChildren(...shown.map((c,i)=>h('li',{role:'option',id:'found-'+i,'aria-selected':String(i===at),onclick:()=>run(c)},h('span',{},c.name),c.keys[0]&&h('kbd',{},keyName(c.keys[0])))));if(!shown.length)list.append(h('li.none',{},'Nothing found. Try another word.'));find.setAttribute('aria-activedescendant','found-'+at);list.children[at]?.scrollIntoView({block:'nearest'})}
 const run=c=>{d.close();c.run()};find.oninput=()=>{at=0;paint()};find.onkeydown=e=>{const n={ArrowDown:1,ArrowUp:-1}[e.key];if(n&&shown.length){e.preventDefault();at=(at+n+shown.length)%shown.length;paint()}if(e.key==='Enter'&&shown[at]){e.preventDefault();run(shown[at])}}
 const d=dialog('Search actions',h('div',{},find,list),{cls:'palette'});paint();find.focus()
}
// ----- Artwork files
export const artKinds={png:['Transparent PNG','png'],solid:['PNG with background','png'],jpg:['JPG','jpg'],webp:['WebP','webp']}
export async function artFile(app,d,{kind='png',scale=1,ground='#ffffff',quality=.92,signal,step=()=>{}}={}){
 await Promise.all([app.sources.all([d]),fontsOf([d])]);const w=Math.max(1,Math.round(d.w*scale)),t=Math.max(1,Math.round(d.h*scale)),view=y=>[w/d.w,0,0,t/d.h,0,-y],art=kind==='png'||kind==='webp'?d:{...d,background:d.background||ground}
 const probe=()=>{if(app.painter.missing)throw Error('A picture in “'+d.name+'” is missing. Replace or delete that layer first.')},pause=async p=>{step(p);await new Promise(r=>setTimeout(r));if(signal?.aborted)throw new Stopped()}
 if(kind==='png'||kind==='solid'){
  const line=canvasOf(w,256),x=line.getContext('2d',{willReadFrequently:true}),draw=(y,n)=>{x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,w,256);app.painter.draw(x,art,view(y));probe();return x.getImageData(0,0,w,n).data}
  const blob=await writePNG({width:w,height:t,ppi:d.ppi*scale,strip:draw,step:pause});line.width=1;return {name:slug(d.name)+'.png',blob}
 }
 const c=canvasOf(w,t),x=c.getContext('2d');for(let y=0;y<t;y+=1024){app.painter.draw(x,art,view(0),{clip:{x:0,y,w,h:Math.min(1024,t-y)}});probe();await pause(Math.min(.9,(y+1024)/t))}
 const blob=await toBlob(c,kind,quality);c.width=1;return {name:slug(d.name)+'.'+kinds[kind][2],blob}
}
export function exportArt(app){
 const s=app.state,all=s.project.designs||[];if(!all.length)return app.exportMockup()
 const o=app.artSet||={kind:'png',scale:1,ground:'#ffffff',quality:.92},chosen=new Set([s.design.id]),info=h('p.note',{role:'status'}),bar=h('progress',{max:'1',value:'0',hidden:true}),stop=new AbortController(),go=button('Export',()=>run(),{cls:'primary'})
 const row=(label,list,k,after)=>{const c=choice(label,list,{get:()=>o[k],set:v=>{o[k]=v;[...c.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(list[i][0]===v)));paint()}});return c}
 const quality=slider('Quality',{get:()=>o.quality,set:v=>{o.quality=v},min:.5}),ground=h('label.field.flat',{},h('span',{},'Background color'),h('input',{type:'color',value:o.ground,oninput:e=>{o.ground=e.target.value}}))
 const paint=()=>{const list=all.filter(d=>chosen.has(d.id));go.disabled=!list.length;quality.hidden=!['jpg','webp'].includes(o.kind);ground.hidden=!['solid','jpg'].includes(o.kind)||list.every(d=>d.background);info.textContent=!list.length?'Choose at least one artboard.':list.map(d=>Math.round(d.w*o.scale)+' × '+Math.round(d.h*o.scale)+' px'+(['png','solid'].includes(o.kind)?', '+Math.round(d.ppi*o.scale)+' PPI':'')).filter((v,i,a)=>a.indexOf(v)===i).join('; ')+(list.length>1?', in one ZIP file':'')+'. No watermark.'+(o.kind==='png'&&list.some(d=>d.background)?' An artboard here has a background color, so that is not transparent.':'')}
 const d=dialog('Export artwork',h('div.exporter',{},all.length>1&&section('Artboards',h('div.picks',{},all.map(x=>h('label.pick',{},h('input',{type:'checkbox',checked:chosen.has(x.id),onchange:e=>{e.target.checked?chosen.add(x.id):chosen.delete(x.id);paint()}}),h('span',{},x.name))))),section('Format',row('Format',Object.entries(artKinds).map(([k,[n]])=>[k,n]),'kind'),ground,quality),section('Size',row('Size',[[.25,'25%'],[.5,'50%'],[1,'Full size']],'scale')),note('Only the artwork is saved, without the garment. Colors are sRGB. If your printer asks for CMYK, they convert the file.'),bar),{cls:'wide slim',onclose:()=>stop.abort(),actions:[info,button('Mockup pictures instead',()=>{d.close();app.exportMockup()},{cls:'link'}),go]});paint()
 const run=async()=>{
  go.disabled=true;bar.hidden=false;const list=all.filter(x=>chosen.has(x.id)),files=[],used=new Set()
  try{
   for(const [i,x] of list.entries()){info.textContent='Making “'+x.name+'”';const f=await artFile(app,x,{...o,signal:stop.signal,step:p=>{bar.value=(i+p)/list.length}});let [base,end]=f.name.split(/\.(?=\w+$)/),n=base,k=2;while(used.has(n))n=base+'-'+k++;used.add(n);files.push({name:n+'.'+end,blob:f.blob})}
   let out=files[0];if(files.length>1){const pack={};for(const f of files)pack[f.name]=new Uint8Array(await f.blob.arrayBuffer());out={name:slug(s.project.name)+'-artwork.zip',blob:new Blob([zipSync(pack,{level:0})],{type:'application/zip'}),count:files.length}}
   save(out);app.lastExport=out;d.close();app.tell('Saved as '+out.name)
  }catch(e){if(e instanceof Stopped)return app.tell('Export stopped. Nothing was saved.');console.error(e);info.textContent=e.message;bar.hidden=true;go.disabled=false}
 }
}
