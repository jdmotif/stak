// Every action of the drawing table has one entry here. Shortcuts, the search box and the list of shortcuts all read this list.
import {palette,history,exportArt,newBoard,start,resize} from './dialogs.js'
import * as E from './edit.js'

const mac=/Mac|iP/.test(navigator.platform)
export const keyName=k=>k.split('+').map(x=>({mod:mac?'⌘':'Ctrl',shift:'Shift',alt:'Alt',delete:'Delete',arrowup:'↑'}[x]||x.toUpperCase())).join('+')
export function commandsOf(app){
 const s=app.state,{space}=app,desk=()=>space.desk,some=()=>s.pick.length>0,open=()=>!!s.design,both={everywhere:true}
 const c=(id,name,key,run,when=open,more={})=>({id,name,keys:[key].flat().filter(Boolean),run,when,...more})
 return [
  c('select','Select and move','v',()=>space.use('select')),c('brush','Brush','b',()=>space.use('brush')),c('eraser','Eraser','e',()=>space.use('eraser')),c('text','Text','t',()=>space.use('text')),c('shape','Shape','u',()=>space.use('shape')),c('pick','Pick a color','i',()=>space.use('pick')),c('hand','Move the view','h',()=>space.use('hand')),c('zoom','Zoom','z',()=>space.use('zoom')),
  c('import','Import a picture',['mod+shift+i'],()=>app.chooseFiles('design'),open),
  c('paint','New paint layer','mod+shift+n',()=>E.insert(app,'New paint layer',[{type:'paint',name:'Paint'}])),
  c('fill','New color fill','',()=>E.insert(app,'New color fill',[{type:'fill',name:'Color fill',color:space.ink}])),
  c('undo','Undo','mod+z',()=>app.step('undo'),()=>s.past.length>0,both),c('redo','Redo',['mod+shift+z','mod+y'],()=>app.step('redo'),()=>s.future.length>0,both),c('history','History','',()=>history(app),()=>true),
  c('all','Select all','mod+a',()=>s.choose(E.kids(s.design,null).filter(l=>!l.locked&&l.visible).map(l=>l.id))),c('none','Deselect','mod+d',()=>s.choose([])),
  c('double','Duplicate','mod+j',()=>E.duplicate(app),some),c('delete','Delete',['delete','backspace'],()=>E.remove(app),some),
  c('group','Group','mod+g',()=>E.group(app),some),c('ungroup','Ungroup','mod+shift+g',()=>E.ungroup(app),()=>s.picked.some(l=>l.type==='group')),
  c('up','Bring forward',['mod+]',']'],()=>E.order(app,1),some),c('down','Send backward',['mod+[','['],()=>E.order(app,-1),some),
  c('flipx','Flip sideways','',()=>E.flip(app,'x'),some),c('flipy','Flip upside down','',()=>E.flip(app,'y'),some),c('left90','Turn left','',()=>E.turn(app,-90),some),c('right90','Turn right','',()=>E.turn(app,90),some),
  c('merge','Merge into one paint layer','mod+shift+m',()=>space.flatten(),()=>some()&&!(s.pick.length===1&&s.picked[0]?.type==='paint')),
  c('fit','Fit the artboard on the screen','shift+1',()=>desk().reset()),c('near','Zoom to the selection','shift+2',()=>desk().toward(s.pick),some),c('real','Actual pixels','shift+0',()=>desk().real()),c('in','Zoom in',['+','='],()=>desk().zoom(1.4)),c('out','Zoom out','-',()=>desk().zoom(1/1.4)),
  c('board','New artboard','',()=>newBoard(app),()=>true),c('size','Change the size of the artboard','',()=>resize(app)),
  c('front','Put the artwork on the front','',()=>space.toGarment('full-front'),()=>open()&&s.project.garment&&hasPlace(app,'full-front')),c('back','Put the artwork on the back','',()=>space.toGarment('full-back'),()=>open()&&hasPlace(app,'full-back')),
  c('design','Go to Design','mod+1',()=>space.go('design'),()=>true,both),c('split','Go to Split','mod+2',()=>space.go('split'),()=>true,both),c('mockup','Go to Mockup','mod+3',()=>space.go('mockup'),()=>true,both),c('way','Split side by side or above each other','',()=>{space.keep({way:space.upright?'rows':'columns'});space.lay();app.stage.fit()},()=>space.on==='split',both),
  c('garment','Choose a garment','',()=>space.present('garments'),()=>true,both),c('color','Garment color','',()=>space.present('colors'),()=>true,both),c('backdrop','Backdrop','',()=>space.present('backgrounds'),()=>true,both),c('light','Lighting','',()=>space.present('lighting'),()=>true,both),c('model','See it on a model','',()=>space.present('models'),()=>true,both),
  c('exportArt','Export artwork','mod+e',()=>exportArt(app),open),c('exportMockup','Export mockup pictures','',()=>app.exportMockup(),()=>true,both),c('publish','Publish to STAK','',()=>app.publish(),()=>true,both),
  c('save','Save','mod+s',()=>app.saver.save(),()=>true,both),c('download','Download the project file','',()=>app.download(),()=>true,both),c('start','Start something new','',()=>start(app),()=>true,both),c('preview','Preview','',()=>app.preview(),()=>true,both),
  c('palette','Search all actions','mod+k',()=>palette(app),()=>true,both),c('keys','Shortcuts','?',()=>app.shortcuts(),()=>true,both),c('help','Help','',()=>app.help(),()=>true,both)
 ]
}
const hasPlace=(app,id)=>!!app.placesOf().find(p=>p.id===id)
export function pressed(e){
 const k=e.key.toLowerCase(),digit=e.code?.startsWith('Digit')?e.code.slice(5):'',mod=e.ctrlKey||e.metaKey
 // With Shift, a number key gives another sign on every keyboard, so the key itself counts.
 const name=digit&&(e.shiftKey||mod)?digit:k;return [mod&&'mod',e.shiftKey&&(mod||digit||name.length>1)&&'shift',e.altKey&&'alt',name].filter(Boolean).join('+')
}
