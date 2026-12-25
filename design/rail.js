// The rail on the left: the tools, and the large jobs of the studio. Its groups fold away, related tools share one button, and it can be
// a narrow strip of icons, icons with their name below, or a list.
import {h,icon,tool} from '../mockup/ui.js'
import {designShapes} from '../design-core.mjs'
import {keyName} from './commands.js'
import {launch} from './hub.js'
import {menu} from './menu.js'
import {iconOf} from './quick.js'
import {shapeNames} from './shapes.js'
import {aboutOf} from './words.js'

export const hands=[['create','Create',[['brush','Brush','B'],['eraser','Eraser','E'],['text','Text','T'],['shape','Shape','U'],['pen','Pen','P'],['bucket','Fill','G'],['retouch','Retouch','J']]],['modify','Modify',[['select','Move','V'],['area','Select','M'],['bend','Bend','W'],['pick','Pick color','I'],['hand','Hand','H'],['zoom','Zoom','Z'],['measure','Measure','R'],['crop','Crop','']]]]
export const names=Object.fromEntries(hands.flatMap(g=>g[2].map(([id,n])=>[id,n])))
export const glyphs={brush:'brush',eraser:'eraser',text:'text',shape:'shape',select:'select',pick:'dropper',hand:'pan',zoom:'zoom',pen:'pen',bucket:'bucket',area:'area',bend:'bend',measure:'ruler',retouch:'repair',crop:'crop'}
const all=Object.fromEntries(hands.flatMap(g=>g[2].map(x=>[x[0],x]))),steps={icons:46,stack:76,list:148}
// How wide the rail is. Below 60 only the icons fit, from 120 on the name stands next to the icon.
export const railWide=space=>Math.min(230,Math.max(46,space.set.rail||steps.stack)),railKind=space=>{const w=railWide(space);return w<60?'icons':w<120?'stack':'list'}
// The ways to select, in one place: this menu and the bar with the settings show the same ones.
export const areaKinds=app=>{
 const {space}=app,o=space.set.area,use=change=>()=>{space.keep({area:{...space.set.area,...change}});space.use('area')},one=(name,glyph,change,keys,about)=>({name,icon:glyph,keys,about,on:space.tool==='area'&&Object.entries(change).every(([k,v])=>o[k]===v),run:use(change)}),subject=space.find('subject')
 return [one('Rectangle','area',{kind:'rect'},'M'),one('Ellipse','round',{kind:'ellipse'}),one('Lasso','lasso',{kind:'lasso'},'L'),one('Polygon','polygon',{kind:'polygon'}),'-',one('Magic wand','wand',{kind:'wand',touching:true},'Y','Selects the color where you click'),one('Select by color','drop',{kind:'wand',touching:false},'','Selects that color everywhere'),one('Selection brush','areabrush',{kind:'brush'}),'-',subject&&{name:'Select subject',icon:'models',about:subject.off?.()||aboutOf('subject'),off:subject.off?.()||(!subject.when()&&'Select a picture first.')||'',run:()=>subject.run()}]
}
const shapeKinds=app=>designShapes.map(id=>({name:shapeNames[id],icon:'none',on:app.space.shape===id,run:()=>{app.space.keep({shape:id});app.space.use('shape')}}))
export function railOf(app){
 const {space}=app,tip=(e,n,key,about)=>{e.title=n+(key?' ('+key+')':'');if(about)e.dataset.about=about;return e}
 // A tool with relatives has a small corner that opens them. Holding the button, a right click or the right arrow key do the same.
 const family=(b,name,list)=>{
  const show=()=>menu(list(app),{at:b,label:name,tell:t=>app.tell(t,true)}),corner=h('button.corner',{type:'button',tabindex:'-1',title:'More: '+name.toLowerCase(),'aria-label':name,'aria-haspopup':'menu',onclick:e=>{e.stopPropagation();show()}});let wait=0,held=false
  b.addEventListener('pointerdown',e=>{if(e.button)return;held=false;wait=setTimeout(()=>{held=true;show()},420)});for(const n of ['pointerup','pointerleave','pointercancel'])b.addEventListener(n,()=>clearTimeout(wait));b.addEventListener('click',e=>{if(held){held=false;e.stopImmediatePropagation()}},true)
  b.oncontextmenu=e=>{e.preventDefault();clearTimeout(wait);show()};b.addEventListener('keydown',e=>{if(e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();show()}});return h('div.family',{'data-more':b.dataset.more??null},b,corner)
 }
 const hand=(id,name,more)=>{const [,n,key]=all[id];return tip(h('button',{type:'button','data-hand':id,'data-more':more?'':null,'aria-pressed':'false','aria-label':n,onclick:()=>space.use(id)},icon(glyphs[id]),h('span',{},name||n)),n,key,aboutOf(id==='area'?'rectArea':id))}
 const act=(id,name,i=iconOf(id),more)=>{const c=space.find(id);return c&&tip(h('button',{type:'button','data-act':id,'data-more':more?'':null,'aria-label':new RegExp('\\b'+name+'\\b','i').test(c.name)?c.name:name+', '+c.name.toLowerCase(),onclick:e=>launch(app,c,e.currentTarget)},icon(i),h('span',{},name)),c.name,c.keys[0]&&keyName(c.keys[0]),aboutOf(id))}
 const show=(id,n,more)=>h('button',{type:'button','data-present':id,'data-more':more?'':null,'aria-pressed':'false','aria-label':n,title:n,'data-about':aboutOf({garments:'garment',colors:'color',backgrounds:'backdrop',models:'model'}[id]),onclick:()=>space.present(id)},icon(id),h('span',{},n))
 const group=(id,title,more,...list)=>{
  const shut=()=>(space.set.shut||[]).includes(id),box=h('div.setTools',{id:'set-'+id},list.filter(Boolean)),head=h('button.setHead',{type:'button','aria-controls':'set-'+id,onclick:()=>{const s=space.set.shut||[];space.keep({shut:shut()?s.filter(x=>x!==id):[...s,id]});paint()}},h('span',{},title),icon('down1')),paint=()=>{head.setAttribute('aria-expanded',String(!shut()));head.title=(shut()?'Open ':'Fold away ')+title.toLowerCase();box.hidden=shut()};paint();return h('div.set',{role:'group','aria-label':title,'data-more':more?'':null},head,box)
 }
 const sizes=[['icons','Only icons'],['stack','Icons with names'],['list','List']],kind=tip(tool('panels','Size of the toolbar',e=>menu(sizes.map(([k,n])=>({name:n,on:railKind(space)===k,run:()=>space.keep({rail:steps[k]})})),{at:e.currentTarget,label:'Size of the toolbar'}),{'aria-haspopup':'menu',cls:'railSize'}),'Size of the toolbar')
 return [
  group('create','Create',false,act('import','Upload'),hand('select'),family(hand('area'),'Ways to select',areaKinds),hand('text'),hand('brush'),hand('eraser'),family(hand('shape','Shapes'),'Shapes',shapeKinds),hand('pen','',true),hand('bucket','',true)),
  group('artwork','Artwork',false,act('cutout','Remove BG'),act('contour','Contour'),act('recolor','Recolor'),act('effects','Effects'),hand('retouch'),hand('crop','',true),act('adjust','Adjust','tone',true),act('clean','Clean up','broom',true),act('patch','Patch','patch',true),act('tracer','Vector','pen',true)),
  group('view','Edit and view',true,hand('bend'),hand('pick','Pick'),hand('measure'),hand('hand'),hand('zoom')),
  group('apparel','Apparel',false,show('garments','Garment'),act('onGarment','Preview','shirt'),act('prep','Print Prep','prep'),act('check','Print Check','ruler'),show('colors','Color',true),show('backgrounds','Backdrop',true),show('models','Models',true)),
  h('div.levelKeys',{role:'group','aria-label':'Tools shown'},[['easy','Essentials','The tools nearly every design needs. Your artwork stays exactly as it is.'],['full','Advanced','Every tool: selections, paths, adjustments and more. Your artwork stays exactly as it is.']].map(([id,n,about])=>h('button',{type:'button','data-level-key':id,title:n,'data-about':about,'aria-label':n,onclick:()=>space.keep({level:id})},h('span',{},n))),kind),
  h('div.phone',{},[['create','Add','plus'],['modify','Edit','settings'],['layers','Layers','layers']].map(([id,n,i])=>h('button',{type:'button','data-sheet':id,'aria-pressed':'false',onclick:()=>space.open(id)},icon(i),h('span',{},n))),h('button',{type:'button','data-nav':'effects',onclick:()=>launch(app,space.find('effects'))},icon('effects'),h('span',{},'Effects')),h('button',{type:'button','data-nav':'wear',onclick:()=>space.on==='design'&&app.state.design?.layers.length?space.find('onGarment').run():space.present('wear')},icon('shirt'),h('span',{},'Garment')))]
}
// The edge of the rail can be pulled. It settles where the names fit.
export function railEdge(space,host){
 const e=h('div',{id:'railLine',role:'separator',tabindex:'0','aria-orientation':'vertical','aria-label':'Width of the toolbar',title:'Drag to change the width of the toolbar. Double-click for the normal size.'}),put=(v,done)=>{let w=Math.round(Math.min(230,Math.max(46,v)));if(done)w=w<60?46:w<120?Math.min(110,Math.max(70,w)):Math.max(136,w);space.set.rail=w;space.lay();space.desk?.fit();if(done)space.keep({})}
 e.onpointerdown=d=>{e.setPointerCapture(d.pointerId);e.dataset.on='';const x=host.getBoundingClientRect().x;e.onpointermove=m=>put(m.clientX-x)};e.onpointerup=e.onpointercancel=()=>{if(!e.onpointermove)return;e.onpointermove=null;delete e.dataset.on;put(railWide(space),true)};e.ondblclick=()=>put(steps.stack,true)
 e.onkeydown=k=>{const n={ArrowLeft:-1,ArrowRight:1}[k.key];if(!n)return;k.preventDefault();k.stopPropagation();const order=Object.values(steps),i=order.findIndex(v=>v===steps[railKind(space)]);put(order[Math.min(2,Math.max(0,i+n))],true)};host.append(e)
}
