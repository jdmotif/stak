// The panels on the left. Each one is built once and then kept up to date from the project.
import {fit} from './hand.js'
import {activeColorway,blends,defaultScene,defaultText,garmentParts,limits,uid,wearsOf} from '../mockup-core.mjs'
import {backdropLooks} from './backdrop.js'
import {garmentColors,inkColors,nameOf} from './colors.js'
import {effectControls,effectLooks} from './effects.js'
import {fabricLooks,finishLooks} from './fabric.js'
import {camerasOf,people,personOf} from './people.js'
import {garments,blanks} from './garments.js'
import {lightLooks} from './lights.js'
import {modelPhoto,models,posesOf} from './models.js'
import {shapeLooks,textureLooks} from './raster.js'
import {templates} from './templates.js'
import {fonts,loadFont} from './type.js'
import {wearPanel} from '../design/onbody.js'
import * as L from './layers.js'
import {ask,button,choice,color,follow,h,icon,input,note,number,section,select,slider,swatch,toggle,tool} from './ui.js'

export const current=p=>p.colorways.find(c=>c.id===p.active)
export const palette=app=>({get:()=>app.state.project.palette,set:v=>app.state.edit('Saved colors',p=>{p.palette=v})})
export const picture=(app,id,alt='')=>{const i=h('img',{alt,draggable:'false'});app.pictures.url(id).then(u=>{i.src=u},()=>i.replaceWith(icon('warn')));return i}
// An artboard as it is now, small.
export const boardPicture=(app,id)=>{const d=app.state.project.designs?.find(x=>x.id===id),from=app.sheets.get(id);if(!d||!from)return icon('artwork');const c=document.createElement('canvas'),k=116/Math.max(from.width,from.height);c.width=Math.max(1,from.width*k);c.height=Math.max(1,from.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(from,0,0,c.width,c.height);return c}
const kb=n=>n>1e6?(n/1e6).toFixed(1)+' MB':Math.max(1,Math.round(n/1e3))+' KB'
const inks=inkColors
export const unitSize=p=>p.units==='in'?2.54:p.units==='px'?2.54/300:1

export const tools=[['garments','Garments'],['map','Garment map'],['models','Models'],['artwork','Artwork'],['layers','Layers'],['colors','Colors'],['materials','Materials'],['effects','Effects'],['backgrounds','Backdrop'],['lighting','Lighting'],['templates','Templates'],['settings','Settings']]
// The people who can wear the design. Those in the project's own garment come first.
export const modelCards=(app,pick,on,shown=models.filter(m=>m===posesOf(m)[0]),label=m=>m.series)=>h('div.cards.models',{},[...shown].sort((a,b)=>(b.garment===app.state.project.garment)-(a.garment===app.state.project.garment)).map(m=>h('button.card',{type:'button','data-model':m.id,'aria-pressed':on===undefined?undefined:String(on===m.id),onclick:()=>pick(m)},h('img',{src:modelPhoto(m.id,true),alt:m.look+' in a blank '+m.name.toLowerCase(),width:'480',height:'600',loading:'lazy'}),h('b',{},label(m)),on===undefined&&h('small',{},m.name))))
import {mapPanel} from './map.js'
let garmentSearch='',garmentKind=''
export const left={
 map:mapPanel,
 garments:{title:'Garments',key:()=>'',build(app){
  const {state}=app,list=h('div.cards'),all=blanks,kinds=['',...new Set(all.map(g=>g.type))]
  const paint=()=>{const found=all.filter(g=>(!garmentKind||g.type===garmentKind)&&(g.name+' '+g.type+' '+g.fit+' '+g.gender).toLowerCase().includes(garmentSearch.toLowerCase()))
   list.replaceChildren(...found.map(g=>h('button.card',{type:'button','aria-pressed':String(state.project.garment===g.id),onclick:()=>app.garment(g.id)},h('img',{src:'/mockup-'+g.id+'.webp',alt:g.name+' without a print',width:'320',height:'320'}),h('b',{},g.name),h('small',{},g.fit+' fit, '+g.gender.toLowerCase()+'. '+g.about),h('small',{},g.size))));if(!found.length)list.append(note('No garment matches. Clear the search to see all.'))}
  const search=h('input',{type:'search',placeholder:'Search garments','aria-label':'Search garments',value:garmentSearch,oninput:e=>{garmentSearch=e.target.value;paint()}});follow(paint)
  return h('div',{},search,choice('Garment type',kinds.map(k=>[k,k||'All']),{get:()=>garmentKind,set:v=>{garmentKind=v;app.panels()}}),list)
 }},
 models:{title:'Models',key:p=>p.garment+p.scene.person+p.scene.pose,build:app=>h('div',{},section('In 3D',h('div.cards.models.solo',{},[['','Garment only','/mockup-'+app.state.project.garment+'.webp'],...Object.values(people).map(p=>[p.id,p.look,modelPhoto(p.id,true)])].map(([id,name,src])=>h('button.card',{type:'button','data-person':id,'aria-pressed':String((app.state.project.scene.person||'')===id),onclick:()=>app.person(id)},h('img',{src,alt:'',width:'480',height:'600'}),h('b',{},name)))),personOf(app.state.project)&&choice('Pose',Object.entries(personOf(app.state.project).poses),{get:()=>personOf(app.state.project).pose,set:v=>app.state.edit('Pose',p=>{p.scene.pose=v})}),note('Turn the model around with your design on.')),h('h3',{},'As a photo'),note('Pick a model to see your design on them. Then choose the pose and the shirt color.'),modelCards(app,m=>app.onModel(m)),note('The models are made with AI and are not real people.'))},
 artwork:{title:'Artwork',key:p=>JSON.stringify([Object.keys(p.art),p.layers.map(l=>l.art||l.design||''),p.designs?.map(d=>[d.id,d.name,d.layers.length])]),build(app){
  const {state}=app,p=state.project,items=Object.entries(p.art).filter(([id,a])=>id!==p.scene.background.image&&!a.paint)
  return h('div',{},
   h('button.drop',{type:'button',onclick:()=>app.chooseFiles()},icon('upload'),h('b',{},'Upload artwork'),h('small',{},'PNG, JPG, WebP or SVG, up to 25 MB. You can also drop or paste files.')),
   button('Use one of my STAK designs',()=>app.fromStak(),{cls:'outline wide'}),
   section('Artboards',(p.designs||[]).length>0&&h('div.arts',{},p.designs.map(d=>h('div.art',{},h('button.thumb',{type:'button',title:'Add to the garment','aria-label':'Add '+d.name+' to the garment',onclick:()=>app.space.board(d.id)},boardPicture(app,d.id)),h('div',{},h('b',{title:d.name},d.name),h('small',{},d.w+' × '+d.h+' px')),tool('edit','Edit '+d.name,()=>app.space.edit(d.id))))),button('Draw something new',()=>app.space.dialogs.newBoard(app),{name:'brush',cls:'outline wide'})),
   section('Add something else',h('div.pair',{},button('Text',()=>app.text(),{name:'text',cls:'outline'}),button('Color fill',()=>app.fill(),{name:'colors',cls:'outline'}))),
   section('Shapes',h('div.shapes',{},Object.entries(shapeLooks).map(([id,[name]])=>h('button',{type:'button',title:name,'aria-label':'Add '+name.toLowerCase(),onclick:()=>app.shape(id)},shapeIcon(id))))),
   section('Textures',h('div.chips',{},Object.entries(textureLooks).map(([id,name])=>button(name,()=>app.texture(id))))),
   section('In this project',items.length?h('div.arts',{},items.map(([id,a])=>{const uses=[...wearsOf(p).flatMap(w=>w.layers),...(p.designs||[]).flatMap(d=>d.layers)].filter(l=>l.art===id).length;return h('div.art',{},h('button.thumb',{type:'button',title:'Add to the garment','aria-label':'Add '+a.name,onclick:()=>L.addArt(state,id,a)},picture(app,id)),
     h('div',{},h('b',{title:a.name},a.name),h('small',{},a.w+' × '+a.h+' px'),h('small',{},a.type.split('/')[1].replace('+xml','').replace('jpeg','jpg').toUpperCase()+(a.size?', '+kb(a.size):'')+(a.alpha?', transparent':''))),
     tool('trash','Remove '+a.name,async()=>{if(uses&&!await ask('Remove this artwork?',a.name+' is used on '+uses+(uses===1?' layer. That layer':' layers. Those layers')+' will be removed too. You can undo this.',{yes:'Remove'}))return;state.edit('Remove artwork',q=>{delete q.art[id];for(const w of wearsOf(q))w.layers=w.layers.filter(l=>l.art!==id);for(const d of q.designs||[])d.layers=d.layers.filter(l=>l.art!==id)})}))})):note(fit('Artwork you add shows up here. Click it to place it again.'))),
   note('Your files stay private. Only the mockup pictures you publish can be seen by others.'))
 }},
 layers:{title:'Layers',key:(p,ui,sel)=>JSON.stringify([p.layers.map(l=>[l.id,l.name,l.visible,l.locked,l.group,l.panel,l.type,l.design&&p.designs?.find(d=>d.id===l.design)?.layers.length]),p.groups,sel,ui.face,ui.allLayers]),build(app){
  const {state}=app,p=state.project,g=garments[p.garment],list=h('ol.layers'),shown=p.layers.filter(l=>state.ui.allLayers||l.panel===state.ui.face).reverse(),done=new Set()
  const pickRow=(l,e)=>{const many=e.ctrlKey||e.metaKey||e.shiftKey;state.select(many?state.sel.includes(l.id)?state.sel.filter(i=>i!==l.id):[...state.sel,l.id]:[l.id]);if(!many)app.show(l.panel)}
  const row=l=>{
   const r=h('li.layer',{draggable:'true','data-id':l.id,'aria-selected':String(state.sel.includes(l.id))},
    h('button.name',{type:'button',onclick:e=>pickRow(l,e),ondblclick:()=>rename(r,l)},h('i.pic',{},l.type==='art'?picture(app,l.art):l.type==='design'?boardPicture(app,l.design):icon(l.type==='text'?'text':l.type==='shape'?'shape':l.type==='texture'?'materials':'colors')),h('span',{},l.name,state.ui.allLayers&&h('small',{},g.panels[l.panel].name))),
    tool('edit','Rename '+l.name,()=>rename(r,l)),tool(l.visible?'eye':'hidden',(l.visible?'Hide ':'Show ')+l.name,()=>state.edit('Visibility',q=>{const x=q.layers.find(v=>v.id===l.id);x.visible=!x.visible})),tool(l.locked?'lock':'open',(l.locked?'Unlock ':'Lock ')+l.name,()=>state.edit('Lock',q=>{const x=q.layers.find(v=>v.id===l.id);x.locked=!x.locked})))
   r.ondragstart=e=>{e.dataTransfer.setData('text/layer',l.id);e.dataTransfer.effectAllowed='move';r.classList.add('drag')};r.ondragend=()=>r.classList.remove('drag')
   r.ondragover=e=>{if(e.dataTransfer.types.includes('text/layer')){e.preventDefault();e.stopPropagation();const b=r.getBoundingClientRect();r.dataset.drop=e.clientY<b.y+b.height/2?'above':'below'}};r.ondragleave=()=>delete r.dataset.drop
   r.ondrop=e=>{const id=e.dataTransfer.getData('text/layer'),above=r.dataset.drop==='above';delete r.dataset.drop;if(!id)return;e.preventDefault();e.stopPropagation();if(id===l.id)return;state.edit('Reorder',q=>{const from=q.layers.findIndex(v=>v.id===id),[x]=q.layers.splice(from,1),to=q.layers.findIndex(v=>v.id===l.id);x.group=q.layers[to].group;q.layers.splice(to+(above?1:0),0,x);for(const k in q.groups)if(!q.layers.some(v=>v.group===k))delete q.groups[k]})}
   return r
  }
  const rename=(r,l)=>{const f=h('input.rename',{type:'text',value:l.name,maxlength:'60','aria-label':'Layer name'}),end=keep=>{f.onblur=null;if(keep&&f.value.trim()&&f.value.trim()!==l.name)state.edit('Rename',q=>{q.layers.find(v=>v.id===l.id).name=f.value.trim()});else app.panels(true)};r.querySelector('.name').replaceWith(f);f.focus();f.select();f.onblur=()=>end(true);f.onkeydown=e=>{if(e.key==='Enter')end(true);if(e.key==='Escape'){e.stopPropagation();end(false)}}}
  for(const l of shown){
   if(!l.group){list.append(row(l));continue}
   if(done.has(l.group))continue;done.add(l.group)
   const mine=shown.filter(v=>v.group===l.group),q=p.groups[l.group],hidden=mine.every(v=>!v.visible)
   list.append(h('li.group',{},h('div.layer',{'aria-selected':String(mine.every(v=>state.sel.includes(v.id)))},tool(q.closed?'fold':'down',(q.closed?'Open ':'Close ')+q.name,()=>state.edit('Group',x=>{x.groups[l.group].closed=!q.closed},{quiet:true})),h('button.name',{type:'button',onclick:()=>state.select(mine.map(v=>v.id))},h('i.pic',{},icon('group')),h('span',{},q.name,h('small',{},mine.length+' layers'))),
    tool(hidden?'hidden':'eye',(hidden?'Show ':'Hide ')+q.name,()=>state.edit('Visibility',x=>{for(const v of x.layers)if(v.group===l.group)v.visible=hidden}))),q.closed?null:h('ol',{},mine.map(row))))
  }
  const some=state.sel.length,grouped=state.layers.some(l=>l.group)
  return h('div',{},choice('Which layers',[['face',g.panels[state.ui.face].name],['all','All pieces']],{get:()=>state.ui.allLayers?'all':'face',set:v=>state.set({allLayers:v==='all'})}),
   shown.length?list:note('Nothing on the '+g.panels[state.ui.face].name.toLowerCase()+' yet. Add artwork, text or a shape.'),
   h('div.row.tools',{},tool('up','Bring forward',()=>L.order(state,1),{disabled:!some}),tool('down','Send backward',()=>L.order(state,-1),{disabled:!some}),tool('copy','Duplicate',()=>L.duplicate(state),{disabled:!some}),tool('group','Group',()=>L.group(state),{disabled:some<2}),button('Ungroup',()=>L.ungroup(state),{disabled:!grouped,cls:'outline'}),tool('trash','Delete',()=>L.remove(state),{disabled:!some})))
 }},
 wear:wearPanel,
 colors:{title:'Garment colors',key:p=>p.garment+p.active+current(p).linked,build(app){
  const {state}=app,g=garments[state.project.garment],cw=()=>current(state.project)
  const {own={},parts:[main]}=garmentParts[g.id]
  const paint=(part,hex,name)=>state.edit('Garment color',p=>{const c=current(p);if(part)c.colors[part]=hex;else for(const k in c.colors)if(!own[k])c.colors[k]=hex;if(name){const old=nameOf(state.colorway.colors[main]);if(c.name===old||/^(Colorway|#)/.test(c.name))c.name=name}},{merge:'cloth'+part})
  const chips=h('div.garmentColors',{},garmentColors.map(([n,c,finish])=>h('button.swatch.big',{type:'button',title:n,'aria-label':n,'data-c':c,style:{'--c':c},onclick:()=>L.dye(state,c,n,finish)})));follow(()=>{for(const b of chips.children)b.setAttribute('aria-pressed',String(b.dataset.c===cw().colors[main]))})
  return h('div',{},section('Ready-made colors',chips,h('p.now',{},(()=>{const s=h('span');follow(()=>{s.textContent=nameOf(cw().colors[main])});return s})())),
   section('Whole garment',color('Color',{get:()=>cw().colors[main],set:c=>paint('',c),saved:palette(app)})),
   section('Parts',toggle('Keep every part the same color',{get:()=>cw().linked,set:v=>state.edit('Match parts',p=>{const c=current(p);c.linked=v;if(v)for(const k in c.colors)if(!own[k])c.colors[k]=c.colors[main]})}),cw().linked&&note('Turn this off to color '+(g.sides?'the parts':'sleeves, ribbing and other parts')+' one by one.'),Object.entries(g.parts).filter(([k])=>!cw().linked||own[k]).map(([k,n])=>color(n,{get:()=>cw().colors[k],set:c=>paint(k,c),saved:palette(app)}))),
   app.colorways())
 }},
 materials:{title:'Materials',key:()=>'',build(app){
  const {state}=app,cw=()=>current(state.project),set=(name,fn,merge)=>state.edit(name,p=>fn(current(p)),{merge})
  const cloth=h('div.options',{},Object.entries(fabricLooks).map(([id,f])=>h('button',{type:'button','data-id':id,onclick:()=>set('Fabric',c=>{c.fabric=id})},h('b',{},f.name),h('small',{},f.about))));follow(()=>{for(const b of cloth.children)b.setAttribute('aria-pressed',String(b.dataset.id===cw().fabric))})
  const wash=choice('Finish',Object.entries(finishLooks),{get:()=>cw().finish,set:v=>set('Finish',c=>{c.finish=v})})
  return h('div',{},section('Fabric',cloth),section('Finish',wash,slider('Strength',{get:()=>cw().finishAmount,set:v=>set('Finish',c=>{c.finishAmount=v},'finish')})),note('Fabric and finish belong to the current colorway. They change how the mockup looks, not the fabric you order.'))
 }},
 effects:{title:'Print effects',key:(p,ui,sel)=>sel.join()+p.layers.filter(l=>sel.includes(l.id)).map(l=>l.effect.type),build(app){
  if(!app.state.sel.length)return h('div',{},note('Select a layer first. Then choose how it is printed.'),section('Layers',...app.state.project.layers.slice().reverse().map(l=>button(l.name,()=>{app.state.select([l.id]);app.show(l.panel)},{cls:'outline wide'}))))
  return effects(app)
 }},
 backgrounds:{title:'Backdrop',key:p=>p.scene.background.type+p.scene.background.image,build(app){
  const {state}=app,b=()=>state.project.scene.background,set=(k,v)=>state.edit('Backdrop',p=>{p.scene.background[k]=v},{merge:'bg'+k}),t=b().type
  const cards=h('div.scenes',{},Object.entries(backdropLooks).map(([id,name])=>h('button',{type:'button','data-type':id,'aria-pressed':String(t===id),onclick:()=>id==='image'?app.chooseFiles('background'):set('type',id)},h('i'),h('span',{},name))))
  return h('div',{},section('Style',cards),
   section('Adjust',['solid','linear','radial','studio','concrete'].includes(t)&&color(t==='solid'?'Color':'Main color',{get:()=>b().color,set:c=>set('color',c),saved:palette(app)}),['linear','radial','studio'].includes(t)&&color('Second color',{get:()=>b().color2,set:c=>set('color2',c),saved:palette(app)}),
    t==='linear'&&slider('Direction',{get:()=>b().angle,set:v=>set('angle',v),max:360,step:1,show:v=>v,read:v=>v,unit:'°'}),['industrial','street','cathedral','forest','desert','image'].includes(t)&&slider('Blur',{get:()=>b().blur,set:v=>set('blur',v)}),t!=='transparent'&&slider('Brightness',{get:()=>b().brightness,set:v=>set('brightness',v),min:.1,max:2}),
    t==='transparent'&&note('Nothing is drawn behind the garment. Save as a transparent PNG or WebP to keep it that way.'),t==='image'&&button('Choose another image',()=>app.chooseFiles('background'),{cls:'outline wide'})),
   section('Layout',choice('Layout',[['single','One garment'],['pair','Front and back']],{get:()=>state.project.scene.mode,set:v=>app.mode(v)}),pairControls(app)))
 }},
 lighting:{title:'Lighting',key:()=>'',build(app){
  const {state}=app,l=()=>state.project.scene.light,set=(k,v)=>state.edit('Lighting',p=>{p.scene.light[k]=v},{merge:'light'+k}),deg={show:v=>v,read:v=>v,unit:'°',step:1}
  const looks=h('div.options.two',{},Object.entries(lightLooks).map(([id,x])=>h('button',{type:'button','data-id':id,onclick:()=>set('preset',id)},h('b',{},x.name))));follow(()=>{for(const b of looks.children)b.setAttribute('aria-pressed',String(b.dataset.id===l().preset))})
  return h('div',{},section('Setup',looks),section('Main light',slider('Strength',{get:()=>l().intensity,set:v=>set('intensity',v),max:3}),slider('Direction',{get:()=>l().angle,set:v=>set('angle',v),min:-180,max:180,...deg}),slider('Height',{get:()=>l().height,set:v=>set('height',v),min:-10,max:90,...deg}),slider('Warmth',{get:()=>l().temp,set:v=>set('temp',v),min:-1,max:1})),
   section('Room',slider('Ambient',{get:()=>l().ambient,set:v=>set('ambient',v),max:3}),slider('Fill',{get:()=>l().fill,set:v=>set('fill',v),max:3}),slider('Rim',{get:()=>l().rim,set:v=>set('rim',v),max:3}),slider('Turn the room',{get:()=>l().turn,set:v=>set('turn',v),min:-180,max:180,...deg}),slider('Exposure',{get:()=>l().exposure,set:v=>set('exposure',v),min:.2,max:3})),
   section('Shadow',slider('Strength',{get:()=>l().shadow,set:v=>set('shadow',v)}),slider('Softness',{get:()=>l().softness,set:v=>set('softness',v)})),button('Reset lighting',()=>state.edit('Reset lighting',p=>{p.scene.light={...structuredClone(defaultScene.light),preset:p.scene.light.preset}}),{name:'reset',cls:'outline wide'}))
 }},
 templates:{title:'Templates',key:()=>'',build(app){return h('div',{},note('Each template opens as a new project that you can change completely. Your current project is saved first.'),h('div.cards',{},templates.map(t=>h('button.card',{type:'button',onclick:()=>app.template(t.id)},h('img',{src:'/mockup-template-'+t.id+'.webp',alt:'',width:'320',height:'320',loading:'lazy'}),h('b',{},t.name),h('small',{},t.about)))))}},
 settings:{title:'Project settings',key:p=>p.units,build(app){
  const {state}=app,g=k=>({get:()=>state.project.guides[k],set:v=>state.edit('Guides',p=>{p.guides[k]=v},{quiet:true})})
  return h('div',{},section('Project',input('Name',{get:()=>state.project.name,set:v=>{if(v.trim())state.edit('Rename project',p=>{p.name=v.trim()},{merge:'name'})},max:limits.name}),select('Units',[['cm','Centimeters'],['in','Inches'],['px','Pixels at 300 DPI']],{get:()=>state.project.units,set:v=>state.edit('Units',p=>{p.units=v},{quiet:true})}),note('Sizes are measured on the 3D model in size L. Real garments differ a little, so check with your printer.')),
   section('Guides',toggle('Snap to guides',g('snap')),toggle('Line up with other layers',g('smart')),toggle('Print area',g('area')),toggle('Safe margin',g('safe')),toggle('Grid',g('grid')),toggle('Measurements and rulers',g('rulers'))),
   section('Versions',button('Earlier versions',()=>app.versions(),{name:'history',cls:'outline wide'}),button('Save as a new project',()=>app.saveAs(),{name:'copy',cls:'outline wide'})),section('Clients',button('Send for review',()=>app.review(),{name:'chat',cls:'outline wide'}),note('Makes a private link to finished pictures. Your client can put notes on them and approve.')),section('Backup',button('Download project file',()=>app.download(),{name:'download',cls:'outline wide'}),button('Open a project file',()=>app.openFile(),{name:'upload',cls:'outline wide'}),note('The file holds your layers, settings and original artwork.')))
 }}
}
export const shapeIcon=id=>{const c=document.createElement('canvas');c.width=c.height=48;const x=c.getContext('2d');x.translate(6,id==='line'?21:6);x.scale(36,id==='line'?5:36);x.beginPath();shapeLooks[id][1](x,36,36);x.closePath();x.fillStyle='#f5f5f7';x.fill('evenodd');return c}
export function pairControls(app){
 const {state}=app,p=()=>state.project.scene.pair,set=(k,v)=>state.edit('Layout',q=>{q.scene.pair[k]=v},{merge:'pair'+k}),box=h('div',{},choice('Direction',[['row','Side by side'],['column','Stacked']],{get:()=>p().layout,set:v=>set('layout',v)}),slider('Distance',{get:()=>p().gap,set:v=>set('gap',v),min:-.4}),slider('Size',{get:()=>p().scale,set:v=>set('scale',v),min:.4,max:1.4}),toggle('Back first',{get:()=>p().flip,set:v=>set('flip',v)}))
 follow(()=>{box.hidden=state.project.scene.mode!=='pair'});return box
}
export function effects(app){
 const {state}=app,l=()=>state.layer(),e=()=>l()?.effect||{},set=(k,v)=>L.change(state,'Print effect',x=>{x.effect[k]=v},'fx'+k)
 const list=h('div.options',{},Object.entries(effectLooks).map(([id,f])=>h('button',{type:'button','data-id':id,onclick:()=>L.setEffect(state,id)},h('b',{},f.name),h('small',{},f.about))));follow(()=>{for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.id===e().type))})
 return h('div',{},section('Print method',list),effectLooks[e().type].set.length?section('Adjust',effectLooks[e().type].set.map(k=>k==='metal'?choice('Metal',[['gold','Gold'],['silver','Silver'],['chrome','Chrome'],['custom','Layer color']],{get:()=>e().metal,set:v=>set('metal',v)}):k==='angle'?slider(effectControls[k],{get:()=>e().angle,set:v=>set('angle',v),min:-90,max:90,step:1,show:v=>v,read:v=>v,unit:'°'}):slider(effectControls[k],{get:()=>e()[k],set:v=>set(k,v)}))):null,note('Visual simulation. The real print depends on your printer, ink and fabric.'))
}
// The panel on the right: everything about what is selected.
export const right={
 key:(p,ui,sel)=>{const l=p.layers.find(x=>x.id===sel[0]);return JSON.stringify([sel,l&&[l.type,l.locked,l.effect.type,l.panel,l.ratio,l.visible,l.text?.shape,l.text?.font,l.art],p.units,p.garment,p.colorways.length,p.active,sel.length?0:[p.colorways.map(c=>[c.name,c.colors]),p.scene.mode,p.scene.person]])},
 title:app=>app.state.sel.length>1?app.state.sel.length+' layers':app.state.layer()?.name||'Mockup',
 build(app){return app.state.sel.length?layerPanel(app):h('div',{},app.colorways(),section('Camera',h('div.chips',{},camerasOf(app.state.project).map(([id,name,v])=>button(name,()=>app.stage.look(v)))),note('Drag the garment to turn it. Scroll or pinch to zoom.')),section('Turn by itself',toggle('Rotate slowly',{get:()=>app.state.project.scene.turn.on,set:v=>app.state.edit('Rotation',p=>{p.scene.turn.on=v},{quiet:true})}),slider('Speed',{get:()=>app.state.project.scene.turn.speed,set:v=>app.state.edit('Rotation',p=>{p.scene.turn.speed=v},{quiet:true}),min:.05,max:2}),toggle('Other direction',{get:()=>app.state.project.scene.turn.back,set:v=>app.state.edit('Rotation',p=>{p.scene.turn.back=v},{quiet:true})})),
  section('Layout',choice('Layout',[['single','One garment'],['pair','Front and back']],{get:()=>app.state.project.scene.mode,set:v=>app.mode(v)}),pairControls(app)),section('Print check',button('Check my artwork',()=>app.check(),{name:'check',cls:'outline wide'})))}
}
function layerPanel(app){
 const {state}=app,l=()=>state.layer()||first,first=state.layer(),many=state.sel.length>1,g=garments[state.project.garment],u=()=>unitSize(state.project),unit=()=>state.project.units,ch=(n,fn,m)=>L.change(state,n,fn,m),places=state.project.units==='px'?0:2,step=state.project.units==='px'?10:.5
 const flag=(on,off,k)=>first[k]?on:off
 const head=h('div.row.tools',{},tool('copy','Duplicate',()=>L.duplicate(state)),tool('flipx','Flip sideways',()=>ch('Flip',x=>{x.flipX=!x.flipX})),tool('flipy','Flip upside down',()=>ch('Flip',x=>{x.flipY=!x.flipY})),tool(flag('eye','hidden','visible'),flag('Hide','Show','visible'),()=>state.edit('Visibility',p=>{for(const x of p.layers)if(state.sel.includes(x.id))x.visible=!first.visible})),tool(flag('lock','open','locked'),flag('Unlock','Lock','locked'),()=>state.edit('Lock',p=>{for(const x of p.layers)if(state.sel.includes(x.id))x.locked=!first.locked})),tool('trash','Delete',()=>L.remove(state),{disabled:first.locked}))
 if(first.locked)return h('div',{},head,note('This layer is locked. Unlock it to make changes.'))
 const place=section('Place and size',h('div.numbers',{},number('X',{get:()=>l().x/u(),set:v=>ch('Move',x=>{x.x=v*u()},'x'),unit,step,places}),number('Y',{get:()=>l().y/u(),set:v=>ch('Move',x=>{x.y=v*u()},'y'),unit,step,places}),
   !many&&number('Width',{get:()=>l().w/u(),set:v=>ch('Resize',x=>{const k=v*u()/x.w;L.resize(x,x.w*k,x.ratio?x.h*k:x.h)},'w'),unit,step,places}),!many&&number('Height',{get:()=>l().h/u(),set:v=>ch('Resize',x=>{const k=v*u()/x.h;L.resize(x,x.ratio?x.w*k:x.w,x.h*k)},'h'),unit,step,places}),number('Rotation',{get:()=>((l().r%360)+540)%360-180,set:v=>ch('Rotate',x=>{x.r=v},'r'),unit:()=>'°',places:1})),
  toggle('Keep proportions',{get:()=>l().ratio,set:v=>ch('Proportions',x=>{x.ratio=v})}),
  select('Placement',[['','Choose a place'],...Object.entries(g.panels).map(([k,p])=>[p.name,g.places.filter(x=>x.panel===k).map(x=>[x.id,x.name])]).filter(x=>x[1].length)],{get:()=>'',set:v=>{if(v)app.placeAt(v)}}),
  h('div.row.tools',{},[['left','Align left'],['center','Center'],['right','Align right'],['top','Align top'],['middle','Middle'],['bottom','Align bottom']].map(([k,n])=>tool(k,n,()=>L.align(state,k))),many&&[tool('spacex','Space evenly across',()=>L.distribute(state,'x'),{disabled:state.sel.length<3}),tool('spacey','Space evenly down',()=>L.distribute(state,'y'),{disabled:state.sel.length<3})]),
  many&&h('div.pair',{},button('Group',()=>L.group(state),{cls:'outline'}),button('Ungroup',()=>L.ungroup(state),{cls:'outline'})))
 const looks=section('Look',slider('Opacity',{get:()=>l().opacity,set:v=>ch('Opacity',x=>{x.opacity=v},'opacity')}),select('Blend',blends.map(b=>[b,b[0].toUpperCase()+b.slice(1)]),{get:()=>l().blend,set:v=>ch('Blend',x=>{x.blend=v})}))
 return h('div',{},head,!many&&own(app,l,first,ch),place,looks,!many&&inColorway(app,first),section('Print method',select('Method',Object.entries(effectLooks).map(([k,v])=>[k,v.name]),{get:()=>l().effect.type,set:v=>L.setEffect(state,v)}),button('Adjust print effect',()=>app.open('effects'),{cls:'link'})),
  button('Reset this layer',()=>ch('Reset',x=>{const p=g.places.find(q=>q.panel===x.panel),f=L.fitIn(x.w/x.h,p.w,p.h);L.resize(x,f.w,f.h);Object.assign(x,{x:p.x,y:p.y,r:0,flipX:false,flipY:false,opacity:1,blend:'normal'})}),{name:'reset',cls:'outline wide'}))
}
function own(app,l,first,ch){
 const {state}=app
 if(first.type==='design'){
  const d=state.project.designs.find(x=>x.id===first.design),meter=h('div.dpi');follow(()=>{const r=app.dpi(l());if(r){meter.dataset.level=r.grade;meter.replaceChildren(h('b',{},r.text),h('span',{},r.note))}})
  return section('Artboard',h('div.art',{},h('span.thumb',{},boardPicture(app,first.design)),h('div',{},h('b',{title:d.name},d.name),h('small',{},d.w+' × '+d.h+' px'),h('small',{},d.layers.length+(d.layers.length===1?' layer':' layers')))),meter,button('Edit the artwork',()=>app.space.edit(first.design),{name:'edit',cls:'primary wide'}),
   toggle('Print in one color',{get:()=>!!l().tint,set:v=>ch('One color',x=>{x.tint=v?'#f5f5f7':null})}),(()=>{const c=color('Ink color',{get:()=>l().tint||'#f5f5f7',set:v=>ch('Ink color',x=>{x.tint=v},'tint'),saved:palette(app),presets:inks});follow(()=>{c.hidden=!l().tint});return c})())
 }
 if(first.type==='art'){
  const a=state.project.art[first.art],meter=h('div.dpi');follow(()=>{const r=app.dpi(l());if(r){meter.dataset.level=r.grade;meter.replaceChildren(h('b',{},r.text),h('span',{},r.note))}})
  return section('Artwork',h('div.art',{},h('span.thumb',{},picture(app,first.art)),h('div',{},h('b',{title:a.name},a.name),h('small',{},a.w+' × '+a.h+' px'),h('small',{},a.alpha?'Transparent background':'Solid background'))),meter,h('div.pair',{},button('Replace',()=>app.chooseFiles('replace'),{cls:'outline'}),button('Print check',()=>app.check(),{cls:'outline'})),button('Draw on this artwork',()=>app.space.convert(first.id),{name:'brush',cls:'outline wide',title:'Makes an artboard from it, with layers, text and brushes'}),
   toggle('Print in one color',{get:()=>!!l().tint,set:v=>ch('One color',x=>{x.tint=v?'#f5f5f7':null})}),(()=>{const c=color('Ink color',{get:()=>l().tint||'#f5f5f7',set:v=>ch('Ink color',x=>{x.tint=v},'tint'),saved:palette(app),presets:inks});follow(()=>{c.hidden=!l().tint});return c})())
 }
 if(first.type==='shape')return section('Shape',h('div.shapes',{},Object.entries(shapeLooks).map(([id,[name]])=>h('button',{type:'button',title:name,'aria-label':name,'aria-pressed':String(l().shape===id),onclick:e=>{ch('Shape',x=>{x.shape=id});for(const b of e.currentTarget.parentNode.children)b.setAttribute('aria-pressed',String(b===e.currentTarget))}},shapeIcon(id)))),color('Color',{get:()=>l().color,set:v=>ch('Color',x=>{x.color=v},'color'),saved:palette(app),presets:inks}))
 if(first.type==='fill')return section('Color fill',color('Color',{get:()=>l().color,set:v=>ch('Color',x=>{x.color=v},'color'),saved:palette(app),presets:inks}),button('Cover this whole piece',()=>app.cover(),{cls:'outline wide'}))
 if(first.type==='texture')return section('Texture',select('Pattern',Object.entries(textureLooks),{get:()=>l().texture,set:v=>ch('Texture',x=>{x.texture=v})}),slider('Size',{get:()=>l().scale,set:v=>ch('Texture size',x=>{x.scale=v},'scale'),min:.1,max:6}),color('Color',{get:()=>l().color,set:v=>ch('Color',x=>{x.color=v},'color'),saved:palette(app),presets:inks}),button('Cover this whole piece',()=>app.cover(),{cls:'outline wide'}))
 const t=()=>l().text||defaultText,set=(name,change,merge)=>ch(name,x=>L.retype(x,change),merge),font=fonts.find(f=>f.name===first.text.font),groups=[...new Set(fonts.map(f=>f.group))]
 return section('Text',input('Words',{get:()=>t().value,set:v=>{if(v.trim())set('Text',{value:v},'value')},rows:2,max:limits.text}),
  select('Font',groups.map(k=>[k,fonts.filter(f=>f.group===k).map(f=>[f.name,f.name])]),{get:()=>t().font,set:async v=>{await loadFont(v);const f=fonts.find(x=>x.name===v),w=f.weights.reduce((a,b)=>Math.abs(b-t().weight)<Math.abs(a-t().weight)?b:a);set('Font',{font:v,weight:w})}}),
  font?.weights.length>1&&select('Weight',font.weights.map(w=>[String(w),{100:'Thin',200:'Extra light',300:'Light',400:'Regular',500:'Medium',600:'Semibold',700:'Bold',800:'Extra bold',900:'Black'}[w]]),{get:()=>String(t().weight),set:v=>set('Weight',{weight:Number(v)})}),
  color('Color',{get:()=>t().color,set:v=>set('Text color',{color:v},'tcolor'),saved:palette(app),presets:inks}),
  choice('Alignment',[['left','Align left','left'],['center','Center','center'],['right','Align right','right']],{get:()=>t().align,set:v=>set('Alignment',{align:v})}),
  slider('Letter spacing',{get:()=>t().spacing,set:v=>set('Letter spacing',{spacing:v},'spacing'),min:-.3,max:1}),slider('Line height',{get:()=>t().line,set:v=>set('Line height',{line:v},'line'),min:.5,max:3}),toggle('All capitals',{get:()=>t().caps,set:v=>set('Capitals',{caps:v})}),
  select('Shape',[['none','Straight'],['arc','Arched'],['valley','Curved down'],['circle','Circle'],['vertical','Vertical']],{get:()=>t().shape,set:v=>set('Text shape',{shape:v})}),['arc','valley'].includes(first.text.shape)&&slider('Bend',{get:()=>t().bend,set:v=>set('Bend',{bend:v},'bend'),min:5,max:100,step:1,show:v=>v,read:v=>v}),
  toggle('Outline only',{get:()=>t().outline,set:v=>set('Outline',{outline:v})}),slider('Outline width',{get:()=>t().stroke,set:v=>set('Outline width',{stroke:v},'stroke')}),color('Outline color',{get:()=>t().strokeColor,set:v=>set('Outline color',{strokeColor:v},'scolor'),saved:palette(app),presets:inks}),
  slider('Drop shadow',{get:()=>t().shadow,set:v=>set('Drop shadow',{shadow:v},'shadow')}),color('Shadow color',{get:()=>t().shadowColor,set:v=>set('Shadow color',{shadowColor:v},'shcolor'),saved:palette(app),presets:inks}),
  h('div.pair',{},button('Distress',()=>ch('Distress',x=>{x.effect={...x.effect,type:'vintage',crack:.5,wear:.4,fade:.25,grain:.35}}),{cls:'outline'})))
}
// With more than one colorway, a layer can look different in each of them.
function inColorway(app,first){
 const {state}=app;if(state.project.colorways.length<2)return null
 const cw=()=>current(state.project),o=()=>cw().over[first.id]||{},set=(k,v)=>state.edit('Colorway change',p=>{const c=current(p),x={...c.over[first.id],[k]:v};if(v===undefined)delete x[k];if(Object.keys(x).length)c.over[first.id]=x;else delete c.over[first.id]},{merge:'over'+k}),base=()=>{const l=state.layer()||first;return l.text?.color||l.color||l.tint||'#f5f5f7'}
 const pick=color('Its color here',{get:()=>o().color||base(),set:v=>set('color',v),saved:palette(app),presets:inks});follow(()=>{pick.hidden=!o().color})
 return section('Only in '+cw().name,toggle('Show this layer',{get:()=>o().visible??first.visible,set:v=>set('visible',v)}),toggle('Use another color',{get:()=>!!o().color,set:v=>set('color',v?base():undefined)}),pick,button('Same as other colorways',()=>state.edit('Colorway change',p=>{delete current(p).over[first.id]}),{cls:'link'}))
}
export function colorways(app){
 const {state}=app,p=state.project
 return section('Colorways',h('div.ways',{},p.colorways.map(c=>h('div.way',{'data-on':c.id===p.active||null},h('button',{type:'button','aria-pressed':String(c.id===p.active),onclick:()=>state.edit('Colorway',q=>{q.active=c.id},{quiet:true})},h('i',{style:{'--c':Object.values(c.colors)[0],'--d':c.colors.collar||c.colors.waistband||c.colors.brim||c.colors.handles||Object.values(c.colors)[0]}}),h('span',{},c.name)),c.id===p.active&&[tool('edit','Rename '+c.name,e=>{const row=e.currentTarget.closest('.way'),f=h('input',{type:'text',value:c.name,maxlength:'40','aria-label':'Colorway name'}),end=()=>{f.onblur=null;const v=f.value.trim();if(v&&v!==c.name)state.edit('Rename colorway',q=>{current(q).name=v});else app.panels(true)};row.replaceChildren(f);f.focus();f.select();f.onblur=end;f.onkeydown=x=>{if(x.key==='Enter')end()}}),p.colorways.length>1&&tool('trash','Delete '+c.name,()=>state.edit('Delete colorway',q=>{q.colorways=q.colorways.filter(x=>x.id!==c.id);q.active=q.colorways[0].id}))]))),
  p.layers.some(l=>l.design)&&button('Make colorways for me',()=>app.space.dialogs.makeWays(app),{name:'colors',cls:'outline wide'}),h('div.pair',{},button('New colorway',()=>{if(p.colorways.length>=limits.colorways)return;state.edit('New colorway',q=>{const c=structuredClone(current(q)),used=q.colorways.map(x=>x.colors.front),n=garmentColors.find(x=>!used.includes(x[1]))||garmentColors[0];c.id=uid();c.name=n[0];if(c.linked)for(const k in c.colors)c.colors[k]=n[1];else c.name='Colorway '+(q.colorways.length+1);q.colorways.push(c);q.active=c.id});app.open('colors')},{name:'plus',cls:'outline'}),button('Compare',()=>app.compare(),{name:'compare',cls:'outline',disabled:p.colorways.length<2})))
}
