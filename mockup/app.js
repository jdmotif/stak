import {background,library,poses,shirt} from './photoshoot.js'
import {campaign} from './campaign.js'
// The editor page: opens a project, connects the panels to the stage and saves.
import {fit} from './hand.js'
import {activeColorway,cleanLayer,cleanProject,dpiGrade,dpiOf,garmentParts,isId,limits,newProject,renamePictures,uid} from '../mockup-core.mjs'
import {accept,acceptMore,Pictures,readArt} from './art.js'
import {backdropLooks,sceneFiles} from './backdrop.js'
import {canDraw3D} from './engine.js'
import {exportAll,kinds,renderShot,rest,save,sizes,slug,Stopped,toBlob,viewsOf} from './export.js'
import {garments,sideOf,blankIds} from './garments.js'
import * as L from './layers.js'
import {lightLooks} from './lights.js'
import {addSample} from './samples.js'
import {models,modelTitle,posesOf,wear,worn} from './models.js'
import {camerasOf,fitView,people,personOf} from './people.js'
import {colorways,left,modelCards,palette,right,tools} from './panels.js'
import {check,worst} from './quality.js'
import {openGarment,renderRange} from './range.js'
import {clearPictures} from './raster.js'
import {Queue} from '../design/queue.js'
import {Stage} from './stage.js'
import {State} from './state.js'
import {loadProject,local,Saver,SaveError} from './storage.js'
import {fromTemplate,templates} from './templates.js'
import {loadFont} from './type.js'
import {ownFonts} from './ownfonts.js'
import {Space,spaces} from '../design/space.js'
import {bring} from '../design/bring.js'
import {download,openFile,openPack,saveAs,versionsOf} from '../design/vault.js'
import {keyName,pressed} from '../design/commands.js'
import {clientReview} from '../design/clients.js'
import {printCheck,start as startDialog} from '../design/dialogs.js'
import {purpose} from '../design/deliver.js'
import {fontsOf} from '../design/painter.js'
import {addText,copyOf,newDesign,paste,remove as removeLayers} from '../design/edit.js'
import {clear as clearPart,lift as liftOut,pastePart} from '../design/craft.js'
import {colorFields,offer} from './picker.js'
import {explain,tips} from './tips.js'
import {aboutOf} from '../design/words.js'
import {ask,button,choice,collect,dialog,h,icon,note,section,slider,toast,toggle,tool} from './ui.js'

const $=id=>document.getElementById(id),HOME='/tools/design-studio',narrow=matchMedia('(max-width:900px)')
const views=[['front','Front'],['back','Back'],['left','Left'],['right','Right'],['angle','Perspective']],closer=[['body','Full body'],['face','Face']]
const modes=[['select','Select','V'],['move','Move','M'],['rotate','Turn garment','R'],['pan','Pan','H'],['zoom','Zoom','Z']]
const statusText={unsaved:'Unsaved changes',saving:'Saving',saved:'Saved to your account',browser:'Saved in this browser',kept:'Kept in this browser only',offline:'Connection interrupted',failed:'Save failed',conflict:'Changed somewhere else','':'New project'}
class App{
 constructor(project,{rev=0,dirty=false,fresh=false}){
  this.state=new State(project);this.fresh=fresh;this.thumb='';this.lefts={};this.clip=[]
  this.pictures=new Pictures((id,bad)=>{if(bad&&!this.warned){this.warned=true;toast('A picture could not be loaded. Replace it in the Artwork panel.',{bad:true})}this.stage?.sync();this.stage?.draw('back','over')});this.pictures.info=project.art
  this.can3D=canDraw3D()&&!new URLSearchParams(location.search).has('flat')
  this.low=(navigator.deviceMemory||8)<=4||matchMedia('(pointer: coarse)').matches&&Math.min(screen.width,screen.height)<700
  this.scenes=new Map();this.space=new Space(this)
  this.saver=new Saver({rev,dirty,read:()=>({project:this.state.project,thumb:this.thumb,blobs:this.pictures.blobs}),before:()=>this.space.store(),after:()=>this.space.sweep(),onState:(s,d)=>this.status(s,d)})
  // What a garment layer prints: a picture, or an artboard that can change at any moment.
  this.prints=Object.assign(id=>this.sheets.get(id)||this.pictures.get(id),{stamp:id=>this.sheets.stamp(id)})
  this.frame();this.space.frame();this.stage=new Stage({root:$('stage'),state:this.state,pictures:this.prints,backdrop:b=>this.backdrop(b),can3D:this.can3D,low:this.low,onMessage:m=>this.message(m)})
  this.state.on(what=>this.changed(what));this.panels(true);this.status(fresh?'':dirty?'unsaved':'browser');if(rev&&!dirty)this.saver.who().then(on=>on&&this.saver.now===undefined&&this.status('saved'))
  if(!this.can3D){this.state.set({view:'flat'});toast('This browser can’t show 3D graphics, so the studio opened in the flat 2D view. You can still design, save and export flat pictures. For 3D pictures, use a browser with WebGL.',{time:12000})}
  this.keys();this.drops();ownFonts();colorFields();tips();offer(f=>this.colorsNear(f));explain(name=>this.about(name))
 }
 // The colors of the open artwork and of the garment, for the color picker.
 colorsNear(){
  const p=this.state.project,d=this.space.on!=='mockup'&&this.state.design,seen=new Set(),add=c=>{if(typeof c==='string'&&/^#[\da-f]{6}$/i.test(c))seen.add(c.toLowerCase());else if(c?.stops)for(const s of c.stops)add(s[1])}
  for(const l of d?d.layers:p.layers){add(l.fill);add(l.stroke);add(l.color);add(l.text?.color);if(l.text?.stroke)add(l.text.strokeColor);for(const f of l.fx||[])for(const v of Object.values(f.set))add(v)}
  const cloth=[...new Set(Object.values(this.state.colorway.colors))].filter(c=>/^#[\da-f]{6}$/i.test(c)).map(c=>c.toLowerCase());return [seen.size&&['In this artwork',[...seen].slice(0,16).map(c=>[c])],cloth.length&&['Garment',cloth.slice(0,6).map(c=>[c])]].filter(Boolean)
 }
 // The sentence behind a name, for the help that shows next to a control.
 about(name){this.abouts||=new Map(this.space.commands.map(c=>[c.name.toLowerCase(),aboutOf(c.id)]).filter(x=>x[1]));return this.abouts.get(name.toLowerCase())||''}
 // The static parts of the page: toolbar, side menu and view bar.
 frame(){
  const s=this.state,name=h('input',{id:'name',type:'text',maxlength:String(limits.name),'aria-label':'Project name',value:s.project.name});name.onchange=()=>{const v=name.value.trim();if(v&&v!==s.project.name)s.edit('Rename project',p=>{p.name=v});name.value=s.project.name};name.onkeydown=e=>{if(e.key==='Enter')name.blur()};this.name=name
  this.queue=new Queue(this);document.body.append(this.queue.box)
  $('top').append(h('a.logo',{href:HOME,'aria-label':'STAK Design Studio',onclick:e=>this.leave(e,HOME)},h('img',{src:'/mark.svg',alt:'',width:'26',height:'26'})),tool('back','Back to projects',e=>this.leave(e,HOME+'/projects')),name,h('span#status.status',{}),h('i.gap'),
   this.undo=tool('undo','Undo (Ctrl+Z)',()=>this.step('undo')),this.redo=tool('redo','Redo (Ctrl+Shift+Z)',()=>this.step('redo')),h('i.bar'),tool('full','Full screen (F)',()=>this.full(),{cls:'wideOnly','data-wide':''}),tool('keys','Shortcuts (?)',()=>this.shortcuts(),{'data-wide':''}),tool('help','Help',()=>this.help(),{'data-wide':'','data-help':''}),
   button('Save',()=>this.saver.save(),{cls:'outline','data-wide':''}),this.previewButton=button('Preview',()=>this.preview(),{name:'eye',cls:'outline','data-preview':'',title:'Preview (P)'}),this.queue.chip,button('Export',()=>this.export(),{name:'download',cls:'outline','data-export':''}),button('Publish',()=>this.publish(),{cls:'primary'}))
  $('top').querySelector('#status')||($('top').querySelector('.status').id='status')
  $('rail').append(...tools.map(([id,label])=>h('button',{type:'button','data-tool':id,'aria-pressed':'false',onclick:()=>this.open(id,true)},icon(id),h('span',{},label))),h('button.editTab',{type:'button','data-tool':'edit',onclick:()=>this.open('edit',true)},icon('edit'),h('span',{},'Edit')))
  $('modes').append(...modes.map(([id,label,key])=>tool(id==='move'?'move':id,label+' ('+key+')',()=>s.set({mode:id}),{'data-mode':id})))
  if(this.can3D)$('split').append(choice('View',[['3d','3D'],['split','Split'],['flat','2D']],{get:()=>s.ui.view,set:v=>{s.set({view:v});this.stage.draw('scene','over')}}))
  $('views').append(...[...views,...closer].map(([id,label])=>button(label,()=>this.view(id),{'data-view':id})),button('360',()=>s.edit('Rotation',p=>{p.scene.turn.on=!p.scene.turn.on},{quiet:true}),{'data-view':'turn',title:'Rotate by itself'}),h('i.bar'),tool('minus','Zoom out',()=>this.stage.zoom(1/1.25)),this.percent=h('output',{},'100%'),tool('plus','Zoom in',()=>this.stage.zoom(1.25)),button('Reset',()=>this.reset(),{}),tool('full','Full screen',()=>this.full()))
  $('quit').append(button('Close preview',()=>this.preview(),{name:'close',cls:'outline'}))
  const quick=(label,list,get,set)=>{const f=h('select',{'aria-label':label},list.map(([v,t])=>h('option',{value:v},t)));f.onchange=()=>set(f.value);this.quick.push(()=>{f.value=get()});return h('label',{},h('span',{},label),f)};this.quick=[]
  this.dockColor=h('input',{type:'color','aria-label':'Garment color'});this.dockColor.oninput=()=>s.edit('Garment color',p=>{const c=activeColorway(p).colors,v=this.dockColor.value;for(const k in c)if(k!=='cords')c[k]=v},{merge:'dock'})
  this.quick.push(()=>{const c=activeColorway(s.project).colors;this.dockColor.value=c.front;this.dockColor.parentNode.style.setProperty('--c',c.front)})
  $('dock').append(h('label.well',{},this.dockColor),quick('Light',Object.entries(lightLooks).map(([k,v])=>[k,v.name]),()=>s.project.scene.light.preset,v=>s.edit('Lighting',p=>{p.scene.light.preset=v})),quick('Backdrop',Object.entries(backdropLooks),()=>s.project.scene.background.type,v=>v==='image'&&!s.project.scene.background.image?(this.chooseFiles('background'),this.panels()):s.edit('Backdrop',p=>{p.scene.background.type=v})),button('Export',()=>this.export(),{name:'download',cls:'outline'}))
  for(const n of ['pointermove','pointerdown','keydown'])addEventListener(n,()=>this.awake(),{passive:true})
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&s.ui.preview)this.preview(false)})
  setInterval(()=>{const u=s.ui,z=u.view==='flat'?this.stage.sheet.zoom:this.stage.view.zoom,t=Math.round(z*100)+'%';if(this.percent.textContent!==t)this.percent.textContent=t},250)
  $('left').querySelector('header').append(h('h2'),tool('close','Close panel',()=>s.set({open:false})));$('right').querySelector('header').append(h('h2'),tool('close','Close panel',()=>this.sheet(null)))
  if(narrow.matches)s.ui.open=false;else s.ui.tool=s.project.layers.length?'layers':'artwork'
 }
 // Remakes a panel only when its structure changed. Otherwise its controls read their values again.
 panels(force=false){
  const {state}=this,{project:p,ui,sel}=state;this.queued=false
  const put=(host,def,slot,name)=>{const key=name+'|'+def.key(p,ui,sel);if(force||this.lefts[slot]?.key!==key){const at=this.lefts[slot]?.name===name?host.querySelector('.scroll').scrollTop:0;const made=collect(()=>def.build(this));this.lefts[slot]={key,name,...made};host.querySelector('.scroll').replaceChildren(made.node);host.querySelector('.scroll').scrollTop=at}else this.lefts[slot].refresh();host.querySelector('h2').textContent=typeof def.title==='function'?def.title(this):def.title}
  if(ui.tool!=='edit')put($('left'),left[ui.tool],'left',ui.tool)
  put($('right'),right,'right','right:'+(sel.length?'layer':'mockup'))
  const b=document.body.dataset;b.open=ui.open?ui.tool==='edit'?'edit':'left':'';b.preview=ui.preview?'on':'';b.mode=ui.mode
  for(const e of $('rail').children)e.setAttribute('aria-pressed',String(ui.open&&e.dataset.tool===ui.tool));for(const e of $('modes').children)e.setAttribute('aria-pressed',String(e.dataset.mode===ui.mode));for(const e of $('split').querySelectorAll('button'))e.setAttribute('aria-pressed',String({'3D':'3d','Split':'split','2D':'flat'}[e.textContent]===ui.view))
  for(const e of $('views').querySelectorAll('[data-view]'))e.setAttribute('aria-pressed',String(e.dataset.view==='turn'?p.scene.turn.on:ui.face===sideOf(p.garment,e.dataset.view)))
  for(const f of this.quick)f()
  for(const [id] of closer)$('views').querySelector('[data-view='+id+']').hidden=!personOf(p)
  this.undo.disabled=!state.past.length;this.redo.disabled=!state.future.length;this.undo.title='Undo'+(state.past.length?' '+state.past.at(-1).name.toLowerCase():'')+' (Ctrl+Z)';if(document.activeElement!==this.name)this.name.value=p.name;document.title=p.name+' | STAK Design Studio'
 }
 changed(what){
  if(what==='project'){this.pictures.info=this.state.project.art;this.space.busy?this.space.soon():this.space.on!=='design'&&this.stage?.sync();this.saver.touch();this.touched();this.wearing?.();if(this.fresh){this.fresh=false;history.replaceState(null,'',HOME+'/project/'+this.state.project.id)}}
  else this.stage?.draw('over','scene')
  if(!this.queued){this.queued=true;requestAnimationFrame(()=>this.panels())}
 }
 // The little picture for the project list waits until the hand is off the artboard, so it never holds up a stroke.
 touched(){clearTimeout(this.shotTimer);this.shotTimer=setTimeout(()=>this.space.desk?.busy?this.touched():this.shot(),1100)}
 // The small picture in the project list.
 async shot(){
  // While nothing is on the garment, the picture in the list of projects shows the artwork itself, on the color of the garment.
  const p0=this.state.project,art=p0.designs?.find(d=>d.layers.length);if(art&&!p0.layers.some(l=>l.visible))try{
   const c=document.createElement('canvas'),x=c.getContext('2d');c.width=c.height=320;x.fillStyle=Object.values(this.state.colorway.colors)[0];x.fillRect(0,0,320,320);const k=272/Math.max(art.w,art.h),pic=this.painter.picture(art,544);x.drawImage(pic,160-art.w*k/2,160-art.h*k/2,art.w*k,art.h*k)
   this.thumb=c.toDataURL('image/webp',.8);if(!this.thumb.startsWith('data:image/webp'))this.thumb=c.toDataURL('image/jpeg',.8);return
  }catch(e){console.warn(e)}
  if(!this.stage.engine||this.stage.drag||this.busy||this.stage.engine.lost||!this.stage.model)return
  try{const {project}=this.state,e=this.stage.engine,view=project.layers.length&&project.layers.every(l=>l.panel==='back')?{yaw:Math.PI,pitch:0,zoom:1,x:0,y:0}:{yaw:project.scene.camera.yaw,pitch:project.scene.camera.pitch,zoom:1,x:0,y:0}
   const picture=await e.render({width:320,height:320,view,samples:1}),c=document.createElement('canvas');c.width=c.height=320;const x=c.getContext('2d');const {paintBackdrop}=await import('./backdrop.js');paintBackdrop(x,320,320,project.scene.background,this.backdrop(project.scene.background));x.drawImage(picture,0,0);this.thumb=c.toDataURL('image/webp',.8);if(!this.thumb.startsWith('data:image/webp'))this.thumb=c.toDataURL('image/jpeg',.8)
   this.stage.draw('scene','over')
  }catch(e){console.warn(e)}
 }
 backdrop(b){
  if(b.type==='image')return b.image?this.pictures.get(b.image):null
  const f=sceneFiles[b.type];if(!f)return null
  if(!this.scenes.has(f)){const i=new Image();this.scenes.set(f,null);this.sceneReady=new Promise(r=>{i.onload=()=>{this.scenes.set(f,i);this.stage.draw('back');r()};i.onerror=r});i.src='/'+f}
  return this.scenes.get(f)
 }
 status(name,detail){
  const e=$('status');e.dataset.state=name;e.replaceChildren(h('span',{},statusText[name]));if(['saved','browser','kept'].includes(name))this.savedAt=Date.now();e.title=(this.savedAt?'Last saved at '+new Date(this.savedAt).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})+'. ':'')+(name==='browser'?this.saver?.now&&!this.saver.account?'Log in to keep your projects in your account. This one is stored only in this browser.':'This project is stored in this browser.':name==='offline'?'Your work is kept in this browser. It is saved to your account as soon as the connection is back.':typeof detail==='string'?detail:'')
  if(name==='failed'||name==='kept'&&detail&&detail!==this.told){this.told=detail;toast(detail||'Could not save.',{bad:true,action:'Try again',run:()=>this.saver.save()})}
  if(name==='conflict'&&!this.asking)this.conflict()
 }
 async conflict(){
  this.asking=true;const p=this.state.project
  const d=dialog('This project changed somewhere else',h('p',{},'Another tab or computer saved a newer version. Your changes here are still in this browser. Which version do you want to keep?'),{cls:'small',onclose:()=>{this.asking=false},actions:[
   button('Use the other version',async()=>{d.close();try{const {project,rev}=await (await fetch('/api/mockups?id='+p.id)).json();this.saver.rev=rev;this.saver.now='';await this.adopt(cleanProject(project));this.saver.save()}catch{toast('The other version could not be opened.',{bad:true})}},{cls:'outline'}),
   button('Keep both',async()=>{d.close();this.saver.rev=0;const id=uid();this.saver.now='';this.state.edit('Copy',q=>{q.id=id;q.name=(q.name+' copy').slice(0,limits.name);q.published=[]},{quiet:true});history.replaceState(null,'',HOME+'/project/'+id);await local.drop('projects',p.id).catch(()=>{});toast('Your version is now its own project.')},{cls:'outline'}),
   button('Keep mine',()=>{d.close();this.saver.now='';this.saver.save(true)},{cls:'primary'})]})
 }
 async adopt(project){this.space.desk.stop();await Promise.all([fontsOf(project.designs||[]),...[...new Set(project.layers.filter(l=>l.text).map(l=>l.text.font))].map(loadFont)]);this.pictures.info=project.art;this.state.replace(project);this.stage.view={...project.scene.camera}}
 message(m){
  if(m==='lost')toast('The graphics card paused. Your work is safe and the view will come back in a moment.',{time:8000})
  if(m==='restored')this.stage.draw('scene')
  if(m==='failed'){$('stage').dataset.failed='';toast('The garment could not be loaded. Check your connection.',{bad:true,time:60000,action:'Try again',run:()=>this.stage.garment()})}
  if(m==='ready'){document.body.dataset.ready='';if(!this.thumb)this.touched()}
  if(m==='open-layer'){const l=this.state.layer();if(l?.type==='design')this.space.edit(l.design);else if(narrow.matches)this.open('edit')}
 }
 colorways(){return colorways(this)}
 placesOf(){return garments[this.state.project.garment].places}
 cleanLayer(l,garment=this.state.project.garment){return cleanLayer(l,garment)}
 dpi(l){const a=l.type==='design'?this.state.project.designs?.find(d=>d.id===l.design):this.state.project.art[l.art];if(!a)return null;if(a.type==='image/svg+xml')return {grade:'good',text:'Vector',note:'Stays sharp up to 4096 pixels'};const d=Math.round(dpiOf(a,l)),g=dpiGrade(d);return {grade:g,text:d+' DPI',note:{good:'Sharp at this size',fair:'Fine, but not crisp',low:'Too low for this size'}[g]}}
 open(id,toggleIt=false){const {ui}=this.state;this.state.set(toggleIt&&ui.open&&ui.tool===id?{open:false}:{tool:id,open:true})}
 sheet(){this.state.set({open:false})}
 show(panel){const s=this.state;if(s.ui.face!==panel)s.set({face:panel});if(!this.stage.model)return;const v=garments[s.project.garment].panels[panel]?.view;if(v&&s.ui.view!=='flat')this.stage.look({...v,zoom:1,x:0,y:0})}
 // A model from the photos, standing in the studio in 3D with the design on. An empty id shows the garment on its own.
 person(id){
  if(id&&!this.can3D)return toast('This browser can’t show 3D graphics, so the 3D model can’t be opened here.',{bad:true})
  const p=people[id];if(p&&p.garment!==this.state.project.garment)this.garment(p.garment);if(this.state.ui.view==='flat')this.state.set({view:'3d'})
  this.state.edit('3D model',q=>{q.scene.person=id});this.stage.look({yaw:id?-.35:0,pitch:.03});if(id)toast('Your design is on the model. Drag to turn, '+(matchMedia('(pointer: coarse)').matches?'pinch':'scroll')+' to look closer.')
 }
 view(id){const s=this.state,face=sideOf(s.project.garment,id);if(face)s.set({face});else if(s.ui.view==='flat')s.set({view:'3d'});this.stage.sheet={zoom:1,x:0,y:0};this.stage.look(camerasOf(s.project).find(c=>c[0]===id)[2])}
 reset(){this.stage.sheet={zoom:1,x:0,y:0};this.stage.look({yaw:Math.round(this.stage.view.yaw/(Math.PI/2))*Math.PI/2});this.stage.draw('over')}
 step(which){const n=this.state[which]();if(!n)return}
 mode(v){this.state.edit('Layout',p=>{p.scene.mode=v});if(v==='pair')this.stage.look({yaw:0})}
 garment(id,quiet=false){if(this.state.project.garment===id)return;const moved=L.switchGarment(this.state,id);this.space.keep({garment:id});this.stage.look({yaw:0});if(!quiet)toast(moved?'Your design moved to the '+garments[id].name.toLowerCase()+'. '+moved+(moved===1?' layer':' layers')+' changed place because that part doesn’t exist here.':'Your design is now on the '+garments[id].name.toLowerCase()+'.',{action:'Undo',run:()=>this.step('undo')})}
 placeAt(id){const place=L.putAt(this.state,id);this.stage.look(fitView(this.state.project,place.camera));this.state.emit('ui')}
 room(){if(this.state.project.layers.length<limits.layers)return true;toast('A project can have up to '+limits.layers+' layers.',{bad:true});return false}
 async text(){if(!this.room())return;await L.addText(this.state);if(narrow.matches)this.open('edit');const f=$('right').querySelector('textarea');requestAnimationFrame(()=>{const t=$('right').querySelector('textarea');t?.focus({preventScroll:narrow.matches});t?.select()});return f}
 shape(id){if(this.room())L.add(this.state,'shape',{type:'shape',shape:id,color:'#007aff',...L.roomOn(this.state,id==='line'?20:1),name:'Shape',...(id==='line'&&{ratio:false})})}
 whole(){const b=this.stage.model.surfaces[this.state.ui.face].box;return {panel:this.state.ui.face,x:(b.x0+b.x1)/2,y:(b.y0+b.y1)/2,w:b.x1-b.x0,h:b.y1-b.y0,ratio:false}}
 fill(){if(this.room()&&this.stage.model)L.add(this.state,'color fill',{type:'fill',color:'#007aff',opacity:.6,...this.whole(),name:'Color fill'})}
 texture(id){if(this.room()&&this.stage.model)L.add(this.state,'texture',{type:'texture',texture:id,color:'#1d1d1f',opacity:.7,...this.whole(),name:'Texture'})}
 cover(){const w=this.whole();L.change(this.state,'Cover piece',l=>{if(l.panel===w.panel)Object.assign(l,{x:w.x,y:w.y,w:w.w,h:w.h,r:0,ratio:false})})}
 // The field is held on to: without that a browser may clear it away while the window for choosing is still open.
 chooseFiles(use='add'){const i=this.picker=h('input',{type:'file',accept:use==='background'?'image/png,image/jpeg,image/webp':use==='replace'||use==='swap'?accept:acceptMore,multiple:use==='add'||use==='design'});i.onchange=()=>this.files([...i.files],use);i.click()}
 // A solid picture prints with its background, and a photo of a T-shirt would end up on the T-shirt. So the designer sees it first.
 async graphicOnly({info,blob},published){
  const src=URL.createObjectURL(blob);let answer='',d;const pick=v=>()=>{answer=v;d.close()}
  await new Promise(resolve=>{d=dialog('Is this only the graphic?',h('div.solid',{},h('img',{src,alt:info.name}),h('div',{},
   h('p',{},(info.alpha?'All of this picture is printed.':'This picture has a solid background, so all of it is printed.')+(published?' It comes from your STAK page.':'')),
   h('p',{},'If it shows a T-shirt or another product, you get a photo of a product on your garment. Use the graphic on its own instead, best as a PNG with a transparent background.'))),
   {cls:'small',onclose:resolve,actions:[button('Print the whole picture',pick('print'),{cls:'outline'}),button('Choose another file',pick('other'),{cls:'primary'})]})})
  URL.revokeObjectURL(src);return answer
 }
 async files(files,use='add',published=false,point){
  if(!files.length)return
  if(use==='design')return this.space.import(files,point)
  if(use!=='background'&&!published){files=await bring(this,files,{svg:use==='board',board:use==='board'});if(!files.length)return}
  if(use==='swap'||use==='board')return this.pour(files[0],use)
  const bad=[],{state}=this;let n=0,again=false;$('busy').hidden=false
  for(const f of files){
   $('busy').textContent='Reading '+(files.length>1?++n+' of '+files.length+': ':'')+f.name
   if(Object.keys(state.project.art).length>=limits.arts){bad.push('A project can hold up to '+limits.arts+' pictures.');break}
   if(use==='add'&&!this.room())break
   try{
    const read=await readArt(f),{info,blob}=read
    if(use!=='background'&&info.type!=='image/svg+xml'&&(published||!info.alpha)){$('busy').hidden=true;const answer=await this.graphicOnly(read,published);$('busy').hidden=false;if(answer==='other')again=true;if(answer!=='print')continue}
    const id=await this.pictures.keep(blob)
    if(use==='background')state.edit('Backdrop image',p=>{p.art[id]=info;p.scene.background={...p.scene.background,type:'image',image:id}})
    else if(use==='replace'){const l=state.layer();if(l?.type==='art')state.edit('Replace artwork',p=>{p.art[id]=info;const x=p.layers.find(v=>v.id===l.id);x.art=id;const k=Math.sqrt(x.w*x.h/(info.w*info.h));x.w=info.w*k;x.h=info.h*k;if(!p.layers.some(v=>v.art===l.art))delete p.art[l.art]})}
    else{state.edit('Add artwork',p=>{p.art[id]=info});L.addArt(state,id,info);const last=state.past.pop();state.past.at(-1).name=last.name}
    if(info.type==='image/svg+xml')toast('SVG added as a sharp picture of up to 4096 pixels. Scripts and links in the file were removed.')
   }catch(e){bad.push('“'+f.name+'” '+e.message)}
   if(use!=='add')break
  }
  $('busy').hidden=true;if(bad.length)toast(bad.join(' '),{bad:true,time:9000});if(again)this.chooseFiles(use)
 }
 // One file becomes an artboard of its own size, or takes the place of the selected picture.
 async pour(file,use){
  try{
   const {info,blob}=await readArt(file),id=await this.pictures.keep(blob),{state}=this,l=state.picked[0]
   if(use==='swap'&&l?.type==='image'){const old=state.project.art[l.art];this.pictures.info={...this.pictures.info,[id]:info};await this.sources.load(id);return state.edit('Replace picture',p=>{p.art[id]=info;const x=p.designs.find(d=>d.id===state.ui.design).layers.find(v=>v.id===l.id),k=Math.sqrt(old.w*old.h/(info.w*info.h));x.art=id;for(const i of [0,1,2,3])x.m[i]*=k})}
   const small=Math.max(1,16/Math.min(info.w,info.h)),w=Math.round(info.w*small),h=Math.round(info.h*small),place=this.placesOf()[0].id
   if(newDesign(this,{name:info.name.replace(/\.\w+$/,''),w,h,place,layers:[{id:uid(),type:'image',art:id,name:info.name.replace(/\.\w+$/,''),m:[small,0,0,small,w/2,h/2]}]},{art:{[id]:info}})){this.space.go('design');this.space.desk.reset()}
  }catch(e){toast('“'+file.name+'” '+e.message,{bad:true,time:9000})}
 }
 async fromStak(){
  const list=h('div.designs',{},note('Loading your designs')),d=dialog('Use one of my STAK designs',h('div',{},note('Pick a picture that shows only the graphic. A photo of a finished product would be printed as a photo.'),list),{cls:'wide'})
  let posts=[];try{posts=(await (await fetch('/api/designs')).json()).posts.filter(p=>p.mine)}catch{}
  if(!posts.length)return list.replaceChildren(note('Designs you publish on STAK show up here. Upload a file to start right away.'),button('Upload artwork',()=>{d.close();this.chooseFiles()},{cls:'primary'}))
  list.replaceChildren(...posts.flatMap(p=>(p.images?.length?p.images:p.photos?.length?p.photos:[p.image]).map(src=>{const url=typeof src==='string'?src:src.src||src.image;return h('button',{type:'button',onclick:async()=>{d.close();try{const r=await fetch(url),b=await r.blob();if(!r.ok)throw 0;this.files([new File([b],p.title,{type:b.type})],'add',true)}catch{toast('This picture could not be opened.',{bad:true})}}},h('img',{src:url,alt:p.title,loading:'lazy'}),h('span',{},p.title))})))
 }
 async template(id){
  if(this.state.project.layers.length||this.state.project.designs){await this.leave(null,HOME+'/project/new?template='+id);return}
  const t=await fromTemplate(id,{id:this.state.project.id});this.pictures.info=t.art;clearPictures();this.state.edit('Template',p=>{Object.assign(p,t)});this.stage.view={...t.scene.camera};this.state.set({face:t.scene.camera.yaw?'back':'front',tool:'layers'})
 }
 preview(on=!this.state.ui.preview){
  if(on===!!this.state.ui.preview)return
  if(on){this.space.desk.stop();this.wasSpace=this.space.on;if(this.wasSpace!=='mockup')this.space.go('mockup',{keep:false})}
  this.state.set({preview:on});if(on)this.state.select([]);this.stage.draw('over');this.awake()
  if(on&&this.state.ui.view!=='3d'&&this.can3D){this.wasView=this.state.ui.view;this.state.set({view:'3d'})}else if(!on&&this.wasView){this.state.set({view:this.wasView});this.wasView=null}
  if(!on&&this.wasSpace&&this.wasSpace!=='mockup')this.space.go(this.wasSpace,{keep:false})
  if(!on&&document.fullscreenElement)document.exitFullscreen()
  toast(on?'Drag to turn, scroll or pinch to zoom. Press Escape to go back.':'Editing again',{time:on?3500:1})
 }
 // Full screen is a studio of its own: only the picture and a few controls that step aside while you look.
 full(){
  if(document.fullscreenElement)return document.exitFullscreen()
  this.preview(true);const wait=document.documentElement.requestFullscreen?.();if(wait)wait.catch(()=>toast('This browser keeps the preview inside the window.'))
 }
 awake(){document.body.removeAttribute('data-idle');clearTimeout(this.idle);if(this.state.ui.preview)this.idle=setTimeout(()=>{if(!document.querySelector('dialog[open]')&&!$('dock').matches(':focus-within')&&!$('views').matches(':focus-within,:hover')&&!$('dock').matches(':hover'))document.body.dataset.idle=''},3200)}
 async leave(e,to){e?.preventDefault?.();this.space.desk.stop();clearTimeout(this.saver.timer);if(!this.fresh&&this.saver.dirty){await this.shot();await this.saver.save()}if(this.saver.now==='failed'&&!await ask('Leave without saving?','This browser could not keep your work. Download the project file first if you want to keep it.',{yes:'Leave',danger:true}))return;if(this.saver.now==='conflict')return;this.safe=true;location.href=to}
 // Everything that has to be loaded before a picture is made.
 async ready(){const p=this.state.project,boards=(p.designs||[]).filter(d=>p.layers.some(l=>l.design===d.id));await Promise.all([this.sources.all(boards),fontsOf(boards)]);if(boards.length){this.sheets.sharp(!this.low);if(this.sheets.away)for(const d of boards)await this.sheets.ahead(d)}await this.pictures.all([...new Set([...p.layers.map(l=>l.art),p.scene.background.image].filter(Boolean))]);this.backdrop(p.scene.background);await this.sceneReady;this.clear=clearPictures}
 // Shows every garment of the project next to each other, as they are now.
 async range(){
  if(this.lacks3D())return
  const p=this.state.project,grid=h('div.compare'),stop=new AbortController(),d=dialog('All garments',h('div',{},grid,note(fit('Every garment shows the same artboards. Click one to open it.'))),{cls:'wide',onclose:()=>stop.abort()})
  await renderRange(this,{width:560,height:560,signal:stop.signal},(o,name,pic)=>grid.append(h('button',{type:'button',onclick:()=>{d.close();openGarment(this.state,o)}},pic,h('b',{},name)))).catch(e=>{if(!stop.signal.aborted){console.warn(e);toast('The garments could not be drawn.',{bad:true})}})
 }
 // After pictures were made, artboards go back to the size the screen needs.
 relax(){this.busy=false;this.sheets.sharp(false);this.stage.sync()}
 lacks3D(){if(this.stage.engine&&this.stage.model)return false;toast(this.stage.engine?'The garment is still loading. Try again in a moment.':'Pictures are made with 3D graphics, which this browser doesn’t support. Download the project file and open it in another browser.',{bad:true,time:9000});return true}
 async compare(){
  if(this.lacks3D())return
  const grid=h('div.compare'),stop=new AbortController();dialog('Compare colorways',grid,{cls:'wide',onclose:()=>stop.abort()});await this.ready();const p=this.state.project,look={...this.stage.view,zoom:1,x:0,y:0}
  this.busy=true
  try{for(const c of p.colorways){const pic=await renderShot(this.stage.engine,p,{colorway:c,view:look,width:560,height:560,backdrop:this.backdrop(p.scene.background),signal:stop.signal});grid.append(h('button',{type:'button',onclick:e=>{this.state.edit('Colorway',q=>{q.active=c.id},{quiet:true});e.currentTarget.closest('dialog').close()}},pic,h('span',{},c.name)))}}catch(e){if(!(e instanceof Stopped))throw e}
  finally{this.relax()}
 }
 check(simple){
  if(!simple&&this.state.project.designs?.length)return printCheck(this)
  const list=check(this.state.project),names={good:['check','Good'],fair:['warn','Check'],low:['warn','Problem'],info:['info','Note']}
  const d=dialog('Print check',h('div',{},!list.length?note('There is nothing to check yet. Add some artwork first.'):h('p.lead',{'data-level':worst(list)},{good:'Everything looks good for print.',fair:'Mostly fine, with a few things to check.',low:'Something here is likely to print badly.'}[worst(list)]),h('ul.checks',{},list.map(x=>h('li',{'data-level':x.level},icon(names[x.level][0]),h('div',{},h('b',{},x.title),h('small',{},x.name),h('p',{},x.text)),button('Show',()=>{d.close();const l=this.state.layer(x.layer);if(l){this.state.select([l.id]);this.show(l.panel)}},{cls:'link'})))),note('These are general rules of thumb. 300 DPI or more is sharp, 150 to 299 is usable and less than 150 often looks soft. Your printer has the final say on sizes and file types.')))
 }
 // One dialog makes every kind of picture. Publishing uses the same list of views.
 pickViews(chosen,cw){
  const p=this.state.project,box=(set,id,label)=>h('label.pick',{},h('input',{type:'checkbox',checked:set.has(id),onchange:e=>{e.target.checked?set.add(id):set.delete(id);this.refreshPick?.()}}),h('span',{},label))
  return [section('Views',h('div.picks',{},box(chosen,'current','Current view'),camerasOf(p).map(([id,n])=>box(chosen,id,n)),box(chosen,'pair','Front and back together'))),p.colorways.length>1&&section('Colorways',h('div.picks',{},p.colorways.map(c=>box(cw,c.id,c.name))))]
 }
 // Without 3D graphics the studio still saves a picture of each flat piece.
 async exportFlat(){
  if(!this.stage.model)return toast('The garment is still loading. Try again in a moment.',{bad:true})
  await this.ready();const p=this.state.project,panel=this.state.ui.face,canvas=await this.stage.flat.picture({project:p,panel,model:this.stage.model,width:2400,height:2400}),out=canvas.ownerDocument.createElement('canvas');out.width=out.height=2400
  const {paintBackdrop}=await import('./backdrop.js'),x=out.getContext('2d');paintBackdrop(x,2400,2400,p.scene.background,this.backdrop(p.scene.background));x.drawImage(canvas,0,0)
  const file={name:slug(p.name)+'-'+panel.toLowerCase()+'-2d.png',blob:await toBlob(out,'png')};save(file);this.lastExport=file;toast('Saved the flat '+garments[p.garment].panels[panel].name.toLowerCase()+' as '+file.name)
 }
 export(){return purpose(this)}
 exportMockup(){
  if(!this.stage.engine)return this.exportFlat()
  if(this.lacks3D())return
  const p=this.state.project,o=this.exportSet||={views:new Set(['current']),kind:'png',size:'square',w:2048,h:2048,shadow:true,quality:.92},cw=new Set([p.active])
  const w=h('input',{type:'text',inputmode:'numeric',value:String(o.w),'aria-label':'Width in pixels'}),t=h('input',{type:'text',inputmode:'numeric',value:String(o.h),'aria-label':'Height in pixels'}),info=h('p.note'),bar=h('progress',{max:'1',value:'0',hidden:true}),go=button('Export',()=>run(),{cls:'primary'}),stop=new AbortController(),biggest=Math.min(4096,this.stage.engine.renderer.capabilities.maxTextureSize*2)
  const size=()=>{for(const [f,k] of [[w,'w'],[t,'h']]){const v=Math.round(Number(f.value));o[k]=Number.isFinite(v)&&v>0?Math.min(biggest,Math.max(64,v)):o[k]}},quality=slider('Quality',{get:()=>o.quality,set:v=>{o.quality=v},min:.5,max:1})
  const paint=()=>{const n=o.views.size*cw.size;quality.hidden=!['jpg','webp'].includes(o.kind);go.disabled=!n;info.textContent=!n?'Choose at least one view.':(n===1?'One picture':n+' pictures in one ZIP file')+', '+o.w+' × '+o.h+' px each. No watermark.'+(o.kind==='jpg'&&p.scene.background.type==='transparent'?' JPG has no transparency, so the background turns dark.':'')};this.refreshPick=paint
  const sizeRow=h('div.chips',{},sizes.map(([id,n,a,b])=>button(n,()=>{o.size=id;o.w=a;o.h=b;w.value=a;t.value=b;mark();paint()},{'data-id':id}))),mark=()=>{for(const b of sizeRow.children)b.setAttribute('aria-pressed',String(b.dataset.id===o.size))};w.onchange=t.onchange=()=>{size();o.size='custom';w.value=o.w;t.value=o.h;mark();paint()}
  const kind=choice('Format',Object.entries(kinds).map(([k,[n]])=>[k,n]),{get:()=>o.kind,set:v=>{o.kind=v;for(const [i,b] of [...kind.children].entries())b.setAttribute('aria-pressed',String(Object.keys(kinds)[i]===v));paint()}})
  const d=dialog('Export pictures',h('div.exporter',{},section('Format',kind,quality),section('Size',sizeRow,h('div.numbers',{},h('label.number',{},h('span',{},'Width'),w,h('i',{},'px')),h('label.number',{},h('span',{},'Height'),t,h('i',{},'px')))),this.pickViews(o.views,cw),section('',toggle('Floor shadow',{get:()=>o.shadow,set:v=>{o.shadow=v}})),bar),{cls:'wide',onclose:()=>{stop.abort();this.refreshPick=null},actions:[info,button('Cancel',()=>d.close(),{cls:'outline'}),go]})
  mark();paint()
  const run=()=>{
   size();const set={...o,views:[...o.views],cw:new Set(cw)},n=set.views.length*set.cw.size,look={...this.stage.view};d.close()
   this.queue.add({name:this.state.project.name+(n>1?', '+n+' pictures':''),what:kinds[set.kind][0]+', '+set.w+' × '+set.h+' px',said:f=>f.count?f.count+' pictures saved as '+f.name:'Saved as '+f.name,run:async({app,signal,step,say,solid})=>{
    await solid();await app.ready();const now=app.state.project
    return exportAll({engine:app.stage.engine,project:now,colorways:now.colorways.filter(c=>set.cw.has(c.id)),views:viewsOf(set.views,look,now),width:set.w,height:set.h,kind:set.kind,shadow:set.shadow,quality:set.quality,backdrop:app.backdrop(now.scene.background),signal,progress:(v,name)=>{step(v);if(name)say('Making '+name)},after:()=>{}})
   }})
  }
 }
 review(){return clientReview(this)}
 publish(){
  if(this.lacks3D())return
  const p=this.state.project;if(!p.layers.some(l=>l.visible))return toast('Add your artwork first. Then you can publish the mockup.',{bad:true})
  const picked=new Set(p.scene.mode==='pair'?['pair']:[]),cw=new Set([p.active]),info=h('p.note'),bar=h('progress',{max:'1',value:'0',hidden:true}),stop=new AbortController(),go=button('Continue',()=>run(),{cls:'primary'})
  if(p.layers.some(l=>l.panel==='back'&&l.visible))picked.add('back');if(p.layers.some(l=>l.panel==='front'&&l.visible)&&!picked.has('pair'))picked.add('front');if(!picked.size)picked.add('current')
  this.refreshPick=()=>{const n=picked.size*cw.size;go.disabled=!n||n>8;info.textContent=n>8?'A design can have up to 8 pictures. You picked '+n+'.':n+(n===1?' picture':' pictures')+' will be made.'}
  const d=dialog('Publish to STAK',h('div',{},h('p',{},'The studio makes finished pictures and opens the upload form with them filled in. You add a title and story there, and nothing goes public until you press Publish.'),h('ul.plain',{},h('li',{},icon('check'),'Only the finished pictures are shared.'),h('li',{},icon('lock'),'Your original artwork and this project stay private.')),h('p.aside',{},'Not ready for everyone? ',button('Send it to a client for review',()=>{d.close();this.review()},{cls:'link'})),this.pickViews(picked,cw),bar),{cls:'wide',onclose:()=>{stop.abort();this.refreshPick=null},actions:[info,button('Cancel',()=>d.close(),{cls:'outline'}),go]});this.refreshPick()
  const run=async()=>{
   go.disabled=true;bar.hidden=false;this.busy=true
   try{
    await this.ready();const files=[],list=viewsOf([...picked],this.stage.view,p),ways=p.colorways.filter(c=>cw.has(c.id));let n=0
    for(const c of ways)for(const v of list){info.textContent='Making '+c.name+', '+v.name.toLowerCase();const canvas=await renderShot(this.stage.engine,p,{colorway:c,view:v.view,mode:v.mode,width:1600,height:2000,backdrop:this.backdrop(p.scene.background),signal:stop.signal,step:q=>{bar.value=(n+q)/(ways.length*list.length)}});files.push(new File([await toBlob(canvas,'jpg',.9)],[p.name,c.name,v.name].join(' ')+'.jpg',{type:'image/jpeg'}));n++}
    await this.shot();this.saver.dirty=true;await this.saver.save()
    await local.put('handoff','publish',{project:p.id,title:p.name,garment:p.garment,files,at:Date.now()})
    this.safe=true;location.href=HOME+'/projects?publish'
   }catch(e){if(!(e instanceof Stopped)){console.error(e);info.textContent='The pictures could not be made. '+(e.message||'');bar.hidden=true;go.disabled=false}}
   finally{clearPictures();this.relax()}
  }
 }
 // The design on a person. It needs no 3D graphics, and nothing leaves this browser.
 onModel(model){
  const o=this.modelSet||={kind:'jpg',size:'large',finish:'screen',realism:1},big={large:['Large',2400,3000],social:['Small',1080,1350]},view=h('canvas',{role:'img'}),info=h('p.note',{role:'status'}),shot=h('figure.worn',{},view),side=h('div.side'),add=button('Upload artwork',()=>this.chooseFiles(),{name:'upload',cls:'outline'}),go=button('Download',()=>run(),{name:'download',cls:'primary',disabled:true})
  let done=null,turn=0,face='';const has=f=>worn(this.state.project,model,f).layers.length>0;this.state.set({face:'front'})
  let pending,zoomed=false,flat=null
  // Compare only in the preview. Exports and campaign sets always use the chosen finish.
  const compare=button('Compare lighting',async()=>{
   if(!done||compare.disabled)return
   if(flat){clearCompare();preview();compare.focus({preventScroll:true});return}
   const mine=turn
   compare.disabled=true
   try{
    const before=await wear(this.state.project,model,this.prints,face,{realism:0,shirt:o.shirt,background:o.background})
    if(mine!==turn){before.canvas.width=1;return}
    flat=before.canvas
    compare.setAttribute('aria-pressed','true')
    compare.textContent='Show finished print'
    preview()
   }catch{info.textContent='Could not load the comparison. Your finished print is still available.'}
   finally{if(mine===turn)compare.disabled=false}
  },{cls:'outline','aria-pressed':'false','data-compare':'',hidden:true})
  const clearCompare=()=>{
   if(flat)flat.width=1
   flat=null
   compare.textContent='Compare lighting'
   compare.setAttribute('aria-pressed','false')
   compare.disabled=false
   compare.hidden=true
  }
  shot.append(compare)
  const preview=()=>{
   if(!done)return
   const x=view.getContext('2d'),q=model.quad
   const center=i=>q.reduce((n,p)=>n+p[i],0)*done.width/4000
   const w=zoomed?done.width*.42:done.width,h=w*1.25
   view.width=960;view.height=1200;x.imageSmoothingQuality='high'
   const left=zoomed?center(0)-w/2:0,top=zoomed?Math.min(done.height-h,center(1)-h/2):0
   x.drawImage(done,left,top,w,h,0,0,960,1200)
   compare.hidden=!o.realism||go.disabled
   if(!flat)return
   const split=Math.round((center(0)-left)/w*960)
   x.drawImage(flat,left,top,w*split/960,h,0,0,split,1200)
   x.fillStyle='#fff9';x.fillRect(split-1,0,2,1200)
   x.font='bold 30px monospace';x.textAlign='center'
   for(const [text,at] of [['FLAT',split-115],['FINISHED',split+115]]){
    x.fillStyle='#161619de';x.fillRect(at-104,24,208,60)
    x.fillStyle='white';x.fillText(text,at,65)
   }
  }
  const adjust=v=>{
   clearCompare();o.realism=v;clearTimeout(pending);turn++;go.disabled=true
   pending=setTimeout(paint,110)
  }
  const replaceSample=()=>{
   const p=this.state.project
   const sample=worn(p,model,face||'front').layers.find(l=>p.art[l.art]?.src&&p.art[l.art].name.startsWith('Sample '))
   return sample&&button('Replace sample',()=>{this.state.select([sample.id]);this.chooseFiles('replace')},{name:'upload',cls:'outline'})
  }
  const printControls=()=>section('Print finish',
   choice('Print finish',[['screen','Screen'],['dtg','DTG'],['dtf','DTF'],['vintage','Vintage']],{get:()=>o.finish,set:v=>{o.finish=v;mark();paint()}}),
   slider('Realism',{get:()=>o.realism,set:adjust,base:1}),
   note({screen:'Matte ink with a subtle weave.',dtg:'Soft ink that lets the fabric show through.',dtf:'Smooth ink with brighter highlights.',vintage:'Faded ink with more fabric texture.'}[o.finish]),
   button(zoomed?'Show full photo':'Inspect print',()=>{zoomed=!zoomed;preview();mark()},{cls:'outline'}),replaceSample())
  const paint=async()=>{
   clearTimeout(pending)
   clearCompare()
   const mine=++turn;done=null;go.disabled=true;shot.dataset.busy='';info.textContent='Putting your design on the model'
   try{
    await this.ready();await rest();if(mine!==turn)return
    const side=face&&has(face)?face:has('front')||!has('back')?'front':'back';if(side!==face){face=side;mark()}
    const made=await wear(this.state.project,model,this.prints,face,o);if(mine!==turn)return
    done=made.canvas;go.disabled=!!made.empty;preview();view.setAttribute('aria-label',modelTitle(model)+', '+model.look.toLowerCase()+' in a '+(o.shirt?'recolored '+model.garment:model.name.toLowerCase())+(o.background?' on a plain background':'')+(made.empty?'':' with your design'));d.querySelector('[data-campaign]').hidden=!!made.empty;add.hidden=!made.empty||!garmentParts[this.state.project.garment].panels.includes('front')
    info.textContent=made.empty?!garmentParts[this.state.project.garment].panels.includes('front')?'The models wear T-shirts, so a design for trousers or shorts does not show here.':'There is no design on your garment yet. Add artwork to see it here.':made.skipped?'Fills and textures that cover the whole garment are left out.':face==='back'?'The photo shows your back design on the front.':'No watermark.'
   }catch(e){if(mine!==turn)return;console.error(e);info.textContent='This picture could not be made. Check your connection and pick the model again.'}
   delete shot.dataset.busy
  }
  // A project can already hold a photo of a product, from before the studio asked.
  const solid=()=>{const p=this.state.project,l=worn(p,model,face||'front').layers.find(l=>p.art[l.art]&&!p.art[l.art].alpha&&p.art[l.art].type!=='image/svg+xml');return l&&section('Artwork',note('Your artwork has a solid background, so the whole picture is printed. If it is a photo of a product, swap it for the graphic on its own.'),button('Swap artwork',()=>{this.state.select([l.id]);this.chooseFiles('replace')},{name:'upload',cls:'outline'}))}
  const jumpBar=h('div.shootJump',{'aria-label':'Photo settings'},
   ...[['Model','.castFilter'],['Pose','.poses'],['Color','[data-colors=shirt]'],['Scene','[data-colors=background]'],['Print','[aria-label="Print finish"]'],['Size','[aria-label="Format"]']].map(([label,selector])=>button(label,()=>{
    const target=side.querySelector(selector)?.closest('section')
    if(target)side.scrollTop+=target.getBoundingClientRect().top-side.getBoundingClientRect().top
   })))
  shot.append(jumpBar)
  const catalog={filter:'All'},whole=()=>posesOf(model)[0].id
  const pick=m=>{
   if(m===model)return
   const posed=m.series===model.series
   model=m
   mark();paint()
   side.querySelector(posed?'[data-pose='+m.id+']':'[data-model='+m.id+']')?.focus({preventScroll:true})
   if(matchMedia('(max-width:760px) and (max-height:599px)').matches)shot.scrollIntoView({block:'start'})
  }
  const mark=()=>{
   if(this.in3D)this.in3D.hidden=!people[whole()]
   const old=side.querySelector('.cards'),at=old&&[old.scrollLeft,old.scrollTop]
   side.replaceChildren(...[
    library((list,label)=>modelCards(this,pick,model.id,list,label),model,catalog),
    poses(model,pick),shirt(model,o,paint),background(model,o,paint),
    (has('front')||has('back'))&&printControls(),solid(),
    has('front')&&has('back')&&section('Design',choice('Design',[['front','Front'],['back','Back']],{get:()=>face,set:v=>{face=v;mark();paint()}})),section('Picture',choice('Format',[['jpg','JPG'],['png','PNG']],{get:()=>o.kind,set:v=>{o.kind=v;mark()}}),choice('Size',Object.entries(big).map(([k,[n,w,t]])=>[k,n+', '+w+' × '+t]),{get:()=>o.size,set:v=>{o.size=v;mark()}}))].filter(Boolean));
   const cards=side.querySelector('.cards');if(!cards)return
   if(at)return cards.scrollTo({left:at[0],top:at[1],behavior:'instant'})
   // The list is longer than its frame. Start where the chosen person is.
   requestAnimationFrame(()=>{const on=cards.querySelector('[aria-pressed=true]')?.getBoundingClientRect(),box=cards.getBoundingClientRect();if(on)cards.scrollTo({left:on.left-box.left-14,top:on.top-box.top-4,behavior:'instant'})})}
  const run=async()=>{
   if(!done)return;go.disabled=true
   try{const [,w,t]=big[o.size],c=document.createElement('canvas');c.width=w;c.height=t;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(done,0,0,w,t);const out={name:slug(this.state.project.name)+'-'+model.id+'.'+o.kind,blob:await toBlob(c,o.kind,.93)};save(out);this.lastExport=out;info.textContent='Saved as '+out.name}
   catch(e){info.textContent=e.message}
   go.disabled=!done
  }
  const d=dialog('On a model',h('div.onModel',{},shot,side),{cls:'models',onclose:()=>{clearTimeout(pending);clearCompare();turn++;this.wearing=null},actions:[info,add,button('Campaign',()=>{if(!done||go.disabled)return;d.close();campaign(this,'campaign',model,face)},{cls:'outline', 'data-campaign':'',hidden:true}),this.in3D=button('Open in 3D',()=>{d.close();this.person(whole())},{name:'rotate',cls:'outline'}),go]})
  this.in3D.hidden=!people[whole()];add.hidden=true;this.wearing=()=>{mark();paint()};mark();paint();return d
 }
 download(){return download(this)}
 openFile(){openFile(this)}
 openPack(f){return openPack(this,f)}
 versions(){return versionsOf(this)}
 saveAs(){return saveAs(this)}
 shortcuts(){if(this.space.drawing){const list=this.space.commands.filter(c=>c.keys.length).map(c=>[c.keys.map(keyName).join(', '),c.name]);return dialog('Shortcuts',h('dl.keys',{},[...list,['Space + drag','Move the view'],['Arrow keys','Move by 1 px, with Shift by 10, with Alt by 0.1'],['Shift or Alt + drag','Add to a selection, or take off'],['Enter','End a path or a polygon'],['[ and ]','Brush smaller or larger, with a brush in hand'],['Shift + [ and ]','Brush softer or harder'],['1 to 9, 0','Strength of the brush, from 10% to 100%'],['Alt + click','Pick a color with the brush'],['Shift + click','Straight line with the brush, or select more layers'],['Ctrl + click','Select a layer inside a group'],['Alt + drag','Duplicate while moving, or resize from the middle'],['Esc','Stop, deselect']].map(([k,t])=>h('div',{},h('dt',{},k),h('dd',{},t)))),{cls:'wide',actions:[button('Change shortcuts',()=>{document.querySelector('dialog[open]')?.close();this.space.dialogs.keysOf(this)},{cls:'outline'})]})}const rows=[['V M R H Z','Select, move, turn, pan, zoom'],['Arrow keys','Move by 1 mm, with Shift by 1 cm'],['Ctrl + Z','Undo'],['Ctrl + Shift + Z','Redo'],['Ctrl + D','Duplicate'],['Ctrl + C, Ctrl + V','Copy and paste layers or images'],['Ctrl + G','Group, with Shift ungroup'],['Ctrl + A','Select everything on this piece'],['Ctrl + S','Save'],['Ctrl + E','Export'],['Delete','Delete the selected layer'],['[ and ]','Send backward, bring forward'],['1 2 3 4 5','Front, back, left, right, perspective'],['0','Reset the view'],['+ and −','Zoom'],['Space + drag','Pan'],['T','Add text'],['P','Preview'],['F','Full screen'],['Esc','Deselect or close'],['Shift while dragging','Move straight, turn in steps of 15°'],['Alt while resizing','Resize from the middle'],['Ctrl while dragging','Turn snapping off']];dialog('Shortcuts',h('dl.keys',{},rows.map(([k,t])=>h('div',{},h('dt',{},k),h('dd',{},t)))),{cls:'wide'})}
 help(){dialog('How the studio works',h('ol.steps',{},[['Draw your artwork','Design is a drawing table with layers. Import pictures, type, draw with the brush and add shapes. The artboard starts transparent, so only what you make is printed.'],['Prepare a logo or picture','Select it and use the buttons next to it: Remove BG, Contour, Recolor, Clean up. Your original always stays, and every step can be taken back.'],['Find any tool','Press Ctrl or Cmd + K and type what you want to do, like “white border” or “vintage”. Essentials shows the daily tools and Advanced shows all of them.'],['See it on the garment','Preview on garment or Split shows your artboard and the 3D garment next to each other. Every change shows on the fabric right away. An artboard can be on the front, the back or a sleeve, and each side can have its own.'],['Or use finished artwork','In Mockup, upload a PNG with a transparent background for the best result. Add text, shapes and textures from the same panel.'],['Put it on the garment','Drag it on the 3D model, use the corners to resize and the round handle to turn it. Placement in the right panel jumps to common print spots.'],['Choose color, fabric and print method','Every colorway has its own garment color, fabric and finish. Print methods are simulations.'],['Set the scene','Pick a backdrop, light and layout.'],['See it on a model','Pick a person in the Models panel. Your design is placed on their shirt and you can download the picture.'],['Check, export or publish','Print check looks at sharpness and size. Export asks what the file is for, checks it and saves it without a watermark. Publish opens the STAK upload form.']].map(([t,x])=>h('li',{},h('b',{},t),h('p',{},x)))),{cls:'wide',actions:this.space?[button('Show me step by step',e=>{e.currentTarget.closest('dialog').close();if(!this.state.design)return this.space.find('board').run();this.space.guide.start()},{cls:'primary'})]:[]})}
 // The same as Ctrl+V for what was copied here.
 pasteHeld(){if(this.lifted)this.lifted.then(x=>x&&pastePart(this,x.s));else if(this.cut)paste(this,this.cut)}
 keys(){
  const s=this.state
  addEventListener('keydown',e=>{
   if(document.querySelector('dialog[open]')||e.defaultPrevented)return
   const typing=e.target.matches?.('input:not([type=range],[type=checkbox],[type=color]),textarea,select'),c=e.ctrlKey||e.metaKey,k=e.key.toLowerCase(),go=fn=>{e.preventDefault();fn()}
   if(c&&k==='s')return go(()=>this.saver.save())
   if(c&&k==='e')return go(()=>this.export())
   if(this.space.drawing&&!typing&&!c&&this.space.brushKey(e))return e.preventDefault()
   const found=!(typing&&!(c&&'k123'.includes(k)))&&(!s.ui.preview||k==='k'&&c)&&(all=>all.find(x=>x.when())||all[0])(this.space.commands.filter(x=>x.keys.includes(pressed(e))&&(x.everywhere?c||this.space.drawing:this.space.drawing)))
   if(this.space.drawing&&!typing&&this.space.tool==='pen'&&['delete','backspace','enter'].includes(k)){const {desk}=this.space;if(k==='enter'?desk.pen.stop():desk.pen.remove()){e.preventDefault();desk.draw('all');return}}
   if(this.space.drawing&&!typing&&k==='enter'&&this.space.desk.poly)return go(()=>this.space.desk.closePoly())
   if(this.space.drawing&&!typing&&k==='enter'&&this.space.tool==='crop'&&!e.target.matches('button'))return go(()=>this.space.desk.cropper.apply())
   if(typing&&!found){if(k==='escape')e.target.blur();return}
   if(found&&(found.when()||c)){if(found.when())this.space.desk.stop();return go(()=>found.when()&&found.run())}
   if(this.space.drawing){
    const {desk}=this.space
    if(k==='escape')return desk.stop()||(this.space.focusBar?this.space.zen(false):this.space.sheet?this.space.open(''):s.ui.solo?this.space.isolate(false):s.ui.mask?s.set({mask:''}):s.area?this.space.commands.find(x=>x.id==='noArea').run():s.pick.length?s.choose([]):this.space.use('select'))
    if(k===' '){if(!e.target.matches('button,a,input,summary')){e.preventDefault();desk.held='hand';desk.marks.style.cursor='grab'}return}
    if(k.startsWith('arrow')&&!e.target.matches('input')&&!e.target.closest('.choice')){const [one,ten]=this.space.set.steps||[1,10],n=e.shiftKey?ten:e.altKey?.1:one,x=k==='arrowleft'?-n:k==='arrowright'?n:0,y=k==='arrowup'?-n:k==='arrowdown'?n:0;if(this.space.tool==='area'&&s.area)go(()=>this.space.nudgeArea(x,y));else if(s.pick.length)go(()=>this.space.tool==='pen'&&desk.pen.nudge(x,y)||desk.nudge(x,y))}
    if((k===','||k==='.')&&['brush','eraser','retouch'].includes(this.space.tool))this.space.tune({size:Math.min(1500,Math.max(1,Math.round(k==='.'?this.space.brush.size*1.15+1:this.space.brush.size/1.15-1)))})
    return
   }
   if(c&&k==='z')return go(()=>this.step(e.shiftKey?'redo':'undo'));if(c&&k==='y')return go(()=>this.step('redo'))
   if(k==='escape')return s.ui.preview?this.preview():s.ui.open&&narrow.matches?s.set({open:false}):s.select([])
   if(k==='p'&&!c)return this.preview()
   if(k==='f'&&!c)return this.full()
   if(s.ui.preview)return
   if(c){if(k==='d'&&s.sel.length)go(()=>this.room()&&L.duplicate(s));else if(k==='g')go(()=>e.shiftKey?L.ungroup(s):L.group(s));else if(k==='a')go(()=>s.select(s.project.layers.filter(l=>l.panel===s.ui.face&&!l.locked&&l.visible).map(l=>l.id)));return}
   if(e.altKey)return
   if(k===' '){if(!e.target.matches('button,a,input')){e.preventDefault();this.stage.space=true;$('over').style.cursor='grab'}return}
   if(k.startsWith('arrow')){if(e.target.matches('input')||!s.sel.length||e.target.closest('.choice'))return;const d=e.shiftKey?1:.1,x=k==='arrowleft'?-d:k==='arrowright'?d:0,y=k==='arrowup'?d:k==='arrowdown'?-d:0;return go(()=>L.change(s,'Move',l=>{l.x+=x;l.y+=y},'nudge'))}
   if(k==='delete'||k==='backspace')return go(()=>L.remove(s))
   const m=modes.find(v=>v[2].toLowerCase()===k);if(m)return s.set({mode:m[0]})
   if('12345'.includes(k))return this.view(views[k-1][0]);if(k==='0')return this.reset();if(k==='+'||k==='=')return this.stage.zoom(1.25);if(k==='-')return this.stage.zoom(1/1.25)
   if(k==='[')return L.order(s,-1);if(k===']')return L.order(s,1);if(k==='t')return go(()=>this.text());if(k==='?')return this.shortcuts()
  })
  addEventListener('keyup',e=>{if(e.key===' '){this.space.desk.held='';this.space.desk.marks.style.cursor='';this.stage.space=false;$('over').style.cursor=''}})
  addEventListener('copy',e=>{if(e.target.matches?.('input,textarea')||document.querySelector('dialog[open]'))return;if(this.space.drawing){if(s.area&&!s.ui.mask){e.clipboardData.setData('text/plain','STAK selection');this.cut=null;this.lifted=liftOut(this);return e.preventDefault()}if(!s.pick.length)return;this.lifted=null;this.cut=copyOf(this);e.clipboardData.setData('text/plain','STAK artwork: '+s.picked.map(l=>l.name).join(', '));return e.preventDefault()}if(!s.sel.length||document.querySelector('dialog[open]'))return;this.clip=structuredClone(s.layers);e.clipboardData.setData('text/plain','STAK layers: '+this.clip.map(l=>l.name).join(', '));e.preventDefault()})
  addEventListener('cut',e=>{if(e.target.matches?.('input,textarea')||document.querySelector('dialog[open]')||!this.space.drawing||!s.pick.length)return;if(s.area){e.clipboardData.setData('text/plain','STAK selection');e.preventDefault();this.lifted=liftOut(this);this.lifted.then(x=>x&&clearPart(this));return}this.lifted=null;this.cut=copyOf(this);e.clipboardData.setData('text/plain','STAK artwork: '+s.picked.map(l=>l.name).join(', '));e.preventDefault();removeLayers(this)})
  addEventListener('paste',e=>{if(e.target.matches?.('input,textarea')||document.querySelector('dialog[open]'))return;const files=[...e.clipboardData.files];if(files.length){e.preventDefault();return this.files(files,this.space.drawing?'design':'add')}
   if(this.space.drawing){const t=e.clipboardData.getData('text/plain');if(t==='STAK selection'&&this.lifted){e.preventDefault();this.lifted.then(x=>x&&pastePart(this,x.s))}else if(t.startsWith('STAK artwork')&&this.cut){e.preventDefault();paste(this,this.cut)}else if(t.trim()&&s.design){e.preventDefault();addText(this,{value:t.trim().slice(0,limits.text),color:this.space.ink,...this.space.type})}return}
   if(this.clip.length&&e.clipboardData.getData('text/plain').startsWith('STAK layers')&&this.room()){e.preventDefault();const made=[];s.edit('Paste',p=>{for(const l of this.clip){if(l.art&&!p.art[l.art])continue;const c={...structuredClone(l),id:uid(),group:null,x:l.x+(l.panel===s.ui.face?1.5:0),y:l.y-(l.panel===s.ui.face?1.5:0),panel:s.ui.face};made.push(c.id);p.layers.push(c)}});s.select(made)}})
  // Closing the tab keeps the last change in this browser, even when the account can’t be reached in time.
  const keep=()=>{if(this.saver.dirty&&!this.fresh&&!this.space.unsaved)local.put('projects',s.project.id,{project:s.project,thumb:this.thumb,rev:this.saver.rev,dirty:true}).catch(()=>{})}
  document.addEventListener('visibilitychange',()=>{if(document.hidden){keep();if(this.saver.dirty&&!this.fresh)this.saver.save()}});addEventListener('pagehide',keep)
  addEventListener('online',()=>{if(this.saver.now==='offline')this.saver.save()});addEventListener('beforeunload',e=>{if(this.saver.now==='failed'&&!this.safe){e.preventDefault();e.returnValue=''}})
 }
 drops(){
  const files=e=>e.dataTransfer?.types.includes('Files');let depth=0
  addEventListener('dragenter',e=>{if(files(e)){depth++;document.body.classList.add('dropping')}});addEventListener('dragleave',e=>{if(files(e)&&--depth<=0){depth=0;document.body.classList.remove('dropping')}});addEventListener('dragover',e=>{if(files(e))e.preventDefault()})
  addEventListener('drop',e=>{if(!files(e))return;e.preventDefault();depth=0;document.body.classList.remove('dropping');if(this.wearing||!document.querySelector('dialog[open]')){const files=[...e.dataTransfer.files],{desk}=this.space,here=e.target===desk.marks;this.files(files,this.space.on==='design'||here?'design':'add',false,here&&this.state.design?(([x,y])=>({x,y}))(desk.on(e)):undefined)}})
 }
}
async function start(){
 const id=location.pathname.split('/').pop(),q=new URLSearchParams(location.search);let made,rest={fresh:true},then=null
 try{
  if(isId(id)){const r=await loadProject(id);made=cleanProject(r.project);if(!made)throw new SaveError('This project was made with a newer version of the studio. Reload the page.');rest={rev:r.rev,dirty:r.dirty};if(r.recovered)then=()=>toast('Your last changes were not in your account yet. They are back now.')}
  else{
   if(templates.some(t=>t.id===q.get('template')))made=await fromTemplate(q.get('template'))
   const person=models.find(m=>m.id===q.get('model'));made||=newProject({garment:person?.garment||(blankIds.includes(q.get('garment'))?q.get('garment'):'tee')})
   if(person&&!made.layers.length&&!q.has('from'))addSample(made,q.get('sample'))
   if(person)then=()=>{app.open('models');if(q.get('intent')==='campaign'&&made.layers.length)campaign(app,'campaign',person);else app.onModel(person)}
   if(q.get('from')==='artwork'){const wait=await local.get('handoff','artwork').catch(()=>null);if(wait?.title)made.name=wait.title.slice(0,limits.name);if(wait?.files?.length&&Date.now()-wait.at<36e5)then=async()=>{await app.files(wait.files.map(f=>f instanceof File?f:new File([f],wait.title||'Artwork',{type:f.type})));if(['campaign','review','post','publish'].includes(q.get('intent'))&&app.state.project.layers.length)campaign(app,q.get('intent'));else if(person&&app.state.project.layers.length&&!document.querySelector('dialog[open]')){app.open('models');app.onModel(person)}};local.drop('handoff','artwork').catch(()=>{})}
  }
  await Promise.all([fontsOf(made.designs||[]),...[...new Set(made.layers.filter(l=>l.text).map(l=>l.text.font)),'JetBrains Mono'].map(loadFont)])
 }catch(e){$('load').replaceChildren(h('h1',{},e.status===404?'Project not found':'Could not open this project'),h('p',{},e.message||'Try again in a moment.'),h('div.pair',{},h('a.primary',{href:HOME+'/project/new'},'New project'),h('a.outline',{href:HOME+'/projects'},'My projects')));return}
 const app=globalThis.mockupApp=new App(made,rest);document.body.dataset.started='';$('load').remove();if(made.layers.length&&made.scene.camera.yaw)app.state.set({face:Math.abs(Math.abs(made.scene.camera.yaw)-Math.PI)<.6?'back':'front'});
 app.purpose=q.get('purpose')==='brand'||q.has('campaign')?'brand':'portfolio'
 const wanted=q.get('space'),{space}=app;space.go(spaces.some(x=>x[0]===wanted)?wanted:made.designs?(space.set.space&&space.set.space!=='mockup'?space.set.space:'design'):q.has('start')?'design':'mockup',{keep:false});space.lay();space.panels(true);then?.();if(q.has('start'))startDialog(app,{linked:q.has('collection')&&id==='new'})
 if(q.has('publish')){history.replaceState(null,'',location.pathname);app.publish()}
 // The form for campaigns sends a brand here for model photos.
 if(q.has('campaign')){history.replaceState(null,'',location.pathname);if(made.layers.length)campaign(app,'publish')}
 if(rest.dirty)app.saver.touch()
}
start()
