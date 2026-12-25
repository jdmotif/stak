// Remove background: a window of its own that starts with a finished suggestion. A plain color is taken out by its color, a photograph by
// finding its subject, on this computer. Everything can be corrected by hand, and the result is a mask, so nothing is ever lost.
import {cleanFx} from '../design-core.mjs'
import {uid} from '../mockup-core.mjs'
import {save,slug} from '../mockup/export.js'
import {inkColors} from '../mockup/colors.js'
import {canvasOf} from '../mockup/noise.js'
import {palette} from '../mockup/panels.js'
import {button,choice,collect,color,dialog,h,icon,note,slider,toggle,tool} from '../mockup/ui.js'
import * as A from './area.js'
import {agree,closeups,colorAt,decide,halo,harden,look,mergeLooks,plan,round,spots,sweep,takeOut} from './backdrop.js'
import {calmEdge,feather,follow,kept,shift,trace} from './cut.js'
import * as C from './craft.js'
import * as E from './edit.js'
import {meet,grow,sizeOf,still} from './matrix.js'
import {menu} from './menu.js'
import {writePNG} from './png.js'
import {Surface,Tile,TILE} from './surface.js'

const ctx=c=>c.getContext('2d',{willReadFrequently:true}),hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join(''),bytes=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),rest=()=>new Promise(r=>setTimeout(r,20))
export const canCut=l=>!!l&&!['adjust','fill','group'].includes(l.type)
const modes=[['auto','Automatic'],['white','Remove white'],['black','Remove black'],['pick','Remove a color'],['subject','Keep the subject'],['outer','Only the outer background'],['hand','By hand']],named={white:'white',black:'black',color:'plain'}
export async function cutout(app,{way='auto',as='mask'}={}){
 const s=app.state,l=s.picked[0],d=s.design;if(s.pick.length!==1||!canCut(l))return app.tell('Select one picture or layer first.',true);if(E.isLocked(d,l))return app.tell('This layer is locked. Unlock it first.',true)
 await app.sources.all([d]);const bare={...d,background:null,layers:[{...l,opacity:1,blend:'normal',visible:true,parent:null,mask:undefined,clip:undefined,fx:undefined,solid:undefined}]},box=meet(grow(E.boundsOf(app,bare,[l.id])||{x:0,y:0,w:1,h:1},1),{x:0,y:0,w:d.w,h:d.h});if(!box)return app.tell('This layer lies outside the artboard.',true)
 const X=Math.floor(box.x),Y=Math.floor(box.y),W=Math.min(d.w,Math.ceil(box.x+box.w))-X,H=Math.min(d.h,Math.ceil(box.y+box.h))-Y,SIDE=innerWidth<800?800:1200,k=Math.min(1,SIDE/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),t=Math.max(1,Math.round(H*k)),grain=l.type==='image'?Math.max(1,sizeOf(l.m)):1
 // The layer as it is, at any size.
 const shot=(w,h)=>{const c=canvasOf(w,h);app.painter.draw(ctx(c),bare,[w/W,0,0,h/H,-X*w/W,-Y*h/H],{background:false});return c}
 const small=shot(w,t),data=ctx(small).getImageData(0,0,w,t).data,seen=look(data,w,t),guess=plan(seen)
 const o={mode:way,pick:seen.color?hex(seen.color):'#ffffff',tolerance:0,outside:!guess.holes,hard:0,feather:0,smooth:0,shift:0,fringe:3,pure:true,noWhite:false,noBlack:false,hold:'move',size:46,back:'check',cloth:Object.values(s.colorway.colors)[0],view:'result',split:.5,under:false}
 const seeds=[],finds=[],hand=[];let auto=null,groups=[],sheet=null,made=null,busy=false,stopped=false,parts=null,failed=''
 const tolerant=()=>Math.round(Math.max(4,Math.min(24,seen.noise*1.6+3)));o.tolerance=tolerant()
 const method=()=>o.mode==='auto'?guess.way:o.mode==='subject'?'subject':o.mode==='hand'?'hand':'color'
 const refs=()=>o.mode==='white'?[[255,255,255]]:o.mode==='black'?[[0,0,0]]:o.mode==='pick'?(seeds.length?seeds.map(q=>q.c):[bytes(o.pick)]):[seen.color||[255,255,255]]
 // ----- From pixels to what stays, at any size. `k` is pixels per pixel of the artboard.
 const cut=(source,w,t,k,o2=o)=>{
  const px=new Uint8ClampedArray(source),how=method();let m
  if(how==='color'){const list=refs(),outside=o2.mode==='outer'||o2.outside,same=seen.color&&Math.max(...seen.color.map((v,i)=>Math.abs(v-list[0][i])))<14;m=takeOut(px,w,t,{refs:list,tolerance:o2.tolerance,holes:!outside,wide:Math.min(10,Math.max(1.5,grain*k*1.7)),seeds:outside&&o2.mode==='pick'&&seeds.length?seeds.map(q=>[q.x,q.y]):null,ink:same&&list.length===1&&!outside?seen.ink:null})}
  else if(how==='subject'&&sheet){m=trace(px,w,t,sheet);for(let i=0;i<m.length;i++)m[i]=m[i]<16?0:m[i]*px[i*4+3]/255}else{m=new Uint8Array(w*t);for(let i=0;i<m.length;i++)m[i]=px[i*4+3]}
  if(o2.smooth)m=round(m,w,t,o2.smooth*k,feather);if(o2.shift)m=shift(m,w,t,o2.shift*k);m=halo(px,m,w,t,{white:o2.noWhite,black:o2.noBlack,reach:Math.max(1.5,4*grain*k)});if(o2.hard)m=harden(m,o2.hard);if(o2.feather)m=feather(m,w,t,o2.feather*k);if(o2.shift<0||o2.smooth||o2.feather)for(let i=0;i<m.length;i++)m[i]=Math.min(m[i],px[i*4+3])
  if(how!=='color'&&o2.fringe>0&&o2.pure)calmEdge(px,m,w,t,Math.max(1,Math.round(o2.fringe*Math.max(1,grain)*k)))
  return {px,m}
 }
 // The marks of the hand are lines, so they are as sharp in the full size as in this window.
 const withHand=({px,m},w,t)=>{
  const c=canvasOf(w,t),x=ctx(c),i=x.createImageData(w,t);for(let j=0;j<m.length;j++)i.data[j*4+3]=m[j];x.putImageData(i,0,0);if(!hand.length)return c;x.lineCap=x.lineJoin='round'
  for(const a of hand){x.globalCompositeOperation=a.keep?'source-over':'destination-out';x.lineWidth=a.size*w;x.beginPath();a.points.forEach(([u,v],n)=>n?x.lineTo(u*w,v*t):x.moveTo(u*w,v*t));if(a.points.length===1)x.lineTo(a.points[0][0]*w+.01,a.points[0][1]*t);x.stroke()}x.globalCompositeOperation='source-over';return c
 }
 const colored=({px},cover,w,t,before)=>{const c=canvasOf(w,t),i=new ImageData(new Uint8ClampedArray(px),w,t),a=ctx(cover).getImageData(0,0,w,t).data;for(let j=3;j<a.length;j+=4)i.data[j]=Math.min(a[j],before[j]);ctx(c).putImageData(i,0,0);return c}
 // ----- The window
 const view=canvasOf(10,10),stage=h('div.cutStage',{role:'group','data-back':'check',tabindex:'0','aria-label':'Preview'},view),info=h('p.cutSays',{role:'status'}),others=h('div.others',{role:'group','aria-label':'Other results'}),side=h('div.cutSide'),bar=h('div.cutBar'),say=(text,kind='')=>{info.textContent=text;info.dataset.kind=kind}
 let out=null,cam=null,ring=null
 const go=button(as==='area'?'Select it':'Apply as mask',()=>done(as),{cls:'primary',title:'Hides the background. The original stays whole, and the mask can be painted on at any time.'}),more=button('Other ways',e=>menu([as!=='mask'&&{name:'Mask',icon:'mask',about:'Hides everything else',run:()=>done('mask')},{name:'New transparent layer',icon:'layers',about:'The original stays below it, hidden',run:()=>done('layer')},as!=='area'&&{name:'Selection',icon:'area',about:'Selects what stays and changes nothing',run:()=>done('area')},{name:'Export transparent PNG',icon:'download',about:'Saves the cutout as a file',run:()=>done('png')}].filter(Boolean),{at:e.currentTarget,label:'Other ways to use the result',tell:x=>say(x)}),{name:'more',cls:'outline'})
 let queued=0;const paint=(all=true)=>{if(all)queued=2;else queued||=1;if(paint.on)return;paint.on=true;requestAnimationFrame(()=>{paint.on=false;const all=queued===2;queued=0;if(stopped)return;if(all||!made)made=cut(data,w,t,k);compose();draw()})}
 const compose=()=>{
  const cover=withHand(made,w,t);out=colored(made,cover,w,t,data);const a=ctx(cover).getImageData(0,0,w,t).data,m=new Uint8Array(w*t);for(let i=0;i<m.length;i++)m[i]=a[i*4+3];const share=kept(m,Uint8ClampedArray.from(data,(v,i)=>i%4===3&&v?255:0)),how=method();go.disabled=more.disabled=busy||share<=0
  if(busy||failed)return
  if(how==='clear'&&!hand.length)say(m.every((v,i)=>v>data[i*4+3]-3)?'This picture already has a transparent background. If you see a light or dark rim, take it off under “Edge”.':'The rim is cleaned. Compare before and after.')
  else if(how==='subject')say(!sheet?'Click the thing you want to keep.':o.mode==='auto'||finds.length===0?(auto&&auto.sure<.45?'Not sure about this one. Look at the other results, click a part to add it, or hold Alt and click to take it away.':'The subject was found automatically. Click a part to add it, or hold Alt and click to take it away.'):'Click to add a part, or hold Alt and click to take it away.',auto&&auto.sure<.45&&!finds.length?'unsure':'')
  else if(how==='hand')say(hand.length?'Undo takes back your last stroke.':'Nothing is removed automatically here. Paint with Erase, and bring parts back with Restore.')
  else if(share<.002)say('Everything would be removed. Try a lower tolerance.','unsure');else if(share>.999)say(o.mode==='pick'?'Click the color in the picture that should go.':'Nothing is removed yet. Try a higher tolerance.')
  else say((o.mode==='auto'?'The '+named[guess.kind]+' background was found and removed. ':'')+(o.outside||o.mode==='outer'?'Areas inside the artwork were kept.':'Closed-in areas are gone too.')+(o.mode==='auto'&&!guess.sure?' Not sure about this one, so look at the other results too.':''),o.mode==='auto'&&!guess.sure?'unsure':'')
 }
 const fit=()=>{const r=stage.getBoundingClientRect(),q=devicePixelRatio||1;view.width=Math.max(1,Math.round(r.width*q));view.height=Math.max(1,Math.round(r.height*q));view.style.width=r.width+'px';view.style.height=r.height+'px'},home=()=>{const z=Math.min(view.width/w,view.height/t)*.94;return {z,x:(view.width-w*z)/2,y:(view.height-t*z)/2}}
 const draw=()=>{
  if(!out||!view.width)return;cam||=home();const x=view.getContext('2d'),{z}=cam;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,view.width,view.height);x.imageSmoothingEnabled=z<3;x.imageSmoothingQuality='high';const pic=c=>x.drawImage(c,cam.x,cam.y,w*z,t*z)
  if(o.view==='before')pic(small);else if(o.view==='result')pic(out);else{const at=cam.x+w*z*o.split;x.save();x.beginPath();x.rect(0,0,at,view.height);x.clip();pic(small);x.restore();x.save();x.beginPath();x.rect(at,0,view.width,view.height);x.clip();pic(out);x.restore();const q=devicePixelRatio||1;x.fillStyle='#fff';x.fillRect(at-q,0,2*q,view.height);x.fillStyle='#007aff';x.fillRect(at-9*q,view.height/2-16*q,18*q,32*q);x.fillStyle='#fff';x.fillRect(at-4*q,view.height/2-7*q,2*q,14*q);x.fillRect(at+2*q,view.height/2-7*q,2*q,14*q)}
  if(ring&&o.hold!=='move'){const r=o.size/2*(devicePixelRatio||1);x.lineWidth=(devicePixelRatio||1)*1.5;for(const [c,g] of [['#000',1],['#fff',0]]){x.strokeStyle=c;x.beginPath();x.arc(ring[0],ring[1],r+g,0,7);x.stroke()}}
  zoomed.textContent=Math.round(z/(devicePixelRatio||1)*k*100)+'%'
 }
 const zoomed=h('span'),zoom=(by,at=[view.width/2,view.height/2])=>{const z=Math.min(40,Math.max(home().z*.5,cam.z*by)),f=z/cam.z;cam={z,x:at[0]-(at[0]-cam.x)*f,y:at[1]-(at[1]-cam.y)*f};draw()}
 // ----- The subject
 const learnt=()=>{
  const first=[...(auto?.keep||[]).map(f=>({keep:true,m:f.data,w:f.w,h:f.h})),...finds];if(!first.length){sheet=null;return}const all=rough(first),near=Math.max(3,Math.round(Math.max(w,t)*.018)),fine=looks.for===first.length&&looks.auto===auto?.keep&&looks.list.length?mergeLooks(all,w,t,looks.list,near):all
  const clean=sweep(decide(data,fine,w,t,near),w,t,finds.filter(f=>f.keep).map(f=>f.at),all);sheet=follow(data,clean.map(v=>v*255),w,t,Math.max(1,Math.round(Math.max(w,t)/500)),.0002)
 }
 // What the model said, one answer over the other, 0 to 1 for every pixel of the working size.
 const rough=list=>{
  const all=new Float32Array(w*t);for(const f of list)for(let y=0;y<t;y++){const row=Math.min(f.h-1,Math.floor(y*f.h/t))*f.w;for(let x=0;x<w;x++){const v=f.m[row+Math.min(f.w-1,Math.floor(x*f.w/w))],i=y*w+x;all[i]=f.keep?Math.max(all[i],v):Math.min(all[i],1-v)}}return all
 }
 const flat=()=>{const c=canvasOf(w,t),x=ctx(c);x.fillStyle='#808080';x.fillRect(0,0,w,t);x.drawImage(small,0,0);return c}
 const working=on=>{busy=on;stage.toggleAttribute('data-busy',on);go.disabled=more.disabled=on}
 const engine=async()=>{try{return await import('/design-subject.js')}catch(e){console.warn(e);failed='x';return null}}
 const noEngine=()=>{failed='';working(false);if(!stopped){o.mode='pick';build();paint();setTimeout(()=>say('This browser can’t find subjects by itself. Take the background out by its color, or erase it by hand.','unsure'),60)}}
 async function search(){
  if(auto||busy)return;working(true);say('Looking for the subject on your computer. The first time takes a little longer.');await rest();const S=await engine(),c=flat(),got=[];if(!S)return noEngine()
  try{for(const [n,[x,y]] of spots.entries()){got.push(await S.find(c,x,y));if(stopped)return;say('Looking for the subject, '+Math.round((n+1)/spots.length*100)+'%');await rest();if(n===4){const a=agree(got);if(a.sure>.86)break}}}catch(e){console.warn(e);return noEngine()}
  auto=agree(got);groups=auto.groups;await closer(S);if(stopped)return;learnt();working(false);build();paint();alternatives()
 }
 // The same question again, for parts of the picture at a time: there the model sees twice as much of every edge.
 let looks={list:[]};const closer=async S=>{
  const first=[...(auto?.keep||[]).map(f=>({keep:true,m:f.data,w:f.w,h:f.h})),...finds];if(!first.length)return;const c=flat(),list=[],all=rough(first);for(const q of closeups(all,w,t)){const part=canvasOf(q.w,q.h);ctx(part).drawImage(c,-q.x,-q.y);list.push({...q,find:await S.find(part,...q.at)});if(stopped)return;say('Looking closely at the edges');await rest()}looks={list,for:first.length,auto:auto?.keep}
 }
 const learn=async(x,y,keep)=>{if(busy)return;working(true);say('Looking at that part');await rest();const S=await engine();if(!S)return noEngine();try{const got=await S.find(flat(),x,y);if(stopped)return;finds.push({keep,m:got.data,w:got.w,h:got.h,at:[x,y]});await closer(S);if(stopped)return;learnt()}catch(e){console.warn(e);return noEngine()}working(false);build();paint()}
 // ----- Other results: small pictures to choose from, so an unsure guess never costs artwork.
 function alternatives(){
  const list=[],how=method(),tiny=Math.min(1,150/Math.max(w,t)),tw=Math.max(1,Math.round(w*tiny)),tt=Math.max(1,Math.round(t*tiny)),mini=(set,run)=>{const was={...o},c=canvasOf(tw,tt);Object.assign(o,set);try{const q=run?run():null,i=canvasOf(w,t),r=q||cut(data,w,t,k);ctx(i).putImageData(new ImageData(merge(r),w,t),0,0);const x=ctx(c);x.imageSmoothingQuality='high';x.drawImage(i,0,0,tw,tt)}finally{Object.assign(o,was)}return c},merge=({px,m})=>{for(let i=0;i<m.length;i++)px[i*4+3]=m[i];return px}
  if(o.mode!=='auto')return others.replaceChildren()
  if(how==='color'){list.push(['Keep closed-in areas',mini({outside:true}),()=>{o.outside=true}],['Remove it everywhere',mini({outside:false}),()=>{o.outside=false}],['Keep the subject',null,()=>{o.mode='subject'}])}
  if(how==='subject'&&auto){const keep=auto.keep,one=g=>()=>{const was=auto;auto={...was,keep:g};learnt();const r=cut(data,w,t,k);auto=was;learnt();return r},use=g=>()=>{auto={...auto,keep:g};finds.length=0;learnt()};list.push(['Suggested',mini({},one(keep)),use(keep)]);for(const g of groups)list.push(['Only this',mini({},one([g])),use([g])]);if(seen.share>.55)list.push(['Take out the plain color',null,()=>{o.mode='outer'}])}
  others.replaceChildren(...list.slice(0,5).map(([n,c,run])=>h('button',{type:'button',onclick:()=>{run();build();paint();if(method()==='subject'&&!auto)search()}},c?h('i',{},c):h('i',{},icon(n==='Keep the subject'?'wand':'drop')),h('span',{},n))))
 }
 // ----- The pointer
 const spot=e=>{const r=view.getBoundingClientRect(),q=view.width/r.width;return [(e.clientX-r.x)*q,(e.clientY-r.y)*q]},into=([x,y])=>[(x-cam.x)/(w*cam.z),(y-cam.y)/(t*cam.z)],fingers=new Map();let act=null
 view.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||!e.shiftKey)zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),spot(e));else{cam.x-=e.deltaY;draw()}},{passive:false})
 view.onpointerdown=e=>{
  if(e.button>1||!cam)return;e.preventDefault();const p=spot(e);fingers.set(e.pointerId,p);try{view.setPointerCapture(e.pointerId)}catch{};if(fingers.size===2){if(act?.kind==='line'&&act.line.points.length<6)hand.pop();const [a,b]=[...fingers.values()];act={kind:'pinch',far:Math.hypot(a[0]-b[0],a[1]-b[1]),mid:[(a[0]+b[0])/2,(a[1]+b[1])/2],cam:{...cam}};return}
  if(o.view==='split'&&Math.abs(p[0]-(cam.x+w*cam.z*o.split))<18*(devicePixelRatio||1)){act={kind:'split'};return}
  if(e.button===1||o.hold==='move'||busy){act={kind:'pan',from:p,cam:{...cam},alt:e.altKey,shift:e.shiftKey};return}
  const [u,v]=into(p),q=view.width/view.getBoundingClientRect().width,line={keep:o.hold==='keep',size:o.size*q/(w*cam.z),points:[[u,v]]};hand.push(line);act={kind:'line',line};if(o.view==='before')o.view='result';paint(false)
 }
 view.onpointermove=e=>{
  const p=spot(e);ring=p;if(fingers.has(e.pointerId))fingers.set(e.pointerId,p);if(!act){if(o.hold!=='move')draw();return}
  if(act.kind==='pinch'){const [a,b]=[...fingers.values()];if(!b)return;const z=Math.min(40,Math.max(home().z*.5,act.cam.z*Math.hypot(a[0]-b[0],a[1]-b[1])/(act.far||1))),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],f=z/act.cam.z;cam={z,x:m[0]-(act.mid[0]-act.cam.x)*f,y:m[1]-(act.mid[1]-act.cam.y)*f};return draw()}
  if(act.kind==='split'){o.split=Math.min(1,Math.max(0,into(p)[0]));return draw()}
  if(act.kind==='pan'){const dx=p[0]-act.from[0],dy=p[1]-act.from[1];if(!act.moved&&Math.hypot(dx,dy)<5*(devicePixelRatio||1))return;act.moved=true;cam={z:cam.z,x:act.cam.x+dx,y:act.cam.y+dy};return draw()}
  for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])act.line.points.push(into(spot(c)));paint(false)
 }
 view.onpointerup=view.onpointercancel=e=>{fingers.delete(e.pointerId);const a=act;if(a?.kind==='pinch'&&fingers.size)return;act=null;if(a?.kind==='line')return build();if(a?.kind!=='pan'||a.moved||e.type==='pointercancel'||e.button===1||busy)return
  const [x,y]=into(a.from);if(x<0||y<0||x>1||y>1)return;if(method()==='subject')return learn(x,y,!a.alt);if(o.mode==='pick'){const c=colorAt(data,w,t,x,y);if(!c)return;if(!a.shift)seeds.length=0;seeds.push({x,y,c});o.pick=hex(c);build();paint()}}
 view.onpointerleave=()=>{ring=null;draw()}
 const undo=()=>{if(hand.length)hand.pop();else if(finds.length){finds.pop();learnt()}else return;build();paint()}
 // ----- The settings
 const set=(key,again=true)=>v=>{o[key]=v;parts?.refresh();if(again)paint();else draw()},px={step:1,show:v=>v,read:v=>v,unit:'px'}
 function build(){
  const how=method();stage.dataset.hold=o.hold;stage.dataset.back=o.back;stage.style.setProperty('--cloth',o.cloth)
  parts=collect(()=>[
   h('div.cutModes',{role:'group','aria-label':'How'},modes.map(([v,n])=>h('button',{type:'button','data-mode':v,'aria-pressed':String(o.mode===v),onclick:()=>{o.mode=v;o.hold=v==='hand'?'drop':'move';if(v==='white'||v==='black'||v==='pick')o.outside=!guess.holes||v==='pick';o.tolerance=tolerant();failed='';build();paint();alternatives();if(method()==='subject'&&!auto)search()}},v==='auto'&&icon('wand'),h('span',{},n)))),
   how==='color'&&h('div',{},o.mode==='pick'&&note('Click the color in the picture. Hold Shift to add one more.'),slider('Tolerance',{get:()=>o.tolerance,set:set('tolerance'),min:0,max:60,...px,unit:''}),o.mode!=='outer'&&toggle('Only remove background connected to the outside',{get:()=>o.outside,set:set('outside')})),
   how==='subject'&&note('This runs on your computer. Your picture is not sent anywhere.'),
   h('h4',{},'Fix by hand'),h('div.pair.brushPair',{},[['drop','Erase','eraser'],['keep','Restore','brush']].map(([v,n,i])=>button(n,()=>{o.hold=o.hold===v?'move':v;build();draw()},{name:i,cls:'outline','aria-pressed':String(o.hold===v)}))),o.hold!=='move'&&slider('Brush size',{get:()=>o.size,set:set('size',false),min:4,max:200,...px}),(hand.length||finds.length)>0&&button('Undo last',undo,{name:'undo',cls:'link'}),
   h('details.cutEdge',{open:build.edge||how==='clear'||null,ontoggle:e=>{build.edge=e.currentTarget.open}},h('summary',{},'Edge'),h('div',{},slider('Move the edge',{get:()=>o.shift,set:set('shift'),min:-20,max:20,...px}),slider('Smoothness',{get:()=>o.smooth,set:set('smooth'),min:0,max:30,...px}),slider('Edge hardness',{get:()=>o.hard,set:set('hard')}),slider('Feather',{get:()=>o.feather,set:set('feather'),min:0,max:60,...px}),toggle('Clean the edge colors',{get:()=>o.pure,set:set('pure')},'Takes the old background out of soft edges'),how!=='color'&&slider('Defringe',{get:()=>o.fringe,set:set('fringe'),min:0,max:20,...px}),toggle('Remove white halo',{get:()=>o.noWhite,set:set('noWhite')}),toggle('Remove black halo',{get:()=>o.noBlack,set:set('noBlack')}),button('Reset edge',()=>{Object.assign(o,{hard:0,feather:0,smooth:0,shift:0,fringe:3,pure:true,noWhite:false,noBlack:false});build();paint()},{name:'reset',cls:'link'}))),
   h('h4',{},'Preview on'),choice('Preview on',[['check','Clear'],['white','White'],['black','Black'],['cloth','Garment']],{get:()=>o.back,set:v=>{stage.dataset.back=v;set('back',false)(v);build()}}),o.back==='cloth'&&color('Garment color',{get:()=>o.cloth,set:v=>{o.cloth=v;stage.style.setProperty('--cloth',v)},saved:palette(app),presets:inkColors}),o.back!=='check'&&as!=='area'&&toggle('Keep this color behind it',{get:()=>o.under,set:v=>{o.under=v}},'Adds a color layer below, also in closed gaps')
  ].filter(Boolean))
  side.replaceChildren(...parts.node)
  bar.replaceChildren(choice('View',[['result','After'],['before','Before'],['split','Compare']],{get:()=>o.view,set:v=>{o.view=v;build();draw()}}),h('i.gap'),tool('minus','Zoom out',()=>zoom(1/1.4)),zoomed,tool('plus','Zoom in',()=>zoom(1.4)),tool('full','Fit',()=>{cam=home();draw()}))
 }
 const win=dialog(as==='area'?'Select the subject':'Remove background',h('div.cutout.cutDesk',{},h('div.cutMain',{},bar,stage,info,others),side),{cls:'wide cutDialog',onclose:()=>{stopped=true;eye.disconnect()},actions:[button('Cancel',()=>win.close(),{cls:'outline'}),more,go]})
 win.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!/^(text|number|search)$/.test(e.target.type||'')){e.preventDefault();e.stopPropagation();undo()}})
 const eye=new ResizeObserver(()=>{const was=cam&&view.width;fit();if(!was||Math.abs(was-view.width)>2)cam=home();draw()});build();eye.observe(stage);paint();if(method()==='subject')search();else setTimeout(()=>!stopped&&alternatives(),60)
 // ----- The same at the size of the artboard.
 async function done(kind){
  working(true);say('Working at full size');await new Promise(r=>setTimeout(r,40));let made,full,cover,before
  try{full=shot(W,H);before=ctx(full).getImageData(0,0,W,H).data;made=cut(before,W,H,1);cover=withHand(made,W,H)}catch(e){console.warn(e);working(false);say('This picture is too large for this browser. Make the artboard smaller first.','unsure');return}
  // A mask multiplies what is there, so what the picture itself leaves see-through is taken out of it first.
  const share=canvasOf(W,H),own=ctx(cover).getImageData(0,0,W,H);for(let i=3;i<own.data.length;i+=4){const a=before[i];if(a&&a<255)own.data[i]=Math.min(255,Math.round(own.data[i]*255/a))}ctx(share).putImageData(own,0,0)
  let surface=tiles(share,X,Y);if(!surface.tiles.size){working(false);return paint()}
  if(kind==='area'){win.close();s.mark('Select what stays',surface);return app.tell('What stays is selected now. The layer itself is unchanged.')}
  if(kind==='png'){const c=colored(made,cover,W,H,before),x=ctx(c),file={name:slug(l.name+' cutout')+'.png',blob:await writePNG({width:W,height:H,ppi:d.ppi,strip:(y,h)=>x.getImageData(0,y,W,h).data})};save(file);app.lastExport=file;working(false);return say('Saved as '+file.name+', '+W+' × '+H+' px.')}
  const old=l.mask&&A.ofMask(app.painter,d,l),pure=o.pure&&method()!=='hand',kindOf=method(),both=old?A.combine(old,surface,'meet'):surface,below=o.under&&o.back!=='check'&&C.groundLayer({white:'#ffffff',black:'#000000',cloth:o.cloth}[o.back]),make=art=>({kind:'paint',show:true,m:still,art,density:1,feather:0,on:true,linked:true});win.close();let id=''
  if(kind==='mask')E.edit(app,'Remove background',(q,p)=>{
   const x=q.layers.find(y=>y.id===l.id);x.mask=make(C.record(app,p,both,'Mask'));if(below)q.layers.splice(q.layers.indexOf(x),0,{...below,parent:x.parent||null});if(!pure)return
   // Soft edges still hold the old background. An effect takes it out, so the picture itself stays as it was.
   const fx=cleanFx([{id:uid(),kind:'pure',on:true,opacity:1,blend:'normal',set:kindOf==='color'?{way:'mix',from:hex(refs()[0]),size:1}:{way:'near',from:'#ffffff',size:Math.max(1,o.fringe*Math.max(1,grain))}}]);x.fx=[...fx,...(x.fx||[]).filter(f=>f.kind!=='pure')].slice(0,16)
  });else{const clean=colored(made,cover,W,H,before),pix=tiles(clean,X,Y);E.edit(app,'Cut out to a new layer',(q,p)=>{
   const x=q.layers.find(y=>y.id===l.id);id=uid();const {text,fill,stroke,w:_w,h:_h,shape,design,warp,path,art,adjust,set,...rest}=structuredClone(x);q.layers.splice(q.layers.indexOf(x)+1,0,{...rest,id,type:'paint',name:(x.name+' cutout').slice(0,60),m:still,art:C.record(app,p,pix,x.name),alphaLock:false});if(below)q.layers.splice(q.layers.indexOf(x)+1,0,{...below,parent:x.parent||null});x.visible=false
  })}
  if(id)s.choose([id]);app.tell(id?'The cutout is a layer of its own. The original is below it, hidden.':'The background is hidden. Nothing is deleted: paint on the mask to bring parts back.',false,{time:8000,action:id?undefined:'Add Contour',run:()=>app.space.find('contour')?.run()})
 }
}
function tiles(c,X,Y){
 const out=new Map();for(let ty=Math.floor(Y/TILE);ty*TILE<Y+c.height;ty++)for(let tx=Math.floor(X/TILE);tx*TILE<X+c.width;tx++){const p=canvasOf(TILE);ctx(p).drawImage(c,X-tx*TILE,Y-ty*TILE);const t=new Tile(p);if(!t.empty)out.set(tx+','+ty,t)}return new Surface(out)
}
