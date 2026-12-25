// Small menus and questions behind the quick actions.
import {uid} from '../mockup-core.mjs'
import {designLimits} from '../design-core.mjs'
import {inkColors} from '../mockup/colors.js'
import {canvasOf} from '../mockup/noise.js'
import {palette} from '../mockup/panels.js'
import {openPicker} from '../mockup/picker.js'
import {button,dialog,h,icon,note} from '../mockup/ui.js'
import * as A from './area.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {plainInk} from './shapes.js'
import {outlines} from './outline.js'
import {movePath} from './paths.js'
import {grow,meet,mul,move,scale,still} from './matrix.js'
import {menu} from './menu.js'

const tell=app=>t=>app.tell(t,true)
// Opens the color picker for one part of the selected layer, next to the button that was pressed.
export function pickColor(app,at,label,get,set){
 document.querySelector('.loose')?.remove();const f=h('input.loose',{type:'color','aria-label':label});f.value=get();f.more={saved:palette(app),presets:inkColors,alpha:label==='Stroke color'?null:{name:'Layer opacity',get:()=>app.state.picked[0]?.opacity??1,set:v=>E.change(app,'Opacity',x=>{x.opacity=v},'opacity')}};f.oninput=()=>set(f.value);(at?.isConnected?at.parentNode:document.body).append(f);const a=at?.isConnected?at.closest('.floating')||at:document.querySelector('#table');openPicker(f,{at:a})
}
export function colorMenu(app,at,part){
 const l=()=>app.state.picked[0],ch=(n,fn)=>E.change(app,n,fn,'quick'+part)
 if(part==='text')return pickColor(app,at,'Text color',()=>l()?.text?.color||'#000000',v=>ch('Text color',x=>E.retype(x,{color:v})))
 if(part==='color')return pickColor(app,at,'Color',()=>plainInk(l()?.color)||'#000000',v=>ch('Color',x=>{x.color=v}))
 if(part==='fill')return pickColor(app,at,'Fill color',()=>plainInk(l()?.fill)||app.space.ink,v=>ch('Fill',x=>{x.fill=v}))
 return pickColor(app,at,'Stroke color',()=>l()?.stroke||'#1d1d1f',v=>ch('Outline',x=>{x.stroke=v;x.strokeWidth||=12}))
}
export const curveMenu=(app,at)=>menu([['none','Straight'],['arc','Arched'],['valley','Curved down'],['circle','Circle'],['vertical','Vertical']].map(([k,n])=>({name:n,on:app.state.picked[0].text.shape===k,run:()=>E.change(app,'Text path',l=>E.retype(l,{shape:k}))})),{at,label:'Curve text',tell:tell(app)})
export function cornersMenu(app,at){const l=app.state.picked[0],m=Math.min(l.w,l.h)/2;menu([['Sharp',0],['A little round',.12],['Round',.3],['Very round',.55],['Fully round',1]].map(([n,k])=>({name:n,on:Math.abs((l.radius||0)-m*k)<m*.04,run:()=>E.change(app,'Corners',x=>{x.radius=m*k})})),{at,label:'Rounded corners'})}
export const alignMenu=(app,at)=>{const many=app.state.pick.length>1,of=many?'':' of the artboard';menu([['left','Left edges','left'],['center','Centers','center'],['right','Right edges','right'],['top','Top edges','top'],['middle','Middles','middle'],['bottom','Bottom edges','bottom']].map(([k,n,i])=>({name:many?n:{left:'Left',center:'Center',right:'Right',top:'Top',middle:'Middle',bottom:'Bottom'}[k]+of,icon:i,run:()=>E.align(app,k)})),{at,label:'Align'})}
export const spaceMenu=(app,at)=>menu([{name:'Across',icon:'spacex',run:()=>E.spread(app,'x')},{name:'Down',icon:'spacey',run:()=>E.spread(app,'y')}],{at,label:'Space evenly'})
export function refineMenu(app,at){
 const n=Math.max(2,Math.round(Math.max(app.state.design.w,app.state.design.h)/700)),go=(name,fn)=>()=>C.reshape(app,name+' selection',fn)
 menu([{name:'Smooth the edge',icon:'curve',run:go('Smooth',(d,a)=>A.smooth(d,a,n))},{name:'Soften the edge',icon:'round',run:go('Soften',(d,a)=>A.feather(d,a,n))},{name:'Grow by '+n+' px',icon:'plus',run:go('Grow',(d,a)=>A.grow(d,a,n))},{name:'Shrink by '+n+' px',icon:'minus',run:go('Shrink',(d,a)=>A.grow(d,a,-n))},{name:'Only the edge',icon:'area',run:go('Edge',(d,a)=>A.border(d,a,n))}],{at,label:'Refine the selection'})
}
// The eraser on something that has no pixels of its own: say so, and offer two ways on.
const kinds={image:'a picture',text:'text',shape:'a shape',path:'a path',fill:'a color fill',adjust:'an adjustment',linked:'reusable artwork',group:'a group'}
export function eraseChoice(app,l){
 const {space}=app,masked=()=>{C.addMask(app);space.use('eraser');app.tell('Erase now. The brush brings parts back, and the picture itself stays whole.')},paint=async()=>{await space.flatten();space.use('eraser')}
 if(l.type==='adjust')return masked();if(l.mask)return app.tell('The mask of “'+l.name+'” is a shape. Change its points with the pen, or delete it and erase again.',true)
 if(space.set.eraseWay==='mask')return masked()
 const always=h('input',{type:'checkbox'}),way=(name,text,i,run,best)=>h('button.way',{type:'button',onclick:()=>{if(always.checked&&best)space.keep({eraseWay:'mask'});d.close();run()}},icon(i),h('b',{},name,best&&h('em',{},'Recommended')),h('small',{},text))
 const d=dialog('How do you want to erase?',h('div',{},h('p',{},'“'+l.name+'” is '+kinds[l.type]+', so it has no paint to rub away yet.'),h('div.twoWays',{},way('Erase with an editable mask','Parts are hidden, not deleted. You can bring them back at any time.','mask',masked,true),way('Convert to paint layer and erase','Erased parts are gone for good, except with Undo.'+(l.type==='text'?' You can’t change the words anymore.':''),'eraser',paint)),h('label.pick',{},always,h('span',{},'Always use a mask, don’t ask again'))),{cls:'small'})
}
// Letters become shapes with points. They are drawn very large and followed along their edge, because a browser gives no access to the curves in a font file.
export async function textPaths(app){
 const {state}=app,d=state.design,list=state.picked.filter(l=>l.type==='text'&&!E.isLocked(d,l));if(!list.length)return app.tell('Select a text first.',true);const made=new Map()
 for(const l of list){
  const clean={...l,text:{...l.text,stroke:0,outline:false,shadow:0,color:'#000000',parts:l.text.parts?.map(({color,...p})=>p)},fx:undefined,solid:undefined,mask:undefined,clip:undefined,parent:null,opacity:1,blend:'normal',visible:true};delete clean.text.ground
  const bare={...d,background:null,layers:[clean]},b=E.boundsOf(app,bare,[l.id]);if(!b?.w)continue;const box=grow(b,4),k=Math.min(8,3200/Math.max(box.w,box.h)),w=Math.ceil(box.w*k),t=Math.ceil(box.h*k),c=canvasOf(w,t),x=c.getContext('2d',{willReadFrequently:true});app.painter.draw(x,bare,[k,0,0,k,-box.x*k,-box.y*k],{background:false})
  const p=x.getImageData(0,0,w,t).data;for(let i=0;i<p.length;i+=4){p[i]=p[i+1]=p[i+2]=0;p[i+3]=p[i+3]>127?255:0}const o=outlines(p,w,t,{colors:1,speck:4,smooth:.25,sharp:.7,palette:['#000000']}),path=o.layers.flatMap(q=>q.path);if(!path.length||path.length>600||path.reduce((n,q)=>n+q.points.length,0)>designLimits.points)continue
  const {text,type,warp,m,...rest}=l,size=text.size*E.sizeOf(m),width=text.outline?Math.max(text.stroke*.24,.035)*size:(text.stroke||0)*.12*size;made.set(l.id,E.clean({...rest,type:'path',m:still,path:movePath(path,mul(move(box.x,box.y),scale(1/k))),rule:'evenodd',fill:text.outline?null:text.color,stroke:width?text.strokeColor:text.outline?text.color:null,strokeWidth:width||4,...(!text.outline&&{side:'outside'}),join:'round'}))
 }
 if(!made.size)return app.tell('These letters have too much detail for shapes.',true);E.edit(app,'Text to paths',q=>{q.layers=q.layers.map(l=>made.get(l.id)||l)});app.tell((made.size>1?'The texts are':'The text is')+' a shape now. You can change its points, but not the words. Undo brings the text back.')
}
