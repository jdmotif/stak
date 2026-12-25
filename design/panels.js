// The panels around the drawing table: the rail, the bar with the settings of the tool, the inspector and the layer stack.
// They are built from the same controls as the mockup panels, so every field follows undo by itself.
import {limits} from '../mockup-core.mjs'
import {blendNames,cmOf,designBlends,designShapes,fromPixels,layerTags,toPixels} from '../design-core.mjs'
import {inkColors} from '../mockup/colors.js'
import {garments} from '../mockup/garments.js'
import {palette} from '../mockup/panels.js'
import {fonts,loadFont,textSize} from '../mockup/type.js'
import {button,choice,color,follow,h,icon,input,note,number,remember,section,select,slider,toggle,tool} from '../mockup/ui.js'
import {canvasOf} from '../mockup/noise.js'
import {brushes,tipOf} from './brush.js'
import * as dialogs from './dialogs.js'
import * as E from './edit.js'
import {frameOf} from './painter.js'
import {drawShape,shapeNames} from './shapes.js'
import {around,at,invert,move,mul,read,rotate,scale,sizeOf} from './matrix.js'

const hands=[['create','Create',[['brush','Brush','B'],['eraser','Eraser','E'],['text','Text','T'],['shape','Shape','U']]],['modify','Modify',[['select','Select','V'],['pick','Pick color','I'],['hand','Hand','H'],['zoom','Zoom','Z']]]]
const presents=[['garments','Garment'],['colors','Color'],['backgrounds','Backdrop'],['models','Models']]
const names=Object.fromEntries(hands.flatMap(g=>g[2].map(([id,n])=>[id,n])))
const glyphs={brush:'brush',eraser:'eraser',text:'text',shape:'shape',select:'select',pick:'dropper',hand:'pan',zoom:'zoom'}
const units=[['px','px'],['in','in'],['cm','cm'],['mm','mm']]
export function railOf(app){
 const {space}=app,hand=([id,n,key])=>h('button',{type:'button','data-hand':id,'aria-pressed':'false','aria-label':n,title:n+' ('+key+')',onclick:()=>space.use(id)},icon(glyphs[id]),h('span',{},n))
 return [...hands.map(([id,title,list])=>h('div.set',{role:'group','aria-label':title},h('small',{},title),list.map(hand),id==='create'&&h('button',{type:'button','aria-label':'Import a picture',title:'Import a picture (Ctrl+Shift+I)',onclick:()=>app.chooseFiles('design')},icon('upload'),h('span',{},'Import')))),
  h('div.set',{role:'group','aria-label':'Present'},h('small',{},'Present'),presents.map(([id,n])=>h('button',{type:'button','data-present':id,'aria-pressed':'false','aria-label':n,title:n,onclick:()=>space.present(id)},icon(id),h('span',{},n)))),
  h('div.phone',{},[['create','Create','plus'],['modify','Modify','settings'],['layers','Layers','layers']].map(([id,n,i])=>h('button',{type:'button','data-sheet':id,'aria-pressed':'false',onclick:()=>space.open(id)},icon(i),h('span',{},n))),h('button',{type:'button',onclick:()=>space.present('garments')},icon('garments'),h('span',{},'Garment')))]
}
// On a phone the tools to make something with open from below.
export const sheetOf={key:app=>[app.space.tool],build:app=>h('div.makers',{},[...hands[0][2],...hands[1][2]].map(([id,n])=>h('button',{type:'button','aria-pressed':String(app.space.tool===id),onclick:()=>{app.space.use(id);app.space.open('')}},icon(glyphs[id]),h('span',{},n))),h('button',{type:'button',onclick:()=>{app.space.open('');app.chooseFiles('design')}},icon('upload'),h('span',{},'Import')),h('button',{type:'button',onclick:()=>{app.space.open('');E.insert(app,'New color fill',[{type:'fill',name:'Color fill',color:app.space.ink}])}},icon('colors'),h('span',{},'Color fill')))}
const mark=(id,l)=>{const c=canvasOf(40),x=c.getContext('2d');x.translate(20,20);drawShape(x,{shape:id,w:id==='line'?32:30,h:id==='line'?4:30,radius:0,sides:6,inner:.45,fill:'#f5f5f7'});return c}
const shapeRow=(get,set)=>{const row=h('div.shapeRow',{role:'group','aria-label':'Shape'},designShapes.map(id=>h('button',{type:'button',title:shapeNames[id],'aria-label':shapeNames[id],onclick:()=>set(id)},mark(id))));follow(()=>[...row.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(designShapes[i]===get()))));return row}
const ink=(app,label,get,set)=>{const c=h('input',{type:'color','aria-label':label}),w=h('label.well.ink',{title:label},c);c.oninput=()=>set(c.value);c.onchange=()=>remember(c.value);follow(()=>{c.value=get()||'#000000';w.style.setProperty('--c',c.value)});return w}
// ----- The bar under the top: only what belongs to the tool in hand.
export const bar={
 key:app=>{const {tool}=app.space,{pick}=app.state;return [tool,!!app.state.design,tool==='select'?[pick.length,app.state.picked[0]?.type,app.state.picked[0]?.id]:0,app.space.brush.kind,app.space.set.shapes.fill===null]},
 build(app){
  const {space}=app,{tool:t}=space,s=app.state;if(!s.design)return h('div.kit',{},note('Make an artboard to start drawing.'))
  const title=h('b.what',{},icon(glyphs[t]),h('span',{},names[t]))
  if(t==='brush'||t==='eraser'){
   const get=k=>()=>space.brush[k],set=k=>v=>space.tune({[k]:v}),kind=h('div.brushes',{role:'group','aria-label':'Brush'},brushes.map(b=>{const c=canvasOf(64,24),x=c.getContext('2d'),tip=tipOf(b.tip==='dots'?'round':b.tip,b.tip==='dots'?4:13,b.hardness,'#f5f5f7');for(let i=0;i<60;i++){const u=i/59;x.globalAlpha=b.tip==='dots'?.7:Math.min(1,b.flow*(b.id==='soft'?1.6:1));const k=b.thin?.35+.65*Math.sin(Math.PI*u):1,d=tip.width*k,jx=b.tip==='dots'?Math.sin(i*91)*7:0,jy=b.tip==='dots'?Math.cos(i*47)*8:0;x.drawImage(tip,8+u*48-d/2+jx,12+Math.sin(u*6)*3-d/2+jy,d,d)}return h('button',{type:'button',title:b.name,'aria-label':b.name,'aria-pressed':String(space.brush.kind===b.id),onclick:()=>space.tune({kind:b.id,hardness:b.hardness,opacity:b.opacity,flow:b.flow,smooth:b.smooth})},c)}))
   // The size runs in even steps for the hand: small sizes need more room than large ones.
   return h('div.kit',{},title,t==='brush'&&ink(app,'Color',()=>space.ink,c=>space.setInk(c)),kind,slider('Size',{get:()=>Math.sqrt(space.brush.size),set:v=>space.tune({size:Math.max(1,Math.round(v*v))}),min:1,max:Math.sqrt(1500),step:.1,show:v=>v*v,read:v=>Math.sqrt(v),unit:'px'}),slider('Opacity',{get:get('opacity'),set:set('opacity'),min:.01}),slider('Flow',{get:get('flow'),set:set('flow'),min:.01}),slider('Hardness',{get:get('hardness'),set:set('hardness')}),slider('Smoothing',{get:get('smooth'),set:set('smooth')}))
  }
  if(t==='shape')return h('div.kit',{},title,shapeRow(()=>space.shape,v=>space.keep({shape:v})),ink(app,'Fill color',()=>space.ink,c=>space.setInk(c)),toggle('Filled',{get:()=>space.set.shapes.fill!==null,set:v=>space.keep({shapes:{...space.set.shapes,fill:v?undefined:null,...(!v&&!space.set.shapes.stroke&&{stroke:space.ink})}})}),toggle('Outline',{get:()=>!!space.set.shapes.stroke,set:v=>space.keep({shapes:{...space.set.shapes,stroke:v?space.ink:null,...(!v&&{fill:undefined})}})}),note('Drag on the artboard. Hold Shift for equal sides.'))
  if(t==='text')return h('div.kit',{},title,ink(app,'Text color',()=>space.ink,c=>space.setInk(c)),select('Font',fontList(),{get:()=>space.type.font||'STAK Display',set:v=>space.keep({type:{...space.type,font:v,weight:fonts.find(f=>f.name===v).weights.includes(700)?700:fonts.find(f=>f.name===v).weights[0]}})}),note('Click on the artboard and type. Click existing text to change it.'))
  if(t==='pick')return h('div.kit',{},title,ink(app,'Color',()=>space.ink,c=>space.setInk(c)),(()=>{const o=h('output.mono');follow(()=>{o.textContent=space.ink.toUpperCase()});return o})(),note('Click a color on the artboard to use it.'))
  if(t==='hand'||t==='zoom')return h('div.kit',{},title,button('Fit artboard',()=>space.desk.reset(),{cls:'outline'}),button('100%',()=>space.desk.real(),{cls:'outline'}),note(t==='hand'?'Drag to move around. Hold Space to do this with any tool.':'Click to zoom in, with Alt to zoom out. Drag sideways to zoom smoothly.'))
  if(!s.pick.length)return h('div.kit',{},title,button('Import',()=>app.chooseFiles('design'),{name:'upload',cls:'outline'}),button('Text',()=>space.use('text'),{name:'text',cls:'outline'}),button('Brush',()=>space.use('brush'),{name:'brush',cls:'outline'}),note('Click a layer to select it.'))
  const many=s.pick.length>1,first=s.picked[0]
  return h('div.kit',{},title,h('div.row.tight',{},[['left','Align left'],['center','Center'],['right','Align right'],['top','Align top'],['middle','Middle'],['bottom','Align bottom']].map(([k,n])=>tool(k,n+(many?'':' of the artboard'),()=>E.align(app,k)))),s.pick.length>2&&h('div.row.tight',{},tool('spacex','Space evenly across',()=>E.spread(app,'x')),tool('spacey','Space evenly down',()=>E.spread(app,'y'))),
   h('div.row.tight',{},tool('flipx','Flip sideways',()=>E.flip(app,'x')),tool('flipy','Flip upside down',()=>E.flip(app,'y')),tool('turnright','Turn right',()=>E.turn(app,90))),h('div.row.tight',{},tool('copy','Duplicate (Ctrl+J)',()=>E.duplicate(app)),many&&tool('group','Group (Ctrl+G)',()=>E.group(app)),tool('trash','Delete',()=>E.remove(app))),
   !many&&first?.type==='text'&&button('Edit text',()=>space.desk.write(first.id),{name:'text',cls:'outline'}),(many||first&&first.type!=='paint')&&button(many||first.type==='group'?'Merge':'Make paintable',()=>space.flatten(),{name:'brush',cls:'outline',title:'Turns this into one paint layer that you can draw and erase on'}))
 }
}
const fontList=()=>[...new Set(fonts.map(f=>f.group))].map(g=>[g,fonts.filter(f=>f.group===g).map(f=>[f.name,f.name])])
const weights={100:'Thin',200:'Extra light',300:'Light',400:'Regular',500:'Medium',600:'Semibold',700:'Bold',800:'Extra bold',900:'Black'}
// ----- The inspector: everything about the selection, or about the artboard when nothing is selected.
export const inspector={
 key:app=>{const s=app.state,l=s.picked[0],d=s.design;return [d?.id,s.pick,l&&[l.type,l.locked,l.fixed,l.shape,l.text?.font,l.text?.shape,l.fill===null,!!l.stroke],s.pick.length?0:[d?.background===null,d?.w,d?.h,s.project.garment,s.project.layers.filter(x=>x.design).map(x=>[x.id,x.design,x.name,x.panel])],app.space.unit]},
 build(app){const s=app.state;if(!s.design)return h('div',{},note('No artboard yet.'),button('New artboard',()=>dialogs.newBoard(app),{cls:'primary'}));return s.pick.length?layerSide(app):boardSide(app)}
}
const fold=(title,...kids)=>{const key='stak.fold.'+title,d=h('details.block',{open:sessionStorage.getItem(key)!=='0'},h('summary',{},title),h('div',{},...kids));d.ontoggle=()=>sessionStorage.setItem(key,d.open?'1':'0');return d}
const unitPick=app=>choice('Unit',units,{get:()=>app.space.unit,set:v=>app.space.keep({unit:v})})
function boardSide(app){
 const s=app.state,d=()=>s.design,g=garments[s.project.garment],on=s.project.layers.filter(l=>l.design===s.design.id),free=d().background===null,places=g.places
 return h('div',{},fold('Artboard',input('Name',{get:()=>d()?.name,set:v=>{if(v.trim())E.edit(app,'Rename artboard',q=>{q.name=v.slice(0,60)},{merge:'boardname'})},max:60}),
   h('div.facts',{},h('span',{},d().w+' × '+d().h+' px'),h('span',{},(d().w/d().ppi).toFixed(2)+' × '+(d().h/d().ppi).toFixed(2)+' in'),h('span',{},cmOf(d().w,d().ppi).toFixed(1)+' × '+cmOf(d().h,d().ppi).toFixed(1)+' cm'),h('span',{},d().ppi+' PPI')),button('Change size',()=>dialogs.resize(app),{cls:'outline wide'}),unitPick(app)),
  fold('Background',toggle('Transparent',{get:()=>d()?.background===null,set:v=>E.edit(app,'Background',q=>{q.background=v?null:'#ffffff'})}),!free&&color('Color',{get:()=>d()?.background||'#ffffff',set:v=>E.edit(app,'Background',q=>{q.background=v},{merge:'ground'}),saved:palette(app),presets:inkColors}),!free&&note('This color is printed too.')),
  fold('On the '+g.name.toLowerCase(),on.length?h('ul.where',{},on.map(l=>h('li',{},h('button',{type:'button',onclick:()=>{if(app.space.on==='design')app.space.go('split');s.select([l.id]);app.show(l.panel)}},h('b',{},g.panels[l.panel].name),h('small',{},l.w.toFixed(1)+' × '+l.h.toFixed(1)+' cm')),tool('trash','Take off the '+g.panels[l.panel].name.toLowerCase(),()=>s.edit('Take off garment',p=>{p.layers=p.layers.filter(x=>x.id!==l.id)}))))):note('This artwork is not on the garment yet.'),
   select('Place it on',[['','Choose a place'],...places.map(p=>[p.id,p.name])],{get:()=>'',set:v=>{if(v)app.space.toGarment(v)}})))
}
function layerSide(app){
 const s=app.state,{space}=app,first=s.picked[0],l=()=>s.picked[0]||first,many=s.pick.length>1,ppi=()=>s.design?.ppi||300,u=()=>space.unit,out=px=>fromPixels(px,u(),ppi()),into=v=>{const p=toPixels(v,u(),ppi());return u()==='px'?v:p},places=()=>u()==='px'?0:2,step=u()==='px'?1:u()==='mm'?1:.1
 const ch=(n,fn,m)=>E.change(app,n,fn,m),box=()=>s.design&&E.boundsOf(app,s.design,s.pick)||{x:0,y:0,w:0,h:0},free=!s.picked.some(x=>E.isLocked(s.design,x)),moves=first.type!=='fill'
 const head=h('div.whose',{},input(many?s.pick.length+' layers':'Name',{get:()=>many?'':l().name,set:v=>{if(v.trim()&&!many)E.edit(app,'Rename',d=>{d.layers.find(x=>x.id===first.id).name=v.slice(0,60)},{merge:'name'+first.id})},max:60}));if(many)head.replaceChildren(h('b',{},s.pick.length+' layers'))
 if(!free)return h('div',{},head,note('This layer is locked. Unlock it to make changes.'),button('Unlock',()=>E.edit(app,'Unlock',d=>{for(const x of d.layers)if(s.pick.includes(x.id)||d.layers.some(g=>g.locked&&s.pick.includes(x.id)&&E.below(d,g.id).includes(x.id)))x.locked=false;for(const id of s.pick)for(let g=d.layers.find(x=>x.id===id);g;g=d.layers.find(x=>x.id===g.parent))g.locked=false}),{name:'open',cls:'outline'}))
 // One layer is measured along its own sides, so turning it does not change its width.
 const one=()=>!many&&first.type!=='group'&&l().m?read(l().m):null,own=()=>{const f=space.desk.frame();return f?{w:Math.abs(f.w*Math.hypot(f.m[0],f.m[1])),h:Math.abs(f.h*Math.hypot(f.m[2],f.m[3]))}:{w:0,h:0}}
 const resize=(side,v)=>{const px=into(v),b=box(),o=own();if(!(px>=.5)||!o[side])return;const k=px/o[side],lock=space.ratio!==false||first.type==='text',f=space.desk.frame(),t=mul(f.m,mul(around(scale(side==='w'||lock?k:1,side==='h'||lock?k:1),f.x+f.w/2,f.y+f.h/2),invert(f.m)));E.transform(app,'Resize',t,'size'+side)}
 const place=moves&&fold('Place and size',h('div.numbers',{},number('X',{get:()=>out(box().x),set:v=>E.transform(app,'Move',move(into(v)-box().x,0),'x'),unit:u,step,places:places()}),number('Y',{get:()=>out(box().y),set:v=>E.transform(app,'Move',move(0,into(v)-box().y),'y'),unit:u,step,places:places()}),number('Width',{get:()=>out(own().w),set:v=>resize('w',v),unit:u,step,places:places()}),number('Height',{get:()=>out(own().h),set:v=>resize('h',v),unit:u,step,places:places()}),
   one()&&number('Rotation',{get:()=>one()?.r||0,set:v=>{const b=space.desk.frame(),[x,y]=at(b.m,b.x+b.w/2,b.y+b.h/2);E.transform(app,'Rotate',around(rotate(v-one().r),x,y),'r')},unit:()=>'°',places:1})),toggle('Keep proportions',{get:()=>space.ratio!==false,set:v=>{space.ratio=v}}),unitPick(app))
 const look=fold('Appearance',slider('Opacity',{get:()=>l().opacity,set:v=>ch('Opacity',x=>{x.opacity=v},'opacity')}),select('Blend',[...(s.picked.every(x=>x.type==='group')?['through']:[]),...designBlends].map(b=>[b,blendNames[b]]),{get:()=>l().blend,set:v=>ch('Blend mode',x=>{x.blend=v})}),
  toggle('Lock position',{get:()=>l().fixed,set:v=>ch('Lock position',x=>{x.fixed=v})}),first.type==='paint'&&toggle('Keep transparency',{get:()=>l().alphaLock,set:v=>ch('Keep transparency',x=>{x.alphaLock=v})},'Paint only where there already is paint'),
  h('div.tags',{role:'group','aria-label':'Label color'},h('span',{},'Label'),layerTags.map(t=>{const b=h('button',{type:'button','data-tag':t||'none','aria-label':t||'No label',title:t?t[0].toUpperCase()+t.slice(1):'No label',onclick:()=>ch('Label',x=>{x.tag=t})});follow(()=>b.setAttribute('aria-pressed',String(l().tag===t)));return b})))
 return h('div',{},head,!many&&ownSide(app,l,first,ch),place,look)
}
function ownSide(app,l,first,ch){
 const s=app.state,{space}=app,colors=(name,get,set)=>color(name,{get,set,saved:palette(app),presets:inkColors})
 if(first.type==='image'){
  const a=s.project.art[first.art],meter=h('div.dpi');follow(()=>{const v=l(),q=Math.round((s.design?.ppi||300)/sizeOf(v.m||[1,0,0,1])),svg=a?.type==='image/svg+xml';meter.dataset.level=q>=300||svg?'good':q>=150?'fair':'low';meter.replaceChildren(h('b',{},q+' PPI'),h('span',{},q>=300?'Sharp at this size':q>=150?'Fine, but not crisp':'Too few pixels for this size'))})
  return fold('Picture',h('div.facts',{},h('span',{title:a?.name},a?.name),h('span',{},a?.w+' × '+a?.h+' px'),h('span',{},a?.alpha?'Transparent background':'Solid background')),meter,h('div.pair',{},button('Replace',()=>app.chooseFiles('swap'),{cls:'outline'}),button('Make paintable',()=>space.flatten(),{cls:'outline'})),note('The original file is kept at its full size.'))
 }
 if(first.type==='paint')return fold('Paint',h('div.pair',{},button('Draw',()=>space.use('brush'),{name:'brush',cls:'outline'}),button('Erase',()=>space.use('eraser'),{name:'eraser',cls:'outline'})))
 if(first.type==='fill')return fold('Color fill',colors('Color',()=>l().color,v=>ch('Color',x=>{x.color=v},'fill')))
 if(first.type==='group')return fold('Group',h('div.pair',{},button('Ungroup',()=>E.ungroup(app),{cls:'outline'}),button('Merge',()=>space.flatten(),{cls:'outline'})))
 if(first.type==='shape')return fold('Shape',shapeRow(()=>l().shape,v=>ch('Shape',x=>{x.shape=v})),toggle('Filled',{get:()=>l().fill!==null,set:v=>ch('Fill',x=>{x.fill=v?space.ink:null;if(!v)x.stroke||=space.ink})}),first.fill!==null&&colors('Fill',()=>l().fill||'#000000',v=>ch('Fill',x=>{x.fill=v},'fill')),toggle('Outline',{get:()=>!!l().stroke,set:v=>ch('Outline',x=>{x.stroke=v?'#1d1d1f':null;if(!v)x.fill||=space.ink})}),first.stroke&&colors('Outline',()=>l().stroke||'#000000',v=>ch('Outline',x=>{x.stroke=v},'stroke')),
  first.stroke&&slider('Outline width',{get:()=>Math.sqrt(l().strokeWidth),set:v=>ch('Outline width',x=>{x.strokeWidth=v*v},'sw'),min:0,max:20,step:.1,show:v=>Math.round(v*v),read:v=>Math.sqrt(v),unit:'px'}),first.shape==='rect'&&slider('Round corners',{get:()=>l().radius,set:v=>ch('Corners',x=>{x.radius=v},'radius')}),['polygon','star'].includes(first.shape)&&slider(first.shape==='star'?'Points':'Sides',{get:()=>l().sides,set:v=>ch('Sides',x=>{x.sides=v},'sides'),min:3,max:24,step:1,show:v=>v,read:v=>Math.round(v),unit:''}),first.shape==='star'&&slider('Depth',{get:()=>1-l().inner,set:v=>ch('Depth',x=>{x.inner=1-v},'inner'),min:.05,max:.95}))
 const t=()=>l().text||first.text,set=(name,next,merge)=>ch(name,x=>E.retype(x,next),merge),font=fonts.find(f=>f.name===first.text.font)
 return fold('Text',input('Words',{get:()=>t().value,set:v=>set('Edit text',{value:v||' '},'value'),rows:2,max:limits.text}),select('Font',fontList(),{get:()=>t().font,set:async v=>{await loadFont(v);const f=fonts.find(x=>x.name===v),w=f.weights.reduce((a,b)=>Math.abs(b-t().weight)<Math.abs(a-t().weight)?b:a);set('Font',{font:v,weight:w})}}),
  font?.weights.length>1&&select('Weight',font.weights.map(w=>[String(w),weights[w]]),{get:()=>String(t().weight),set:v=>set('Weight',{weight:Number(v)})}),
  number('Letter size',{get:()=>t().size,set:v=>set('Letter size',{size:Math.min(8000,Math.max(4,v))},'size'),unit:()=>'px',step:4,places:0}),colors('Color',()=>t().color,v=>{set('Text color',{color:v},'tcolor')}),
  choice('Alignment',[['left','Align left','left'],['center','Center','center'],['right','Align right','right']],{get:()=>t().align,set:v=>set('Alignment',{align:v})}),slider('Letter spacing',{get:()=>t().spacing,set:v=>set('Letter spacing',{spacing:v},'spacing'),min:-.3,max:1}),slider('Line height',{get:()=>t().line,set:v=>set('Line height',{line:v},'line'),min:.5,max:3}),toggle('All capitals',{get:()=>t().caps,set:v=>set('Capitals',{caps:v})}),
  select('Path',[['none','Straight'],['arc','Arched'],['valley','Curved down'],['circle','Circle'],['vertical','Vertical']],{get:()=>t().shape,set:v=>set('Text path',{shape:v})}),['arc','valley'].includes(first.text.shape)&&slider('Bend',{get:()=>t().bend,set:v=>set('Bend',{bend:v},'bend'),min:5,max:100,step:1,show:v=>v,read:v=>v}),
  toggle('Outline only',{get:()=>t().outline,set:v=>set('Outline',{outline:v})}),slider('Outline width',{get:()=>t().stroke,set:v=>set('Outline width',{stroke:v},'stroke')}),colors('Outline color',()=>t().strokeColor,v=>set('Outline color',{strokeColor:v},'scolor')),slider('Drop shadow',{get:()=>t().shadow,set:v=>set('Drop shadow',{shadow:v},'shadow')}),colors('Shadow color',()=>t().shadowColor,v=>set('Shadow color',{shadowColor:v},'shcolor')))
}
// ----- The layer stack. The top row is the top layer.
const thumbs=new Map()
function thumb(app,l){
 if(l.type==='group')return icon('group');if(l.type==='fill')return h('i.dot',{style:{'--c':l.color}})
 const {name,visible,locked,fixed,parent,tag,m,opacity,blend,...rest}=l,key=JSON.stringify(rest);let c=thumbs.get(key);if(c)return c.cloneNode?copy(c):c
 if(l.type==='paint'&&!l.art)return icon('brush')
 const f=frame(app,l);if(!f?.w)return icon(l.type==='image'?'artwork':l.type==='paint'?'brush':'shape')
 c=canvasOf(64);const k=58/Math.max(f.w,f.h),d={w:64,h:64,background:null,layers:[{...l,m:[k,0,0,k,32-(f.x+f.w/2)*k,32-(f.y+f.h/2)*k],opacity:1,blend:'normal',visible:true,parent:null}]};app.painter.draw(c.getContext('2d'),d,[1,0,0,1,0,0]);if(app.painter.missing)return icon('artwork')
 if(thumbs.size>400)thumbs.clear();thumbs.set(key,c);return copy(c)
}
export const forgetThumbs=()=>thumbs.clear()
const copy=c=>{const o=canvasOf(64);o.getContext('2d').drawImage(c,0,0);return o}
const frame=(app,l)=>frameOf(l,app.sources,app.state.project.art)
export const stack={
 key:app=>{const s=app.state;return [s.design?.id,s.design?.layers.map(l=>[l.id,l.name,l.visible,l.locked,l.parent,l.closed,l.tag,l.art,l.type==='image'?!!app.sources.images.get(l.art):l.type==='paint'?!!app.sources.surfaces.get(l.art):0,l.text,l.color,l.fill,l.stroke,l.shape,l.type==='shape'?[Math.round(l.w),Math.round(l.h)]:0]),s.pick]},
 build(app){
  const s=app.state,d=s.design;if(!d)return h('div')
  const list=h('ol.stack',{role:'tree','aria-label':'Layers','aria-multiselectable':'true'}),flag=(name,id,fn)=>E.edit(app,name,q=>{fn(q.layers.find(x=>x.id===id))})
  const choose=(l,e)=>{
   const all=[...list.querySelectorAll('[data-id]')].map(r=>r.dataset.id);if(e.shiftKey&&s.pick.length){const [a,b]=[all.indexOf(s.pick[0]),all.indexOf(l.id)].sort((x,y)=>x-y);s.choose([s.pick[0],...all.slice(Math.max(0,a),b+1)])}
   else if(e.ctrlKey||e.metaKey)s.choose(s.pick.includes(l.id)?s.pick.filter(i=>i!==l.id):[...s.pick,l.id]);else s.choose([l.id]);app.space.desk.draw('marks')
  }
  const rename=(r,l)=>{const f=h('input.rename',{type:'text',value:l.name,maxlength:'60','aria-label':'Layer name'}),end=keep=>{f.onblur=null;if(keep&&f.value.trim()&&f.value.trim()!==l.name)flag('Rename',l.id,x=>{x.name=f.value.trim()});else app.space.panels(true)};r.querySelector('.name').replaceWith(f);f.focus();f.select();f.onblur=()=>end(true);f.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')end(true);if(e.key==='Escape')end(false)}}
  const row=(l,deep)=>{
   const inside=l.type==='group'&&E.kids(d,l.id),r=h('li',{role:'treeitem',draggable:'true','data-id':l.id,'data-tag':l.tag||null,'data-off':E.isShown(d,l)?null:'','aria-selected':String(s.pick.includes(l.id)),'aria-expanded':inside?String(!l.closed):null,'aria-level':String(deep+1),style:{'--deep':deep}},
    tool(l.visible?'eye':'hidden',(l.visible?'Hide ':'Show ')+l.name,()=>flag(l.visible?'Hide layer':'Show layer',l.id,x=>{x.visible=!x.visible})),inside&&tool(l.closed?'right1':'down1',(l.closed?'Open ':'Close ')+l.name,()=>E.edit(app,'Group',q=>{q.layers.find(x=>x.id===l.id).closed=!l.closed},{quiet:true}),{cls:'fold'}),
    h('button.name',{type:'button',onclick:e=>choose(l,e),ondblclick:()=>rename(r,l),onkeydown:e=>{if(e.key==='F2'){e.preventDefault();rename(r,l)}}},h('i.pic',{},thumb(app,l)),h('span',{},l.name,(l.blend!=='normal'&&l.blend!=='through'||l.opacity<1)&&h('small',{},[l.opacity<1&&Math.round(l.opacity*100)+'%',l.blend!=='normal'&&l.blend!=='through'&&blendNames[l.blend]].filter(Boolean).join(', ')))),
    tool(l.locked?'lock':'open',(l.locked?'Unlock ':'Lock ')+l.name,()=>flag(l.locked?'Unlock layer':'Lock layer',l.id,x=>{x.locked=!x.locked}),{'data-on':l.locked||null}))
   r.ondragstart=e=>{e.dataTransfer.setData('text/board-layer',l.id);e.dataTransfer.effectAllowed='move';r.classList.add('drag')};r.ondragend=()=>r.classList.remove('drag')
   r.ondragover=e=>{if(!e.dataTransfer.types.includes('text/board-layer'))return;e.preventDefault();const b=r.getBoundingClientRect(),y=(e.clientY-b.y)/b.height;r.dataset.drop=inside&&y>.3&&y<.8?'into':y<.5?'above':'below'};r.ondragleave=()=>delete r.dataset.drop
   r.ondrop=e=>{const id=e.dataTransfer.getData('text/board-layer'),where=r.dataset.drop;delete r.dataset.drop;if(!id)return;e.preventDefault();E.place(app,id,l.id,where)}
   list.append(r);if(inside&&!l.closed)for(const k of [...inside].reverse())row(k,deep+1)
  }
  for(const l of E.kids(d,null).reverse())row(l,0)
  list.onkeydown=e=>{const all=[...list.querySelectorAll('.name')],i=all.indexOf(e.target),n={ArrowDown:1,ArrowUp:-1}[e.key];if(i>=0&&n){e.preventDefault();e.stopPropagation();const next=all[i+n];if(next){const {id}=next.closest('[data-id]').dataset;s.choose([id]);requestAnimationFrame(()=>requestAnimationFrame(()=>$row(id)?.focus()))}}},list.onclick=e=>{if(e.target===list)s.choose([])}
  const some=s.pick.length
  return [d.layers.length?list:h('div.empty',{},note('No layers yet. Import a picture, type something or start drawing.')),h('footer',{},tool('plus','New paint layer (Ctrl+Shift+N)',()=>E.insert(app,'New paint layer',[{type:'paint',name:'Paint'}])),tool('colors','New color fill',()=>E.insert(app,'New color fill',[{type:'fill',name:'Color fill',color:app.space.ink}])),tool('group','Group (Ctrl+G)',()=>E.group(app),{disabled:!some}),tool('copy','Duplicate (Ctrl+J)',()=>E.duplicate(app),{disabled:!some}),tool('up','Bring forward (])',()=>E.order(app,1),{disabled:!some}),tool('down','Send backward ([)',()=>E.order(app,-1),{disabled:!some}),tool('trash','Delete',()=>E.remove(app),{disabled:!some}))]
 }
}
const $row=id=>document.querySelector('#stack [data-id="'+id+'"] .name')
