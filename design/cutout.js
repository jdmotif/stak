// Remove background: by color, or by finding the subject. The result is a mask, so everything can come back.
import {uid} from '../mockup-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {button,choice,collect,dialog,h,note,slider,toggle} from '../mockup/ui.js'
import {byColor,calmEdge,colorAt,feather,follow,kept,shift,trace} from './cut.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {meet,grow,move,still} from './matrix.js'
import {Surface,Tile,TILE} from './surface.js'

const SIDE=1000,ctx=c=>c.getContext('2d',{willReadFrequently:true}),hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''),bytes=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
export const canCut=l=>!!l&&!['adjust','fill','group'].includes(l.type)
export async function cutout(app){
 const s=app.state,l=s.picked[0],d=s.design;if(s.pick.length!==1||!canCut(l))return app.tell('Select one picture or layer first.',true);if(E.isLocked(d,l))return app.tell('This layer is locked. Unlock it first.',true)
 await app.sources.all([d]);const bare={...d,background:null,layers:[{...l,opacity:1,blend:'normal',visible:true,parent:null,mask:undefined,clip:undefined,fx:undefined}]},box=meet(grow(E.boundsOf(app,bare,[l.id])||{x:0,y:0,w:1,h:1},1),{x:0,y:0,w:d.w,h:d.h});if(!box)return app.tell('This layer lies outside the artboard.',true)
 const X=Math.floor(box.x),Y=Math.floor(box.y),W=Math.min(d.w,Math.ceil(box.x+box.w))-X,H=Math.min(d.h,Math.ceil(box.y+box.h))-Y,k=Math.min(1,SIDE/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),t=Math.max(1,Math.round(H*k))
 // The layer as it is, at any size.
 const shot=(w,h)=>{const c=canvasOf(w,h);app.painter.draw(ctx(c),bare,[w/W,0,0,h/H,-X*w/W,-Y*h/H],{background:false});return c}
 const small=shot(w,t),data=ctx(small).getImageData(0,0,w,t).data,corner=[[.004,.004],[.996,.004],[.004,.996],[.996,.996]].map(([x,y])=>colorAt(data,w,t,x,y)).filter(Boolean),near=v=>!corner.length||corner.filter(c=>c.every(x=>Math.abs(x-v)<26)).length>=Math.min(3,corner.length)
 const o={way:near(255)?'white':near(0)?'black':'subject',pick:'#ffffff',tolerance:30,soft:24,touching:true,shift:0,feather:0,calm:true,hold:'move',size:60,back:'check'},seeds=[],finds=[],hand=[];let sheet=null,mask=null,busy=false,looking=false,stopped=false
 const view=canvasOf(w,t),info=h('p.note',{role:'status'}),stage=h('div.cutStage',{'data-back':'check'},view),go=button('Remove background',()=>done(false),{cls:'primary'}),both=button('Make a selection',()=>done(true),{cls:'outline',title:'Selects what stays, and leaves the layer as it is'})
 const say=text=>{info.textContent=text}
 // The mask without the marks of the hand, at the size of `px`.
 const rough=(px,w,t,k)=>{
  let m;if(o.way==='subject'){if(!sheet)return new Uint8Array(w*t).fill(255);m=trace(px,w,t,sheet)}
  else m=byColor(px,w,t,{refs:o.way==='white'?[[255,255,255]]:o.way==='black'?[[0,0,0]]:seeds.length?seeds.map(s=>s.c):[bytes(o.pick)],tolerance:o.tolerance,soft:o.soft,seeds:!o.touching?null:o.way==='pick'&&seeds.length?seeds.map(s=>[s.x,s.y]):'edge'})
  if(o.shift)m=shift(m,w,t,o.shift*k);if(o.feather)m=feather(m,w,t,o.feather*k);return m
 }
 const sheetOf=(m,w,t)=>{
  const c=canvasOf(w,t),x=ctx(c),i=x.createImageData(w,t);for(let j=0;j<m.length;j++)i.data[j*4+3]=m[j];x.putImageData(i,0,0);x.lineCap=x.lineJoin='round'
  // The marks of the hand are lines, so they are as sharp in the full size as in this window.
  for(const a of hand){x.globalCompositeOperation=a.keep?'source-over':'destination-out';x.lineWidth=a.size*w;x.beginPath();a.points.forEach(([u,v],n)=>n?x.lineTo(u*w,v*t):x.moveTo(u*w,v*t));if(a.points.length===1)x.lineTo(a.points[0][0]*w+.01,a.points[0][1]*t);x.stroke()}x.globalCompositeOperation='source-over';return c
 }
 let queued=false;const paint=(all=true)=>{if(queued){queued=queued===2||all?2:1;return}queued=all?2:1;requestAnimationFrame(()=>{const all=queued===2;queued=false;if(all||!mask)mask=rough(data,w,t,k);draw()})}
 const draw=()=>{
  const c=sheetOf(mask,w,t),x=ctx(view);x.globalCompositeOperation='copy';if(looking){x.drawImage(small,0,0);return}
  if(o.calm&&!hand.length){const px=new Uint8ClampedArray(data);calmEdge(px,mask,w,t,Math.max(2,Math.round(6*k)));x.putImageData(new ImageData(px,w,t),0,0)}else x.drawImage(small,0,0);x.globalCompositeOperation='destination-in';x.drawImage(c,0,0);x.globalCompositeOperation='source-over'
  const m=ctx(c).getImageData(0,0,w,t).data,share=kept(Uint8Array.from({length:w*t},(_,i)=>m[i*4+3]),data);go.disabled=both.disabled=busy||share<=0||share>=.9999||o.way==='subject'&&!finds.length&&!hand.length
  if(!busy)say(o.way==='subject'&&!finds.length?'Click the thing you want to keep.':o.way==='pick'&&!seeds.length?'Click the color that should go.':share>=.999?'Nothing is removed yet. Try a higher tolerance.':share<.001?'Everything is removed. Try a lower tolerance.':Math.round(share*100)+'% of the layer stays.')
 }
 // ----- The subject: every click adds a thing or takes one away.
 const learn=async(x,y,keep)=>{
  if(busy)return;busy=true;go.disabled=both.disabled=true;say('Looking at the picture on your computer. The first time takes a little longer.')
  try{
   const S=await import('/design-subject.js'),flat=canvasOf(w,t),f=ctx(flat);f.fillStyle='#808080';f.fillRect(0,0,w,t);f.drawImage(small,0,0);await new Promise(r=>setTimeout(r,30));const got=await S.find(flat,x,y);if(stopped)return;finds.push({keep,m:got.data,w:got.w,h:got.h});learnt()
  }catch(e){console.warn(e);say('The subject could not be found in this browser. Use a color instead.');busy=false;return}
  busy=false;paint()
 }
 const learnt=()=>{if(!finds.length){sheet=null;return}const all=new Float32Array(w*t);for(const f of finds)for(let y=0;y<t;y++)for(let x=0;x<w;x++){const v=f.m[Math.min(f.h-1,Math.floor(y*f.h/t))*f.w+Math.min(f.w-1,Math.floor(x*f.w/w))]*255,i=y*w+x;all[i]=f.keep?Math.max(all[i],v):Math.min(all[i],255-v)}sheet=follow(data,all,w,t,Math.max(2,Math.round(Math.max(w,t)/160)))}
 // ----- The pointer
 const place=e=>{const r=view.getBoundingClientRect();return [(e.clientX-r.x)/r.width,(e.clientY-r.y)/r.height]};let line=null
 view.onpointerdown=e=>{if(e.button)return;const [x,y]=place(e);if(o.hold!=='move'){view.setPointerCapture(e.pointerId);line={keep:o.hold==='keep',size:o.size/view.getBoundingClientRect().width,points:[[x,y]]};hand.push(line);return paint(false)}
  if(o.way==='subject')return learn(x,y,!e.altKey);if(o.way==='pick'){const c=colorAt(data,w,t,x,y);if(!c)return;if(!e.shiftKey)seeds.length=0;seeds.push({x,y,c});o.pick=hex(c);build();paint()}}
 view.onpointermove=e=>{if(!line)return;for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])line.points.push(place(c));paint(false)};view.onpointerup=view.onpointercancel=()=>{line=null}
 const look=button('Hold to see before',null,{cls:'outline'}),peek=v=>()=>{looking=v;draw()};look.onpointerdown=peek(true);look.onpointerup=look.onpointerleave=look.onpointercancel=peek(false);look.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){looking=true;draw()}};look.onkeyup=look.onblur=peek(false)
 const side=h('div'),set=(key,again=true)=>v=>{o[key]=v;parts?.refresh();if(again)paint()},px={step:1,show:v=>v,read:v=>v,unit:'px'};let parts=null,made=''
 const build=()=>{parts=collect(()=>[
   choice('How',[['white','White'],['black','Black'],['pick','A color'],['subject','Find the subject']],{get:()=>o.way,set:v=>{o.way=v;o.hold='move';build();paint()}}),
   o.way==='subject'?h('div',{},note('Click what you want to keep: a person, an animal, a shoe. Click again to add more, or hold Alt to take something away. This runs on your computer. Your picture is not sent anywhere.'),finds.length?button('Take back the last click',()=>{finds.pop();learnt();build();paint()},{name:'undo',cls:'outline'}):''):h('div',{},o.way==='pick'?note('Click the color in the picture. Hold Shift to add one more color.'):'',slider('Tolerance',{get:()=>o.tolerance,set:set('tolerance'),min:0,max:200,...px,unit:''}),slider('Soft steps',{get:()=>o.soft,set:set('soft'),min:0,max:120,...px,unit:''}),toggle('Only what touches '+(o.way==='pick'?'the click':'the outside'),{get:()=>o.touching,set:set('touching')})),
   h('h4',{},'Edge'),slider('Move the edge',{get:()=>o.shift,set:set('shift'),min:-20,max:20,...px}),slider('Soft edge',{get:()=>o.feather,set:set('feather'),min:0,max:60,...px}),toggle('Clean the edge colors',{get:()=>o.calm,set:v=>{set('calm',false)(v);draw()}}),
   h('h4',{},'By hand'),choice('Pointer',[['move','Pick'],['drop','Remove'],['keep','Bring back']],{get:()=>o.hold,set:v=>{o.hold=v;stage.dataset.hold=v;build()}}),o.hold!=='move'?slider('Brush',{get:()=>o.size,set:set('size',false),min:4,max:240,...px}):'',hand.length?button('Take back the last mark',()=>{hand.pop();build();draw()},{name:'undo',cls:'outline'}):'',
   h('h4',{},'Look'),choice('Behind it',[['check','Clear'],['white','White'],['black','Black'],['cloth','Garment']],{get:()=>o.back,set:v=>{stage.dataset.back=v;set('back',false)(v)}}),look])
  side.replaceChildren(...parts.node.filter(Boolean))
 }
 stage.style.setProperty('--cloth',Object.values(s.colorway.colors)[0])
 const win=dialog('Remove background',h('div.cutout',{},h('div',{},stage,info),side),{cls:'wide cutDialog',onclose:()=>{stopped=true},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),both,go]});build();paint()
 // ----- The same at the size of the artboard, in a mask of its own.
 async function done(only){
  go.disabled=both.disabled=true;busy=true;say('Working at full size');await new Promise(r=>setTimeout(r,40));let m,full,px
  try{full=shot(W,H);px=ctx(full).getImageData(0,0,W,H);m=rough(px.data,W,H,1)}catch(e){console.warn(e);busy=false;say('This picture is too large for this browser. Make the artboard smaller first.');return}
  const cover=sheetOf(m,W,H),surface=tiles(cover,X,Y);if(!surface.tiles.size){busy=false;return draw()}
  if(only){win.close();return s.mark('Select what stays',surface)}
  const changed=o.calm?(()=>{const a=ctx(cover).getImageData(0,0,W,H).data;calmEdge(px.data,Uint8Array.from({length:W*H},(_,i)=>a[i*4+3]),W,H,6);ctx(full).putImageData(px,0,0);return tiles(full,X,Y)})():null
  win.close();const make=art=>({kind:'paint',show:true,m:still,art,density:1,feather:0,on:true,linked:true})
  E.edit(app,'Remove background',(q,p)=>{
   const x=q.layers.find(y=>y.id===l.id),art=C.record(app,p,surface,'Mask');if(!changed){x.mask=make(art);return}
   // Clean colors need new pixels. The original layer stays under it, hidden.
   const id=uid(),{text,fill,stroke,w:_w,h:_h,shape,design,warp,path,...rest}=structuredClone(x),paint={...rest,id,type:'paint',name:(x.name+' cutout').slice(0,60),m:still,art:C.record(app,p,changed,x.name),alphaLock:false,mask:make(art)};q.layers.splice(q.layers.indexOf(x)+1,0,paint);x.visible=false;made=id
  });if(made)s.choose([made]);app.tell(made?'The background is gone. The original is still there, hidden below it.':'The background is hidden by a mask. Paint on the mask to bring parts back.',false,{time:8000})
 }
}
function tiles(c,X,Y){
 const out=new Map();for(let ty=Math.floor(Y/TILE);ty*TILE<Y+c.height;ty++)for(let tx=Math.floor(X/TILE);tx*TILE<X+c.width;tx++){const p=canvasOf(TILE);ctx(p).drawImage(c,X-tx*TILE,Y-ty*TILE);const t=new Tile(p);if(!t.empty)out.set(tx+','+ty,t)}return new Surface(out)
}
