// Every action of the drawing table has one entry here. Shortcuts, the search box and the list of shortcuts all read this list.
import {openLibrary} from './library.js'
import {tracer} from './tracer.js'
import {contourTool} from './contours.js'
import {clean} from './clean.js'
import {cutout} from './cutout.js'
import {patch} from './patch.js'
import {canPrepare,recolor} from './recolor.js'
import {retouchKinds} from './retouch.js'
import {adjustKinds,warpKinds} from '../design-core.mjs'
import * as C from './craft.js'
import {keysOf,history,compare,exportArt,newBoard,start} from './dialogs.js'
import {fxKinds} from '../design-fx.mjs'
import {addFx,copyFx,dropFx,gallery,pasteFx,surfaces} from './fxside.js'
import {colorLab} from './lab.js'
import {halftoner} from './halftone.js'
import {fontLibrary,typeSets} from './letters.js'
import {applyMask,maskTo} from './masks.js'
import {hub,palette} from './hub.js'
import {printCheck} from './check.js'
import {contrastCheck} from './contrast.js'
import {smartPrep} from './prep.js'
import {trim,trimmedPng} from './frame.js'
import {produce} from './produce.js'
import {archive,collection,exportPng,printFile,purpose} from './deliver.js'
import {separation} from './separate.js'
import {makeWays} from './ways.js'
import {createColorways} from './colorways.js'
import {addTone} from './panels.js'
import * as E from './edit.js'
import {penWindow} from './pen.js'
import {byFinger} from './touch.js'
import {arrange} from './arrange.js'
import {resize} from './resize.js'
import {colorMenu,cornersMenu,curveMenu,refineMenu,textPaths} from './handy.js'
import {blackWhite,onGarment} from './onbody.js'
import {exportPart} from './part.js'

const mac=/Mac|iP/.test(navigator.platform)
export const keyName=k=>k.split('+').map(x=>({mod:mac?'⌘':'Ctrl',shift:'Shift',alt:'Alt',delete:'Delete',arrowup:'↑'}[x]||x.toUpperCase())).join('+')
export function commandsOf(app){
 const s=app.state,{space}=app,desk=()=>space.desk,zone=kind=>()=>{space.keep({area:{...space.set.area,kind}});space.use('area')},area=()=>!!s.area,one=()=>s.pick.length===1,solids=()=>s.picked.length>1&&s.picked.every(l=>l.type==='shape'||l.type==='path'),some=()=>s.pick.length>0,open=()=>!!s.design,both={everywhere:true}
 const ready=()=>one()&&canPrepare(s.picked[0])?'':'Select one picture, text or layer first.'
 const pics=()=>one()&&['image','paint','linked','group'].includes(s.picked[0].type)
 const c=(id,name,key,run,when=open,more={})=>({id,name,keys:[key].flat().filter(Boolean),run,when,...more})
 const list=[
  c('select','Select and move','v',()=>space.use('select')),c('brush','Brush','b',()=>space.use('brush')),c('eraser','Eraser','e',()=>space.use('eraser')),c('cutout','Remove background','',()=>cutout(app),some,{off:()=>pics()?'':'Select a picture or a paint layer first.'}),c('white','Remove white','',()=>cutout(app,{way:'white'}),some,{off:()=>pics()?'':'Select a picture or a paint layer first.'}),c('blackOut','Remove black','',()=>cutout(app,{way:'black'}),some,{off:()=>pics()?'':'Select a picture or a paint layer first.'}),c('subject','Select the subject','',()=>cutout(app,{way:'subject',as:'area'}),some,{off:()=>pics()?'':'Select a picture or a paint layer first.'}),c('recolor','Recolor','',()=>recolor(app),some,{off:ready}),c('clean','Clean Artwork','',()=>clean(app),some,{label:'Clean up',off:ready}),c('patch','Sticker & Patch','',()=>patch(app),some,{label:'Sticker, patch',off:ready}),c('contour','Add Contour','',at=>contourTool(app,at),some,{label:'Contour',off:()=>s.pick.length?'':'Select a layer first.',also:'outline border stroke edge sticker'}),c('tracer','Convert to Vector','',()=>tracer(app),some,{off:()=>pics()?'':'Select a picture or a paint layer first.',also:'picture to outlines'}),c('crop','Crop','',()=>space.use('crop'),()=>open(),{off:()=>one()?'':'Select one picture first.'}),c('retouch','Retouch','j',()=>space.use('retouch')),...Object.entries(retouchKinds).map(([k,v])=>c('retouch-'+k,'Retouch: '+v.name,'',()=>{space.keep({retouch:{...space.set.retouch,kind:k}});space.use('retouch')})),c('text','Text','t',()=>space.use('text')),c('shape','Shape','u',()=>space.use('shape')),c('pick','Pick a color','i',()=>space.use('pick')),c('hand','Move the view','h',()=>space.use('hand')),c('zoom','Zoom','z',()=>space.use('zoom')),c('pen','Pen','p',()=>space.use('pen')),c('bucket','Fill an area','g',()=>space.use('bucket')),c('bend','Bend','w',()=>space.use('bend')),
  c('rectArea','Select a rectangle','m',()=>space.tool==='area'&&space.set.area.kind==='rect'?zone('ellipse')():zone('rect')()),c('lasso','Lasso','l',()=>space.tool==='area'&&space.set.area.kind==='lasso'?zone('polygon')():zone('lasso')()),c('wand','Select by color','y',zone('wand')),c('ellipseArea','Select an ellipse','',zone('ellipse')),c('polygon','Select a polygon','',zone('polygon')),c('areaBrush','Paint a selection','',zone('brush')),
  c('measure','Measure','r',()=>space.use('measure')),c('prep','Smart Print Prep','mod+alt+s',()=>smartPrep(app),open,both),c('contrast','Garment contrast','',()=>contrastCheck(app),open,both),c('check','STAK Print Check','mod+alt+p',()=>printCheck(app),()=>true,both),c('separate','Separate the inks','',()=>separation(app)),c('produce','Make print files','',()=>produce(app),()=>true,both),c('variants','Create colorways','',()=>createColorways(app),open,{also:'colorway versions dark light garment two color monochrome'}),c('ways','Garment colorways','',()=>makeWays(app),()=>true,both),c('map','Garment map','',()=>space.present('map'),()=>true,both),c('range','See all garments together','',()=>app.range(),()=>!!s.project.others,both),
  c('invertArea','Invert the selection','mod+shift+i',()=>C.selectInverse(app),()=>open()&&(area()||space.tool==='area')),c('import','Import a picture',['mod+shift+i'],()=>app.chooseFiles('design'),open,{label:'Upload artwork'}),c('replace','Replace the picture','',()=>app.chooseFiles('swap'),()=>one()&&s.picked[0].type==='image',{label:'Replace image'}),
  c('paint','New paint layer','mod+shift+n',()=>E.insert(app,'New paint layer',[{type:'paint',name:'Layer'}])),
  c('fill','New color fill','',()=>E.insert(app,'New color fill',[{type:'fill',name:'Color fill',color:space.ink}])),
  c('gradient','New gradient','',()=>E.insert(app,'New gradient',[{type:'fill',name:'Gradient',color:{kind:'linear',angle:90,stops:[[0,space.ink,1],[1,space.ink==='#007aff'?'#1d1d1f':'#007aff',1]]}}])),c('newGroup','New empty group','',()=>E.insert(app,'New group',[{type:'group',name:'Group'}])),
  c('editText','Edit text','',()=>desk().write(s.picked[0].id),()=>one()&&s.picked[0].type==='text'),c('fontPick','Change font','',()=>fontLibrary(app),()=>one()&&s.picked[0].type==='text'),c('colorPick','Change color','',at=>colorMenu(app,at,s.picked[0].type==='text'?'text':'color'),()=>one()&&['text','fill'].includes(s.picked[0].type)),c('curveText','Curve text','',at=>curveMenu(app,at),()=>one()&&s.picked[0].type==='text',{off:()=>s.picked[0]?.text?.along||s.picked[0]?.text?.box||s.picked[0]?.text?.fit?'This text already follows a path or a box.':''}),
  c('addShadow','Add shadow','',()=>addFx(app,'shadow'),some),c('fillPick','Fill color','',at=>colorMenu(app,at,'fill'),()=>one()&&['shape','path'].includes(s.picked[0].type)),c('strokePick','Stroke color','',at=>colorMenu(app,at,'stroke'),()=>one()&&['shape','path'].includes(s.picked[0].type)),c('corners','Rounded corners','',at=>cornersMenu(app,at),()=>one()&&s.picked[0].type==='shape'),
  c('points','Edit points','',()=>{if(s.picked[0].type==='shape')C.toPath(app);space.use('pen')},()=>one()&&['shape','path'].includes(s.picked[0].type)),c('openGroup','Edit group','',()=>{const g=s.picked[0],[k]=E.kids(s.design,g.id).slice(-1);E.edit(app,'Group',d=>{d.layers.find(l=>l.id===g.id).closed=false},{quiet:true});if(k)s.choose([k.id]);app.tell('Click a layer in the list, or hold Ctrl and click it on the artboard.')},()=>one()&&s.picked[0].type==='group'),
  c('align','Align and space','',at=>arrange(app,at),some),c('spreadOut','Space evenly','',at=>arrange(app,at),()=>s.pick.length>1,{off:()=>s.pick.length>2?'':'Select three or more layers to space them evenly.'}),c('exportPart','Export selection','',()=>exportPart(app),some),
  c('toMask','Create mask from the selection','',()=>C.addMask(app),area,{label:'Create mask',off:()=>one()?s.picked[0].mask?'This layer already has a mask.':'':'Select the one layer that should get the mask.'}),c('cutPart','Cut to a new layer','',()=>C.liftLayer(app,true),area,{label:'Cut to layer',off:()=>one()?'':'Select one layer to cut from.'}),c('copyPart','Copy to a new layer','',()=>C.liftLayer(app),area,{label:'Copy to layer'}),c('clearPart','Delete the selected part','',()=>C.clear(app),area,{label:'Delete',off:()=>some()?'':'Select the layer to delete from.'}),c('fillPart','Fill the selection','',()=>C.fill(app),area,{label:'Fill'}),c('refine','Refine the selection','',at=>refineMenu(app,at),area,{label:'Refine'}),
  c('emptyArea','Select the clear parts of the layer','',()=>C.selectLayers(app,true),some),c('pasteIn','Paste','',()=>app.pasteHeld(),open,{off:()=>app.cut||app.lifted?'':'Copy a layer first. Pictures from other programs come in with Ctrl+V.'}),
  c('reMask','Edit mask','',()=>s.set({mask:s.picked[0].id}),()=>one()&&!!s.picked[0].mask),c('invertMask','Invert mask','',()=>C.changeMask(app,'Invert mask',m=>{m.show=!m.show}),()=>one()&&!!s.picked[0].mask),c('maskFlag','Turn the mask on or off','',()=>C.changeMask(app,'Mask on or off',m=>{m.on=!m.on}),()=>one()&&!!s.picked[0].mask),c('applyMask','Apply mask','',()=>applyMask(app),()=>one()&&!!s.picked[0].mask),c('maskShow','Show everything the mask hides','',()=>maskTo(app,false),()=>one()&&!!s.picked[0].mask),c('maskHide','Hide everything with the mask','',()=>maskTo(app,true),()=>one()&&!!s.picked[0].mask),
  c('top','Bring to front','',()=>E.toEnd(app,1),some),c('bottom','Send to back','',()=>E.toEnd(app,-1),some),
  c('grid','Show or hide the grid','',()=>space.show2('grid')),c('rulers','Show or hide the rulers','',()=>space.show2('rulers')),c('focus','Focus mode','shift+f',()=>space.zen(),()=>space.drawing),c('stylus','Pen and fingers','',()=>penWindow(app)),c('panels','Hide or show the panels','\\',()=>space.keep({panels:!space.set.panels})),c('railSize','Change the size of the toolbar','',()=>{const w=space.set.rail||76;space.keep({rail:w<60?76:w<120?148:46})},()=>true,{also:'icons names list toolbar width narrow wide'}),c('floater','Show or hide the bar near the artwork','',()=>space.keep({float:space.set.float===false})),c('layout','Restore the default layout','',()=>space.plain(),()=>true,both),c('level','Essentials or Advanced tools','',()=>space.keep({level:space.set.level==='easy'?'full':'easy'}),()=>true,both),
  c('undo','Undo','mod+z',()=>app.step('undo'),()=>s.past.length>0,both),c('redo','Redo',['mod+shift+z','mod+y'],()=>app.step('redo'),()=>s.future.length>0,both),c('history','History','',()=>history(app),()=>true),
  c('allPixels','Select the whole artboard','mod+a',()=>C.selectAll(app),()=>open()&&(space.tool==='area'||area())),c('noArea','Deselect','mod+d',()=>C.selectNone(app),area),c('all','Select all layers','mod+a',()=>s.choose(E.kids(s.design,null).filter(l=>!l.locked&&l.visible).map(l=>l.id))),c('none','Choose no layer','mod+d',()=>s.choose([])),
  c('lift','Copy the selection to a layer','mod+j',()=>C.liftLayer(app),area),c('liftCut','Cut the selection to a layer','alt+j',()=>C.liftLayer(app,true),()=>area()&&one()),c('clear','Clear the selected part',['delete','backspace'],()=>C.clear(app),()=>area()&&some()),c('pourArea','Fill with the color','alt+backspace',()=>C.fill(app),()=>open()&&(area()||one())),
  c('fromLayer','Select what the layer paints','',()=>C.selectLayers(app),some),
  c('double','Duplicate','mod+j',()=>E.duplicate(app),some),c('delete','Delete',['delete','backspace'],()=>{const n=s.pick.length,name=s.picked[0]?.name;E.remove(app);if(n&&(byFinger()||matchMedia('(pointer:coarse)').matches))app.tell(n>1?n+' layers deleted':'“'+name+'” deleted',false,{action:'Undo',run:()=>space.find('undo').run()})},some),
  c('group','Group','mod+g',()=>E.group(app),some),c('ungroup','Ungroup','mod+shift+g',()=>E.ungroup(app),()=>s.picked.some(l=>l.type==='group')),
  c('up','Bring forward',['mod+]',']'],()=>E.order(app,1),some),c('down','Send backward',['mod+[','['],()=>E.order(app,-1),some),
  c('flipx','Flip sideways','',()=>E.flip(app,'x'),some),c('flipy','Flip upside down','',()=>E.flip(app,'y'),some),c('left90','Turn left','',()=>E.turn(app,-90),some),c('right90','Turn right','',()=>E.turn(app,90),some),
  c('again','Repeat the last move','alt+r',()=>E.again(app),()=>some()&&!!app.did),c('copyAgain','Copy and repeat the last move','alt+shift+r',()=>E.again(app,true),()=>some()&&!!app.did),
  c('mask','Add mask','',()=>space.newMask(),()=>one()&&!s.picked[0].mask,{label:'Create mask',why:'Select one layer without a mask.'}),c('maskOff','Delete mask','',()=>C.dropMask(app),()=>one()&&!!s.picked[0].mask),c('clip','Clip to the layer below','alt+g',()=>C.clipTo(app,!s.picked.every(l=>l.clip)),some,{label:'Clipping mask',off:()=>E.lowest(app)?'There is no layer below to clip to.':''}),
  c('unite','Join shapes','',()=>C.combine(app,'unite'),solids),c('subtract','Cut out with shapes','',()=>C.combine(app,'subtract'),solids),c('intersect','Keep the overlap of shapes','',()=>C.combine(app,'intersect'),solids),c('exclude','Remove the overlap of shapes','',()=>C.combine(app,'exclude'),solids),
  c('textPath','Convert Text to Paths','',()=>textPaths(app),()=>s.picked.some(l=>l.type==='text'),{label:'Convert to Shape',also:'outline'}),c('toPath','Turn shape into a path','',()=>C.toPath(app),()=>s.picked.some(l=>l.type==='shape')),c('along','Text on path','',()=>C.textOnPath(app),()=>s.pick.length===2&&s.picked.some(l=>l.type==='text')),
  c('reusable','Make reusable','',()=>C.toReusable(app),some),c('detach','Detach reusable artwork','',()=>C.unlink(app),()=>one()&&s.picked[0].type==='linked'),
  ...Object.entries(warpKinds).map(([k,n])=>c('bend-'+k,'Bend: '+n,'',()=>{C.setWarp(app,{kind:k,points:undefined});if(['corners','mesh'].includes(k))space.use('bend')},()=>s.picked.some(C.canBend))),
  c('adjust','Add adjustment','',()=>addTone(app)),...Object.entries(adjustKinds).map(([k,v])=>c('adjust-'+k,'Adjust: '+v.name,'',()=>C.adjustLayer(app,k,{},v.name))),
  c('halftoner','Halftone','',()=>halftoner(app),()=>!ready(),{off:ready}),c('distress','Distress artwork','',()=>gallery(app,'vintage'),()=>!ready(),{off:ready}),c('typeLibrary','Browse fonts','',()=>fontLibrary(app)),c('typeSets','Lettering to start from','',()=>typeSets(app)),c('effects','Add effect','alt+f',()=>gallery(app)),...Object.entries(fxKinds).map(([k,v])=>c('fx-'+k,'Effect: '+v.name,'',()=>addFx(app,k),some)),c('looks','Ready-made looks','',()=>gallery(app,'looks'),some),c('copyFx','Copy effects','',()=>copyFx(app),()=>!!s.picked[0]?.fx),c('pasteFx','Paste effects','',()=>pasteFx(app),()=>some()&&!!app.fxHeld),c('dropFx','Remove effects','',()=>dropFx(app),()=>s.picked.some(l=>l.fx)),c('surface','New pattern or texture layer','',()=>surfaces(app)),
  c('lab','Color Lab','alt+c',()=>colorLab(app)),
  c('solo','Show only these layers','alt+i',()=>space.isolate(),()=>some()||!!s.ui.solo),c('flat','Flat copy','',()=>space.flatten(true),some),
  c('compare','Before and after','',()=>compare(app),()=>s.past.length>0),c('ownKeys','Change shortcuts','',()=>keysOf(app),()=>true,both),
  c('merge','Merge into one paint layer','mod+shift+m',()=>space.flatten(),()=>some()&&!(s.pick.length===1&&s.picked[0]?.type==='paint')),
  c('fit','Fit the artboard on the screen','shift+1',()=>desk().reset()),c('near','Zoom to the selection','shift+2',()=>desk().toward(s.pick),some),c('real','Actual pixels','shift+0',()=>desk().real()),c('in','Zoom in',['+','='],()=>desk().zoom(1.4)),c('out','Zoom out','-',()=>desk().zoom(1/1.4)),
  c('board','New artboard','',()=>newBoard(app),()=>true),c('trim','Trim transparent pixels','',()=>trim(app),open),c('size','Size and resolution','',()=>resize(app)),
  c('onGarment','Preview on garment','',()=>onGarment(app),open,both),c('blackWhite','Compare on black and on white','',()=>blackWhite(app),()=>!!s.project.layers.length,both),c('front','Put the artwork on the front','',()=>space.toGarment('full-front'),()=>open()&&s.project.garment&&hasPlace(app,'full-front')),c('back','Put the artwork on the back','',()=>space.toGarment('full-back'),()=>open()&&hasPlace(app,'full-back')),
  c('design','Go to Design','mod+1',()=>space.go('design'),()=>true,both),c('split','Go to Split','mod+2',()=>space.go('split'),()=>true,both),c('mockup','Go to Mockup','mod+3',()=>space.go('mockup'),()=>true,both),c('way','Split side by side or above each other','',()=>{space.keep({way:space.upright?'rows':'columns'});space.lay();app.stage.fit()},()=>space.on==='split',both),
  c('garment','Choose a garment','',()=>space.present('garments'),()=>true,both),c('color','Garment color','',()=>space.present('colors'),()=>true,both),c('backdrop','Backdrop','',()=>space.present('backgrounds'),()=>true,both),c('light','Lighting','',()=>space.present('lighting'),()=>true,both),c('model','See it on a model','',()=>space.present('models'),()=>true,both),
  c('export','Export','mod+e',()=>purpose(app),()=>true,both),c('dtf','Prepare for DTF','',()=>printFile(app,'dtf'),open,both),c('exportPng','Export transparent PNG','',()=>exportPng(app),open,both),c('trimmedPng','Export trimmed PNG','',()=>trimmedPng(app),open,both),c('delivery','Client package','',()=>produce(app,{client:true}),open,both),c('sheet','Collection presentation','',()=>collection(app),()=>true,both),c('archive','Project archive','',()=>archive(app),open,both),c('exportArt','Custom artwork export','',()=>exportArt(app),open),c('exportMockup','Export mockup pictures','',()=>app.exportMockup(),()=>true,both),c('library','Designs to start from','',()=>openLibrary(app),()=>true,both),c('review','Send for review','',()=>app.review(),()=>true,both),c('publish','Publish to STAK','',()=>app.publish(),()=>true,both),
  c('save','Save','mod+s',()=>app.saver.save(),()=>true,both),c('saveAs','Save a copy as a file','mod+shift+s',()=>app.download(),()=>true,both),c('versions','Earlier versions','',()=>app.versions(),()=>true,both),c('saveNew','Save as a new project','',()=>app.saveAs(),()=>true,both),c('openFile','Open a project file','',()=>app.openFile(),()=>true,both),c('download','Download the project file','',()=>app.download(),()=>true,both),c('start','Start something new','',()=>start(app),()=>true,both),c('preview','Preview','',()=>app.preview(),()=>true,both),
  c('palette','Search all actions','mod+k',()=>palette(app),()=>true,both),c('hub','Quick Actions','q',()=>hub(app),()=>true,both),c('guide','First steps: a short tour','',()=>space.guide.start(),()=>true,both),c('keys','Shortcuts','?',()=>app.shortcuts(),()=>true,both),c('help','Help','',()=>app.help(),()=>true,both)
 ]
 for(const x of list){x.first=x.keys;x.why||=need[x.id]||''};rekey(list,space.set.keys);return list
}
const need={ungroup:'Select a group first.',group:'Select layers first.',merge:'This is already one paint layer.',contour:'Select a layer first.',effects:'Select a layer first.',tracer:'Select a picture first.',cutout:'Select a picture first.',textPath:'Select a text first.'}
// Shortcuts of the designer's own take the place of the first ones.
export function rekey(list,keys={}){for(const c of list)c.keys=Array.isArray(keys[c.id])?keys[c.id]:c.first}
const hasPlace=(app,id)=>!!app.placesOf().find(p=>p.id===id)
export function pressed(e){
 let k=e.key.toLowerCase();if(e.altKey&&!/^[a-z]$/.test(k)&&e.code?.startsWith('Key'))k=e.code.slice(3).toLowerCase();const digit=e.code?.startsWith('Digit')?e.code.slice(5):'',mod=e.ctrlKey||e.metaKey
 // With Shift, a number key gives another sign on every keyboard, so the key itself counts.
 const name=digit&&(e.shiftKey||mod)?digit:k;return [mod&&'mod',e.shiftKey&&(mod||digit||name.length>1||/[a-z]/.test(name)&&(mod||e.altKey))&&'shift',e.altKey&&'alt',name].filter(Boolean).join('+')
}
