// Sections of the inspector: selection, brush, mask, lines and paths, bending, reusable artwork and lettering.
import {uid} from '../mockup-core.mjs'
import {reaches,warpKinds} from '../design-core.mjs'
import {inkColors} from '../mockup/colors.js'
import {fonts,loadFont,layout} from '../mockup/type.js'
import {palette} from '../mockup/panels.js'
import {ask,button,choice,color,dialog,follow,h,note,number,select,slider,toggle,tool} from '../mockup/ui.js'
import {save} from '../mockup/export.js'
import * as A from './area.js'
import {brushGroups,brushOf,brushes,cleanBrush,learn,strip,textureNames,tipNames} from './brush.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {inkField} from './tones.js'
import {around,invert,move,mul,read,rotate,scale} from './matrix.js'

// What Essentials keeps behind “More options”.
const advanced=new Set(['Place and size','Bend','Lettering','Single words','Reusable artwork','Place reusable artwork','Combine shapes','Together','Mask'])
export const fold=(title,...kids)=>{const key='stak.fold.'+title,d=h('details.block',{'data-adv':advanced.has(title)||null,open:sessionStorage.getItem(key)!=='0'},h('summary',{},title),h('div',{},...kids));d.ontoggle=()=>sessionStorage.setItem(key,d.open?'1':'0');return d}
const raw=v=>v,rough=(label,get,set,min,max,unit='px',step=1)=>slider(label,{get,set,min,max,step,show:raw,read:raw,unit})
const again=app=>app.space.panels(true)
// One line of text in a small window. Gives the text, or nothing when it is closed.
export const askText=(title,label,value='',yes='Save')=>new Promise(done=>{
 let out='';const f=h('input',{type:'text',maxlength:'60',value,'aria-label':label}),ok=()=>{out=f.value.trim();if(out)d.close()},d=dialog(title,h('label.field',{},h('span',{},label),f),{cls:'small',onclose:()=>done(out),actions:[button('Cancel',()=>d.close(),{cls:'outline'}),button(yes,ok,{cls:'primary'})]});f.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok()}};f.focus();f.select()
})
// ----- Selection
export const howRow=(get,set)=>choice('A new selection',[['new','Replaces the old one','one'],['add','Is added','join2'],['cut','Is taken off','cut2'],['meet','Keeps what both share','meet2']],{get,set})
export function areaSide(app){
 const s=app.state,{space}=app,on=()=>!!s.area,saved=s.design.saved||[],by=()=>space.reshapeBy||8,shape=(name,fn)=>button(name,()=>C.reshape(app,name+' selection',fn),{cls:'outline'})
 return fold('Selection',h('div.pair',{},button('All',()=>C.selectAll(app),{cls:'outline'}),button('None',()=>C.selectNone(app),{cls:'outline',disabled:!on()}),button('Invert',()=>C.selectInverse(app),{cls:'outline',title:'Invert (Ctrl+Shift+I)'}),button('From layer',()=>C.selectLayers(app),{cls:'outline',disabled:!s.pick.length,title:'Selects what the layer paints'}),button('Clear parts',()=>C.selectLayers(app,true),{cls:'outline',disabled:!s.pick.length,title:'Selects where the layer is transparent'}),button('Color range',()=>colorRange(app),{cls:'outline'})),
  on()&&[rough('By',by,v=>{space.reshapeBy=v;space.refresh()},1,200),h('div.pair',{},shape('Grow',(d,a)=>A.grow(d,a,by())),shape('Shrink',(d,a)=>A.grow(d,a,-by())),shape('Soften',(d,a)=>A.feather(d,a,by())),shape('Smooth',(d,a)=>A.smooth(d,a,by())),shape('Edge only',(d,a)=>A.border(d,a,by())),button('Move or turn',()=>turnArea(app),{cls:'outline'})),
   h('h4',{},'Use it'),h('div.pair',{},button('Fill',()=>C.fill(app),{name:'bucket',cls:'outline'}),button('Clear',()=>C.clear(app),{name:'eraser',cls:'outline',disabled:!s.pick.length}),button('Copy to layer',()=>C.liftLayer(app),{name:'copy',cls:'outline'}),button('Cut to layer',()=>C.liftLayer(app,true),{name:'copy',cls:'outline',disabled:s.pick.length!==1}),button('Make mask',()=>C.addMask(app),{name:'mask',cls:'outline',disabled:s.pick.length!==1}),button('Keep it',async()=>{const n=await askText('Keep selection','Name','Selection '+(saved.length+1));if(n)C.keepSelection(app,n)},{name:'check',cls:'outline'}))],
  saved.length>0&&[h('h4',{},'Kept selections'),h('ul.where',{},saved.map(x=>h('li',{},h('button',{type:'button',onclick:()=>C.useSelection(app,x.id,space.set.area.how)},h('b',{},x.name)),tool('trash','Forget “'+x.name+'”',()=>C.dropSelection(app,x.id)))))])
}
// Pixels close to one color, wherever they are.
function colorRange(app){
 const {space}=app,s=app.state,was=s.zone,o={color:space.ink,near:space.set.area.tolerance},merge=uid(),info=h('p.note',{role:'status'})
 const run=async()=>{await app.sources.all([s.design]);const a=inRange(app,o.color,o.near);s.mark('Color range',a.box.w?a:null,{merge});info.textContent=a.tiles.size?'':'No pixel is this close to the color.'};let wait=0;const soon=()=>{clearTimeout(wait);wait=setTimeout(run,120)}
 const d=dialog('Color range',h('div',{},color('Color',{get:()=>o.color,set:v=>{o.color=v;soon()},saved:palette(app),presets:inkColors}),rough('Tolerance',()=>o.near,v=>{o.near=v;soon()},0,255,''),info,note('Every pixel of the artboard that is close to this color is selected.')),{cls:'small beside',actions:[button('Cancel',()=>{clearTimeout(wait);if(s.past.at(-1)?.merge===merge){s.undo();s.future.pop()}s.zone=was;app.space.desk.draw('marks');d.close()},{cls:'outline'}),button('Done',()=>{s.seal();d.close()},{cls:'primary'})]});run()
}
export function inRange(app,ink,near){
 const d=app.state.design,rgb=[1,3,5].map(i=>parseInt(ink.slice(i,i+2),16)),sheet=A.picture(app.painter,d,null,true),tiles=new Map()
 for(const [k,t] of sheet.tiles){const c=A.copy(t),x=c.getContext('2d'),i=x.getImageData(0,0,c.width,c.height),p=i.data;for(let j=0;j<p.length;j+=4){const n=Math.max(Math.abs(p[j]-rgb[0]),Math.abs(p[j+1]-rgb[1]),Math.abs(p[j+2]-rgb[2])),v=n<=near?1:n<near+24?(near+24-n)/24:0;p[j+3]*=v}x.putImageData(i,0,0);const q=A.tile(c);if(!q.empty)tiles.set(k,q)}return new sheet.constructor(tiles)
}
function turnArea(app){
 const s=app.state,from=s.area,d=s.design,b=from.box,o={x:0,y:0,k:100,r:0},merge=uid(),run=()=>s.mark('Transform selection',A.transform(d,from,mul(move(o.x,o.y),around(mul(rotate(o.r),scale(o.k/100)),b.x+b.w/2,b.y+b.h/2))),{merge}),f=(n,k,unit,min,max)=>rough(n,()=>o[k],v=>{o[k]=v;run()},min,max,unit)
 const w=dialog('Move or turn the selection',h('div',{},f('Across','x','px',-d.w,d.w),f('Down','y','px',-d.h,d.h),f('Size','k','%',5,400),f('Turn','r','°',-180,180),note('Only the selection moves. The artwork stays where it is.')),{cls:'small beside',actions:[button('Cancel',()=>{if(s.past.at(-1)?.merge===merge){s.undo();s.future.pop()}w.close()},{cls:'outline'}),button('Done',()=>{s.seal();w.close()},{cls:'primary'})]})
}
// ----- Brushes
const own=b=>brushes.some(x=>x.id===b)
export function brushSide(app){
 const {space}=app,b=()=>({...brushOf(space.brush.kind),...space.brush}),get=k=>()=>b()[k],set=k=>v=>space.tune({[k]:v}),keep=list=>{space.keep({mine:list});learn(list).then(()=>again(app))},mine=space.set.mine,liked=space.set.liked,now=brushOf(space.brush.kind),pick=x=>space.tune(fresh(x))
 const cell=x=>h('button',{type:'button',title:x.name,'aria-label':x.name,'aria-pressed':String(space.brush.kind===x.id),onclick:()=>{pick(x);again(app)}},strip(x,96,34),h('small',{},x.name)),group=(title,list)=>list.length>0&&[h('h4',{},title),h('div.brushGrid',{},list.map(cell))]
 const add=async(more={},name='')=>{if(mine.length>=60)return app.tell('You can keep up to 60 brushes of your own.',true);const n=name||await askText('Save brush','Name',now.group==='Mine'?now.name+' 2':'My '+now.name.toLowerCase());if(!n)return;const id=uid(),x=cleanBrush({...b(),...more,id,name:n});keep([...mine,x]);space.tune(fresh(x));app.tell('Saved. Your brushes stay in this browser.')}
 const settings=fold('Brush',rough('Spacing',()=>Math.round(b().spacing*100),v=>space.tune({spacing:v/100}),2,200,'%'),rough('Angle',get('angle'),set('angle'),-180,180,'°'),slider('Roundness',{get:get('round'),set:set('round'),min:.05}),slider('Scatter',{get:get('scatter'),set:set('scatter'),max:2}),slider('Size variation',{get:get('vary'),set:set('vary')}),slider('Turn variation',{get:get('twist'),set:set('twist')}),slider('Thin ends',{get:get('thin'),set:set('thin')}),toggle('Follow the direction',{get:get('follow'),set:set('follow')}),
   select('Tip',Object.entries(tipNames).filter(([k])=>k!=='image'||now.image),{get:get('tip'),set:set('tip')}),select('Texture',Object.entries(textureNames),{get:get('texture'),set:v=>{set('texture')(v);again(app)}}),b().texture&&[slider('Texture strength',{get:get('bite'),set:set('bite')}),rough('Texture size',()=>Math.round(b().scale*100),v=>space.tune({scale:v/100}),25,600,'%',5)],
   select('Pen pressure',[['size','Changes the size'],['flow','Changes the flow'],['','Nothing']],{get:get('pressure'),set:set('pressure')}),number('Random seed',{get:()=>space.set.seed||0,set:v=>space.keep({seed:Math.max(0,Math.round(v))}),step:1,places:0}),note('With 0 every stroke is different. Any other number gives the same grain each time.'),
   h('div.pair',{},button('Reset',()=>{pick(now);again(app)},{name:'reset',cls:'outline'}),button('Save as new',()=>add(),{name:'plus',cls:'outline'})))
 return [fold('Brushes',h('div.brushList',{},group('Favorites',liked.map(id=>brushOf(id)).filter((x,i,a)=>a.indexOf(x)===i)),group('Mine',mine),brushGroups.map(g=>group(g,brushes.filter(x=>x.group===g)))),h('div.pair',{},button(liked.includes(now.id)?'Not a favorite':'Favorite',()=>{space.keep({liked:liked.includes(now.id)?liked.filter(x=>x!==now.id):[...liked,now.id].slice(-24)});again(app)},{cls:'outline'}),button('Picture as tip',()=>tipFile(app,add),{name:'upload',cls:'outline'}),button('Open brushes',()=>openBrushes(app,keep),{cls:'outline'}),mine.length>0&&button('Save my brushes',()=>save({name:'stak-brushes.json',blob:new Blob([JSON.stringify({kind:'stak-brushes',version:1,brushes:mine},null,1)],{type:'application/json'})}),{name:'download',cls:'outline'})),
   !own(now.id)&&h('div.pair',{},button('Rename',async()=>{const n=await askText('Rename brush','Name',now.name);if(n)keep(mine.map(x=>x.id===now.id?{...x,name:n.slice(0,40)}:x))},{cls:'outline'}),button('Delete brush',async()=>{if(await ask('Delete “'+now.name+'”?','What you painted with it stays.',{yes:'Delete',danger:true})){pick(brushes[0]);keep(mine.filter(x=>x.id!==now.id))}},{cls:'outline'}))),settings]
}
// A brush in hand is its name plus what was changed about it, so everything else starts from the brush itself.
export const fresh=b=>({kind:b.id,...Object.fromEntries(['hardness','opacity','flow','smooth','spacing','scatter','angle','round','follow','vary','twist','texture','bite','scale','thin','tip','pressure'].map(k=>[k,b[k]])),...(b.size&&{size:b.size})})
const chooseFile=(accept,fn)=>{const i=h('input',{type:'file',accept});i.onchange=()=>i.files[0]&&fn(i.files[0]);i.click()}
// Dark parts of the picture paint, light parts do not. A picture with a clear background paints where it is not clear.
export async function tipOfPicture(file){
 const m=await createImageBitmap(file),k=Math.min(1,254/Math.max(m.width,m.height)),c=document.createElement('canvas');c.width=Math.max(1,Math.round(m.width*k));c.height=Math.max(1,Math.round(m.height*k));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(m,0,0,c.width,c.height);const i=x.getImageData(0,0,c.width,c.height),p=i.data;let clear=0;for(let j=3;j<p.length;j+=4)if(p[j]<250)clear++
 const cut=clear>p.length/400;for(let j=0;j<p.length;j+=4){const v=cut?p[j+3]:(255-(.2126*p[j]+.7152*p[j+1]+.0722*p[j+2]))*p[j+3]/255;p[j]=p[j+1]=p[j+2]=0;p[j+3]=v<8?0:v}x.putImageData(i,0,0);return c.toDataURL('image/png')
}
const tipFile=(app,add)=>chooseFile('image/png,image/jpeg,image/webp',async f=>{try{const image=await tipOfPicture(f);await add({image,tip:'image',spacing:.25,texture:'',round:1,scatter:0},f.name.replace(/\.\w+$/,'').slice(0,40))}catch(e){console.warn(e);app.tell('This picture could not be read. Use a PNG, JPG or WebP.',true)}})
const openBrushes=(app,keep)=>chooseFile('.json,application/json',async f=>{try{const v=JSON.parse(await f.text());if(v.kind!=='stak-brushes'||!Array.isArray(v.brushes))throw 0;const list=v.brushes.slice(0,60).map(b=>({...cleanBrush(b),id:uid()}));keep([...app.space.set.mine,...list].slice(0,60));app.tell(list.length+' brushes added.')}catch{app.tell('This is not a file with STAK brushes.',true)}})
// ----- Mask and clipping
export function maskSide(app,l,first){
 const s=app.state,m=first.mask,d=s.design,side=E.kids(d,first.parent),i=side.findIndex(x=>x.id===first.id),change=(n,fn,merge)=>C.changeMask(app,n,fn,merge),mask=()=>l().mask||m
 const clip=toggle('Clip to the layer below',{get:()=>!!l().clip,set:v=>C.clipTo(app,v)},first.type==='adjust'?'Changes only that layer':'Shows only where that layer paints')
 if(!m)return fold('Mask',i>0&&clip,h('div.pair',{},button(s.area?'Mask from selection':'Add mask',()=>C.addMask(app),{name:'mask',cls:'outline'}),s.area&&button('Hide selection',()=>C.addMask(app,{hide:true}),{cls:'outline'})),note('A mask hides parts of a layer without deleting them.'))
 return fold('Mask',i>0&&clip,m.kind==='paint'&&choice('The brush paints on',[['','Layer'],['mask','Mask']],{get:()=>s.ui.mask===first.id?'mask':'',set:v=>{s.set({mask:v?first.id:''});if(v&&!['brush','eraser'].includes(app.space.tool))app.space.use('eraser')}}),
  m.kind==='paint'?note('The eraser hides parts of the layer. The brush brings them back.'):button('Edit points',()=>{s.set({mask:first.id});app.space.use('pen')},{name:'pen',cls:'outline'}),
  slider('Density',{get:()=>mask().density,set:v=>change('Mask strength',x=>{x.density=v},'density')}),rough('Soft edge',()=>mask().feather,v=>change('Soft mask',x=>{x.feather=v},'feather'),0,200),toggle('Mask on',{get:()=>mask().on,set:v=>change('Mask on or off',x=>{x.on=v})}),toggle('Moves with the layer',{get:()=>mask().linked,set:v=>change('Link mask',x=>{x.linked=v})}),
  h('div.pair',{},button('Show all',()=>app.space.find('maskShow').run(),{cls:'outline',title:'Brings the whole original back'}),button('Hide all',()=>app.space.find('maskHide').run(),{cls:'outline',title:'Then paint with the brush what should show'}),button('Invert',()=>change('Invert mask',x=>{x.show=!x.show}),{cls:'outline'}),button('To selection',()=>C.maskToSelection(app),{cls:'outline'}),button('Apply mask',()=>app.space.find('applyMask').run(),{cls:'outline',title:'Deletes the hidden parts for good'}),button('Delete mask',()=>C.dropMask(app),{name:'trash',cls:'outline'})))
}
// ----- Fill, line and path
export function lineSide(app,l,first,ch,shapeRow){
 const {space}=app,line=(k,name,list)=>choice(name,list,{get:()=>l()[k]||list[0][0],set:v=>ch(name,x=>{x[k]=v})}),ink=(n,k)=>color(n,{get:()=>l()[k]||'#000000',set:v=>ch(n,x=>{x[k]=v},k),saved:palette(app),presets:inkColors})
 return fold(first.type==='path'?'Path':'Shape',first.type==='shape'&&shapeRow(()=>l().shape,v=>ch('Shape',x=>{x.shape=v})),toggle('Filled',{get:()=>l().fill!==null,set:v=>ch('Fill',x=>{x.fill=v?space.ink:null;if(!v)x.stroke||=space.ink})}),first.fill!==null&&inkField(app,'Fill',()=>l().fill||'#000000',v=>ch('Fill',x=>{x.fill=v},'fill'),()=>again(app)),
  toggle('Outline',{get:()=>!!l().stroke,set:v=>ch('Outline',x=>{x.stroke=v?'#1d1d1f':null;if(!v)x.fill||=space.ink})}),first.stroke&&[ink('Outline','stroke'),slider('Outline width',{get:()=>Math.sqrt(l().strokeWidth),set:v=>ch('Outline width',x=>{x.strokeWidth=v*v},'sw'),min:0,max:20,step:.1,show:v=>Math.round(v*v),read:v=>Math.sqrt(v),unit:'px'}),line('side','Outline sits',[['center','Middle'],['inside','Inside'],['outside','Outside']]),line('cap','Ends',[['butt','Flat'],['round','Round'],['square','Square']]),line('join','Corners',[['miter','Sharp'],['round','Round'],['bevel','Cut']]),
   toggle('Dashed',{get:()=>!!l().dash,set:v=>{ch('Dashes',x=>{if(v)x.dash=[x.strokeWidth*3,x.strokeWidth*2];else delete x.dash});again(app)}}),first.dash&&h('div.numbers',{},number('Dash',{get:()=>l().dash?.[0]??0,set:v=>ch('Dash length',x=>{x.dash=[Math.max(1,v),x.dash?.[1]??v]},'dash0'),unit:()=>'px',places:0}),number('Gap',{get:()=>l().dash?.[1]??l().dash?.[0]??0,set:v=>ch('Dash gap',x=>{x.dash=[x.dash?.[0]??v,Math.max(0,v)]},'dash1'),unit:()=>'px',places:0}))],
  first.shape==='rect'&&slider('Round corners',{get:()=>l().radius,set:v=>ch('Corners',x=>{x.radius=v},'radius')}),['polygon','star'].includes(first.shape)&&slider(first.shape==='star'?'Points':'Sides',{get:()=>l().sides,set:v=>ch('Sides',x=>{x.sides=v},'sides'),min:3,max:24,step:1,show:raw,read:v=>Math.round(v),unit:''}),first.shape==='star'&&slider('Depth',{get:()=>1-l().inner,set:v=>ch('Depth',x=>{x.inner=1-v},'inner'),min:.05,max:.95}),
  h('h4',{},'Change the path'),h('div.pair',{},first.type==='path'?button('Edit points',()=>space.use('pen'),{name:'pen',cls:'outline'}):button('Turn into a path',()=>{C.toPath(app);space.use('pen')},{name:'pen',cls:'outline'}),button('Offset',()=>pathBy(app,'Offset path','Moves the outline out, or in with a number below zero.',10,-200,200,n=>C.offset(app,n)),{cls:'outline'}),button('Simplify',()=>pathBy(app,'Simplify path','More removes more points.',8,1,200,n=>C.simplify(app,n)),{cls:'outline'}),first.stroke&&button('Outline to shape',()=>C.expand(app),{cls:'outline'}),button('Select inside',()=>C.selectPath(app),{name:'area',cls:'outline'})),
  first.type==='path'&&first.path.length>1&&toggle('Holes where parts overlap',{get:()=>l().rule!=='nonzero',set:v=>ch('Holes',x=>{if(v)delete x.rule;else x.rule='nonzero'})}))
}
function pathBy(app,title,text,from,min,max,run){let n=from;const d=dialog(title,h('div',{},rough('By',()=>n,v=>{n=v},min,max,title.startsWith('Offset')?'px':''),note(text)),{cls:'small',actions:[button('Cancel',()=>d.close(),{cls:'outline'}),button('Apply',()=>{d.close();if(n)run(n)},{cls:'primary'})]})}
// ----- More than one layer
export function manySide(app){
 const list=app.state.picked,solid=list.filter(l=>l.type==='shape'||l.type==='path').length,out=[]
 if(solid>1&&solid===list.length)out.push(fold('Combine shapes',h('div.pair',{},button('Join',()=>C.combine(app,'unite'),{name:'join2',cls:'outline'}),button('Cut out',()=>C.combine(app,'subtract'),{name:'cut2',cls:'outline',title:'Takes the upper shapes away from the lowest one'}),button('Keep overlap',()=>C.combine(app,'intersect'),{name:'meet2',cls:'outline'}),button('Remove overlap',()=>C.combine(app,'exclude'),{name:'none2',cls:'outline'}),button('Compound path',()=>C.compound(app),{cls:'outline',title:'One path with holes. The parts stay editable.'}))))
 if(list.length===2&&solid){const text=list.some(l=>l.type==='text');out.push(fold('Together',h('div.pair',{},text&&button('Text on path',()=>C.textOnPath(app),{name:'curve',cls:'outline'}),button('Mask with shape',()=>C.maskFromShape(app),{name:'mask',cls:'outline'}))))}
 return out
}
// ----- Bending
export function warpSide(app,l,first){
 if(!C.canBend(first))return null;const w=()=>l().warp||first.warp,set=(k,v)=>C.setWarp(app,{[k]:v},'warp'+k),free=['corners','mesh'].includes(first.warp?.kind)
 return fold('Bend',select('Shape',[['','None'],...Object.entries(warpKinds)],{get:()=>l().warp?.kind||'',set:v=>{C.setWarp(app,v?{kind:v,points:undefined}:null);if(['corners','mesh'].includes(v))app.space.use('bend')}}),first.warp&&[!free&&slider('Bend',{get:()=>w().bend,set:v=>set('bend',v),min:-1}),slider('Perspective across',{get:()=>w().across||0,set:v=>set('across',v),min:-1}),slider('Perspective down',{get:()=>w().down||0,set:v=>set('down',v),min:-1}),free&&button('Move the points',()=>app.space.use('bend'),{name:'bend',cls:'outline'}),h('div.pair',{},button('Reset',()=>C.setWarp(app,{kind:first.warp.kind,bend:undefined,across:0,down:0,points:undefined}),{name:'reset',cls:'outline'}),button('Remove',()=>C.setWarp(app,null),{cls:'outline'}))],!first.warp&&note(first.type==='text'?'The words can still be edited.':'The original stays as it is.'))
}
// ----- Reusable artwork
export function linkedSide(app,l,first){
 const s=app.state,all=s.project.designs,d=all.find(x=>x.id===first.design),n=all.flatMap(x=>x.layers).filter(x=>x.design===first.design).length,free=all.filter(x=>x.id===first.design||!reaches(all,x.id,s.design.id))
 return fold('Reusable artwork',h('div.facts',{},h('span',{},d.name),h('span',{},d.w+' × '+d.h+' px'),h('span',{},n===1?'Used once':'Used '+n+' times')),h('div.pair',{},button('Edit original',()=>app.space.openBoard(first.design),{name:'edit',cls:'primary'}),button('Detach',()=>C.unlink(app),{cls:'outline',title:'Gives this copy layers of its own'})),free.length>1&&select('Show instead',free.map(x=>[x.id,x.name]),{get:()=>l().design,set:v=>C.swapReusable(app,v)}),note('A change to the original shows everywhere it is used, also on the garment.'))
}
export function reusableList(app){
 const s=app.state,all=s.project.designs.filter(x=>x.id!==s.design.id&&!reaches(s.project.designs,x.id,s.design.id));if(!all.length)return null
 return fold('Place reusable artwork',h('ul.where',{},all.map(x=>h('li',{},h('button',{type:'button',onclick:()=>C.placeReusable(app,x.id)},h('b',{},x.name),h('small',{},x.w+' × '+x.h))))))
}
// ----- Slant, and doing the last move again
export function slantOf(m){const r=read(m);return r.sy?Math.atan(r.skew*r.sx/r.sy)*180/Math.PI:0}
export function setSlant(app,deg){const l=app.state.picked[0],r=read(l.m),k=Math.tan(Math.min(80,Math.max(-80,deg))*Math.PI/180);E.change(app,'Slant',x=>{const now=x.m;x.m=mul(move(now[4],now[5]),mul(rotate(r.r),mul([1,0,k,1,0,0],scale(r.sx,r.sy))));if(x.mask?.linked)x.mask.m=mul(mul(x.m,invert(now)),x.mask.m)},'slant')}
// ----- Lettering
const looks=[['Varsity',{font:'Graduate',weight:400,caps:true,shape:'none',stroke:.35,strokeColor:'#f5f5f7',color:'#1f3a8a',spacing:.04},{kind:'arch',bend:.35}],['Racing',{font:'Racing Sans One',weight:400,caps:true,italic:true,shadow:.55,shadowColor:'#1d1d1f',spacing:.01},null],['Athletic',{font:'League Gothic',weight:400,caps:true,spacing:.05,stroke:.12,strokeColor:'#1d1d1f'},{kind:'bulge',bend:.3}],['Stacked',{fit:true,caps:true,shape:'none',line:1},null],['Echo',{repeat:{count:5,x:0,y:.62,fade:0,hollow:true}},null],['Slant',{italic:true,caps:true},{kind:'rise',bend:.3}],['Flag',{},{kind:'flag',bend:.4}],['Plain',{italic:false,fit:false,repeat:undefined,shadow:0,stroke:0,outline:false,shape:'none',under:false,strike:false,wide:1,tall:1},null]]
export function letterSide(app,l,first){
 const t=()=>l().text||first.text,set=(name,next,merge)=>E.change(app,name,x=>{if(x.type==='text')E.retype(x,clean(next))},merge),b=first.text,flag=(i,k,n)=>tool(i,n,()=>set(n,{[k]:!t()[k]}),{'data-flag':k}),row=h('div.row.tight.styles',{},flag('italic','italic','Italic'),flag('under','under','Underline'),flag('strike','strike','Strikethrough'),choice('Case',[['','Aa'],['caps','AA'],['lower','aa']],{get:()=>t().caps?'caps':t().lower?'lower':'',set:v=>set('Capitals',{caps:v==='caps',lower:v==='lower'})}))
 follow(()=>{for(const x of row.querySelectorAll('[data-flag]'))x.setAttribute('aria-pressed',String(!!t()[x.dataset.flag]))})
 const look=async([name,next,warp])=>{if(next.font)await loadFont(next.font);E.change(app,'Lettering: '+name,x=>{if(x.type!=='text')return;E.retype(x,clean(next));if(warp)x.warp=warp;else if(name==='Plain')delete x.warp});again(app)}
 const r=()=>t().repeat||b.repeat||{count:3,x:0,y:1,fade:0,hollow:false},rep=(k,v)=>set('Repeat',{repeat:{...r(),[k]:v}},'repeat'+k)
 return [fold('Lettering',h('div.row.presetRow',{},looks.map(x=>button(x[0],()=>look(x),{cls:'chip'}))),row,slider('Wide',{get:()=>t().wide||1,set:v=>set('Letter width',{wide:v},'wide'),min:.2,max:3}),slider('Tall',{get:()=>t().tall||1,set:v=>set('Letter height',{tall:v},'tall'),min:.2,max:3}),slider('Raise or lower',{get:()=>t().lift||0,set:v=>set('Baseline',{lift:v},'lift'),min:-1}),toggle('Kerning from the font',{get:()=>t().kern!==false,set:v=>set('Kerning',{kern:v?undefined:false})}),
   b.shape==='none'&&!b.along&&[toggle('Text box',{get:()=>!!t().box,set:v=>set('Text box',{box:v?Math.max(2,Math.min(layout({...b,box:0}).wide,app.state.design.w*.6/b.size)):0,fit:false})},'Lines break by themselves'),b.box&&slider('Box width',{get:()=>t().box||1,set:v=>set('Text box',{box:v},'box'),min:1,max:Math.max(20,b.box*1.5),step:.05,show:v=>v*t().size,read:v=>v/t().size,unit:'px'}),toggle('Stacked',{get:()=>!!t().fit,set:v=>set('Stacked lines',{fit:v,box:0})},'Every line as wide as the widest')],
   b.along&&[slider('Start',{get:()=>t().start||0,set:v=>set('Move along path',{start:v},'start'),min:-1}),slider('Distance',{get:()=>t().side||0,set:v=>set('Distance to path',{side:v},'side'),min:-2,max:2}),h('div.pair',{},button('Edit path',()=>app.space.use('pen'),{name:'pen',cls:'outline'}),button('Take off path',()=>set('Take off path',{along:undefined,start:undefined,side:undefined}),{cls:'outline'}))],
   toggle('Background',{get:()=>!!t().ground,set:v=>set('Text background',{ground:v?'#1d1d1f':undefined})}),b.ground&&[color('Background color',{get:()=>t().ground||'#000000',set:v=>set('Text background',{ground:v},'ground'),saved:palette(app),presets:inkColors}),slider('Space around',{get:()=>t().pad??.25,set:v=>set('Space around',{pad:v},'pad'),max:2})],
   toggle('Repeat',{get:()=>!!t().repeat,set:v=>set('Repeat',{repeat:v?{count:4,x:0,y:.7,fade:0,hollow:true}:undefined})}),b.repeat&&[slider('Copies',{get:()=>r().count,set:v=>rep('count',v),min:2,max:20,step:1,show:raw,read:Math.round,unit:''}),slider('Step across',{get:()=>r().x,set:v=>rep('x',v),min:-3,max:3}),slider('Step down',{get:()=>r().y,set:v=>rep('y',v),min:-3,max:3}),slider('Fade out',{get:()=>r().fade,set:v=>rep('fade',v)}),toggle('Outline copies',{get:()=>r().hollow,set:v=>rep('hollow',v)})]),
  partsSide(app,l,first,set)]
}
const clean=o=>{const x={...o};for(const k of ['italic','under','strike','fit','lower'])if(k in x&&!x[k])x[k]=undefined;for(const [k,d] of [['lift',0],['wide',1],['tall',1],['box',0]])if(x[k]===d)x[k]=undefined;return x}
// Gives some letters a look of their own. Every letter is looked at once, and neighbors with the same look become one part.
export function withLook(t,on,look){
 const n=[...t.value].length,each=Array.from({length:n},(_,i)=>{let o={};for(const {from,to,...p} of t.parts||[])if(i>=from&&i<to)o={...o,...p};if(on.has(i)){o=look?{...o,...look}:{};for(const k in o)if(o[k]===undefined)delete o[k]}return o}),out=[]
 each.forEach((o,i)=>{const last=out.at(-1),key=JSON.stringify(o);if(key==='{}')return;if(last&&last.to===i&&last.key===key)last.to=i+1;else out.push({from:i,to:i+1,key,o})});return out.length?out.map(({from,to,o})=>({from,to,...o})):undefined
}
const chosen={id:'',by:'words',on:new Set()}
function partsSide(app,l,first,set){
 const t=()=>l().text||first.text;if(chosen.id!==first.id){chosen.id=first.id;chosen.on=new Set()}
 const chars=[...first.text.value],units=[];if(chosen.by==='letters')chars.forEach((c,i)=>{if(c.trim())units.push([c,i,i+1])});else{let from=-1;[...chars,' '].forEach((c,i)=>{if(c.trim()){if(from<0)from=i}else if(from>=0){units.push([chars.slice(from,i).join(''),from,i]);from=-1}})}
 const on=chosen.on,flip=(a,b)=>{const has=on.has(a);for(let i=a;i<b;i++)has?on.delete(i):on.add(i);again(app)},at=()=>{const i=Math.min(...on);let o={};for(const p of t().parts||[])if(i>=p.from&&i<p.to)o={...o,...p};return o},look=(name,o,m)=>set(name,{parts:withLook(t(),on,o)},m),font=()=>at().font||t().font,f=fonts.find(x=>x.name===font())
 return fold('Single words',choice('Choose',[['words','Words'],['letters','Letters']],{get:()=>chosen.by,set:v=>{chosen.by=v;chosen.on=new Set();again(app)}}),h('div.chips.words',{role:'group','aria-label':'Words'},units.slice(0,160).map(([w,a,b])=>h('button',{type:'button','aria-pressed':String(on.has(a)),onclick:()=>flip(a,b)},w))),
  !on.size?note('Choose words or letters to give them a look of their own.'):[color('Their color',{get:()=>at().color||t().color,set:v=>look('Word color',{color:v},'pcolor'),saved:palette(app),presets:inkColors}),select('Their font',fontList(),{get:font,set:async v=>{await loadFont(v);const w=fonts.find(x=>x.name===v).weights;look('Word font',{font:v,weight:w.includes(700)?700:w[0]});again(app)}}),f?.weights.length>1&&select('Their weight',f.weights.map(w=>[String(w),weights[w]]),{get:()=>String(at().weight||t().weight),set:v=>look('Word weight',{weight:Number(v)})}),
   slider('Their size',{get:()=>at().size||1,set:v=>look('Word size',{size:v},'psize'),min:.2,max:4}),slider('Raise or lower',{get:()=>at().lift||0,set:v=>look('Word baseline',{lift:v},'plift'),min:-1}),slider('Their spacing',{get:()=>at().spacing??t().spacing,set:v=>look('Word spacing',{spacing:v},'pspace'),min:-.3,max:1}),
   chosen.by==='letters'&&slider('Space after',{get:()=>t().kerns?.[Math.min(...on)]||0,set:v=>{const k={...t().kerns};for(const i of on)v?k[i]=v:delete k[i];set('Kerning pair',{kerns:Object.keys(k).length?k:undefined},'kerns')},min:-.6,max:1}),
   h('div.pair',{},button('Italic',()=>look('Word italic',{italic:!(at().italic??t().italic)}),{name:'italic',cls:'outline'}),button('Underline',()=>look('Word underline',{under:!(at().under??t().under)}),{name:'under',cls:'outline'}),button('Same as the rest',()=>{look('Reset words',null);again(app)},{cls:'outline'}))])
}
export const fontList=()=>[...new Set(fonts.map(f=>f.group))].map(g=>[g,fonts.filter(f=>f.group===g).map(f=>[f.name,f.name])])
export const weights={100:'Thin',200:'Extra light',300:'Light',400:'Regular',500:'Medium',600:'Semibold',700:'Bold',800:'Extra bold',900:'Black'}
