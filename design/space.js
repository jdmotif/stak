import {openGarment} from '../mockup/range.js'
// Everything around the drawing table: which workspace is open, which tool is in hand, and how painted layers are kept.
// The mockup part of the studio stays as it was. This class only opens and closes it, and keeps the garment up to date.
import {fit} from './touch.js'
import {build,library} from './library.js'
import {card} from './gpu.js'
import {wear} from './fx.js'
import {limits,uid} from '../mockup-core.mjs'
import {artOf,cleanFx,designLimits,fromPixels,fxStart} from '../design-core.mjs'
import {fxKinds} from '../design-fx.mjs'
import {garments} from '../mockup/garments.js'
import {local,versionArt} from '../mockup/storage.js'
import {button,collect,h,icon,remember,toast,tool} from '../mockup/ui.js'
import {onFont} from '../mockup/type.js'
import {Stroke,brushOf,brushes,cleanBrush,defaultBrush,learn,warm} from './brush.js'
import {bring,foreign} from './bring.js'
import {commandsOf} from './commands.js'
import {Desk} from './desk.js'
import * as A from './area.js'
import * as C from './craft.js'
import * as dialogs from './dialogs.js'
import * as E from './edit.js'
import {Painter,dressed} from './painter.js'
import {retouchKinds,retouchStart} from './retouch.js'
import {bar,forgetThumbs,inspector,sheetOf,stack} from './panels.js'
import {railEdge,railKind,railOf,railWide} from './rail.js'
import {forgetFolds} from './folds.js'
import {Sheets} from './sheets.js'
import {Sources} from './sources.js'
import {Surface,Tile} from './surface.js'
import {Guide} from './guide.js'
import {focusMode,moreHint} from './focus.js'
import {flatPhone,keyboardRoom,sheetGrip} from './phone.js'
import {maskBar} from './masks.js'
import {clothRow} from './cloth.js'
import {closeMenu} from './menu.js'
import {floatBar,quickKey} from './quick.js'
import {boxOf,corners,mul,move,read,still} from './matrix.js'

const $=id=>document.getElementById(id),KEY='stak.design',narrow=matchMedia('(max-width:900px)')
export const spaces=[['design','Design'],['split','Split'],['mockup','Mockup']]
const from=()=>{try{return JSON.parse(localStorage.getItem(KEY))||{}}catch{return {}}}
export class Space{
 constructor(app){
  this.app=app;const s=this.set={space:'',cut:.56,way:'',unit:'px',snap:true,ink:'#f5f5f7',brush:{...defaultBrush},eraser:{...defaultBrush,size:120},shape:'rect',line:12,shapes:{},stack:.46,type:{},area:{},pen:{},mine:[],liked:[],keys:{},side:296,tools:true,panels:true,float:true,recent:[],...from()}
  // Whoever worked here before keeps every tool. New designers start with the essentials.
  s.level||=localStorage.getItem(KEY)?'full':'easy'
  if(!/^#[\da-f]{6}$/.test(s.ink))s.ink='#f5f5f7';for(const n of ['brush','eraser'])s[n]={...defaultBrush,...s[n]};s.area={kind:'rect',how:'new',feather:0,tolerance:32,touching:true,all:true,...s.area};s.retouch={...retouchStart,...s.retouch};if(!retouchKinds[s.retouch.kind])s.retouch.kind='clone';s.pen={fill:true,stroke:false,width:12,...s.pen}
  // Brushes the designer made are known before the first stroke.
  s.mine=(Array.isArray(s.mine)?s.mine:[]).slice(0,60).map(cleanBrush);learn(s.mine).then(()=>this.panels?.(true));if(brushOf(s.brush.kind).id!==s.brush.kind)s.brush={...defaultBrush}
  this.tool='select';this.sheet='';this.parts={};this.gone=new Set();this.lag=0
  app.sources=new Sources(app.pictures,(id,bad)=>{if(bad&&!this.warned){this.warned=true;toast('A picture in your artwork could not be loaded.',{bad:true})}this.desk?.draw('all');app.sheets.stale();this.refresh();this.soon()},()=>app.state?.project.designs||[])
  E.knowArt(()=>app.state?.project.art||{});app.painter=new Painter(app.sources);app.painter.settle=()=>{this.desk?.draw('all');app.sheets.stale();this.soon()};app.sheets=new Sheets(app)
  onFont(()=>{forgetThumbs();app.painter.forget();this.panels?.(true);this.desk?.draw('all');app.sheets.stale();this.refresh();this.soon()})
  app.tell=(text,bad,more)=>toast(text,{bad:!!bad,...more});app.settled=()=>this.settled();app.soon=()=>this.soon()
 }
 // ----- What the drawing table asks for
 get brush(){const r=this.set.retouch,k=retouchKinds[r.kind];if(this.tool==='retouch')return {...defaultBrush,size:k.size,opacity:k.strength,hardness:r.kind==='repair'?.8:.3,flow:['clone','pattern','repair','cutout'].includes(r.kind)?1:.6,smooth:.15,spacing:r.kind==='smudge'?.06:.12,...r.each[r.kind]};return this.tool==='eraser'?this.set.eraser:this.set.brush}
 get ink(){return this.set.ink}
 get unit(){return this.set.unit}
 get snap(){return this.set.snap}
 get shape(){return this.set.shape}
 get line(){return this.set.line}
 get type(){return this.set.type}
 find(id){return this.commands.find(c=>c.id===id)||null}
 used(id){this.keep({recent:[id,...(this.set.recent||[]).filter(x=>x!==id)].slice(0,8)})}
 show(px){const v=fromPixels(px,this.unit,this.app.state.design?.ppi||300);return this.unit==='px'?String(Math.round(v)):v.toFixed(2)}
 shapeLook(){const {shapes}=this.set;return {fill:shapes.fill===null?null:this.ink,stroke:shapes.stroke||null,strokeWidth:shapes.strokeWidth??12,radius:shapes.radius||0,sides:shapes.sides||6}}
 penLook(){const {pen}=this.set;return {fill:pen.fill?this.ink:null,stroke:pen.stroke||!pen.fill?this.ink:null,strokeWidth:pen.width,cap:'round',join:'round'}}
 keep(change){Object.assign(this.set,change);clearTimeout(this.keeping);this.keeping=setTimeout(()=>this.write(),300);this.refresh()}
 write(){clearTimeout(this.keeping);this.keeping=0;try{localStorage.setItem(KEY,JSON.stringify(this.set))}catch{}}
 setInk(c){this.keep({ink:c})}
 tune(change){if(this.tool==='retouch'){const r=this.set.retouch;this.keep({retouch:{...r,each:{...r.each,[r.kind]:{...r.each[r.kind],...change}}}});return this.desk?.draw('marks')}this.keep({[this.tool==='eraser'?'eraser':'brush']:{...this.brush,...change}});this.desk?.draw('marks')}
 // ----- The page
 frame(){
  const {app}=this,s=app.state
  this.switcher=h('div',{id:'space',role:'group','aria-label':'Workspace'},spaces.map(([id,name],i)=>h('button',{type:'button','data-space':id,'aria-pressed':'false',title:name+' (Ctrl+'+(i+1)+')',onclick:()=>this.go(id)},h('i',{},'0'+(i+1)),h('span',{},name))))
  const place=()=>{narrow.matches?document.body.insertBefore(this.switcher,$('tools')):$('top').insertBefore(this.switcher,app.undo);this.desk?.fit()};place();narrow.addEventListener('change',()=>{place();this.lay();this.panels(true)});flatPhone.addEventListener('change',()=>{this.lay();requestAnimationFrame(()=>{this.desk?.fit();app.stage?.fit()})})
  this.desk=new Desk(app,$('table'))
  $('boards').addEventListener('keydown',e=>{const all=[...$('boards').querySelectorAll('[role=tab]')],i=all.indexOf(e.target),n={ArrowRight:1,ArrowLeft:-1}[e.key];if(i>=0&&n&&all[i+n]){e.preventDefault();e.stopPropagation();all[i+n].click();requestAnimationFrame(()=>$('boards').querySelector('[aria-selected=true]')?.focus())}})
  this.commands=commandsOf(app)
  // The line between the two halves.
  const line=$('splitter'),cut=v=>{this.set.cut=Math.min(.78,Math.max(.22,v));this.lay()}
  line.onpointerdown=e=>{line.setPointerCapture(e.pointerId);line.dataset.on='';const r=$('work').getBoundingClientRect();line.onpointermove=m=>cut(this.upright?(m.clientX-r.x)/r.width:(m.clientY-r.y)/r.height)}
  line.onpointerup=line.onpointercancel=()=>{line.onpointermove=null;delete line.dataset.on;this.keep({})};line.ondblclick=()=>{cut(.5);this.keep({})}
  line.onkeydown=e=>{const n={ArrowLeft:-1,ArrowUp:-1,ArrowRight:1,ArrowDown:1}[e.key];if(n){e.preventDefault();e.stopPropagation();cut(this.set.cut+n*.03);this.keep({})}}
  const grip=$('stackLine');grip.onpointerdown=e=>{grip.setPointerCapture(e.pointerId);const r=$('side').getBoundingClientRect();grip.onpointermove=m=>{this.set.stack=Math.min(.8,Math.max(.18,(r.bottom-m.clientY)/r.height));this.lay()}};grip.onpointerup=grip.onpointercancel=()=>{grip.onpointermove=null;this.keep({})}
  grip.onkeydown=e=>{const n={ArrowUp:1,ArrowDown:-1}[e.key];if(n){e.preventDefault();e.stopPropagation();this.set.stack=Math.min(.8,Math.max(.18,this.set.stack+n*.04));this.lay();this.keep({})}}
  $('booth').addEventListener('pointerdown',()=>this.side('booth'),true);for(const id of ['side','boards'])$(id).addEventListener('pointerdown',()=>this.side('desk'),true)
  this.widths();this.grip=sheetGrip(this);keyboardRoom(this);moreHint($('bar'));$('ownRail').append(...railOf(app));railEdge(this,$('tools'));$('top').insertBefore(this.starKey=tool('star','Quick Actions (Q)',()=>this.find('hub').run(),{'data-act':'hub','data-wide':'','data-about':fit('The most common jobs, one click each.')}),app.undo)
  $('firstBoard').onclick=()=>dialogs.newBoard(app);$('firstFile').onclick=()=>app.chooseFiles('board')
  this.footer();setTimeout(warm,1500);s.on(what=>{if(what==='project')this.changed();if(what==='area')this.desk.draw('marks');this.refresh()})
  addEventListener('pagehide',()=>this.keeping&&this.write())
  addEventListener('beforeunload',e=>{if(!app.safe&&this.unsaved){e.preventDefault();e.returnValue=''}})
 }
 // The panel on the right can be made wider by its edge.
 widths(){
  const e=h('div',{id:'sideLine',role:'separator',tabindex:'0','aria-orientation':'vertical','aria-label':'Width of the panel',title:'Drag to make the panel wider. Double-click for the normal size.'}),put=v=>{this.set.side=Math.min(480,Math.max(256,Math.round(v)));this.lay();this.desk?.fit()};$('side').append(e)
  e.onpointerdown=d=>{e.setPointerCapture(d.pointerId);e.dataset.on='';e.onpointermove=m=>put(innerWidth-m.clientX)};e.onpointerup=e.onpointercancel=()=>{e.onpointermove=null;delete e.dataset.on;this.keep({})};e.ondblclick=()=>{put(296);this.keep({})}
  e.onkeydown=k=>{const n={ArrowLeft:16,ArrowRight:-16}[k.key];if(n){k.preventDefault();k.stopPropagation();put(this.set.side+n);this.keep({})}}
 }
 get busy(){return !!this.desk?.busy}
 get upright(){return (this.set.way||(narrow.matches&&!flatPhone.matches?'rows':'columns'))==='columns'}
 get on(){return this.app.state.ui.space}
 // Which half the keyboard and the panels on the right belong to.
 get drawing(){const {ui}=this.app.state;return !ui.preview&&(ui.space==='design'||ui.space==='split'&&ui.side==='desk')}
 side(v){const {ui}=this.app.state;if(ui.side!==v){this.app.state.set({side:v});if(v==='booth'&&narrow.matches)this.sheet=''}}
 go(space,{keep=true}={}){
  const {state}=this.app;if(state.ui.space===space)return;if('zen' in document.body.dataset)this.zen(false);if(this.desk&&!this.desk.words.hidden)this.desk.endText();this.desk?.stop()
  this.sheet='';state.set({space,side:space==='mockup'?'booth':'desk',...(space!=='mockup'&&{open:false})});if(keep)this.keep({space});this.lay()
  if(space!=='design'){this.app.stage?.sync();this.turn()}
  requestAnimationFrame(()=>{this.desk?.fit();this.app.stage?.fit()})
 }
 lay(){
  const b=document.body.dataset,{ui}=this.app.state;b.space=ui.space;b.side=ui.side;b.way=this.upright?'columns':'rows';b.sheet=ui.space!=='mockup'?this.sheet:'';b.level=this.set.level;b.panels=this.set.panels?'':'off';b.rail=railKind(this);document.documentElement.style.setProperty('--rail',(b.rail==='list'||this.set.level==='easy'?railWide(this):b.rail==='icons'?84:railWide(this)+38)+'px');document.documentElement.style.setProperty('--side',Math.min(480,Math.max(256,this.set.side||296))+'px');$('work').style.setProperty('--cut',this.set.cut*100+'%');$('side').style.setProperty('--stack',this.set.stack*100+'%')
  for(const [id,a,b,v] of [['stackLine',18,80,this.set.stack*100],['sideLine',256,480,this.set.side||296]])for(const [k,n] of [['min',a],['max',b],['now',Math.round(v)]])$(id)?.setAttribute('aria-value'+k,n);$('splitter').setAttribute('aria-orientation',this.upright?'vertical':'horizontal');$('splitter').setAttribute('aria-valuenow',String(Math.round(this.set.cut*100)))
 }
 use(name){this.desk.stop();if(!this.desk.words.hidden)this.desk.endText();this.tool=name;this.desk.hover='';this.desk.marks.style.cursor='';if(this.on==='mockup')this.go('design');this.side('desk');this.desk.draw('marks');this.refresh()}
 // On a phone one panel at a time slides up from below.
 open(name){this.sheet=this.sheet===name?'':name;if(this.sheet)this.grip?.put(this.set.sheetAt||'half',true);if(this.sheet)this.side('desk');this.refresh();requestAnimationFrame(()=>this.desk.fit())}
 // Nothing but the artwork, with undo and the way back in reach.
 zen(on){focusMode(this,on)}
 // Opens one of the mockup panels next to the garment.
 present(id){const {state}=this.app;if(this.on==='design')this.go('split');this.sheet='';this.grip?.put(this.set.sheetAt||'half',true);this.app.open(id,true);state.set({side:'booth'})}
 refresh(){if(this.queued)return;this.queued=true;requestAnimationFrame(()=>{this.queued=false;this.panels()})}
 put(host,name,def,force){
  const key=JSON.stringify(def.key(this.app)),{state}=this.app,who=state.ui.design+state.pick.join();if(!force&&this.parts[name]?.key===key)return this.parts[name].refresh()
  // While someone types in a field, the panel around it stays as it is. It catches up when they are done.
  const busy=document.activeElement;if(!force&&name==='look'&&this.parts[name]?.who===who&&host.contains(busy)&&busy.matches('textarea,input[type=text]')){this.parts[name].refresh();busy.addEventListener('blur',()=>this.refresh(),{once:true});return}
  const scroll=host.closest('.scroll')||host,at=scroll.scrollTop,left=host.scrollLeft,made=collect(()=>def.build(this.app));this.parts[name]={...made,key,who};host.replaceChildren(...[made.node].flat().filter(Boolean));scroll.scrollTop=at;host.scrollLeft=left
 }
 panels(force=false){
  const {app}=this,{ui}=app.state;this.lay()
  for(const b of this.switcher.children)b.setAttribute('aria-pressed',String(b.dataset.space===ui.space))
  for(const b of $('ownRail').querySelectorAll('[data-hand]'))b.setAttribute('aria-pressed',String(ui.side==='desk'&&b.dataset.hand===this.tool));for(const b of $('ownRail').querySelectorAll('[data-present]'))b.setAttribute('aria-pressed',String(ui.open&&ui.tool===b.dataset.present&&this.on!=='design'))
  for(const b of $('ownRail').querySelectorAll('[data-sheet]'))b.setAttribute('aria-pressed',String(this.sheet===b.dataset.sheet));for(const b of $('ownRail').querySelectorAll('[data-level-key]'))b.setAttribute('aria-pressed',String(this.set.level===b.dataset.levelKey))
  if(ui.space==='mockup'&&!force)return
  this.put($('bar'),'bar',bar,force);this.put($('look'),'look',inspector,force);this.put($('stack'),'stack',stack,force);this.put($('create'),'create',sheetOf,force);this.boards();this.foot();this.float();$('noBoard').hidden=!!app.state.design;(this.guide||=new Guide(app)).frame();maskBar(app);clothRow(app)
 }
 boards(){
  const {state}=this.app,all=state.project.designs||[],others=state.project.others||[],key=JSON.stringify([state.project.garment,others.map(o=>o.id),all.map(d=>[d.id,d.name,d.part]),state.ui.design]);if(this.boardKey===key)return;this.boardKey=key
  const switcher=others.length?h('select.collectionPick',{'aria-label':'Garment in collection',onchange:e=>{
   openGarment(state,e.target.value)
   if(this.on==='design')this.go('split')
   this.turn()
  }},h('option',{value:''},garments[state.project.garment].name),others.map(o=>h('option',{value:o.id},garments[o.garment].name))):''
  $('boards').replaceChildren(switcher,h('div',{role:'tablist','aria-label':'Artboards'},all.map(d=>h('button',{type:'button',role:'tab','aria-selected':String(d.id===state.ui.design),tabindex:d.id===state.ui.design?'0':'-1',title:(d.part?'Reusable artwork: ':'')+d.name+', '+d.w+' × '+d.h+' px',onclick:()=>this.openBoard(d.id)},d.part&&icon('reuse'),h('span',{},d.name)))),tool('plus','New artboard',()=>dialogs.newBoard(this.app)),all.length?tool('more','Artboard options',()=>dialogs.boardMenu(this.app)):'',this.zenKey=button('Focus',()=>this.zen(),{name:'full',title:'Focus mode: only the artwork (Shift+F)','data-zen':'','aria-pressed':String('zen' in document.body.dataset)}))
 }
 openBoard(id){const {state}=this.app;if(id===state.ui.design)return;this.desk.stop();if(!this.desk.words.hidden)this.desk.endText();state.pick=[];state.ui.mask='';state.set({design:id});this.desk.draw('all');this.turn()}
 // Turns the garment to the side where the open artboard is, unless it already shows one.
 turn(){const {app}=this,{project,ui}=app.state,on=project.layers.filter(l=>l.design===ui.design&&l.visible);if(this.on!=='design'&&on.length&&!on.some(l=>l.panel===ui.face)&&!(this.on==='mockup'&&project.layers.some(l=>l.visible&&l.panel===ui.face)))app.show(on[0].panel)}
 footer(){
  const s=(id,title,rest={})=>this[id]=h('span',{title,...rest});$('foot').append(s('fSize','Size of the artboard'),this.fQuality=h('button',{type:'button',title:'STAK Print Check',onclick:()=>dialogs.printCheck(this.app)}),s('fPoint','Pointer',{cls:'point'}),s('fPick','Selected layer'),h('i.gap'),s('fColor','Files are saved in sRGB, the color space of screens'),
   this.fSnap=button('Snap',()=>{this.keep({snap:!this.snap})},{title:'Snap to the middle, the edges and other layers'}),button('History',()=>dialogs.history(this.app),{title:'Go back to an earlier step'}),h('span.zoomer',{},tool('minus','Zoom out',()=>this.desk.zoom(1/1.4)),this.fZoom=button('100%',()=>this.desk.reset(),{title:'Fit the artboard on the screen (Shift+1)'}),tool('plus','Zoom in',()=>this.desk.zoom(1.4)),this.fWide=tool('full','Hide the panels (\\)',()=>this.keep({panels:!this.set.panels}),{'data-about':'More room for the artwork. Press it again to bring them back.'})));this.fColor.dataset.color='';this.fColor.textContent='sRGB'
 }
 foot(){
  if(!this.fSize||this.on==='mockup')return;const {state}=this.app,d=state.design,put=(e,t)=>{if(e.textContent!==t)e.textContent=t}
  if(!d){for(const e of [this.fSize,this.fQuality,this.fPoint,this.fPick])put(e,'');return}
  put(this.fSize,d.w+' × '+d.h+' px, '+d.ppi+' PPI');put(this.fZoom.firstChild,Math.round(this.desk.view.k*100*(this.desk.view.k<.1?10:1))/(this.desk.view.k<.1?10:1)+'%');const p=this.desk.spot;put(this.fPoint,p?'X '+this.show(p[0])+'  Y '+this.show(p[1]):'')
  const n=state.pick.length;put(this.fPick,n>1?n+' layers':state.picked[0]?.name||'');this.fSnap.setAttribute('aria-pressed',String(this.snap))
  const on=state.project.layers.filter(l=>l.design===d.id&&l.visible),dpi=on.length?Math.min(...on.map(l=>Math.min(d.w/(l.w/2.54),d.h/(l.h/2.54)))):0,q=Math.round(dpi);put(this.fQuality,on.length?q+' DPI on the garment':'Not on the garment');this.fQuality.dataset.level=!on.length?'':q>=300?'good':q>=150?'fair':'low'
 }
 // ----- The small bar next to the artwork
 float(){
  const host=$('table'),want=this.set.float!==false&&!narrow.matches&&this.on!=='mockup'&&(this.tool==='select'&&this.app.state.pick.length>0||this.tool==='area'&&!!this.app.state.area)&&!!this.app.state.design,key=want&&JSON.stringify([quickKey(this.app),this.app.state.pick.length>1]);if(key!==this.floatKey){this.floatKey=key;this.floater?.remove();this.floater=want?floatBar(this.app):null;if(this.floater)host.append(this.floater)}this.near()
 }
 // Below the frame, else above its turn handle, else beside it. When there is no room anywhere it steps aside.
 near(){
  const e=this.floater;if(!e)return;const {desk}=this,part=this.app.state.area,f=!desk.act&&!desk.pinch&&desk.words.hidden&&(part?.box?{...part.box,m:[1,0,0,1,0,0],bare:true}:desk.frame());if(!f){e.hidden=true;return}
  e.hidden=false;const k=1/desk.d,tight=desk.w*k-16;if(this.floatRoom!==tight+this.floatKey){this.floatRoom=tight+this.floatKey;this.floatSize=null;e.removeAttribute('data-tight');if(e.offsetWidth>tight)e.dataset.tight=''}const b0=boxOf(corners(mul(desk.matrix,f.m),f)),rim=Math.min(60/k,this.rim()*desk.matrix[0]),b={x:b0.x-rim,y:b0.y-rim,w:b0.w+rim*2,h:b0.h+rim*2},x=b.x*k,y=b.y*k,w=b.w*k,t=b.h*k,W=desk.w*k,H=desk.h*k,r=this.floatSize?.key===this.floatKey?this.floatSize:this.floatSize={key:this.floatKey,w:e.offsetWidth,h:e.offsetHeight},mid=Math.min(W-r.w-8,Math.max(8,x+w/2-r.w/2)),free=!f.bare&&desk.free(),g=free?desk.grips(f).at(-1):null,lift=free?Math.min(y,g.y*k-8):y,low=free?Math.max(y+t,g.y*k+8):y+t
  // Where the designer put it, or close to the artwork: below, above, else along an edge of the table, clear of the handles.
  const pin=this.set.floatAt;e.toggleAttribute('data-pinned',!!pin);let at
  if(pin)at=[Math.max(4,Math.min(W-r.w-4,pin[0]*(W-r.w))),Math.max(4,Math.min(H-r.h-4,pin[1]*(H-r.h)))]
  else if(low+12+r.h<=H-4)at=[mid,low+12];else if(lift-10-r.h>=4)at=[mid,lift-10-r.h];else{const dots=f.bare?[]:desk.grips(f).map(q=>[q.x*k,q.y*k]),clear=(X,Y)=>dots.every(([a,c])=>a<X-14||a>X+r.w+14||c<Y-14||c>Y+r.h+14),spots=[[mid,H-r.h-8],[mid,8],[8,H-r.h-8],[W-r.w-8,H-r.h-8],[8,8],[W-r.w-8,8]];at=spots.find(q=>clear(...q))||spots[0]}
  e.style.translate=Math.round(at[0])+'px '+Math.round(at[1])+'px'
 }
 // How far contours reach around what is selected.
 rim(){let n=0;for(const l of this.app.state.picked){let r=0;for(const f of l.fx||[])if(f.kind==='contour'&&f.on&&f.set.side!=='inside')r+=f.set.gap+f.set.width;n=Math.max(n,r)}return n}
 newLayer(){const [l]=E.insert(this.app,'New layer',[{type:'paint',name:'Layer'}]);if(!l)return;this.show3(l.id);if(!['brush','eraser'].includes(this.tool))this.use('brush');this.app.tell('New layer created. Ready to draw.')}
 // Makes sure a new row can be seen, and marks it for a moment.
 show3(id){requestAnimationFrame(()=>requestAnimationFrame(()=>{const r=document.querySelector('#stack [data-id="'+id+'"]');r?.scrollIntoView({block:'nearest'});if(r){r.dataset.fresh='';setTimeout(()=>delete r.dataset.fresh,1200)}}))}
 newMask(){const {state}=this.app,cut=!!state.area;C.addMask(this.app);if(state.ui.mask&&!cut){this.use('eraser');this.app.tell('Erase to hide parts of “'+state.picked[0].name+'”. The brush brings them back.')}}
 renameNow(id){this.app.state.choose([id]);if(narrow.matches&&this.sheet!=='layers')this.open('layers');requestAnimationFrame(()=>requestAnimationFrame(()=>stack.rename?.(id)))}
 show2(k){this.keep({[k]:!this.set[k]});this.desk.draw('marks')}
 plain(){this.keep({cut:.56,way:'',stack:.46,side:296,panels:true,float:true,floatAt:null,thumb:'m',rail:0,shut:[],grid:false,rulers:false});forgetFolds();this.panels(true);this.desk.draw('all');this.app.tell('The studio looks as it did at the start. Your artwork is untouched.')}
 // Opens the section of the panel that holds a field, and goes there.
 point(label){const f=document.querySelector('#look [aria-label="'+label+'"]');if(!f)return;const d=f.closest('details');if(d)d.open=true;f.scrollIntoView({block:'center'});f.focus();try{f.showPicker?.()}catch{}}
 // Size, softness and strength of the brush from the keyboard, as in other drawing programs.
 brushKey(e){
  if(!['brush','eraser','retouch'].includes(this.tool)||e.altKey)return false;const b=this.brush,k=e.key,up={']':1,'}':1,'[':-1,'{':-1}[k]||{BracketRight:1,BracketLeft:-1}[e.code]
  if(up){this.tune(e.shiftKey?{hardness:Math.min(1,Math.max(0,Math.round((b.hardness+up*.1)*20)/20))}:{size:Math.min(1500,Math.max(1,Math.round(up>0?b.size*1.15+1:b.size/1.15-1)))});return true}
  const n=/^Digit\d$/.test(e.code)&&!e.shiftKey?+e.code[5]:-1;if(n>=0){this.tune({opacity:n?n/10:1});return true}return false
 }
 // ----- Keeping the garment up to date
 // While something is dragged or painted, the garment follows as fast as this computer can, but the drawing always comes first.
 soon(){
  if(this.on==='design'||!this.app.stage||this.syncing)return
  this.syncing=setTimeout(()=>{this.syncing=0;requestAnimationFrame(()=>{const t=performance.now();this.app.stage.drag||this.app.stage.sync();this.lag=performance.now()-t})},Math.max(16,Math.min(400,this.lag*2)))
 }
 changed(){this.desk?.draw('all');this.app.sheets.forget();clearTimeout(this.tidying);this.tidying=setTimeout(()=>this.tidy(),900);clearTimeout(this.storing);this.storing=setTimeout(()=>this.store().catch(e=>console.warn(e)),500)}
 settled(){this.soon();this.refresh()}
 // ----- Painted layers
 get shown(){return new Set((this.app.state.project.designs||[]).flatMap(artOf))}
 get unsaved(){return this.app.sources.unsaved(this.shown)}
 nudgeArea(x,y){const {state}=this.app;state.mark('Move selection',A.transform(state.design,state.area,move(x,y)),{merge:'areanudge'})}
 keepPaint(layer,surface,name,{quiet=false,change}={}){
  const {app}=this;let id=null;E.edit(app,name,(d,p)=>{const l=d.layers.find(x=>x.id===layer);if(!l)return false;id=l.art=C.record(app,p,surface,l.name);change?.(l,d);E.sweep(p)},{quiet});return id
 }
 // Every painted layer gets its file before the project that names it is saved.
 async store(){const {app}=this;for(let n=0;n<20&&this.unsaved;n++)await app.sources.store([...this.shown],async(id,blob)=>{app.pictures.blobs.set(id,blob);await local.put('art',id,blob).catch(()=>{})})}
 // Files of strokes that nobody can come back to are removed once the project has been saved without them.
 async sweep(){const {app}=this;if(!this.gone.size)return;const used=new Set([...Object.keys(app.state.project.art),...await versionArt()]);for(const id of [...this.gone]){if(used.has(id))continue;this.gone.delete(id);app.pictures.blobs.delete(id);await local.drop('art',id).catch(()=>{})}}
 tidy(){
  const {app}=this,{state}=app;if(this.desk?.act){this.tidying=setTimeout(()=>this.tidy(),900);return}
  const kept=()=>new Set([...state.past,...state.future,...state.snaps].flatMap(s=>(s.project.designs||[]).flatMap(artOf))),most=app.low?160e6:600e6
  let bytes=app.sources.tidy(this.shown,kept(),id=>this.gone.add(id));if(app.sources.surfaces.more){this.tidying=setTimeout(()=>this.tidy(),40);return}
  while(bytes>most&&state.past.length>5){state.past.splice(0,Math.ceil(state.past.length/5));bytes=app.sources.tidy(this.shown,kept(),id=>this.gone.add(id))}this.bytes=bytes
 }
 // Turns what is selected into one paint layer.
 async flatten(copy=false){
  const {app}=this,{state}=app,d=state.design,ids=state.pick.filter(id=>copy||!E.isLocked(d,d.layers.find(l=>l.id===id)));if(!ids.length)return
  const one=ids.length===1&&d.layers.find(l=>l.id===ids[0]);if(!copy&&one?.type==='paint'&&!one.warp&&!one.mask&&!dressed(one))return
  await app.sources.all([{...d,layers:E.leaves(d,ids)}]);let surface,place=still
  if(one?.type==='image'&&!one.mask&&!one.warp&&!dressed(one)){const i=app.sources.image(one.art)?.source;if(!i)return app.tell('The picture could not be loaded.',true);surface=Surface.from(i,i.naturalWidth,i.naturalHeight);place=mul(one.m,move(-i.naturalWidth/2,-i.naturalHeight/2))}
  else{const plain=one&&one.type!=='group',at=plain?{...d,layers:d.layers.map(l=>l.id===one.id?{...l,opacity:1,blend:'normal',visible:true}:l)}:d,tiles=new Map(),open=state.project;if(plain)state.project={...open,designs:open.designs.map(x=>x.id===d.id?at:x)};try{for(const [x,y,c] of this.desk.tiles(ids)){const t=new Tile(c);if(!t.empty)tiles.set(x+','+y,t)}}finally{state.project=open}surface=new Surface(tiles)}
  const id=uid(),b=surface.box,all=new Set(ids.flatMap(i=>E.below(d,i))),top=d.layers.filter(l=>all.has(l.id)).at(-1),lowest=d.layers.find(l=>ids.includes(l.id)),art=surface.tiles.size?uid():null;if(art)app.sources.surfaces.set(art,surface)
  if(art&&Object.keys(state.project.art).length>=limits.arts){return this.full()}
  E.edit(app,copy?'Flat copy':one?'Make paintable':'Merge layers',(q,p)=>{
   const layer={id,type:'paint',name:((one?.name||top.name)+(copy?' flat':'')).slice(0,60),visible:true,locked:false,fixed:false,opacity:one&&one.type!=='group'?one.opacity:1,blend:one&&one.type!=='group'?one.blend:'normal',parent:q.layers.find(l=>l.id===ids.at(-1)).parent,tag:one?.tag||'',m:place,art,alphaLock:false,...(lowest.clip&&{clip:true})}
   if(art)p.art[art]={name:layer.name,type:'image/png',w:b.w,h:b.h,size:0,alpha:true,paint:true,ox:b.x,oy:b.y}
   q.layers.splice(q.layers.findIndex(l=>l.id===top.id)+1,0,layer);if(!copy)q.layers=q.layers.filter(l=>!all.has(l.id));E.sweep(p)
  });state.choose([id])
 }
 // Shows only the chosen layers on the table. The garment and exports keep all of them.
 isolate(on=!this.app.state.ui.solo){const {state}=this.app;state.set({solo:on&&state.pick.length?[...state.pick]:null});this.desk.draw('all')}
 full(){this.app.tell('This project already holds '+limits.arts+' pictures and paint layers. Merge or delete some first.',true)}
 // ----- Bringing pictures in
 async import(files,point){
  const {app}=this,bad=[];if(!files.length)return
  if(!app.state.design&&!(await Promise.all(files.map(f=>foreign(f).catch(()=>'x')))).some(Boolean))return dialogs.start(app,{files})
  files=await bring(app,files,{point});if(!files.length)return;if(!app.state.design)return dialogs.start(app,{files})
  $('busy').hidden=false
  for(const f of files){$('busy').textContent='Reading '+f.name;if(Object.keys(app.state.project.art).length>=limits.arts){this.full();break}
   try{const {readArt}=await import('../mockup/art.js'),{info,blob}=await readArt(f),id=await app.pictures.keep(blob);app.pictures.info={...app.pictures.info,[id]:info};await app.sources.load(id);const near=app.state.picked[0],empty=app.state.pick.length===1&&near.type==='paint'&&!near.art&&near,made=E.addImage(app,id,info,point);if(made){this.show3(made.id);if(empty&&files.length===1)app.tell('“'+made.name+'” is a layer of its own above “'+empty.name+'”.',false,{time:9000,action:'Put it in “'+empty.name+'” instead',run:()=>this.pourInto(made.id,empty.id)})}}catch(e){console.warn(e);bad.push('“'+f.name+'” '+e.message)}}
  $('busy').hidden=true;this.use('select');if(bad.length)toast(bad.join(' '),{bad:true,time:9000})
 }
 // The picture becomes the paint of a layer that was still empty.
 async pourInto(from,to){
  const {app}=this,{state}=app,d=state.design,l=d?.layers.find(x=>x.id===to);if(!d?.layers.some(x=>x.id===from)||!l||l.art)return;state.choose([from]);await this.flatten();const p=state.picked[0];if(p?.type!=='paint')return
  E.edit(app,'Put picture in layer',q=>{const x=q.layers.find(v=>v.id===to),y=q.layers.find(v=>v.id===p.id);if(!x||!y)return false;x.art=y.art;x.m=y.m;q.layers=q.layers.filter(v=>v!==y)});state.choose([to]);this.show3(to)
 }
 // Artwork that was placed on the garment as one picture becomes an artboard with that picture as its first layer. Its place stays the same.
 convert(id){
  const {app}=this,{state}=app,l=state.layer(id),a=state.project.art[l?.art];if(!a)return
  const k=Math.min(1,Math.sqrt(designLimits.pixels/(a.w*a.h)),designLimits.side/Math.max(a.w,a.h)),w=Math.max(designLimits.smallest,Math.round(a.w*k)),t=Math.max(designLimits.smallest,Math.round(a.h*k))
  const d=E.newDesign(app,{name:l.name,w,h:t,ppi:Math.min(1200,Math.max(30,Math.round(w/(l.w/2.54)))),layers:[{id:uid(),type:'image',art:l.art,name:l.name,m:[k,0,0,k,w/2,t/2]}]});if(!d)return
  state.edit('Edit as artwork',p=>{const x=p.layers.find(v=>v.id===id),{art,...rest}=x;p.layers[p.layers.indexOf(x)]=app.cleanLayer({...rest,type:'design',design:d.id},p.garment)},{quiet:true});state.past.at(-1).name='Edit as artwork';this.go(this.on==='mockup'?'split':this.on);toast('The picture is now a layer on its own artboard. Draw, add text or change it, and the garment follows.')
 }
 edit(design){this.go(this.on==='split'?'split':narrow.matches?'design':'split');this.openBoard(design);this.side('desk')}
 // Adds layers, or changes the selected ones, in one step.
 make(list){return E.insert(this.app,'Add layer',list).length}
 alter(change){E.change(this.app,'Change layer',l=>{Object.assign(l,change)})}
 // Adds an artboard to the piece of the garment that is in view.
 board(id){const {state}=this.app,d=state.project.designs.find(x=>x.id===id);if(!d||!this.app.room())return;let made;state.edit('Place on garment',p=>{made=E.placeOnGarment(this.app,p,d,state.ui.face)});state.select([made.id])}
 get dialogs(){return dialogs}
 get brushKit(){return {Stroke,brushes}}
 files(){return Promise.resolve(dialogs)}
 get artFile(){return dialogs.artFile}
 get fxKit(){return {fxKinds,fxStart,cleanFx,wear,card,library,build}}
 // An artboard with the size of a place on the garment, already in that place.
 areaBoard(place){
  const {app}=this,dots=v=>Math.max(designLimits.smallest,Math.min(designLimits.side,Math.round(v/2.54*300)));if(!app.room())return
  const d=E.newDesign(app,{name:place.name,w:dots(place.w),h:dots(place.h),ppi:300,place:place.id});if(d){if(this.on==='mockup')this.go('split');this.desk.reset();this.side('desk')}return d
 }
 // One artboard for every piece that has none yet, all in one step.
 areaBoards(){
  const {app}=this,{state}=app,p=state.project,g=garments[p.garment],free=Object.keys(g.panels).filter(id=>!p.layers.some(l=>l.panel===id&&l.design)),room=Math.min(limits.layers-p.layers.length,designLimits.designs-(p.designs?.length||0))
  if(!free.length)return app.tell('Every piece already has an artboard.');const step=state.past.length
  for(const id of free.slice(0,room)){const a=g.panels[id].area,x=g.places.filter(v=>v.panel===id).sort((m,n)=>n.w*n.h-m.w*m.h)[0]||{...a,id,name:g.panels[id].name},k=300/2.54;E.newDesign(app,{name:g.panels[id].name,w:Math.round(x.w*k),h:Math.round(x.h*k),ppi:300,place:x.id})}
  // Undo takes all of them away at once.
  const first=state.past[step];if(first){first.name='Artboards for every piece';state.past.length=step+1}
  app.tell(Math.min(free.length,room)+' artboards were made, each with the size of its place.');if(this.on==='mockup')this.go('split')
 }
 // Puts the open artboard on the garment, or selects it when it is there already.
 toGarment(place){
  const {app}=this,{state}=app,d=state.design;if(!d||!app.room())return;let made
  state.edit('Place on garment',p=>{made=E.placeOnGarment(app,p,d,place||garments[p.garment].places.find(x=>x.panel===state.ui.face)?.id)});if(this.on==='design')this.go('split');state.select([made.id]);app.show(made.panel);this.side('desk')
 }
}
