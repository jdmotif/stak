// The preview that the preparation windows share: before, after and compare, zoom with wheel or fingers, and the ground below the artwork.
import {inkColors} from '../mockup/colors.js'
import {canvasOf} from '../mockup/noise.js'
import {palette} from '../mockup/panels.js'
import {button,choice,color,h,tool} from '../mockup/ui.js'
import * as A from './area.js'
import * as E from './edit.js'
import {grow,meet} from './matrix.js'
import {menu} from './menu.js'
import {gap,hexOf} from './palette.js'
import {Surface,Tile,TILE} from './surface.js'

export const ctx=c=>c.getContext('2d',{willReadFrequently:true}),benchStart=app=>({view:'result',split:.5,back:'cloth',cloth:Object.values(app.state.colorway.colors)[0],hold:'move',size:60})
// The chosen layer on a sheet of its own, with a little room around it. `draw` paints it with other effects, at any size.
export async function benchOf(app,l,{room=1,side=1100,whole=false}={}){
 const d=app.state.design;await app.sources.all([d]);const all=E.whole(d,l.id),base=x=>x.id===l.id?{...x,opacity:1,blend:'normal',visible:true,parent:null,clip:undefined}:x,box=meet(grow(E.boundsOf(app,d,[l.id])||{x:0,y:0,w:d.w,h:d.h},room),whole?{x:-d.w,y:-d.h,w:d.w*3,h:d.h*3}:{x:0,y:0,w:d.w,h:d.h});if(!box)return null
 const X=Math.floor(box.x),Y=Math.floor(box.y),W=Math.ceil(box.x+box.w)-X,H=Math.ceil(box.y+box.h)-Y,most=innerWidth<800?700:side,k=Math.min(1,most/Math.max(W,H)),w=Math.max(1,Math.round(W*k)),t=Math.max(1,Math.round(H*k))
 const draw=(change=x=>x,z=1,extra)=>{const a=Math.max(1,Math.round(w*z)),b=Math.max(1,Math.round(t*z)),c=canvasOf(a,b),layers=(extra||all).map(base).map(x=>x.id===l.id?change(x):x);app.painter.draw(ctx(c),{...d,background:null,layers},[a/W,0,0,b/H,-X*a/W,-Y*b/H],{background:false});return c}
 return {d,X,Y,W,H,k,w,t,draw,all}
}
export const dataOf=c=>ctx(c).getImageData(0,0,c.width,c.height).data
// A drawing as tiles of the artboard, for masks and paint layers.
export function tilesOf(c,X,Y){const out=new Map();for(let ty=Math.floor(Y/TILE);ty*TILE<Y+c.height;ty++)for(let tx=Math.floor(X/TILE);tx*TILE<X+c.width;tx++){const p=canvasOf(TILE);p.getContext('2d',{willReadFrequently:true}).drawImage(c,X-tx*TILE,Y-ty*TILE);const t=new Tile(p);if(!t.empty)out.set(tx+','+ty,t)}return new Surface(out)}
export function drawStrokes(c,list){
 const x=ctx(c),w=c.width,t=c.height;x.lineCap=x.lineJoin='round';x.strokeStyle='#000'
 for(const a of list){x.globalCompositeOperation=a.keep?'source-over':'destination-out';x.lineWidth=a.size*w;x.beginPath();a.points.forEach(([u,v],n)=>n?x.lineTo(u*w,v*t):x.moveTo(u*w,v*t));if(a.points.length===1)x.lineTo(a.points[0][0]*w+.01,a.points[0][1]*t);x.stroke()}x.globalCompositeOperation='source-over';return c
}
// What can be seen of a picture on a color: '' when enough shows, 'gone' when nothing is left of it, 'same' when it has the color of the ground.
function hiddenOn(c,ground){
 const a=canvasOf(48),x=ctx(a);x.drawImage(c,0,0,48,48);const {data:v}=x.getImageData(0,0,48,48);let ink=0,seen=0;for(let i=0;i<v.length;i+=4)if(v[i+3]>12){ink++;if(ground&&gap(hexOf(v[i]/255,v[i+1]/255,v[i+2]/255),ground)*v[i+3]/255>.07)seen++}
 return ink<2?'gone':ground&&seen<ink*.04?'same':''
}
// `pics` gives the pictures {before, after}, and `mask` if there is one to look at. `tap` gets a click on the artwork, `stroke` a line of
// the brush while it is drawn. `over` draws marks on top. `size` tells how large the brush may get.
export const groundOf=o=>({white:'#ffffff',black:'#000000',grey:'#808080',cloth:o.cloth,own:o.own||'#c9b79c'}[o.back])
const taps=['move','add','take'],viewNames={result:'After',before:'Before',split:'Compare',two:'Side by side',mask:'Mask',veil:'Red over what goes'}
export function bench(app,{w,t,k,o,pics,tap,stroke,focus,over,views=['two'],built=()=>{}}){
 const view=canvasOf(10,10),stage=h('div.cutStage',{role:'group',tabindex:'0','aria-label':'Preview'},view),zoomed=h('button.zoomed',{type:'button',title:'Show actual pixels','aria-label':'Show actual pixels',onclick:()=>actual()}),bar=h('div.cutBar'),q=()=>devicePixelRatio||1;let cam=null,ring=null,act=null;const fingers=new Map()
 const home=()=>{const f=focus?.();if(f){const z=Math.min(view.width/f.w,view.height/f.h)*.86;return {z,x:view.width/2-(f.x+f.w/2)*z,y:view.height/2-(f.y+f.h/2)*z}}const z=Math.min(view.width/w,view.height/t)*.94;return {z,x:(view.width-w*z)/2,y:(view.height-t*z)/2}},limit=z=>Math.min(60,Math.max(Math.min(home().z*.5,.08),z))
 // A dark print on a dark shirt looks like an empty window, so the window says what is going on.
 const says=h('div.unseen',{role:'status',hidden:true});let looked='',later=0;stage.append(says)
 const look=()=>{if(!stage.isConnected)return;const {after}=pics(),ground=groundOf(o),how=after&&!['before','mask','veil'].includes(o.view)?hiddenOn(after,ground):'',key=how+ground+o.view;if(key===looked)return;looked=key;says.hidden=!how;if(!how)return
  const to=ground&&gap(ground,'#ffffff')>.45?'white':'black';says.replaceChildren(...[h('span',{},how==='gone'?'Nothing is left of the artwork with these settings.':'The artwork has the same color as this ground, so it can’t be seen.'),how==='same'&&h('button.link',{type:'button',onclick:()=>{o.back=to;built();dress();draw()}},'Show it on '+to)].filter(Boolean))}
 const draw=()=>{
  clearTimeout(later);later=setTimeout(look,160);const {before,after}=pics();if(!after||!view.width)return;cam||=home();const x=view.getContext('2d'),{z}=cam;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,view.width,view.height);x.imageSmoothingEnabled=z<3;x.imageSmoothingQuality='high';const pic=c=>x.drawImage(c,cam.x,cam.y,w*z,t*z),half=(from,to,c)=>{x.save();x.beginPath();x.rect(from,0,to-from,view.height);x.clip();pic(c);x.restore()}
  const mask=['mask','veil'].includes(o.view)&&pics().mask?.();stage.dataset.view=o.view
  if(o.view==='before')pic(before);else if(o.view==='result'||['mask','veil'].includes(o.view)&&!mask)pic(after);else if(mask){if(o.view==='mask'){x.fillStyle='#000';x.fillRect(cam.x,cam.y,w*z,t*z);pic(mask.white)}else{pic(before);pic(mask.red)}}
  else if(o.view==='two'){const m=Math.round(view.width/2);for(const [i,c] of [before,after].entries()){x.save();x.beginPath();x.rect(i*m,0,m,view.height);x.clip();x.drawImage(c,cam.x+(i?m/2:-m/2),cam.y,w*z,t*z);x.restore()}x.fillStyle='#fff';x.fillRect(m-q(),0,2*q(),view.height)}
  else{const at=cam.x+w*z*o.split,n=q();half(0,at,before);half(at,view.width,after);x.fillStyle='#fff';x.fillRect(at-n,0,2*n,view.height);x.fillStyle='#007aff';x.fillRect(at-9*n,view.height/2-16*n,18*n,32*n);x.fillStyle='#fff';x.fillRect(at-4*n,view.height/2-7*n,2*n,14*n);x.fillRect(at+2*n,view.height/2-7*n,2*n,14*n)}
  over?.(x,cam,q())
  if(ring&&!taps.includes(o.hold)&&stroke){const r=o.size/2*q();x.lineWidth=q()*1.5;for(const [c,g] of [['#000',1],['#fff',0]]){x.strokeStyle=c;x.beginPath();x.arc(ring[0],ring[1],r+g,0,7);x.stroke()}lens(x,o.view==='before'?before:after)}
  zoomed.textContent=Math.round(z/q()*k*100)+'%'
 }
 // Close up, what the brush touches: the finger or the pointer hides the edge it works on.
 const lens=(x,c)=>{
  const n=q(),R=Math.min(74*n,view.height*.24);if(cam.z>5*n||view.width<R*5)return;const f=Math.max(3,2.5/Math.max(.2,cam.z/n)*1),left=ring[0]>view.width/2,cx=left?R+10*n:view.width-R-10*n,cy=R+10*n,ground=groundOf(o);x.save();x.beginPath();x.arc(cx,cy,R,0,7);x.clip();x.fillStyle=ground||'#4a4e55';x.fillRect(cx-R,cy-R,2*R,2*R)
  if(!ground){x.fillStyle='#3a3d43';const s=8*n;for(let a=0;a*s<2*R;a++)for(let b=a%2;b*s<2*R;b+=2)x.fillRect(cx-R+b*s,cy-R+a*s,s,s)}x.imageSmoothingEnabled=false;x.drawImage(c,cx-(ring[0]-cam.x)*f,cy-(ring[1]-cam.y)*f,w*cam.z*f,t*cam.z*f);x.restore();x.lineWidth=2*n;x.strokeStyle='#fff';x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();x.lineWidth=n;x.strokeStyle='#007aff';x.beginPath();x.arc(cx,cy,Math.min(R,o.size/2*n*f),0,7);x.stroke()
 }
 const zoom=(by,at=[view.width/2,view.height/2])=>{const z=limit(cam.z*by),f=z/cam.z;cam={z,x:at[0]-(at[0]-cam.x)*f,y:at[1]-(at[1]-cam.y)*f};draw()}
 const actual=()=>zoom(q()/k/cam.z)
 // Goes close to one place, given from 0 to 1.
 const closeTo=(u,v,z=8)=>{const n=limit(Math.max(z*q(),home().z*2));cam={z:n,x:view.width/2-u*w*n,y:view.height/2-v*t*n};draw()}
 const spot=e=>{const r=view.getBoundingClientRect(),n=view.width/r.width;return [(e.clientX-r.x)*n,(e.clientY-r.y)*n]},into=([x,y])=>{const off=o.view==='two'?x<view.width/2?-view.width/4:view.width/4:0;return [(x-off-cam.x)/(w*cam.z),(y-cam.y)/(t*cam.z)]}
 view.addEventListener('wheel',e=>{e.preventDefault();if(e.ctrlKey||!e.shiftKey)zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0018)),spot(e));else{cam.x-=e.deltaY;draw()}},{passive:false})
 view.onpointerdown=e=>{
  if(e.button>1||!cam)return;e.preventDefault();const p=spot(e);fingers.set(e.pointerId,p);try{view.setPointerCapture(e.pointerId)}catch{}
  if(fingers.size===2){if(act?.kind==='line')stroke(act.line,'drop');const [a,b]=[...fingers.values()];act={kind:'pinch',far:Math.hypot(a[0]-b[0],a[1]-b[1]),mid:[(a[0]+b[0])/2,(a[1]+b[1])/2],cam:{...cam}};return}
  if(o.view==='split'&&Math.abs(p[0]-(cam.x+w*cam.z*o.split))<18*q()){act={kind:'split'};return}
  if(e.button===1||taps.includes(o.hold)||!stroke||o.busy){act={kind:'pan',from:p,cam:{...cam},alt:e.altKey,shift:e.shiftKey};return}
  const line={keep:o.hold==='keep',do:o.hold,size:o.size*q()/(w*cam.z),points:[into(p)]};act={kind:'line',line};if(['before','split','two'].includes(o.view)){o.view='result';build()}stroke(line,'start')
 }
 view.onpointermove=e=>{
  const p=spot(e);ring=p;if(fingers.has(e.pointerId))fingers.set(e.pointerId,p);if(!act){if(!taps.includes(o.hold))draw();return}
  if(act.kind==='pinch'){const [a,b]=[...fingers.values()];if(!b)return;const z=limit(act.cam.z*Math.hypot(a[0]-b[0],a[1]-b[1])/(act.far||1)),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],f=z/act.cam.z;cam={z,x:m[0]-(act.mid[0]-act.cam.x)*f,y:m[1]-(act.mid[1]-act.cam.y)*f};return draw()}
  if(act.kind==='split'){o.split=Math.min(1,Math.max(0,into(p)[0]));return draw()}
  if(act.kind==='pan'){const dx=p[0]-act.from[0],dy=p[1]-act.from[1];if(!act.moved&&Math.hypot(dx,dy)<5*q())return;act.moved=true;cam={z:cam.z,x:act.cam.x+dx,y:act.cam.y+dy};return draw()}
  for(const c of e.getCoalescedEvents?.().length?e.getCoalescedEvents():[e])act.line.points.push(into(spot(c)));stroke(act.line,'move')
 }
 view.onpointerup=view.onpointercancel=e=>{fingers.delete(e.pointerId);const a=act;if(a?.kind==='pinch'&&fingers.size)return;act=null;if(a?.kind==='line')return stroke(a.line,'end');if(a?.kind!=='pan'||a.moved||e.type==='pointercancel'||e.button===1||!tap||o.busy)return;const [x,y]=into(a.from);if(x>=0&&y>=0&&x<=1&&y<=1)tap(x,y,a)}
 view.onpointerleave=()=>{ring=null;draw()}
 stage.addEventListener('keydown',e=>{const step={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(step){e.preventDefault();cam.x+=step[0]*q();cam.y+=step[1]*q();draw()}else if(e.key==='+'||e.key==='=')zoom(1.4);else if(e.key==='-')zoom(1/1.4)})
 const eye=new ResizeObserver(()=>{const was=cam&&view.width,r=stage.getBoundingClientRect();view.width=Math.max(1,Math.round(r.width*q()));view.height=Math.max(1,Math.round(r.height*q()));view.style.width=r.width+'px';view.style.height=r.height+'px';if(!was||Math.abs(was-view.width)>2)cam=home();draw()});eye.observe(stage)
 const dress=()=>{stage.dataset.back=o.back;stage.dataset.hold=o.hold;stage.style.setProperty('--cloth',groundOf(o)||o.cloth)}
 // The switch between before and after. Call it again when `o` changed.
 const build=()=>{dress();bar.replaceChildren(...[choice('View',['result','before','split',...(['result','before','split'].includes(o.view)?[]:[o.view])].map(v=>[v,viewNames[v]]),{get:()=>o.view,set:v=>{o.view=v;build();draw()}}),views.length>0&&tool('eye','More ways to look at it',e=>menu(views.map(v=>({name:viewNames[v],icon:o.view===v?'check':'none',run:()=>{o.view=v;build();draw()}})),{at:e.currentTarget,label:'More ways to look at it'})),h('i.gap'),tool('minus','Zoom out',()=>zoom(1/1.4)),zoomed,tool('plus','Zoom in',()=>zoom(1.4)),tool('full','Fit',()=>{cam=home();draw()})].filter(Boolean))}
 const grounds=[['check','Clear'],['white','White'],['black','Black'],['grey','Grey'],['cloth','Garment'],['own','Own color']]
 const ground=()=>[h('h4',{},'Preview on'),choice('Preview on',grounds,{get:()=>o.back,set:v=>{o.back=v;built();dress();draw()}}),o.back==='cloth'&&color('Garment color',{get:()=>o.cloth,set:v=>{o.cloth=v;dress();built('cloth')},saved:palette(app),presets:inkColors}),o.back==='own'&&color('Own color',{get:()=>o.own||'#c9b79c',set:v=>{o.own=v;dress();built('cloth')},saved:palette(app),presets:inkColors})].filter(Boolean)
 build();return {stage,bar,draw,build,ground,closeTo,exact:z=>{const n=limit(z*q());cam={z:n,x:view.width/2-w/2*n,y:view.height/2-t/2*n};draw()},resize:(W,T)=>{w=W;t=T;cam=null;draw()},home:()=>{cam=home();draw()},stop:()=>eye.disconnect()}
}
