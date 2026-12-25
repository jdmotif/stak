// The middle of the editor: the garment, the flat view and everything drawn over them. It also handles every pointer.
import {activeColorway,layersIn} from '../mockup-core.mjs'
import {garments} from './garments.js'
import {Engine,loadGarment} from './engine.js'
import {modelPhoto} from './models.js'
import {personOf} from './people.js'
import {paintBackdrop} from './backdrop.js'
import {extent,holds,resize,turn} from './layers.js'
import {Flat,rulers} from './flat.js'

const calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const TILT=[-1.35,1.45] // How far the camera can go under and over.
const BLUE='#2f93ff',HANDLES=[[-1,1],[0,1],[1,1],[1,0],[1,-1],[0,-1],[-1,-1],[-1,0]]
export const show=(cm,units)=>units==='in'?(cm/2.54).toFixed(2)+' in':units==='px'?Math.round(cm/2.54*300)+' px':cm.toFixed(1)+' cm'
export class Stage{
 constructor({root,state,pictures,backdrop,can3D,low,onMessage}){
  Object.assign(this,{root,state,pictures,backdrop,can3D,onMessage})
  root.innerHTML='<canvas id="back" aria-hidden="true"></canvas><canvas id="gl" aria-hidden="true"></canvas><canvas id="over" tabindex="0" role="application" aria-label="Garment preview. Use the arrow keys to move the selected layer."></canvas>'
  ;[this.back,this.gl,this.over]=root.children
  this.ctx=this.over.getContext('2d');this.flat=new Flat(pictures);this.sheet={zoom:1,x:0,y:0};this.dirty={scene:true,over:true,back:true};this.pointers=new Map();this.guides=[];this.touch=false
  if(can3D)this.engine=new Engine(this.gl,{pictures,low,onChange:w=>{onMessage(w);this.draw('scene')}})
  else this.gl.hidden=true
  this.view={...state.project.scene.camera}
  this.size=new ResizeObserver(()=>this.fit());this.size.observe(root)
  const o=this.over;o.addEventListener('pointerdown',e=>this.down(e));o.addEventListener('pointermove',e=>this.move(e));for(const n of ['pointerup','pointercancel'])o.addEventListener(n,e=>this.up(e))
  o.addEventListener('wheel',e=>this.wheel(e),{passive:false});o.addEventListener('contextmenu',e=>e.preventDefault());o.addEventListener('pointerleave',()=>{if(this.over3&&!this.drag){this.over3=null;this.draw('over')}});o.addEventListener('dblclick',e=>this.double(e))
  this.garment();this.last=0;this.spin=null;this.pace={slow:0,cut:1,still:0};this.loop=t=>{if(this.gone)return;this.frame(t);requestAnimationFrame(this.loop)};requestAnimationFrame(this.loop)
 }
 // While another garment loads, the one on screen has other pieces.
 get fits(){return this.model?.id===this.state.project.garment}
 async garment(){
  if(this.hold)return
  const id=this.state.project.garment,who=personOf(this.state.project),same=()=>id===this.state.project.garment&&who===personOf(this.state.project);this.loading=true;this.root.dataset.loading=who?'Loading model':'Loading garment';this.root.style.setProperty('--still',`url(${who?modelPhoto(who.id,true):'/mockup-'+id+'.webp'})`)
  try{const m=await loadGarment(id,who);if(!same())return;this.model=m;await this.engine?.setGarment(id,who);this.root.removeAttribute('data-loading');this.sync();this.enter();this.onMessage('ready')}
  catch(e){console.error(e);this.onMessage('failed')}finally{this.loading=false;if(!same())this.garment()}
 }
 // Between 3D and 2D the camera squares up to the piece while the flat view fades in, and the other way round.
 cross(from,to,t){
  const face=garments[this.state.project.garment].panels[this.state.ui.face].view
  if(to==='flat'&&from==='3d'){this.before={...this.view};this.swap={at:t+180,time:380,flat:true,now:0};this.look({...face,zoom:1,x:0,y:0},420)}
  else if(from==='flat'&&to==='3d'){const back=this.before||{...face,yaw:face.yaw-.35,pitch:.06};this.before=null;this.fly=null;Object.assign(this.view,{...face,zoom:1,x:0,y:0});this.swap={at:t,time:320,flat:false,now:1};this.look(back,700)}
 }
 // The first look: the camera comes in from the side and settles on the saved view.
 enter(){
  if(this.entered||!this.engine||calm()||this.state.ui.view==='flat')return;this.entered=true
  const to={...this.view};this.view={...to,yaw:to.yaw-.9,pitch:clamp(to.pitch+.16,...TILT),zoom:to.zoom*.82};this.fly={from:{...this.view},to,at:performance.now(),time:1500,soft:true,intro:true}
 }
 draw(...what){for(const w of what)this.dirty[w]=true}
 // While a file is made, the last picture of the garment stands in for it.
 freeze(on){
  this.still?.remove();this.still=null;if(on&&this.engine&&this.model&&this.w&&!this.away){const a=this.areas().solid;if(a){this.engine.draw(a,this.view);const c=this.still=document.createElement('canvas');c.className='stillView';c.width=this.gl.width;c.height=this.gl.height;c.getContext('2d').drawImage(this.gl,0,0);this.gl.after(c)}}
  this.gl.style.visibility=on?'hidden':'';this.hold=on;if(!on)this.draw('scene','over')
 }
 sync(){
  if(!this.model||this.hold)return
  if(this.model.id!==this.state.project.garment||this.model.person!==personOf(this.state.project)){if(!this.loading)this.garment();return}
  this.engine?.sync(this.state.project,{size:this.drag?this.slow?this.engine.size/2:this.engine.size:this.detail||this.engine.size})
  const b=this.state.project.scene.background,key=JSON.stringify(b);if(this.backKey!==key){this.backKey=key;this.draw('back')}
  this.draw('scene','over')
 }
 fit(){
  const r=this.root.getBoundingClientRect(),d=Math.min(2,window.devicePixelRatio||1)
  // While only the artboard is shown, the garment rests.
  this.away=!r.width&&!r.height;if(this.away)return
  this.w=Math.max(1,Math.round(r.width));this.h=Math.max(1,Math.round(r.height));this.d=d
  this.over.width=this.w*d;this.over.height=this.h*d;this.back.width=this.w;this.back.height=this.h;this.shown=1;this.engine?.resize(this.w,this.h,d);this.draw('scene','over','back')
 }
 // The parts of the stage that show the garment and the flat piece.
 areas(){
  const v=this.can3D?this.state.ui.view:'flat',w=this.w,h=this.h,all={x:0,y:0,w,h}
  if(this.swap)return {solid:all,sheet:all,alpha:this.swap.now}
  if(v==='3d')return {solid:all};if(v==='flat')return {sheet:all}
  return w>h*.95?{solid:{x:0,y:0,w:Math.floor(w/2),h},sheet:{x:Math.ceil(w/2),y:0,w:Math.floor(w/2),h}}:{solid:{x:0,y:0,w,h:Math.floor(h/2)},sheet:{x:0,y:Math.ceil(h/2),w,h:Math.floor(h/2)}}
 }
 // Never below a small size: on a low window the room can be nothing, and the rulers would never end.
 flatScale(a){const b=this.model.surfaces[this.state.ui.face].box;return Math.max(.5,Math.min((a.w-70)/(b.x1-b.x0),(a.h-90)/(b.y1-b.y0)))*this.sheet.zoom}
 flatPage(a){const b=this.model.surfaces[this.state.ui.face].box,s=this.flatScale(a),cx=a.x+a.w/2+this.sheet.x,cy=a.y+a.h/2+this.sheet.y;return (x,y)=>[cx+(x-(b.x0+b.x1)/2)*s,cy-(y-(b.y0+b.y1)/2)*s]}
 frame(t){
  const dt=Math.min(.05,(t-this.last)/1000||0);this.last=t;if(!this.fits||!this.w||this.away||this.hold||this.engine?.busy)return
  const turnOn=this.state.project.scene.turn,kind=this.can3D?this.state.ui.view:'flat'
  if(this.kind!==kind){const old=this.kind;this.kind=kind;if(old&&this.engine&&!calm())this.cross(old,kind,t)}
  if(this.swap){const s=this.swap,k=clamp((t-s.at)/s.time,0,1),e=k*k*(3-2*k);s.now=s.flat?e:1-e;if(k===1)this.swap=null;this.draw('scene','over')}
  const before=this.dirty.scene
  if(this.fly){
   // A long way round pulls back a little on the way, like a camera on a rail.
   const f=this.fly,k=clamp((t-f.at)/f.time,0,1),e=f.soft?1-(1-k)**4:k<.5?4*k**3:1-(2-2*k)**3/2
   for(const n in f.to)this.view[n]=f.from[n]+(f.to[n]-f.from[n])*e
   if(f.arc)this.view.zoom*=1-f.arc*Math.sin(Math.PI*e)
   if(k===1){this.fly=null;if(!f.intro)this.keepView();f.done?.()}this.draw('scene','over')
  }
  else if(this.spin){const s=this.spin,k=Math.exp(-dt*4.2);this.view.yaw+=s.yaw*dt;this.view.pitch=clamp(this.view.pitch+s.pitch*dt,...TILT);s.yaw*=k;s.pitch*=k;if(Math.hypot(s.yaw,s.pitch)<.02){this.spin=null;this.keepView()}this.draw('scene','over')}
  else if(turnOn.on&&this.engine&&!this.drag&&!this.pointers.size&&!(this.rest>t)&&!calm()){this.view.yaw+=dt*turnOn.speed*(turnOn.back?-1:1)*1.6;this.draw('scene','over')}
  const a=this.areas(),D=this.dirty
  if(D.back){D.back=false;const b=this.state.project.scene.background,x=this.back.getContext('2d');this.root.toggleAttribute('data-clear',b.type==='transparent');paintBackdrop(x,this.back.width,this.back.height,b,this.backdrop(b))}
  this.steady(t,before||D.scene)
  if(D.scene&&a.solid&&this.engine){D.scene=false;D.over=true;this.engine.draw(a.solid,this.view)}
  if(D.over){D.over=false;this.overlay(a)}
 }
 // While the view moves, a slow computer draws fewer pixels. As soon as it rests, the picture is sharp again.
 steady(t,moving){
  const p=this.pace;if(!this.engine)return
  if(moving){
   const took=t-(p.at||t);p.at=t;p.still=t;if(p.moving&&took<250){p.slow=p.slow*.9+took*.1;if(++p.count>12&&p.slow>24&&p.cut>.5){p.cut=Math.max(.5,p.cut-.17);p.count=0;p.slow=16;this.sharp(p.cut)}}else{p.slow=16;p.count=0;if(p.cut<1)this.sharp(p.cut)}p.moving=true
  }else if(p.moving&&t-p.still>160){p.moving=false;p.at=0;if(p.cut<1)this.sharp(1);this.fine()}
 }
 sharp(k){if(this.shown===k)return;this.shown=k;this.engine.resize(this.w,this.h,this.d*k);this.draw('scene')}
 // Close up, the print is drawn with more detail than the whole garment needs.
 fine(){if(!this.engine||this.engine.low||this.drag)return;const want=this.view.zoom>1.7?this.engine.size*2:this.engine.size;if((this.detail||this.engine.size)!==want){this.detail=want;this.sync()}}
 look(to,time=720){
  // Turns the short way round.
  const next={yaw:this.view.yaw,pitch:0,zoom:1,x:0,y:0,...to},d=((next.yaw-this.view.yaw+Math.PI)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;next.yaw=this.view.yaw+d;this.spin=null;this.rest=performance.now()+2500
  if(calm()||!time){Object.assign(this.view,next);this.fly=null;this.keepView();this.draw('scene','over')}
  else this.fly={from:{...this.view},to:next,at:performance.now(),time:time*(.8+.35*Math.min(1,Math.abs(d)/2)),arc:Math.abs(d)>1?.1:0}
 }
 keepView(){const v={...this.view};clearTimeout(this.keep);this.keep=setTimeout(()=>{if(!this.gone)this.state.edit('View',p=>{if(JSON.stringify(p.scene.camera)===JSON.stringify(v))return false;p.scene.camera=v},{quiet:true})},250)}
 zoom(k,px=this.w/2,py=this.h/2){
  const a=this.areas(),inSheet=a.sheet&&px>=a.sheet.x&&py>=a.sheet.y
  if(inSheet){const z=clamp(this.sheet.zoom*k,.4,12),f=z/this.sheet.zoom,cx=px-a.sheet.x-a.sheet.w/2,cy=py-a.sheet.y-a.sheet.h/2;this.sheet.x=cx-(cx-this.sheet.x)*f;this.sheet.y=cy-(cy-this.sheet.y)*f;this.sheet.zoom=z}
  else{const m=this.perPixel(a.solid),v=this.view,z=clamp(v.zoom*k,.4,12),f=z/v.zoom,dx=(px-a.solid.x-a.solid.w/2)*m,dy=-(py-a.solid.y-a.solid.h/2)*m;v.x=clamp(v.x+dx*(1-1/f),-1.5,1.5);v.y=clamp(v.y+dy*(1-1/f),-1.5,1.5);v.zoom=z;this.fly=this.spin=null;this.rest=performance.now()+2500;this.keepView()}
  this.draw('scene','over')
 }
 perPixel(a){const e=this.engine,fit=Math.max(e.tall,e.across/(a.w/a.h))*1.24;return fit/a.h/this.view.zoom}
 wheel(e){e.preventDefault();const r=this.over.getBoundingClientRect();if(e.shiftKey){this.pan(-e.deltaY,0,e);return}this.zoom(Math.exp(-clamp(e.deltaY,-120,120)*(e.ctrlKey?.01:.0016)),e.clientX-r.left,e.clientY-r.top)}
 pan(dx,dy,at){
  const a=this.areas(),r=this.over.getBoundingClientRect(),px=at.clientX-r.left,py=at.clientY-r.top
  if(a.sheet&&px>=a.sheet.x&&py>=a.sheet.y){this.sheet.x+=dx;this.sheet.y+=dy}else{const m=this.perPixel(a.solid);this.view.x=clamp(this.view.x-dx*m,-1.5,1.5);this.view.y=clamp(this.view.y+dy*m,-1.5,1.5);this.keepView()}
  this.draw('scene','over')
 }
 // One way to ask about either view: which piece and place is under a point, and where a place shows.
 spot(px,py,only){
  const a=this.areas()
  if(a.sheet&&px>=a.sheet.x&&py>=a.sheet.y){const f=this.flatPage(a.sheet),[ox,oy]=f(0,0),s=this.flatScale(a.sheet);return {panel:this.state.ui.face,x:(px-ox)/s,y:(oy-py)/s,sheet:true}}
  if(!a.solid||!this.engine)return null
  this.engine.area=a.solid;this.engine.aim(this.view,a.solid.w/a.solid.h);const hit=this.engine.pick(px,py,only);return hit?.panel?hit:hit?{part:hit.part}:null
 }
 page(panel,x,y,sheet,body){
  const a=this.areas()
  if(sheet){if(!a.sheet||panel!==this.state.ui.face)return null;const [px,py]=this.flatPage(a.sheet)(x,y);return {x:px,y:py,facing:1}}
  return a.solid&&this.engine?this.engine.toPage(panel,x,y,body):null
 }
 at(e){const r=this.over.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
 // Corner and edge handles, plus one above the layer for turning it.
 grips(l,sheet){
  const s=this.reach(l,sheet),out=HANDLES.map(([i,j])=>({i,j,...this.page(l.panel,...turn(l,i*l.w/2,j*l.h/2),sheet)})),up=(this.touch?34:24)/s,lift=this.page(l.panel,...turn(l,0,l.h/2+up),sheet)||this.page(l.panel,...turn(l,0,-l.h/2-up),sheet)
  if(lift)out.push({turn:true,...lift});return out.filter(h=>h.x!==undefined&&h.facing>.12)
 }
 // Page pixels in a centimeter, near a layer.
 reach(l,sheet){if(sheet){const a=this.areas().sheet;return a?this.flatScale(a):10}const c=this.page(l.panel,l.x,l.y),d=this.page(l.panel,l.x+1,l.y)||this.page(l.panel,l.x-1,l.y),e=this.page(l.panel,l.x,l.y+1)||this.page(l.panel,l.x,l.y-1);return c&&d&&e?Math.max(2,Math.hypot(d.x-c.x,d.y-c.y),Math.hypot(e.x-c.x,e.y-c.y)):12}
 gripAt(px,py){
  const l=this.state.layer();if(!l||l.locked||this.state.sel.length!==1||this.state.ui.mode==='move')return null
  const a=this.areas(),reach=this.touch?24:11
  for(const sheet of [true,false])if(sheet?a.sheet:a.solid){let best=null;for(const h of this.grips(l,sheet)){const d=Math.hypot(h.x-px,h.y-py);if(d<reach&&(!best||d<best.d))best={...h,d,sheet}}if(best)return best}
  return null
 }
 layerAt(s){
  if(!s?.panel)return null
  const list=layersIn(this.state.project,activeColorway(this.state.project)).filter(l=>l.panel===s.panel&&l.visible&&!l.locked);return list.reverse().find(l=>holds(l,s.x,s.y,Math.max(0,.6-Math.min(l.w,l.h)/2)))||null
 }
 down(e){
  this.touch=e.pointerType!=='mouse';this.over.focus({preventScroll:true});this.over.setPointerCapture(e.pointerId);this.pointers.set(e.pointerId,[e.clientX,e.clientY]);this.rest=performance.now()+2500;this.fly=this.spin=null
  if(this.pointers.size===2){this.finish(true);const [a,b]=[...this.pointers.values()];this.pinch={d:Math.hypot(a[0]-b[0],a[1]-b[1]),x:(a[0]+b[0])/2,y:(a[1]+b[1])/2};return}
  if(!this.fits||this.pointers.size>2)return
  const [px,py]=this.at(e),{ui}=this.state,base={px,py,x:e.clientX,y:e.clientY,moved:false},a=this.areas(),inSheet=a.sheet&&px>=a.sheet.x&&py>=a.sheet.y
  if(ui.mode==='pan'||this.space||e.button===1)return this.drag={...base,kind:'pan'}
  if(ui.mode==='zoom')return this.drag={...base,kind:'zoom',out:e.altKey}
  if(ui.mode==='rotate'||e.button===2)return this.drag={...base,kind:inSheet?'pan':'orbit'}
  if(ui.preview)return this.drag={...base,kind:'orbit'}
  const grip=this.gripAt(px,py)
  if(grip){const l=this.state.layer(),s=this.spot(px,py,l.panel);this.drag={...base,kind:grip.turn?'turn':'size',grip,start:structuredClone(l),body:s?.body,map:this.plane(l,grip.sheet,grip.x,grip.y)};return}
  const s=this.spot(px,py),hit=ui.mode==='move'&&this.state.layer()&&!this.state.layer().locked?this.state.layer():this.layerAt(s)
  if(hit){
   let ids=this.state.sel.includes(hit.id)?this.state.sel:[hit.id]
   if(!this.state.sel.includes(hit.id)&&hit.group&&!e.altKey)ids=this.state.project.layers.filter(l=>l.group===hit.group&&!l.locked).map(l=>l.id)
   if(e.shiftKey||e.ctrlKey||e.metaKey)ids=this.state.sel.includes(hit.id)?this.state.sel.filter(i=>i!==hit.id):[...this.state.sel,...ids.filter(i=>!this.state.sel.includes(i))]
   this.state.select(ids);if(!ids.includes(hit.id))return
   const l=this.state.layer(hit.id);this.drag={...base,kind:'move',sheet:s?.sheet,id:hit.id,start:this.state.layers.map(v=>structuredClone(v)),from:s?.panel===l.panel?[s.x,s.y]:[l.x,l.y],map:this.plane(l,s?.sheet,px,py)}
   return
  }
  if(s?.panel&&s.panel!==ui.face)this.state.set({face:s.panel})
  this.drag={...base,kind:inSheet?'pan':'orbit',clear:!e.shiftKey}
 }
 // How page pixels turn into centimeters around a point. It carries on where the pointer leaves the cloth.
 plane(l,sheet,px,py){
  const c=this.page(l.panel,l.x,l.y,sheet),pick=(dx,dy)=>{for(const k of [2,1,-1,-2]){const p=this.page(l.panel,l.x+dx*k,l.y+dy*k,sheet);if(p&&c)return [(p.x-c.x)/k,(p.y-c.y)/k]}return null},u=pick(1,0),v=pick(0,1)
  if(!c||!u||!v)return null
  const det=u[0]*v[1]-u[1]*v[0];if(Math.abs(det)<.2)return null
  return (x,y)=>{const dx=x-px,dy=y-py;return [(dx*v[1]-dy*v[0])/det,(dy*u[0]-dx*u[1])/det]}
 }
 move(e){
  if(this.pointers.has(e.pointerId))this.pointers.set(e.pointerId,[e.clientX,e.clientY])
  if(this.pinch&&this.pointers.size===2){const [a,b]=[...this.pointers.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),x=(a[0]+b[0])/2,y=(a[1]+b[1])/2,r=this.over.getBoundingClientRect();this.zoom(d/this.pinch.d,x-r.left,y-r.top);this.pan(x-this.pinch.x,y-this.pinch.y,{clientX:x,clientY:y});this.pinch={d,x,y};return}
  const g=this.drag;if(!g){if(e.pointerType==='mouse')this.hover(e);return}
  const dx=e.clientX-g.x,dy=e.clientY-g.y;if(!g.moved&&Math.hypot(dx,dy)<(this.touch?6:3))return
  const step=[e.clientX-(g.lx??g.x),e.clientY-(g.ly??g.y)];g.lx=e.clientX;g.ly=e.clientY;g.moved=true;g.at=[...this.at(e)];g.keys={shift:e.shiftKey,alt:e.altKey,ctrl:e.ctrlKey||e.metaKey}
  if(g.kind==='orbit'){
   const y=step[0]*.0085,p=step[1]*.0062,now=performance.now(),s=Math.max(4,now-(g.t||now-16))/1000,k=Math.min(1,s*18);g.t=now;g.vy=(g.vy||0)*(1-k)+y/s*k;g.vp=(g.vp||0)*(1-k)+p/s*k
   this.view.yaw+=y;this.view.pitch=clamp(this.view.pitch+p,...TILT);this.over.style.cursor='grabbing';this.draw('scene','over')}
  else if(g.kind==='pan')this.pan(...step,e)
  else if(g.kind==='zoom')this.zoom(Math.exp(-step[1]*.008),g.px,g.py)
  else if(!this.waiting){this.waiting=true;requestAnimationFrame(()=>{this.waiting=false;if(this.drag===g){const t=performance.now();this.act(g);if(performance.now()-t>30)this.slow=true}})}
 }
 act(g){
  const [px,py]=g.at,st=this.state,merge='drag'+g.x+g.px+g.kind
  if(g.kind==='move'){
   const main=g.start.find(l=>l.id===g.id),s=this.spot(px,py),one=g.start.length===1;let to=null,panel=main.panel
   if(s?.panel===main.panel)to=[main.x+s.x-g.from[0],main.y+s.y-g.from[1]]
   else if(s?.panel&&one&&!s.sheet){panel=s.panel;to=[s.x,s.y]} // Carried over to another piece.
   else if(g.map){const [u,v]=g.map(px,py);to=[main.x+u,main.y+v]}
   if(!to)return
   if(g.keys.shift&&panel===main.panel)Math.abs(to[0]-main.x)>Math.abs(to[1]-main.y)?to[1]=main.y:to[0]=main.x
   const snapped=this.snap({...main,panel,x:to[0],y:to[1]},g.keys.ctrl,st.sel,g.sheet),mx=snapped[0]-main.x,my=snapped[1]-main.y;this.label={panel,sheet:g.sheet,text:'x '+show(snapped[0],st.project.units)+'  y '+show(snapped[1],st.project.units)}
   st.edit('Move',p=>{for(const o of g.start){const l=p.layers.find(v=>v.id===o.id);if(l&&!l.locked){l.panel=one?panel:o.panel;l.x=clamp(o.x+mx,-200,200);l.y=clamp(o.y+my,-200,200)}}},{merge});if(one&&st.ui.face!==panel){st.ui.face=panel;st.emit('ui')}
   return
  }
  const o=g.start,s=this.spot(px,py,o.panel);let to=s?.panel===o.panel?[s.x,s.y]:null
  if(!to&&g.map){const [u,v]=g.map(px,py),h=turn(o,g.grip.turn?0:g.grip.i*o.w/2,g.grip.turn?o.h/2:g.grip.j*o.h/2);to=[h[0]+u,h[1]+v]}
  if(!to)return
  if(g.kind==='turn'){
   let r=Math.atan2(to[0]-o.x,to[1]-o.y)*180/Math.PI;const near=Math.round(r/90)*90;if(g.keys.shift)r=Math.round(r/15)*15;else if(Math.abs(r-near)<2.5&&st.project.guides.snap)r=near
   r=Math.round(r*10)/10;this.label={panel:o.panel,sheet:g.grip.sheet,text:Math.round(((r%360)+540)%360-180)+'°'};st.edit('Rotate',p=>{p.layers.find(l=>l.id===o.id).r=r},{merge});return
  }
  const a=o.r*Math.PI/180,{i,j}=g.grip,mid=g.keys.alt,[ax,ay]=mid?[o.x,o.y]:turn(o,-i*o.w/2,-j*o.h/2),dx=to[0]-ax,dy=to[1]-ay,u=dx*Math.cos(a)-dy*Math.sin(a),v=dx*Math.sin(a)+dy*Math.cos(a),f=mid?2:1
  let w=i?Math.max(.5,u*i*f):o.w,h=j?Math.max(.5,v*j*f):o.h;const keep=o.ratio!==g.keys.shift
  if(keep){const k=i&&j?Math.max(w/o.w,h/o.h):i?w/o.w:h/o.h;w=o.w*k;h=o.h*k;if(Math.min(w,h)<.5){const q=.5/Math.min(w,h);w*=q;h*=q}}
  this.label={panel:o.panel,sheet:g.grip.sheet,text:show(w,st.project.units)+' × '+show(h,st.project.units)}
  st.edit('Resize',p=>{const l=p.layers.find(q=>q.id===o.id);if(l.text)l.text=structuredClone(o.text);l.w=o.w;l.h=o.h;resize(l,w,h);const [cx,cy]=mid?[o.x,o.y]:turn({...o,x:ax,y:ay},i*l.w/2,j*l.h/2);l.x=cx;l.y=cy},{merge})
 }
 // Pulls a layer to the middle, the print area and its neighbors, and remembers which lines to show.
 snap(l,off,skip,sheet){
  this.guides=[];const g=this.state.project.guides;if(off||!g.snap)return [l.x,l.y]
  const near=7/this.reach(l,sheet),area=garments[this.state.project.garment].panels[l.panel].area,e=extent(l),xs=[area.x,area.x-area.w/2,area.x+area.w/2,0],ys=[area.y,area.y-area.h/2,area.y+area.h/2],out=[l.x,l.y]
  if(g.smart)for(const o of this.state.project.layers)if(o.panel===l.panel&&!skip.includes(o.id)&&o.visible){const q=extent(o);xs.push(o.x,o.x-q.w/2,o.x+q.w/2);ys.push(o.y,o.y-q.h/2,o.y+q.h/2)}
  if(g.grid){const s=this.gridStep();xs.push(Math.round((l.x-e.w/2)/s)*s,Math.round(l.x/s)*s);ys.push(Math.round((l.y+e.h/2)/s)*s,Math.round(l.y/s)*s)}
  for(const [axis,list,size] of [[0,xs,e.w],[1,ys,e.h]]){let best=null;for(const line of list)for(const side of [0,-.5,.5]){const d=line-(out[axis]+side*size);if(Math.abs(d)<near&&(!best||Math.abs(d)<Math.abs(best.d)-.01))best={d,line}}if(best){out[axis]+=best.d;this.guides.push({panel:l.panel,axis,line:best.line})}}
  return out
 }
 gridStep(){return this.state.project.units==='in'?2.54:2}
 up(e){
  this.pointers.delete(e.pointerId);if(this.pinch){if(!this.pointers.size)this.pinch=null;return}
  const g=this.drag;if(!g)return
  if(g.kind==='zoom'&&!g.moved)this.zoom(g.out||e.altKey?1/1.5:1.5,g.px,g.py)
  if(!g.moved&&g.clear&&this.state.sel.length)this.state.select([])
  // Let go while turning and it glides to a stop.
  if(g.kind==='orbit'&&g.moved){if(!calm()&&performance.now()-g.t<70&&Math.hypot(g.vy,g.vp)>.25)this.spin={yaw:clamp(g.vy,-9,9),pitch:clamp(g.vp,-4,4)};else this.keepView()}
  this.finish()
 }
 finish(cancel){const had=this.drag;this.drag=null;this.label=null;this.guides=[];this.state.seal();if(had?.moved&&['move','size','turn'].includes(had.kind)){if(!cancel)this.state.emit('settled');if(this.slow)this.sync()}this.over.style.cursor='';this.draw('over')}
 hover(e){
  if(!this.fits)return
  const [px,py]=this.at(e),{mode,preview}=this.state.ui;let c='default'
  if(this.space||mode==='pan')c='grab';else if(mode==='rotate'||preview)c='grab';else if(mode==='zoom')c=e.altKey?'zoom-out':'zoom-in'
  else{const h=this.gripAt(px,py);if(h)c=h.turn?'crosshair':['nwse-resize','ns-resize','nesw-resize','ew-resize'][HANDLES.findIndex(v=>v[0]===h.i&&v[1]===h.j)%4];else{const l=this.layerAt(this.spot(px,py)),id=l?.id||null;if(id)c='move';if((this.over3||null)!==id){this.over3=id;this.draw('over')}}}
  this.over.style.cursor=c
 }
 double(e){if(!this.fits||this.state.ui.mode!=='select')return;const l=this.layerAt(this.spot(...this.at(e)));if(l){this.state.select([l.id]);this.onMessage('open-layer')}}
 // Follows a line on the print across the folds. Parts that face away are left out.
 path(panel,from,to,sheet){
  const ctx=this.ctx,n=sheet?1:Math.min(48,Math.max(4,Math.ceil(Math.hypot(to[0]-from[0],to[1]-from[1])/1.2)));let pen=false
  for(let i=0;i<=n;i++){const p=this.page(panel,from[0]+(to[0]-from[0])*i/n,from[1]+(to[1]-from[1])*i/n,sheet);if(p&&p.facing>.04){pen?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y);pen=true}else pen=false}
 }
 frameOf(panel,pts,sheet){this.ctx.beginPath();for(let i=0;i<pts.length;i++)this.path(panel,pts[i],pts[(i+1)%pts.length],sheet)}
 overlay(a){
  const ctx=this.ctx,{project,ui,sel}=this.state,g=project.guides,config=garments[project.garment];ctx.setTransform(this.d,0,0,this.d,0,0);ctx.clearRect(0,0,this.w,this.h)
  if(a.solid&&this.engine){this.engine.area=a.solid;this.engine.aim(this.view,a.solid.w/a.solid.h)}
  if(a.alpha!==undefined)ctx.globalAlpha=a.alpha
  if(a.sheet)this.flat.draw(ctx,{project,panel:ui.face,model:this.model,engine:this.engine,area:a.sheet,toPage:this.flatPage(a.sheet),scale:this.flatScale(a.sheet)})
  ctx.globalAlpha=1;if(ui.preview||this.swap)return
  const box=(x,y,w,h)=>[[x-w/2,y+h/2],[x+w/2,y+h/2],[x+w/2,y-h/2],[x-w/2,y-h/2]]
  for(const sheet of [false,true]){
   const view=sheet?a.sheet:a.solid;if(!view)continue
   ctx.save();ctx.beginPath();ctx.rect(view.x,view.y,view.w,view.h);ctx.clip()
   const area=config.panels[ui.face].area,busy=sheet||this.drag||sel.length;ctx.lineWidth=1
   if(g.grid){const s=this.gridStep();ctx.strokeStyle='rgba(255,255,255,.16)';ctx.beginPath();for(let x=Math.ceil((area.x-area.w/2)/s)*s;x<=area.x+area.w/2+.01;x+=s)this.path(ui.face,[x,area.y-area.h/2],[x,area.y+area.h/2],sheet);for(let y=Math.ceil((area.y-area.h/2)/s)*s;y<=area.y+area.h/2+.01;y+=s)this.path(ui.face,[area.x-area.w/2,y],[area.x+area.w/2,y],sheet);ctx.stroke()}
   if(g.area&&busy){ctx.setLineDash([6,5]);ctx.strokeStyle='rgba(120,185,255,.75)';this.frameOf(ui.face,box(area.x,area.y,area.w,area.h),sheet);ctx.stroke()}
   if(g.safe&&busy){ctx.setLineDash([2,4]);ctx.strokeStyle='rgba(255,190,90,.6)';this.frameOf(ui.face,box(area.x,area.y,area.w-3,area.h-3),sheet);ctx.stroke()}
   ctx.setLineDash([])
   // The area that is pointed at in the garment map.
   const lit=ui.lit;if(lit){const pts=box(lit.x,lit.y,lit.w,lit.h);ctx.fillStyle='rgba(0,122,255,.22)';ctx.strokeStyle=BLUE;ctx.lineWidth=2;this.frameOf(lit.panel,pts,sheet);ctx.fill();ctx.stroke()}
   const hot=this.over3&&!sel.includes(this.over3)&&this.state.layer(this.over3);if(hot){ctx.strokeStyle=BLUE;ctx.lineWidth=1;this.frameOf(hot.panel,HANDLES.filter(([i,j])=>i&&j).map(([i,j])=>turn(hot,i*hot.w/2,j*hot.h/2)),sheet);ctx.stroke()}
   for(const l of this.state.layers){
    const pts=HANDLES.filter(([i,j])=>i&&j).map(([i,j])=>turn(l,i*l.w/2,j*l.h/2));for(const [c,w] of [['rgba(0,0,0,.5)',3.5],[l.locked?'#a5a9b2':BLUE,1.5]]){ctx.strokeStyle=c;ctx.lineWidth=w;this.frameOf(l.panel,pts,sheet);ctx.stroke()}
   }
   for(const q of this.guides){const m=config.panels[q.panel].area,r=40;ctx.strokeStyle='#ff4fa3';ctx.lineWidth=1;ctx.beginPath();q.axis?this.path(q.panel,[m.x-r,q.line],[m.x+r,q.line],sheet):this.path(q.panel,[q.line,m.y-r],[q.line,m.y+r],sheet);ctx.stroke()}
   const l=this.state.layer()
   if(l&&!l.locked&&sel.length===1&&ui.mode!=='move')for(const h of this.grips(l,sheet)){
    const s=this.touch?6:4.5;ctx.lineWidth=1.5;ctx.fillStyle='#fff';ctx.strokeStyle='#0062cc';ctx.beginPath();if(h.turn){ctx.arc(h.x,h.y,s+1,0,7)}else ctx.rect(h.x-s,h.y-s,s*2,s*2);ctx.fill();ctx.stroke()
   }
   if(l&&(g.rulers||this.label)){
    const text=this.label&&!!this.label.sheet===sheet?this.label.text:show(l.w,project.units)+' × '+show(l.h,project.units),e=extent(l),p=this.page(l.panel,l.x,l.y-e.h/2,sheet)||this.page(l.panel,l.x,l.y,sheet)
    if(p&&p.facing>.1){ctx.font='500 11px "MK JetBrains Mono",monospace';const w=ctx.measureText(text).width+14,x=clamp(p.x-w/2,view.x+4,view.x+view.w-w-4),y=clamp(p.y+14,view.y+4,view.y+view.h-24);ctx.fillStyle='#0062cc';ctx.fillRect(x,y,w,20);ctx.fillStyle='#fff';ctx.fillText(text,x+7,y+14)}
   }
   ctx.restore()
  }
  if(a.sheet&&g.rulers)rulers(ctx,a.sheet,this.flatPage(a.sheet),this.flatScale(a.sheet),project.units)
  if(a.sheet&&a.solid){ctx.fillStyle='#34373d';a.sheet.x?ctx.fillRect(a.sheet.x-1,0,1,this.h):ctx.fillRect(0,a.sheet.y-1,this.w,1)}
 }
 dispose(){this.gone=true;clearTimeout(this.keep);this.size.disconnect();this.engine?.dispose()}
}
