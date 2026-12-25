// Picture to outlines: the window that turns a picture into shapes with points that can be edited.
import {uid} from '../mockup-core.mjs'
import {designLimits} from '../design-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {button,choice,collect,dialog,h,note,slider,toggle} from '../mockup/ui.js'
import {canCut} from './cutout.js'
import * as E from './edit.js'
import {grow,meet,move,mul,scale} from './matrix.js'
import {outlines} from './outline.js'
import {movePath,pathBox,trace} from './paths.js'

const ctx=c=>c.getContext('2d',{willReadFrequently:true})
export async function tracer(app){
 const s=app.state,l=s.picked[0],d=s.design;if(s.pick.length!==1||!canCut(l))return app.tell('Select one picture or layer first.',true);await app.sources.all([d])
 const bare={...d,background:null,layers:[{...l,opacity:1,blend:'normal',visible:true,parent:null,clip:undefined}]},box=meet(grow(E.boundsOf(app,bare,[l.id])||{x:0,y:0,w:1,h:1},1),{x:0,y:0,w:d.w,h:d.h});if(!box)return app.tell('This layer lies outside the artboard.',true)
 const X=Math.floor(box.x),Y=Math.floor(box.y),W=Math.ceil(box.w),H=Math.ceil(box.h),o={mode:'colors',colors:6,speck:16,smooth:.4,corners:.55,most:1500,back:false,look:'result'};let made=null,run=0
 const shot=most=>{const k=Math.min(2,most/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),t=Math.max(1,Math.round(H*k)),c=canvasOf(w,t);app.painter.draw(ctx(c),bare,[w/W,0,0,t/H,-X*w/W,-Y*t/H],{background:false});return {c,k,w,h:t,data:ctx(c).getImageData(0,0,w,t).data}}
 let from=shot(o.most);const view=canvasOf(1),info=h('p.note',{role:'status'}),chips=h('div.shares.traceInks'),off=new Set(),go=button('Make outlines',()=>done(),{cls:'primary'}),stage=h('div.cutStage',{'data-back':'check'},view)
 // One color: everything darker than the middle becomes one black shape.
 const ink=data=>{const p=new Uint8ClampedArray(data.length),dark=o.colors/12;for(let i=0;i<p.length;i+=4){const v=(.3*data[i]+.59*data[i+1]+.11*data[i+2])/255,a=data[i+3]/255;p[i+3]=a>.5&&v<.15+dark*.7?255:0}return p}
 const work=()=>{const one=o.mode==='ink';return outlines(one?ink(from.data):from.data,from.w,from.h,{colors:o.colors,speck:o.speck*from.k**2*4,smooth:o.smooth,sharp:.45+(1-o.corners)*1.4,palette:one?['#000000']:null,skip:[...off]})}
 const count=()=>made.layers.reduce((n,x)=>n+x.path.reduce((k,p)=>k+p.points.length,0),0)
 const draw=()=>{view.width=from.w;view.height=from.h;const x=ctx(view);if(o.look==='before'){x.drawImage(from.c,0,0);return}for(const m of made?.layers||[]){x.beginPath();trace(x,m.path);if(o.look==='lines'){x.lineWidth=Math.max(1,from.w/500);x.strokeStyle='#007aff';x.stroke()}else{x.fillStyle=o.mode==='ink'?app.space.ink:m.color;x.fill('evenodd')}}}
 const paint=()=>{const mine=++run;info.textContent='Drawing the outlines';go.disabled=true;setTimeout(()=>{if(mine!==run||!box)return;made=work();draw();const n=count(),big=made.layers.some(m=>m.path.reduce((k,p)=>k+p.points.length,0)>designLimits.points||m.path.length>600);go.disabled=!n||big;info.textContent=!n?'Nothing left to draw. Use smaller specks or bring a color back.':big?'That is too much detail for shapes. Raise “Leave out specks” or “Smooth”, or use fewer colors.':made.layers.length+(made.layers.length===1?' shape, ':' shapes, ')+n.toLocaleString()+' points'
   chips.replaceChildren(...(o.mode==='ink'?[]:made.colors.map(c=>h('button',{type:'button','aria-pressed':String(!off.has(c.color)),title:off.has(c.color)?'Left out. Click to bring it back.':'Click to leave this color out',onclick:()=>{off.has(c.color)?off.delete(c.color):off.add(c.color);paint()}},h('i',{style:{'--c':c.color}}),h('span',{},c.color.toUpperCase()),h('small',{},Math.round(c.share*100)+'%')))))},60)}
 const set=(k,again=true)=>v=>{o[k]=v;parts.refresh();if(k==='colors'||k==='mode')off.clear();again?paint():draw()},px={step:1,show:v=>v,read:v=>v,unit:''};let parts={refresh(){}};const side=h('div')
 const build=()=>{parts=collect(()=>[choice('Kind',[['colors','In colors'],['ink','One color']],{get:()=>o.mode,set:v=>{set('mode')(v);build()}}),slider(o.mode==='ink'?'How dark':'Colors',{get:()=>o.colors,set:set('colors'),min:1,max:12,...px}),chips,
   h('h4',{},'Lines'),slider('Smooth',{get:()=>o.smooth,set:set('smooth')}),slider('Keep corners',{get:()=>o.corners,set:set('corners')}),slider('Leave out specks',{get:()=>Math.sqrt(o.speck),set:v=>set('speck')(v*v),min:1,max:24,...px}),toggle('Fine detail',{get:()=>o.most>1600,set:v=>{o.most=v?2400:1500;from=shot(o.most);paint()}}),
   h('h4',{},'Look'),choice('Show',[['result','Result'],['lines','Lines'],['before','Before']],{get:()=>o.look,set:set('look',false)}),note('Best for logos, lettering and drawings. A photo turns into a poster of flat colors.')]);side.replaceChildren(...parts.node)}
 const win=dialog('Picture to outlines',h('div.cutout',{},h('div',{},stage,info),side),{cls:'wide cutDialog',onclose:()=>{run++},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),go]});build();paint()
 function done(){
  const back=mul(move(X,Y),scale(1/from.k)),group=uid(),layers=made.layers.map(m=>{const path=movePath(m.path,back),b=pathBox(path),c=[b.x+b.w/2,b.y+b.h/2];return {id:uid(),type:'path',name:o.mode==='ink'?l.name.slice(0,50)+' outline':m.color.toUpperCase(),path:movePath(path,move(-c[0],-c[1])),m:move(...c),fill:o.mode==='ink'?app.space.ink:m.color,stroke:null,parent:made.layers.length>1?group:undefined}});win.close()
  const put=E.insert(app,'Picture to outlines',[...(layers.length>1?[{id:group,type:'group',name:(l.name+' outlines').slice(0,60)}]:[]),...layers]);if(!put.length)return
  E.edit(app,'',q=>{const x=q.layers.find(y=>y.id===l.id);if(x)x.visible=false},{quiet:true});app.tell('The outlines are ready. The picture is hidden below them.')
 }
}
