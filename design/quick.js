// What fits the thing in hand. The panel on the right, the small bar next to the artwork, the bar on a phone and the right-click menus all ask here.
import {adjustKinds,blendNames} from '../design-core.mjs'
import {button,h,icon,tool} from '../mockup/ui.js'
import {canCut} from './cutout.js'
import {keyName} from './commands.js'
import {menu} from './menu.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {aboutOf} from './words.js'
import {phone} from './phone.js'
import {setOpen} from './folds.js'

export const icons={cutout:'cut',white:'cut',blackOut:'cut',contour:'contour',recolor:'drop',clean:'broom',patch:'patch',halftoner:'dots',distress:'worn',effects:'effects',adjust:'tone',retouch:'repair',crop:'crop',mask:'mask',reMask:'mask',clip:'clip',tracer:'pen',textPath:'pen',replace:'swap',double:'copy',delete:'trash',group:'group',ungroup:'ungroup',flat:'copy',merge:'layers',editText:'edit',fontPick:'text',colorPick:'drop',curveText:'curve',bend:'bend',addShadow:'shadow',fillPick:'bucket',strokePick:'one',corners:'corner',points:'pen',align:'center',spreadOut:'spacex',exportPart:'download',exportPng:'download',import:'upload',text:'text',shape:'shape',brush:'brush',library:'templates',openGroup:'layers',toMask:'mask',cutPart:'cut',copyPart:'copy',clearPart:'trash',fillPart:'bucket',invertArea:'invert',refine:'wand',noArea:'close',paint:'plus',onGarment:'garments',dtf:'ruler',prep:'prep',contrast:'garments',trim:'crop',trimmedPng:'download',check:'ruler',up:'up',down:'down',top:'top2',bottom:'bottom2',reusable:'reuse',fromLayer:'area',exportArt:'download',palette:'search',hub:'star',history:'history',typeSets:'text',typeLibrary:'text',select:'select',separate:'plates',produce:'download',garment:'garments'}
export const iconOf=id=>icons[id]||(id.startsWith('fx-')?'effects':id.startsWith('adjust-')?'tone':id.startsWith('bend-')?'bend':id.startsWith('retouch')?'repair':'')
const typeName={image:'Picture',paint:'Paint layer',text:'Text',shape:'Shape',path:'Path',fill:'Color fill',adjust:'Adjustment',linked:'Reusable artwork',group:'Group'}
export const kindOf=app=>{const s=app.state,n=s.pick.length;return s.area?'area':!n?'none':n>1?'many':s.picked[0].type==='group'?'group':s.picked[0].type==='text'?'text':['shape','path'].includes(s.picked[0].type)?'shape':['fill','adjust'].includes(s.picked[0].type)?s.picked[0].type:'image'}
const sets={
 image:['cutout','contour','crop','recolor','clean','patch','effects','mask','replace','tracer','double','delete'],
 text:['editText','fontPick','colorPick','contour','curveText','bend','addShadow','textPath','double','delete'],
 shape:['fillPick','strokePick','corners','points','contour','recolor','effects','mask','double','delete'],
 group:['openGroup','contour','patch','recolor','mask','effects','align','double','ungroup','flat','exportPart','delete'],
 many:['group','align','spreadOut','contour','clip','double','exportPart','delete'],
 fill:['colorPick','mask','clip','effects','double','delete'],adjust:['mask','clip','double','delete'],
 area:['toMask','cutPart','copyPart','clearPart','fillPart','invertArea','refine','noArea'],
 none:['import','text','shape','brush','cutout','library']
}
const short={cutout:'Remove BG',contour:'Contour',crop:'Crop',recolor:'Recolor',clean:'Clean up',patch:'Patch',effects:'Effects',mask:'Mask',replace:'Replace',tracer:'To vector',double:'Duplicate',delete:'Delete',editText:'Edit text',fontPick:'Font',colorPick:'Color',curveText:'Curve',bend:'Bend',addShadow:'Shadow',textPath:'To paths',fillPick:'Fill',strokePick:'Stroke',corners:'Corners',points:'Points',openGroup:'Open',align:'Align',ungroup:'Ungroup',flat:'Flat copy',exportPart:'Export',group:'Group',spreadOut:'Space out',clip:'Clip',toMask:'Create mask',cutPart:'Cut',copyPart:'Copy',clearPart:'Delete',fillPart:'Fill',invertArea:'Invert',refine:'Refine',noArea:'Deselect',import:'Upload',text:'Text',shape:'Shape',brush:'Draw',library:'Templates'}
export const actionsFor=(app,kind=kindOf(app))=>{const l=app.state.picked[0];return sets[kind].map(id=>app.space.find(id)).filter(Boolean).filter(c=>!(c.id==='mask'&&l?.mask&&kind!=='area')&&!(c.id==='corners'&&(l?.type!=='shape'||!['rect','polygon','star','triangle'].includes(l.shape)))&&!(c.id==='replace'&&l?.type!=='image')&&!(c.id==='crop'&&!canCut(l)))}
const go=(app,c,at)=>{const why=c.off?.();if(why)return app.tell(why,true);app.space.used(c.id);c.run(at)}
// The section in the panel: the first ones as large buttons with their name.
export function quickSide(app,fold){
 const kind=kindOf(app),list=actionsFor(app,kind),title=kind==='area'?'With the selected area':kind==='none'?'Start with':'Quick actions'
 return fold(title,h('div.quick',{role:'group','aria-label':title},list.map(c=>{const why=c.off?.();return h('button',{type:'button','data-quick':c.id,title:c.name+(c.keys[0]?' ('+keyName(c.keys[0])+')':''),'data-about':why||aboutOf(c.id),'aria-disabled':why?'true':null,onclick:e=>go(app,c,e.currentTarget)},icon(iconOf(c.id)),h('span',{},c.label||c.name))})))
}
export const quickKey=app=>{const s=app.state,l=s.picked[0];return [kindOf(app),!!l?.mask,l?.shape,s.pick.length,!!app.space.set.float]}
// The small bar that stays close to the artwork without covering it.
const one=(app,c,kind)=>h('button',{type:'button','data-quick':c.id,title:c.name+(c.keys[0]?' ('+keyName(c.keys[0])+')':''),'data-about':c.off?.()||aboutOf(c.id),onclick:e=>go(app,c,e.currentTarget)},icon(iconOf(c.id)),h('span',{},kind==='text'&&c.id==='contour'?'Outline':short[c.id]||c.name))
// The bar can be pulled to another place, where it then stays. A double click lets it follow the artwork again.
function dragKey(app){
 const {space}=app,b=tool('grip','Move this bar',()=>{},{'data-about':'Drag it where you like it, and it stays there. Double-click and it follows the artwork again.',cls:'barGrip'});let from=null
 b.onpointerdown=e=>{const f=space.floater.getBoundingClientRect(),t=document.getElementById('table').getBoundingClientRect();b.setPointerCapture(e.pointerId);from={x:e.clientX-f.x,y:e.clientY-f.y,t,w:f.width,h:f.height,at:[e.clientX,e.clientY]}}
 b.onpointermove=e=>{if(!from||Math.hypot(e.clientX-from.at[0],e.clientY-from.at[1])<4&&!from.on)return;from.on=true;const part=(v,all)=>all>0?Math.min(1,Math.max(0,v/all)):0;space.set.floatAt=[part(e.clientX-from.t.x-from.x,from.t.width-from.w),part(e.clientY-from.t.y-from.y,from.t.height-from.h)];space.near()}
 b.onpointerup=b.onpointercancel=()=>{if(from?.on)space.keep({floatAt:space.set.floatAt});from=null};b.ondblclick=()=>{space.keep({floatAt:null});space.near()}
 b.onkeydown=e=>{const n={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!n)return;e.preventDefault();e.stopPropagation();const f=space.floater.getBoundingClientRect(),t=document.getElementById('table').getBoundingClientRect(),q=space.set.floatAt||[(f.x-t.x)/(t.width-f.width),(f.y-t.y)/(t.height-f.height)];space.keep({floatAt:q.map((v,i)=>Math.min(1,Math.max(0,v+n[i]*.04)))});space.near()};return b
}
function pinBar(app){const {space}=app;if(space.set.floatAt)space.keep({floatAt:null});else{const f=space.floater?.getBoundingClientRect(),t=document.getElementById('table').getBoundingClientRect();if(f)space.keep({floatAt:[(f.x-t.x)/Math.max(1,t.width-f.width),(f.y-t.y)/Math.max(1,t.height-f.height)]})}space.near()}
const common={image:['cutout','contour','crop','recolor'],text:['editText','fontPick','colorPick','contour'],shape:['fillPick','strokePick','contour','corners'],group:['openGroup','contour','recolor','double'],many:['group','align','spreadOut','double'],area:['toMask','cutPart','copyPart','invertArea'],fill:['colorPick','mask','effects'],adjust:['mask','clip','double']}
const commonFor=(app,kind,all=actionsFor(app,kind))=>(common[kind]||[]).map(id=>all.find(c=>c.id===id)).filter(Boolean)
export function floatBar(app,most=0){
 const kind=kindOf(app);if(kind==='none')return null;const all=actionsFor(app,kind);if(!most)return h('div.floating',{role:'toolbar','aria-label':'Quick actions'},dragKey(app),commonFor(app,kind,all).map(c=>one(app,c,kind)),h('button.moreKey',{type:'button',title:'More actions','aria-haspopup':'menu',onclick:e=>artMenu(app,{at:e.currentTarget,bar:true})},icon('more'),h('span',{},'More')))
 const lead=phone.matches&&{image:['cutout','contour','mask','crop','recolor','effects','double'],text:['editText','fontPick','colorPick','contour','curveText','effects']}[kind]||[],list=[...lead.map(id=>all.find(c=>c.id===id)||id==='effects'&&app.space.find(id)).filter(Boolean),...all.filter(c=>!lead.includes(c.id))],shown=list.slice(0,most)
 return h('div.floating',{role:'toolbar','aria-label':'Quick actions'},shown.map(c=>one(app,c,kind)),h('button.moreKey',{type:'button','aria-label':'More actions','aria-haspopup':'menu',onclick:e=>artMenu(app,{at:e.currentTarget})},icon('more'),h('span',{},'More')))
}
// ----- Menus
// Some actions open a menu or a small window of their own. They do that where this one was opened.
const item=(app,id,more={},at)=>{if(id==='-')return id;const c=app.space.find(id);if(!c)return null;return {name:c.name,icon:iconOf(id),keys:c.keys[0]&&keyName(c.keys[0]),off:c.off?.()||(!c.when()&&(c.why||'Not possible with what is selected.'))||'',run:()=>go(app,c,at||app.space.floater||document.querySelector('#stack [aria-selected=true]')||document.getElementById('foot')),...more}}
const items=(app,ids,at)=>ids.map(x=>typeof x==='string'?item(app,x,{},at):x)
export function artMenu(app,{x,y,at,under=[],bar=false}={}){
 const s=app.state,l=s.picked[0];if(!l)return boardMenuAt(app,{x,y,at})
 const others=under.length>1?[{title:'Layers here'},...under.slice(0,6).map(u=>({name:u.name,icon:u.id===l.id?'check':'layers',run:()=>s.choose([u.id])})),'-']:[]
 const kind=kindOf(app),there=bar?commonFor(app,kind).map(c=>c.id):[],maskName=l.mask&&s.pick.length===1?'reMask':'mask',plain=['cutout','contour','recolor','clean','patch','mask','adjust','effects','tracer','textPath','double','group','ungroup','delete'],own=actionsFor(app,kind).map(c=>c.id).filter(id=>!plain.includes(id)&&!there.includes(id)&&kind!=='area')
 menu([...others,...items(app,own,at),own.length?'-':null,...items(app,s.area?['toMask','cutPart','copyPart','clearPart','fillPart','invertArea','refine','noArea','-']:[],at),...items(app,['fromLayer','-','cutout','contour','recolor','clean','patch',maskName,'adjust','effects','tracer','textPath','-','double','group','ungroup','-','top','up','down','bottom','-','exportPart'].filter(id=>!there.includes(id)),at),app.space.set.float!==false&&!phone.matches&&{name:app.space.set.floatAt?'Let the bar follow the artwork':'Keep the bar where it is',icon:'pin',run:()=>pinBar(app)},!phone.matches&&{name:app.space.set.float===false?'Show the bar near the artwork':'Hide the bar near the artwork',icon:'none',run:()=>app.space.keep({float:app.space.set.float===false})},'-',item(app,'delete',{danger:true})].filter(i=>i&&(i==='-'||i.title||!(i.off&&['textPath','ungroup'].includes(i.id)))),{x,y,at,label:s.pick.length>1?s.pick.length+' layers':l.name,tell:t=>app.tell(t,true)})
}
export function boardMenuAt(app,{x,y,at}={}){
 const {space}=app;menu([...items(app,['pasteIn','import','-','paint','text','shape','brush','-','size']),{name:'Background',icon:'one',about:app.state.design?.background?'It is printed too':'Transparent now',run:()=>{app.state.choose([]);space.use('select');setOpen('Background',true);space.panels(true);document.querySelector('#look')?.querySelectorAll('summary').forEach(e=>e.textContent==='Background'&&e.scrollIntoView({block:'center'}))}},'-',{name:'Show grid',icon:'materials',on:!!space.set.grid,run:()=>space.show2('grid')},{name:'Show rulers',icon:'ruler',on:!!space.set.rulers,run:()=>space.show2('rulers')},...items(app,['fit'])],{x,y,at,label:'Artboard',tell:t=>app.tell(t,true)})
}
export function layerMenu(app,{x,y,at,rename}={}){
 const s=app.state,l=s.picked[0],one=s.pick.length===1;if(!l)return
 menu([{name:'Rename',icon:'edit',keys:'F2',off:one?'':'Select one layer to rename it.',run:rename||(()=>app.space.renameNow(l.id))},...items(app,['double','group','ungroup','-','top','up','down','bottom','-',l.mask&&one?'invertMask':'mask',...(l.mask&&one?['maskFlag','applyMask','maskOff']:[]),'clip','contour','effects','-','fromLayer','merge','reusable','flat','exportPart']),{name:l.locked?'Unlock':'Lock',icon:l.locked?'open':'lock',run:()=>E.edit(app,l.locked?'Unlock layer':'Lock layer',d=>{for(const q of d.layers)if(s.pick.includes(q.id))q.locked=!l.locked})},{name:l.visible?'Hide':'Show',icon:l.visible?'hidden':'eye',run:()=>E.edit(app,l.visible?'Hide layer':'Show layer',d=>{for(const q of d.layers)if(s.pick.includes(q.id))q.visible=!l.visible})},'-',item(app,'delete',{danger:true})],{x,y,at,label:one?l.name:s.pick.length+' layers',tell:t=>app.tell(t,true)})
}
export function newMenu(app,at){
 menu([...items(app,['paint','import','text','shape','-','fill','gradient','surface','adjust','-','newGroup'])].map(i=>i==='-'?i:{...i,name:{paint:'Empty paint layer'}[i.id]||i.name}),{at,label:'New layer',tell:t=>app.tell(t,true)})
}
export {typeName}
