// Quick Actions: the most common jobs of an apparel designer, each with a picture. And the search that finds every action by the words
// people really use.
import {uid} from '../mockup-core.mjs'
import {cleanFx,fxStart} from '../design-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {dialog,h,icon,note,tool} from '../mockup/ui.js'
import {keyName} from './commands.js'
import {canCut} from './cutout.js'
import {effectsDesk,effectsNamed} from './effects.js'
import {thumbOf} from './fxside.js'
import {iconOf} from './quick.js'
import {aboutOf,score} from './words.js'

const jobs=['prep','cutout','white','blackOut','contour','tracer','halftoner','distress','recolor','variants','clean','contrast','clip','patch','dtf','onGarment','exportPng'],board={w:1400,h:1400}
const names={variants:'Create colorways',recolor:'Change artwork color',clip:'Create clipping mask',patch:'Create a sticker or patch',halftoner:'Make halftone',distress:'Distress artwork',tracer:'Convert to vector',contour:'Add contour',prep:'Smart Print Prep',contrast:'Check garment contrast',dtf:'Prepare for DTF',onGarment:'Preview on garment',exportPng:'Export transparent PNG',clean:'Clean artwork'}
const fx=(...list)=>()=>cleanFx(list.map(([kind,set])=>({id:uid(),kind,on:true,opacity:1,blend:'normal',set:fxStart(kind,board,set)})))
// What each job does, shown on the same badge.
const shows={contour:fx(['contour',{width:120,ink:'#f5f5f7'}],['contour',{width:90,ink:'#007aff'}]),halftoner:fx(['halftone',{own:true,size:130}]),distress:fx(['worn',{amount:.5,size:1500}],['cracks',{amount:.5}]),recolor:fx(['duotone',{dark:'#5a0f1e',light:'#ffd9a0'}]),clip:fx(['pattern',{look:'stripes',size:260,color:'#1d1d1f',angle:45}]),patch:fx(['sewn',{size:70}],['contour',{width:150,ink:'#f3e2c7',holes:'fill',smooth:260}],['contour',{width:110,ink:'#10204a',look:'satin'}]),tracer:fx(['cutout',{levels:3}],['outline',{width:28,ink:'#007aff'}]),clean:fx(['sharpen',{}]),contrast:fx(['duotone',{dark:'#1d1d1f',light:'#3a3a3d'}]),prep:fx(['contour',{width:70,ink:'#f5f5f7'}]),dtf:fx(['contour',{width:40,ink:'#ffffff'}])}
const grounds={cutout:'#ffffff',white:'#ffffff',blackOut:'#000000',clean:'#3a3d43'}
async function show(app,id){
 const art=await thumbOf(app,'hub-'+(shows[id]?id:'plain'),shows[id]||(()=>[])),c=canvasOf(264),x=c.getContext('2d');if(grounds[id]&&id!=='clean'){x.fillStyle=grounds[id];x.fillRect(0,0,132,264)}x.drawImage(art,0,0,264,264);if(grounds[id]&&id!=='clean'){x.fillStyle='#007aff';x.fillRect(130,0,4,264)}return c
}
// Effects that carry the searched name, as actions that open the effects window with that name filled in.
const effectsFor=(app,q)=>effectsNamed(q).map(x=>({id:'effects',name:'Effect: '+x.name,about:'Opens the effects with this one in view.',keys:[],when:()=>true,off:()=>app.state.pick.length===1&&canCut(app.state.picked[0])?'':'Select the layer that should get the effect first.',run:()=>effectsDesk(app,'vintage',x.name)}))
// Runs an action. When it needs a layer and there is only one, that layer is chosen.
export function launch(app,c,at){
 const s=app.state;let why=c.off?.()||(!c.when()&&'Select a layer first.');if(why&&!s.pick.length&&s.design){const all=s.design.layers.filter(l=>canCut(l)&&!l.parent);if(all.length===1){s.choose([all[0].id]);why=c.off?.()||''}else if(!s.design.layers.length)return app.tell('Add artwork first, then choose “'+(names[c.id]||c.name)+'” again.',false,{action:'Upload',run:()=>app.chooseFiles('design')})}
 if(why)return app.tell(why,true);app.space.used(c.id);c.run(at)
}
export function hub(app){
 const {space}=app,find=h('input',{type:'search',placeholder:'What do you want to do?','aria-label':'Find an action'}),body=h('div.hub'),row=h('div.hubRow'),all=()=>space.commands.filter(c=>!['hub','palette'].includes(c.id)),pins=()=>space.set.pins||[]
 const star=id=>{const on=pins().includes(id);const b=tool('star',on?'Unpin':'Pin to the top',()=>{space.keep({pins:on?pins().filter(x=>x!==id):[...pins(),id].slice(-12)});paint()},{'aria-pressed':String(on)});b.classList.add('star');return b}
 const run=c=>{d.close();launch(app,c)},chip=c=>h('button.outline',{type:'button','data-job':c.id,onclick:()=>run(c)},icon(iconOf(c.id)||'right1'),h('span',{},names[c.id]||c.name))
 const card=c=>{const host=h('i.fxPic');show(app,c.id).then(p=>host.replaceChildren(p)).catch(()=>host.append(icon(iconOf(c.id))));return h('div.hubCard',{},h('button',{type:'button','data-job':c.id,onclick:()=>run(c)},host,h('b',{},names[c.id]||c.name),h('small',{},aboutOf(c.id))),star(c.id))}
 const line=c=>h('div.hubLine',{},h('button',{type:'button','data-job':c.id,onclick:()=>run(c)},icon(iconOf(c.id)||'right1'),h('span',{},h('b',{},c.about?c.name:names[c.id]||c.name),h('small',{},c.about||aboutOf(c.id))),c.keys[0]&&h('kbd',{},keyName(c.keys[0]))),!c.about&&star(c.id))
 const paint=()=>{
  const q=find.value.trim(),get=id=>space.find(id),recent=(space.set.recent||[]).map(get).filter(c=>c&&!pins().includes(c.id)).slice(0,6),pinned=pins().map(get).filter(Boolean)
  if(q){row.replaceChildren();const got=all().map(c=>[score({...c,also:names[c.id]},q),c]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,14).map(x=>x[1]).concat(effectsFor(app,q));body.className='hubList';body.replaceChildren(...(got.length?got.map(line):[note('Nothing found. Try another word, like “border” or “vintage”.')]));return}
  row.replaceChildren(...[pinned.length&&h('div',{},h('h4',{},'Pinned'),h('div.chips',{},pinned.map(chip))),recent.length&&h('div',{},h('h4',{},'Used lately'),h('div.chips',{},recent.map(chip)))].filter(Boolean));body.className='hub';body.replaceChildren(...jobs.map(get).filter(Boolean).map(card))
 }
 find.oninput=paint;find.onkeydown=e=>{if(e.key==='Enter'&&find.value.trim()){e.preventDefault();body.querySelector('button')?.click()}};const d=dialog('Quick Actions',h('div.hubBox',{},find,row,body),{cls:'wide'});paint();find.focus()
}
export function palette(app){
 const {commands,set}=app.space,list=h('ul',{role:'listbox',id:'found','aria-label':'Actions'}),find=h('input',{type:'text',placeholder:'What do you want to do?','aria-label':'Search actions',role:'combobox','aria-expanded':'true','aria-controls':'found',autocomplete:'off'});let at=0,shown=[]
 const paint=()=>{
  const q=find.value.trim(),recent=set.recent||[],can=c=>c.id!=='palette'&&(c.when()||q);shown=q?commands.filter(can).map((c,i)=>[score({...c,also:names[c.id]},q)*(c.when()?1:.4),i,c]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]||a[1]-b[1]).map(x=>x[2]).concat(effectsFor(app,q)):[...recent.map(id=>commands.find(c=>c.id===id)).filter(c=>c&&can(c)),...commands.filter(c=>can(c)&&!recent.includes(c.id))]
  at=Math.min(at,Math.max(0,shown.length-1));list.replaceChildren(...shown.map((c,i)=>h('li',{role:'option',id:'found-'+i,'data-id':c.id,'aria-selected':String(i===at),onclick:()=>run(c)},icon(iconOf(c.id)||'right1'),h('span',{},c.name,h('small',{},c.about||aboutOf(c.id))),c.keys[0]&&h('kbd',{},keyName(c.keys[0])))));if(!shown.length)list.append(h('li.none',{},'Nothing found. Try another word.'));find.setAttribute('aria-activedescendant','found-'+at);list.children[at]?.scrollIntoView({block:'nearest'})
 }
 const run=c=>{d.close();launch(app,c)};find.oninput=()=>{at=0;paint()};find.onkeydown=e=>{const n={ArrowDown:1,ArrowUp:-1}[e.key];if(n&&shown.length){e.preventDefault();at=(at+n+shown.length)%shown.length;paint()}if(e.key==='Enter'&&shown[at]){e.preventDefault();run(shown[at])}}
 const d=dialog('Search actions',h('div',{},find,list),{cls:'palette'});paint();find.focus()
}
