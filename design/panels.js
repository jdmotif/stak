// The panels around the drawing table: the rail, the bar with the settings of the tool, the inspector and the layer stack.
// They are built from the same controls as the mockup panels, so every field follows undo by itself.
import {limits} from '../mockup-core.mjs'
import {adjustKinds,blendNames,cmOf,designBlends,designShapes,fromPixels,layerTags,toPixels} from '../design-core.mjs'
import {inkColors} from '../mockup/colors.js'
import {garments} from '../mockup/garments.js'
import {palette} from '../mockup/panels.js'
import {fonts,loadFont} from '../mockup/type.js'
import {addFont} from '../mockup/ownfonts.js'
import {button,choice,color,dialog,follow,h,icon,input,note,number,remember,section,select,slider,toggle,tool} from '../mockup/ui.js'
import {canvasOf} from '../mockup/noise.js'
import {brushes,brushOf,strip} from './brush.js'
import * as C from './craft.js'
import * as dialogs from './dialogs.js'
import * as E from './edit.js'
import {frameOf} from './painter.js'
import {drawShape,inkCss,plainInk,shapeNames} from './shapes.js'
import {areaSide,askText,brushSide,fold,fontList,fresh,howRow,letterSide,lineSide,linkedSide,manySide,maskSide,reusableList,setSlant,slantOf,warpSide,weights} from './sides.js'
import {inkField,toneSide} from './tones.js'
import {around,at,invert,move,mul,read,rotate,scale,sizeOf} from './matrix.js'

const hands=[['create','Create',[['brush','Brush','B'],['eraser','Eraser','E'],['text','Text','T'],['shape','Shape','U'],['pen','Pen','P'],['bucket','Fill','G']]],['modify','Modify',[['select','Move','V'],['area','Select','M'],['bend','Bend','W'],['pick','Pick color','I'],['hand','Hand','H'],['zoom','Zoom','Z']]]]
const presents=[['garments','Garment'],['colors','Color'],['backgrounds','Backdrop'],['models','Models']]
const names=Object.fromEntries(hands.flatMap(g=>g[2].map(([id,n])=>[id,n])))
const glyphs={brush:'brush',eraser:'eraser',text:'text',shape:'shape',select:'select',pick:'dropper',hand:'pan',zoom:'zoom',pen:'pen',bucket:'bucket',area:'area',bend:'bend'}
const units=[['px','px'],['in','in'],['cm','cm'],['mm','mm']]
export function railOf(app){
 const {space}=app,hand=([id,n,key])=>h('button',{type:'button','data-hand':id,'aria-pressed':'false','aria-label':n,title:n+' ('+key+')',onclick:()=>space.use(id)},icon(glyphs[id]),h('span',{},n))
 return [...hands.map(([id,title,list])=>h('div.set',{role:'group','aria-label':title},h('small',{},title),list.map(hand),id==='create'&&h('button',{type:'button','aria-label':'Import a picture',title:'Import a picture',onclick:()=>app.chooseFiles('design')},icon('upload'),h('span',{},'Import')))),
  h('div.set',{role:'group','aria-label':'Present'},h('small',{},'Present'),presents.map(([id,n])=>h('button',{type:'button','data-present':id,'aria-pressed':'false','aria-label':n,title:n,onclick:()=>space.present(id)},icon(id),h('span',{},n)))),
  h('div.phone',{},[['create','Create','plus'],['modify','Modify','settings'],['layers','Layers','layers']].map(([id,n,i])=>h('button',{type:'button','data-sheet':id,'aria-pressed':'false',onclick:()=>space.open(id)},icon(i),h('span',{},n))),h('button',{type:'button',onclick:()=>space.present('garments')},icon('garments'),h('span',{},'Garment')))]
}
// On a phone the tools to make something with open from below.
export const sheetOf={key:app=>[app.space.tool],build:app=>h('div.makers',{},[...hands[0][2],...hands[1][2]].map(([id,n])=>h('button',{type:'button','data-make':id,'aria-pressed':String(app.space.tool===id),onclick:()=>{app.space.use(id);app.space.open('')}},icon(glyphs[id]),h('span',{},n))),h('button',{type:'button',onclick:()=>{app.space.open('');app.chooseFiles('design')}},icon('upload'),h('span',{},'Import')),h('button',{type:'button',onclick:()=>{app.space.open('');E.insert(app,'New color fill',[{type:'fill',name:'Color fill',color:app.space.ink}])}},icon('colors'),h('span',{},'Color fill')),h('button',{type:'button',onclick:()=>{app.space.open('');addTone(app)}},icon('tone'),h('span',{},'Adjust')))}
// Which point stays where it is when numbers change the size or the turn.
const originPick=space=>{const g=h('div.origin',{role:'group','aria-label':'Fixed point'},[0,.5,1].flatMap(y=>[0,.5,1].map(x=>h('button',{type:'button',title:'Fixed point: '+['top','middle','bottom'][y*2]+' '+['left','center','right'][x*2],'aria-label':['Top','Middle','Bottom'][y*2]+' '+['left','center','right'][x*2],onclick:()=>{space.origin=[x,y];paint();space.desk.draw('marks')}})))),paint=()=>[...g.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(space.origin[0]===(i%3)/2&&space.origin[1]===Math.floor(i/3)/2)));paint();return h('div.originRow',{},h('span',{},'Fixed point'),g)}
// The settings of an adjustment can be kept under a name.
function tonePresets(app,first){
 const {space}=app,all=space.set.tones||{},list=all[first.adjust]||[],keep=l=>{space.keep({tones:{...all,[first.adjust]:l}});space.panels(true)};if(first.adjust==='invert')return null
 return h('div.keptTones',{},list.map((p,i)=>h('span.chipPair',{},button(p.name,()=>E.change(app,'Preset “'+p.name+'”',x=>{x.set=structuredClone(p.set)}),{cls:'chip'}),tool('close','Forget “'+p.name+'”',()=>keep(list.filter((_,j)=>j!==i))))),list.length<12&&button('Save as preset',async()=>{const n=await askText('Save preset','Name',adjustKinds[first.adjust].name+' '+(list.length+1));if(n)keep([...list,{name:n,set:structuredClone(app.state.picked[0].set)}])},{name:'plus',cls:'link'}))
}
export function addTone(app){
 const icons={light:'lighting',levels:'levels',curves:'curve'},area=app.state.area,d=dialog('Add adjustment',h('div',{},note(area?'It changes only what is selected, and only the layers below it.':'It changes the colors of every layer below it. Nothing is changed for good.'),h('div.options.tones',{},Object.entries(adjustKinds).map(([k,v])=>button(v.name,()=>{d.close();C.adjustLayer(app,k,{},v.name)},{name:icons[k]||'tone'})))),{cls:'small'})
}
const mark=(id,l)=>{const c=canvasOf(40),x=c.getContext('2d');x.translate(20,20);drawShape(x,{shape:id,w:id==='line'?32:30,h:id==='line'?4:30,radius:0,sides:6,inner:.45,fill:'#f5f5f7'});return c}
const shapeRow=(get,set)=>{const row=h('div.shapeRow',{role:'group','aria-label':'Shape'},designShapes.map(id=>h('button',{type:'button',title:shapeNames[id],'aria-label':shapeNames[id],onclick:()=>set(id)},mark(id))));follow(()=>[...row.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(designShapes[i]===get()))));return row}
const ink=(app,label,get,set)=>{const c=h('input',{type:'color','aria-label':label}),w=h('label.well.ink',{title:label},c);c.oninput=()=>set(c.value);c.onchange=()=>remember(c.value);follow(()=>{c.value=get()||'#000000';w.style.setProperty('--c',c.value)});return w}
// ----- The bar under the top: only what belongs to the tool in hand.
export const bar={
 key:app=>{const {tool}=app.space,{pick}=app.state;return [tool,!!app.state.design,tool==='select'?[pick.length,app.state.picked[0]?.type,app.state.picked[0]?.id]:0,app.space.brush.kind,app.space.set.shapes.fill===null,tool==='area'?app.space.set.area.kind:0,tool==='pen'?[app.space.set.pen,app.state.picked[0]?.type]:0,tool==='bend'?app.state.picked[0]?.warp?.kind:0,app.state.ui.mask]},
 build(app){
  const {space}=app,{tool:t}=space,s=app.state;if(!s.design)return h('div.kit',{},note('Make an artboard to start drawing.'))
  const title=h('b.what',{},icon(glyphs[t]),h('span',{},names[t]))
  if(t==='brush'||t==='eraser'){
   const get=k=>()=>space.brush[k],set=k=>v=>space.tune({[k]:v}),row=[...space.set.liked.map(brushOf),...brushes].filter((b,i,a)=>a.indexOf(b)===i).slice(0,6),now=brushOf(space.brush.kind),kind=h('div.brushes',{role:'group','aria-label':'Brush'},(row.includes(now)?row:[now,...row.slice(0,5)]).map(b=>h('button',{type:'button',title:b.name,'aria-label':b.name,'aria-pressed':String(space.brush.kind===b.id),onclick:()=>space.tune(fresh(b))},strip(b,64,24)))),masked=s.ui.mask&&s.picked[0]?.id===s.ui.mask
   // The size runs in even steps for the hand: small sizes need more room than large ones.
   return h('div.kit',{},title,masked&&h('b.onMask',{},'On the mask'),t==='brush'&&!masked&&ink(app,'Color',()=>space.ink,c=>space.setInk(c)),kind,slider('Size',{get:()=>Math.sqrt(space.brush.size),set:v=>space.tune({size:Math.max(1,Math.round(v*v))}),min:1,max:Math.sqrt(1500),step:.1,show:v=>v*v,read:v=>Math.sqrt(v),unit:'px'}),slider('Opacity',{get:get('opacity'),set:set('opacity'),min:.01}),slider('Flow',{get:get('flow'),set:set('flow'),min:.01}),slider('Hardness',{get:get('hardness'),set:set('hardness')}),slider('Smoothing',{get:get('smooth'),set:set('smooth')}))
  }
  if(t==='area'){const o=()=>space.set.area,set=k=>v=>space.keep({area:{...o(),[k]:v}}),k=o().kind
   return h('div.kit',{},title,choice('Kind',[['rect','Rectangle','area'],['ellipse','Ellipse','round'],['lasso','Lasso (L)','lasso'],['polygon','Polygon','polygon'],['wand','By color','wand'],['brush','Brush','areabrush']],{get:()=>o().kind,set:set('kind')}),howRow(()=>o().how,set('how')),
    k==='wand'?[slider('Tolerance',{get:()=>o().tolerance,set:set('tolerance'),min:0,max:255,step:1,show:v=>v,read:v=>v,unit:''}),toggle('Only touching',{get:()=>o().touching,set:set('touching')}),toggle('All layers',{get:()=>o().all,set:set('all')})]:k==='brush'?slider('Size',{get:()=>Math.sqrt(space.set.brush.size),set:v=>{space.keep({brush:{...space.set.brush,size:Math.max(1,Math.round(v*v))}})},min:1,max:Math.sqrt(1500),step:.1,show:v=>v*v,read:v=>Math.sqrt(v),unit:'px'}):slider('Soft edge',{get:()=>o().feather,set:set('feather'),min:0,max:200,step:1,show:v=>v,read:v=>v,unit:'px'}),
    note({wand:'Click a color on the artwork.',polygon:'Click corner by corner. Double-click to finish.',brush:'Paint what you want to select. Hold Alt to take off.'}[k]||'Drag on the artboard. Shift adds, Alt takes off.'))}
  if(t==='pen'){const o=()=>space.set.pen,set=k=>v=>space.keep({pen:{...o(),[k]:v}}),{pen}=space.desk
   return h('div.kit',{},title,ink(app,'Color',()=>space.ink,c=>space.setInk(c)),toggle('Filled',{get:()=>o().fill,set:set('fill')}),toggle('Outline',{get:()=>o().stroke||!o().fill,set:set('stroke')}),h('div.row.tight',{},button('Corner or curve',()=>{pen.turn();space.desk.draw('marks')},{cls:'outline'}),button('Close path',()=>{pen.close();space.desk.draw('marks')},{cls:'outline'}),tool('trash','Delete the chosen points',()=>pen.remove())),note('Click for corners, drag for curves. Enter ends the path. Shift starts one more part.'))}
  if(t==='bucket'){const o=()=>space.set.area,set=k=>v=>space.keep({area:{...o(),[k]:v}});return h('div.kit',{},title,ink(app,'Color',()=>space.ink,c=>space.setInk(c)),slider('Tolerance',{get:()=>o().tolerance,set:set('tolerance'),min:0,max:255,step:1,show:v=>v,read:v=>v,unit:''}),toggle('Only touching',{get:()=>o().touching,set:set('touching')}),note('Click an area to fill it with this color.'))}
  if(t==='bend')return h('div.kit',{},title,s.picked.length===1&&C.canBend(s.picked[0])?[button('Perspective',()=>C.setWarp(app,{kind:'corners',points:undefined}),{cls:'outline'}),button('Mesh',()=>C.setWarp(app,{kind:'mesh',points:undefined}),{cls:'outline'}),s.picked[0].warp&&button('Remove bend',()=>C.setWarp(app,null),{cls:'outline'}),note(s.picked[0].warp?.points?'Drag the points. Shift keeps the direction.':'Choose a way to pull the layer into shape. More shapes are in the panel on the right.')]:note('Click the layer you want to bend.'))
  if(t==='shape')return h('div.kit',{},title,shapeRow(()=>space.shape,v=>space.keep({shape:v})),ink(app,'Fill color',()=>space.ink,c=>space.setInk(c)),toggle('Filled',{get:()=>space.set.shapes.fill!==null,set:v=>space.keep({shapes:{...space.set.shapes,fill:v?undefined:null,...(!v&&!space.set.shapes.stroke&&{stroke:space.ink})}})}),toggle('Outline',{get:()=>!!space.set.shapes.stroke,set:v=>space.keep({shapes:{...space.set.shapes,stroke:v?space.ink:null,...(!v&&{fill:undefined})}})}),note('Drag on the artboard. Hold Shift for equal sides.'))
  if(t==='text')return h('div.kit',{},title,ink(app,'Text color',()=>space.ink,c=>space.setInk(c)),select('Font',fontList(),{get:()=>space.type.font||'STAK Display',set:v=>space.keep({type:{...space.type,font:v,weight:fonts.find(f=>f.name===v).weights.includes(700)?700:fonts.find(f=>f.name===v).weights[0]}})}),note('Click on the artboard and type. Click existing text to change it.'))
  if(t==='pick')return h('div.kit',{},title,ink(app,'Color',()=>space.ink,c=>space.setInk(c)),(()=>{const o=h('output.mono');follow(()=>{o.textContent=space.ink.toUpperCase()});return o})(),note('Click a color on the artboard to use it.'))
  if(t==='hand'||t==='zoom')return h('div.kit',{},title,button('Fit artboard',()=>space.desk.reset(),{cls:'outline'}),button('100%',()=>space.desk.real(),{cls:'outline'}),note(t==='hand'?'Drag to move around. Hold Space to do this with any tool.':'Click to zoom in, with Alt to zoom out. Drag sideways to zoom smoothly.'))
  if(!s.pick.length)return h('div.kit',{},title,button('Import',()=>app.chooseFiles('design'),{name:'upload',cls:'outline'}),button('Text',()=>space.use('text'),{name:'text',cls:'outline'}),button('Brush',()=>space.use('brush'),{name:'brush',cls:'outline'}),note('Click a layer to select it.'))
  const many=s.pick.length>1,first=s.picked[0]
  return h('div.kit',{},title,h('div.row.tight',{},[['left','Align left'],['center','Center'],['right','Align right'],['top','Align top'],['middle','Middle'],['bottom','Align bottom']].map(([k,n])=>tool(k,n+(many?'':' of the artboard'),()=>E.align(app,k)))),s.pick.length>2&&h('div.row.tight',{},tool('spacex','Space evenly across',()=>E.spread(app,'x')),tool('spacey','Space evenly down',()=>E.spread(app,'y'))),
   h('div.row.tight',{},tool('flipx','Flip sideways',()=>E.flip(app,'x')),tool('flipy','Flip upside down',()=>E.flip(app,'y')),tool('turnright','Turn right',()=>E.turn(app,90))),h('div.row.tight',{},tool('copy','Duplicate (Ctrl+J)',()=>E.duplicate(app)),many&&tool('group','Group (Ctrl+G)',()=>E.group(app)),tool('trash','Delete',()=>E.remove(app))),
   !many&&first?.type==='text'&&button('Edit text',()=>space.desk.write(first.id),{name:'text',cls:'outline'}),(many||first&&!['paint','adjust'].includes(first.type))&&button(many||first.type==='group'?'Merge':'Make paintable',()=>space.flatten(),{name:'brush',cls:'outline',title:'Turns this into one paint layer that you can draw and erase on'}))
 }
}
// ----- The inspector: everything about the selection, or about the artboard when nothing is selected.
export const inspector={
 key:app=>{const s=app.state,l=s.picked[0],d=s.design;return [d?.id,s.pick,l&&[l.type,l.locked,l.fixed,l.shape,l.text&&[l.text.font,l.text.shape,!!l.text.box,!!l.text.along,!!l.text.ground,!!l.text.repeat,l.text.value],inkKind(l.fill),inkKind(l.color),!!l.stroke,!!l.dash,l.path?.length>1,l.warp?.kind,l.mask?.kind,l.parent,l.adjust,l.set?.stops?.length,l.type==='adjust'&&l.visible,l.design],s.pick.length?0:[d?.background===null,d?.w,d?.h,s.project.garment,s.project.layers.filter(x=>x.design).map(x=>[x.id,x.design,x.name,x.panel])],app.space.unit,app.space.tool,!!s.area,d?.saved?.map(x=>x.id),s.ui.mask,s.project.designs?.map(x=>[x.id,x.name,x.w,x.h]),['brush','eraser'].includes(app.space.tool)&&[app.space.brush.kind,app.space.set.mine.length,app.space.set.liked]]},
 build(app){const s=app.state;if(!s.design)return h('div',{},note('No artboard yet.'),button('New artboard',()=>dialogs.newBoard(app),{cls:'primary'}));const {tool:t}=app.space,top=t==='brush'||t==='eraser'?brushSide(app):t==='area'||s.area?areaSide(app):null,rest=s.pick.length?layerSide(app):boardSide(app);if(top)rest.prepend(...[top].flat(3).filter(Boolean));return rest}
}
const inkKind=i=>i===null?0:typeof i==='object'?i.kind+i.stops.length:1
const unitPick=app=>choice('Unit',units,{get:()=>app.space.unit,set:v=>app.space.keep({unit:v})})
function boardSide(app){
 const s=app.state,d=()=>s.design,g=garments[s.project.garment],on=s.project.layers.filter(l=>l.design===s.design.id),free=d().background===null,places=g.places
 return h('div',{},fold('Artboard',input('Name',{get:()=>d()?.name,set:v=>{if(v.trim())E.edit(app,'Rename artboard',q=>{q.name=v.slice(0,60)},{merge:'boardname'})},max:60}),
   h('div.facts',{},h('span',{},d().w+' × '+d().h+' px'),h('span',{},(d().w/d().ppi).toFixed(2)+' × '+(d().h/d().ppi).toFixed(2)+' in'),h('span',{},cmOf(d().w,d().ppi).toFixed(1)+' × '+cmOf(d().h,d().ppi).toFixed(1)+' cm'),h('span',{},d().ppi+' PPI')),button('Change size',()=>dialogs.resize(app),{cls:'outline wide'}),unitPick(app)),
  fold('Background',toggle('Transparent',{get:()=>d()?.background===null,set:v=>E.edit(app,'Background',q=>{q.background=v?null:'#ffffff'})}),!free&&color('Color',{get:()=>d()?.background||'#ffffff',set:v=>E.edit(app,'Background',q=>{q.background=v},{merge:'ground'}),saved:palette(app),presets:inkColors}),!free&&note('This color is printed too.')),
  reusableList(app),
  fold('On the '+g.name.toLowerCase(),on.length?h('ul.where',{},on.map(l=>h('li',{},h('button',{type:'button',onclick:()=>{if(app.space.on==='design')app.space.go('split');s.select([l.id]);app.show(l.panel)}},h('b',{},g.panels[l.panel].name),h('small',{},l.w.toFixed(1)+' × '+l.h.toFixed(1)+' cm')),tool('trash','Take off the '+g.panels[l.panel].name.toLowerCase(),()=>s.edit('Take off garment',p=>{p.layers=p.layers.filter(x=>x.id!==l.id)}))))):note('This artwork is not on the garment yet.'),
   select('Place it on',[['','Choose a place'],...places.map(p=>[p.id,p.name])],{get:()=>'',set:v=>{if(v)app.space.toGarment(v)}})))
}
function layerSide(app){
 const s=app.state,{space}=app,first=s.picked[0],l=()=>s.picked[0]||first,many=s.pick.length>1,ppi=()=>s.design?.ppi||300,u=()=>space.unit,out=px=>fromPixels(px,u(),ppi()),into=v=>{const p=toPixels(v,u(),ppi());return u()==='px'?v:p},places=()=>u()==='px'?0:2,[ox,oy]=space.origin||=[.5,.5],pin=f=>[f.x+f.w*space.origin[0],f.y+f.h*space.origin[1]],step=u()==='px'?1:u()==='mm'?1:.1
 const ch=(n,fn,m)=>E.change(app,n,fn,m),box=()=>s.design&&E.boundsOf(app,s.design,s.pick)||{x:0,y:0,w:0,h:0},free=!s.picked.some(x=>E.isLocked(s.design,x)),moves=!['fill','adjust'].includes(first.type)&&!s.picked.every(x=>['fill','adjust'].includes(x.type))
 const head=h('div.whose',{},input(many?s.pick.length+' layers':'Name',{get:()=>many?'':l().name,set:v=>{if(v.trim()&&!many)E.edit(app,'Rename',d=>{d.layers.find(x=>x.id===first.id).name=v.slice(0,60)},{merge:'name'+first.id})},max:60}));if(many)head.replaceChildren(h('b',{},s.pick.length+' layers'))
 if(!free)return h('div',{},head,note('This layer is locked. Unlock it to make changes.'),button('Unlock',()=>E.edit(app,'Unlock',d=>{for(const x of d.layers)if(s.pick.includes(x.id)||d.layers.some(g=>g.locked&&s.pick.includes(x.id)&&E.below(d,g.id).includes(x.id)))x.locked=false;for(const id of s.pick)for(let g=d.layers.find(x=>x.id===id);g;g=d.layers.find(x=>x.id===g.parent))g.locked=false}),{name:'open',cls:'outline'}))
 // One layer is measured along its own sides, so turning it does not change its width.
 const one=()=>!many&&first.type!=='group'&&l().m?read(l().m):null,own=()=>{const f=space.desk.frame();return f?{w:Math.abs(f.w*Math.hypot(f.m[0],f.m[1])),h:Math.abs(f.h*Math.hypot(f.m[2],f.m[3]))}:{w:0,h:0}}
 const resize=(side,v)=>{const px=into(v),b=box(),o=own();if(!(px>=.5)||!o[side])return;const k=px/o[side],lock=space.ratio!==false||first.type==='text',f=space.desk.frame(),t=mul(f.m,mul(around(scale(side==='w'||lock?k:1,side==='h'||lock?k:1),...pin(f)),invert(f.m)));E.transform(app,'Resize',t,'size'+side)}
 const place=moves&&fold('Place and size',h('div.numbers',{},number('X',{get:()=>out(box().x),set:v=>E.transform(app,'Move',move(into(v)-box().x,0),'x'),unit:u,step,places:places()}),number('Y',{get:()=>out(box().y),set:v=>E.transform(app,'Move',move(0,into(v)-box().y),'y'),unit:u,step,places:places()}),number('Width',{get:()=>out(own().w),set:v=>resize('w',v),unit:u,step,places:places()}),number('Height',{get:()=>out(own().h),set:v=>resize('h',v),unit:u,step,places:places()}),
   one()&&number('Rotation',{get:()=>one()?.r||0,set:v=>{const b=space.desk.frame(),[x,y]=at(b.m,...pin(b));E.transform(app,'Rotate',around(rotate(v-one().r),x,y),'r')},unit:()=>'°',places:1}),one()&&first.type!=='text'&&number('Slant',{get:()=>l().m?slantOf(l().m):0,set:v=>setSlant(app,v),unit:()=>'°',places:1})),originPick(space),h('div.pair',{},button('Repeat move',()=>E.again(app),{cls:'outline',title:'Does the last move, turn or resize again (Alt+R)'}),button('Copy and repeat',()=>E.again(app,true),{cls:'outline',title:'Makes a copy that is moved the same way'})),toggle('Keep proportions',{get:()=>space.ratio!==false,set:v=>{space.ratio=v}}),unitPick(app))
 const tone=first.type==='adjust',look=fold('Appearance',slider('Opacity',{get:()=>l().opacity,set:v=>ch('Opacity',x=>{x.opacity=v},'opacity')}),!tone&&select('Blend',[...(s.picked.every(x=>x.type==='group')?['through']:[]),...designBlends].map(b=>[b,blendNames[b]]),{get:()=>l().blend,set:v=>ch('Blend mode',x=>{x.blend=v})}),
  !tone&&toggle('Lock position',{get:()=>l().fixed,set:v=>ch('Lock position',x=>{x.fixed=v})}),first.type==='paint'&&toggle('Keep transparency',{get:()=>l().alphaLock,set:v=>ch('Keep transparency',x=>{x.alphaLock=v})},'Paint only where there already is paint'),
  h('div.tags',{role:'group','aria-label':'Label color'},h('span',{},'Label'),layerTags.map(t=>{const b=h('button',{type:'button','data-tag':t||'none','aria-label':t||'No label',title:t?t[0].toUpperCase()+t.slice(1):'No label',onclick:()=>ch('Label',x=>{x.tag=t})});follow(()=>b.setAttribute('aria-pressed',String(l().tag===t)));return b})))
 return h('div',{},head,!many&&ownSide(app,l,first,ch),many&&manySide(app),place,!many&&warpSide(app,l,first),look,!many&&maskSide(app,l,first),h('div.pair.tail',{},first.type!=='linked'&&first.type!=='adjust'&&button('Make reusable',()=>C.toReusable(app),{name:'reuse',cls:'outline',title:'Use it in more places. A change to the original shows everywhere.'}),button('Flat copy',()=>space.flatten(true),{name:'copy',cls:'outline',title:'One paint layer with the same look. The layers stay.'})))
}
function ownSide(app,l,first,ch){
 const s=app.state,{space}=app,colors=(name,get,set)=>color(name,{get,set,saved:palette(app),presets:inkColors})
 if(first.type==='image'){
  const a=s.project.art[first.art],meter=h('div.dpi');follow(()=>{const v=l(),q=Math.round((s.design?.ppi||300)/sizeOf(v.m||[1,0,0,1])),svg=a?.type==='image/svg+xml';meter.dataset.level=q>=300||svg?'good':q>=150?'fair':'low';meter.replaceChildren(h('b',{},q+' PPI'),h('span',{},q>=300?'Sharp at this size':q>=150?'Fine, but not crisp':'Too few pixels for this size'))})
  return fold('Picture',h('div.facts',{},h('span',{title:a?.name},a?.name),h('span',{},a?.w+' × '+a?.h+' px'),h('span',{},a?.alpha?'Transparent background':'Solid background')),meter,h('div.pair',{},button('Replace',()=>app.chooseFiles('swap'),{cls:'outline'}),button('Make paintable',()=>space.flatten(),{cls:'outline'})),note('The original file is kept at its full size.'))
 }
 if(first.type==='paint')return fold('Paint',h('div.pair',{},button('Draw',()=>space.use('brush'),{name:'brush',cls:'outline'}),button('Erase',()=>space.use('eraser'),{name:'eraser',cls:'outline'})))
 if(first.type==='fill')return fold('Color fill',inkField(app,'Color',()=>l().color,v=>ch('Color',x=>{x.color=v},'fill'),()=>space.panels(true)))
 if(first.type==='adjust')return fold(adjustKinds[first.adjust].name,...toneSide(app,l,first,ch),tonePresets(app,first))
 if(first.type==='linked')return linkedSide(app,l,first)
 if(first.type==='group')return fold('Group',h('div.pair',{},button('Ungroup',()=>E.ungroup(app),{cls:'outline'}),button('Merge',()=>space.flatten(),{cls:'outline'})))
 if(first.type==='shape'||first.type==='path')return lineSide(app,l,first,ch,shapeRow)
 const t=()=>l().text||first.text,set=(name,next,merge)=>ch(name,x=>E.retype(x,next),merge),font=fonts.find(f=>f.name===first.text.font)
 return [fold('Text',input('Words',{get:()=>t().value,set:v=>set('Edit text',{value:v||' ',...E.keepParts(t(),v||' ')},'value'),rows:2,max:2000}),select('Font',fontList(),{get:()=>t().font,set:async v=>{await loadFont(v);const f=fonts.find(x=>x.name===v),w=f.weights.reduce((a,b)=>Math.abs(b-t().weight)<Math.abs(a-t().weight)?b:a);set('Font',{font:v,weight:w})}}),
  button('Add a font',()=>addFont(app),{name:'plus',cls:'link'}),font?.weights.length>1&&select('Weight',font.weights.map(w=>[String(w),weights[w]]),{get:()=>String(t().weight),set:v=>set('Weight',{weight:Number(v)})}),
  number('Letter size',{get:()=>t().size,set:v=>set('Letter size',{size:Math.min(8000,Math.max(4,v))},'size'),unit:()=>'px',step:4,places:0}),colors('Color',()=>t().color,v=>{set('Text color',{color:v},'tcolor')}),
  choice('Alignment',[['left','Align left','left'],['center','Center','center'],['right','Align right','right']],{get:()=>t().align,set:v=>set('Alignment',{align:v})}),slider('Letter spacing',{get:()=>t().spacing,set:v=>set('Letter spacing',{spacing:v},'spacing'),min:-.3,max:1}),slider('Line height',{get:()=>t().line,set:v=>set('Line height',{line:v},'line'),min:.5,max:3}),
  !first.text.along&&!first.text.box&&!first.text.fit&&select('Path',[['none','Straight'],['arc','Arched'],['valley','Curved down'],['circle','Circle'],['vertical','Vertical']],{get:()=>t().shape,set:v=>set('Text path',{shape:v})}),['arc','valley'].includes(first.text.shape)&&slider('Bend',{get:()=>t().bend,set:v=>set('Bend',{bend:v},'bend'),min:5,max:100,step:1,show:v=>v,read:v=>v}),
  toggle('Outline only',{get:()=>t().outline,set:v=>set('Outline',{outline:v})}),slider('Outline width',{get:()=>t().stroke,set:v=>set('Outline width',{stroke:v},'stroke')}),colors('Outline color',()=>t().strokeColor,v=>set('Outline color',{strokeColor:v},'scolor')),slider('Drop shadow',{get:()=>t().shadow,set:v=>set('Drop shadow',{shadow:v},'shadow')}),colors('Shadow color',()=>t().shadowColor,v=>set('Shadow color',{shadowColor:v},'shcolor')),!font&&note('The font “'+first.text.font+'” is not on this device. A stand-in is shown. Choose another font, or bring the file with Add a font.')),letterSide(app,l,first)]
}
// ----- The layer stack. The top row is the top layer.
const thumbs=new Map()
function thumb(app,l){
 if(l.type==='group')return icon('group');if(l.type==='fill')return h('i.dot',{style:{'--c':inkCss(l.color)}});if(l.type==='adjust')return icon('tone')
 const {name,visible,locked,fixed,parent,tag,m,opacity,blend,mask,clip,...rest}=l;if(l.type==='linked')rest.board=app.sources.boardKey(app.sources.design(l.design));const key=JSON.stringify(rest);let c=thumbs.get(key);if(c)return c.cloneNode?copy(c):c
 if(l.type==='paint'&&!l.art)return icon('brush')
 const f=frame(app,l);if(!f?.w)return icon(l.type==='image'?'artwork':l.type==='paint'?'brush':'shape')
 c=canvasOf(64);const k=58/Math.max(f.w,f.h),d={w:64,h:64,background:null,layers:[{...l,m:[k,0,0,k,32-(f.x+f.w/2)*k,32-(f.y+f.h/2)*k],opacity:1,blend:'normal',visible:true,parent:null,mask:undefined,clip:undefined}]};app.painter.draw(c.getContext('2d'),d,[1,0,0,1,0,0]);if(app.painter.missing)return icon('artwork')
 if(thumbs.size>400)thumbs.clear();thumbs.set(key,c);return copy(c)
}
export const forgetThumbs=()=>thumbs.clear()
// A small picture of a mask: white is what can be seen.
function maskThumb(app,l){
 const {design:d}=app.state,m=l.mask,key='mask'+JSON.stringify([m,d.w,d.h]);let c=thumbs.get(key);if(c)return copy(c);if(m.art&&!app.sources.surface(m.art))return icon('mask')
 c=canvasOf(64);const k=60/Math.max(d.w,d.h),x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,64,64);app.painter.draw(x,{w:Math.max(1,d.w*k),h:Math.max(1,d.h*k),background:null,layers:[{id:'mask',type:'fill',color:'#ffffff',opacity:1,blend:'normal',visible:true,parent:null,m:[1,0,0,1,0,0],mask:{...m,on:true,feather:m.feather*k,m:mul(scale(k),m.m)}}]},[1,0,0,1,32-d.w*k/2,32-d.h*k/2]);thumbs.set(key,c);return copy(c)
}
const copy=c=>{const o=canvasOf(64);o.getContext('2d').drawImage(c,0,0);return o}
const frame=(app,l)=>frameOf(l,app.sources,app.state.project.art)
const find={word:'',type:'',open:false},kindsOf=[['','Every kind'],['image','Pictures'],['paint','Paint'],['text','Text'],['shape','Shapes and paths'],['fill','Color fills'],['adjust','Adjustments'],['linked','Reusable artwork'],['group','Groups'],['masked','With a mask'],...layerTags.slice(1).map(t=>['tag:'+t,'Label: '+t])]
const fits=l=>(!find.word||l.name.toLowerCase().includes(find.word.toLowerCase())||l.text?.value.toLowerCase().includes(find.word.toLowerCase()))&&(!find.type||find.type===l.type||find.type==='shape'&&l.type==='path'||find.type==='masked'&&l.mask||find.type==='tag:'+l.tag)
export const stack={
 key:app=>{const s=app.state;return [s.design?.id,s.design?.layers.map(l=>[l.id,l.name,l.visible,l.locked,l.parent,l.closed,l.tag,l.art,l.type==='image'?!!app.sources.images.get(l.art):l.type==='paint'?!!app.sources.surfaces.get(l.art):0,l.text,l.color,l.fill,l.stroke,l.shape,l.type==='shape'?[Math.round(l.w),Math.round(l.h)]:0,l.clip,l.mask,l.warp,l.path,l.adjust,l.design&&app.sources.boardKey(app.sources.design(l.design))]),s.pick,s.ui.mask,s.ui.solo,find.type,find.open]},
 build(app){
  const s=app.state,d=s.design;if(!d)return h('div')
  const list=h('ol.stack',{role:'tree','aria-label':'Layers','aria-multiselectable':'true'}),flag=(name,id,fn)=>E.edit(app,name,q=>{fn(q.layers.find(x=>x.id===id))})
  const choose=(l,e)=>{
   const all=[...list.querySelectorAll('[data-id]')].map(r=>r.dataset.id);if(e.shiftKey&&s.pick.length){const [a,b]=[all.indexOf(s.pick[0]),all.indexOf(l.id)].sort((x,y)=>x-y);s.choose([s.pick[0],...all.slice(Math.max(0,a),b+1)])}
   else if(e.ctrlKey||e.metaKey)s.choose(s.pick.includes(l.id)?s.pick.filter(i=>i!==l.id):[...s.pick,l.id]);else s.choose([l.id]);app.space.desk.draw('marks')
  }
  const rename=(r,l)=>{const f=h('input.rename',{type:'text',value:l.name,maxlength:'60','aria-label':'Layer name'}),end=keep=>{f.onblur=null;if(keep&&f.value.trim()&&f.value.trim()!==l.name)flag('Rename',l.id,x=>{x.name=f.value.trim()});else app.space.panels(true)};r.querySelector('.name').replaceWith(f);f.focus();f.select();f.onblur=()=>end(true);f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')end(true);if(e.key==='Escape')end(false)}}
  const looking=!!(find.word||find.type)
  const row=(l,deep)=>{
   if(looking&&!fits(l)){if(l.type==='group')for(const k of E.kids(d,l.id).reverse())row(k,0);return}const inside=!looking&&l.type==='group'&&E.kids(d,l.id),r=h('li',{role:'treeitem',draggable:'true','data-id':l.id,'data-tag':l.tag||null,'data-clip':l.clip||null,'data-off':E.isShown(d,l)?null:'','aria-selected':String(s.pick.includes(l.id)),'aria-expanded':inside?String(!l.closed):null,'aria-level':String(deep+1),style:{'--deep':deep}},
    tool(l.visible?'eye':'hidden',(l.visible?'Hide ':'Show ')+l.name,()=>flag(l.visible?'Hide layer':'Show layer',l.id,x=>{x.visible=!x.visible})),inside&&tool(l.closed?'right1':'down1',(l.closed?'Open ':'Close ')+l.name,()=>E.edit(app,'Group',q=>{q.layers.find(x=>x.id===l.id).closed=!l.closed},{quiet:true}),{cls:'fold'}),
    h('button.name',{type:'button',onclick:e=>choose(l,e),ondblclick:()=>rename(r,l),onkeydown:e=>{if(e.key==='F2'){e.preventDefault();rename(r,l)}}},l.clip&&h('i.clipped',{title:'Clipped to the layer below'},icon('clip')),h('i.pic',{'data-paint':s.ui.mask&&s.ui.mask!==l.id||!s.ui.mask?null:'off'},thumb(app,l)),h('span',{},l.name,(l.blend!=='normal'&&l.blend!=='through'||l.opacity<1)&&h('small',{},[l.opacity<1&&Math.round(l.opacity*100)+'%',l.blend!=='normal'&&l.blend!=='through'&&blendNames[l.blend]].filter(Boolean).join(', ')))),
    l.mask&&h('button.maskPic',{type:'button','data-off':l.mask.on?null:'','aria-pressed':String(s.ui.mask===l.id),title:'Mask of '+l.name+'. Click to paint on it, Shift + click to turn it on or off.','aria-label':'Mask of '+l.name,onclick:e=>{s.choose([l.id]);if(e.shiftKey)return C.changeMask(app,'Mask on or off',m=>{m.on=!m.on});s.set({mask:s.ui.mask===l.id?'':l.id})}},maskThumb(app,l)),tool(l.locked?'lock':'open',(l.locked?'Unlock ':'Lock ')+l.name,()=>flag(l.locked?'Unlock layer':'Lock layer',l.id,x=>{x.locked=!x.locked}),{'data-on':l.locked||null}))
   r.ondragstart=e=>{e.dataTransfer.setData('text/board-layer',l.id);e.dataTransfer.effectAllowed='move';r.classList.add('drag')};r.ondragend=()=>r.classList.remove('drag')
   r.ondragover=e=>{if(!e.dataTransfer.types.includes('text/board-layer'))return;e.preventDefault();const b=r.getBoundingClientRect(),y=(e.clientY-b.y)/b.height;r.dataset.drop=inside&&y>.3&&y<.8?'into':y<.5?'above':'below'};r.ondragleave=()=>delete r.dataset.drop
   r.ondrop=e=>{const id=e.dataTransfer.getData('text/board-layer'),where=r.dataset.drop;delete r.dataset.drop;if(!id)return;e.preventDefault();E.place(app,id,l.id,where)}
   list.append(r);if(inside&&!l.closed)for(const k of [...inside].reverse())row(k,deep+1)
  }
  const fill=()=>{list.replaceChildren();for(const l of E.kids(d,null).reverse())row(l,0);if(!list.children.length)list.append(h('li.nothing',{},'No layer fits.'))}
  list.onkeydown=e=>{const all=[...list.querySelectorAll('.name')],i=all.indexOf(e.target),n={ArrowDown:1,ArrowUp:-1}[e.key];if(i>=0&&n){e.preventDefault();e.stopPropagation();const next=all[i+n];if(next){const {id}=next.closest('[data-id]').dataset;s.choose([id]);requestAnimationFrame(()=>requestAnimationFrame(()=>$row(id)?.focus()))}}},list.onclick=e=>{if(e.target===list)s.choose([])}
  if(d.layers.length)fill()
  const some=s.pick.length,word=h('input',{type:'search',placeholder:'Find a layer','aria-label':'Find a layer',value:find.word}),kind=h('select',{'aria-label':'Kind of layer'},kindsOf.map(([v,n])=>h('option',{value:v},n)));kind.value=find.type;kind.onchange=()=>{find.type=kind.value;app.space.panels(true)};word.oninput=()=>{find.word=word.value;app.space.panels(true);const f=document.querySelector('#stack [type=search]');f.focus();f.setSelectionRange(f.value.length,f.value.length)};word.onkeydown=e=>{if(e.key==='Escape'){e.stopPropagation();find.word='';find.open=false;find.type='';app.space.panels(true)}}
  const looker=find.open&&h('div.finder',{},word,kind),alone=s.ui.solo&&h('div.solo',{},h('span',{},'Only some layers are shown.'),button('Show all',()=>app.space.isolate(false),{cls:'link'}))
  return [alone,looker,d.layers.length?list:h('div.empty',{},note('No layers yet. Import a picture, type something or start drawing.')),h('footer',{},tool('plus','New paint layer (Ctrl+Shift+N)',()=>E.insert(app,'New paint layer',[{type:'paint',name:'Paint'}])),tool('colors','New color fill',()=>E.insert(app,'New color fill',[{type:'fill',name:'Color fill',color:app.space.ink}])),tool('tone','New adjustment',()=>addTone(app)),tool('mask','Add mask',()=>C.addMask(app),{disabled:some!==1||!!s.picked[0]?.mask}),tool('group','Group (Ctrl+G)',()=>E.group(app),{disabled:!some}),tool('copy','Duplicate (Ctrl+J)',()=>E.duplicate(app),{disabled:!some}),tool('zoom','Find layers',()=>{find.open=!find.open;if(!find.open)find.word=find.type='';app.space.panels(true)},{'aria-pressed':String(find.open)}),tool('up','Bring forward (])',()=>E.order(app,1),{disabled:!some}),tool('down','Send backward ([)',()=>E.order(app,-1),{disabled:!some}),tool('trash','Delete',()=>E.remove(app),{disabled:!some}))]
 }
}
const $row=id=>document.querySelector('#stack [data-id="'+id+'"] .name')
