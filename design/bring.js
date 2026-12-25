// Opening files of other programs. Before anything is added, the designer sees how close it came and what is different.
import {limits,uid} from '../mockup-core.mjs'
import {cleanDesignLayer,designLimits,sizeProblem} from '../design-core.mjs'
import {canvasOf} from '../mockup/noise.js'
import {readArt} from '../mockup/art.js'
import {originals} from '../mockup/storage.js'
import {textSize} from '../mockup/type.js'
import {button,dialog,h,icon,note,select,slider} from '../mockup/ui.js'
import {record} from './craft.js'
import * as E from './edit.js'
import {fontsOf} from './painter.js'
import {fromPsd} from './psd.js'
import {fromSVG} from './svg-in.js'
import {Surface} from './surface.js'
import {move} from './matrix.js'

const formats=()=>import('/design-formats.js'),pdfKit=()=>import('/design-pdf.js')
const base=f=>(f.name||'Artwork').replace(/\.\w+$/,'').slice(0,60),blobOf=c=>new Promise((ok,no)=>c.toBlob(b=>b?ok(b):no(Error('could not be read.')),'image/png'))
// What a file is, from its first bytes. A name can say anything.
export async function foreign(file){
 const b=new Uint8Array(await file.slice(0,1024).arrayBuffer()),t=String.fromCharCode(...b),name=file.name||''
 if(t.startsWith('8BPS'))return 'psd';if(/^(II[*+]\0|MM\0[*+])/.test(t))return 'tiff'
 if(t.includes('%PDF-')){if(/\.ai$/i.test(name))throw Error('is an Illustrator file, which the studio can’t read. Save it as SVG or PDF there first.');return 'pdf'}
 if(/\.(ai|eps)$/i.test(name)||t.startsWith('%!PS'))throw Error('is a kind of file the studio can’t read. Save it as SVG or PDF in the other program first.')
 return b[0]===0x50&&b[1]===0x4b&&/\.(stak|stakmockup)$/i.test(name)?'stak':''
}
export const noteList=notes=>h('ul.findings.short',{},notes.map(n=>h('li',{'data-level':n.level},icon({good:'check',info:'info'}[n.level]||'warn'),h('div',{},h('b',{},n.title),h('p',{},n.text)))))
const busy=text=>{const b=document.getElementById('busy');b.hidden=!text;if(text)b.textContent=text}
// Pictures that came with the layers get a place in the project.
async function settle(app,made){
 const box={art:{}},layers=[]
 for(const l of made.layers){
  const {canvas,fit,...x}=l;if(canvas){const blob=await blobOf(canvas),id=await app.pictures.keep(blob);box.art[id]={name:l.name,type:'image/png',w:canvas.width,h:canvas.height,size:blob.size,alpha:true};x.art=id;app.pictures.info={...app.pictures.info,[id]:box.art[id]}}
  if(x.mask?.canvas){const {canvas:c,...m}=x.mask;m.art=record(app,box,Surface.from(c),'Mask');x.mask=m}
  if(fit){await fontsOf([{layers:[x]}]);const s=textSize(x.text);x.text.size=Math.min(8000,Math.max(4,x.text.size*(x.text.value.includes('\n')?1:Math.min(1.6,Math.max(.4,fit.w/(s.w||1))))))}
  layers.push(x)
 }return {layers,art:box.art}
}
const discard=(app,art)=>{for(const id of Object.keys(art)){app.pictures.blobs.delete(id);app.sources.images.delete(id);app.sources.surfaces.map?.delete?.(id)}}
function add(app,{name,w,h:t,ppi,layers,art}){
 const place=!app.state.project.designs?.length||!app.state.project.layers.length?app.placesOf()[0].id:'';const d=E.newDesign(app,{name,w,h:t,ppi,place,layers},{art});if(!d)return null
 if(app.space.on==='mockup')app.space.go('design');app.space.desk.reset();return d
}
const keepOriginal=(app,file)=>file.size<400e6&&originals.keep(app.state.project.id,file).catch(()=>{})
const room=(app,n)=>{if(Object.keys(app.state.project.art).length+n>limits.arts)throw Error('has '+n+' pictures, and this project has no room for that many. Open it in a new project.')}
const sizeOk=(w,t)=>{const p=sizeProblem(w,t);if(p)throw Error('is '+w+' × '+t+' pixels. '+p)}
const pick=(d,resolve)=>v=>()=>{resolve(v);d().close()}
// ----- PSD
async function bringPsd(app,file){
 if(file.size>500e6)throw Error('is over 500 MB. Save a smaller copy.');const {readPsd}=await formats(),bytes=await file.arrayBuffer(),v=new DataView(bytes);sizeOk(v.getUint32(18),v.getUint32(14))
 let psd,broken='';try{psd=readPsd(bytes,{skipThumbnail:true,skipLinkedFilesData:true,totalMemoryLimit:2.5e9})}catch(e){console.warn(e);broken=/color mode/i.test(e.message)?'Its color mode can’t be read. Save it as RGB in the other program.':'The layers of this file can’t be read, so it opens as one picture.';try{psd=readPsd(bytes,{skipThumbnail:true,skipLinkedFilesData:true,skipLayerImageData:true});psd.children=[]}catch{throw Error('could not be read. It may be damaged, or use something the studio does not know.')}}
 const whole=psd.canvas,flat={...fromPsd({...psd,children:[]}),layers:whole?[{id:uid(),type:'image',name:base(file),canvas:whole,m:move(psd.width/2,psd.height/2),visible:true,opacity:1,blend:'normal',parent:null}]:[]};let text='look',made,ready=null
 if(!whole&&!psd.children?.length)throw Error(broken||'has no picture in it.')
 const only=!psd.children?.length,box=h('div.beforeAfter'),info=h('p.note',{role:'status'}),list=h('div'),line=h('input',{type:'range',min:'0',max:'100',value:'50','aria-label':'Original and studio'}),go=button('Open with layers',()=>answer('layers')(),{cls:'primary',disabled:true}),one=button('Open as one picture',()=>answer('flat')(),{cls:only?'primary':'outline',disabled:!whole});line.oninput=()=>box.style.setProperty('--at',line.value+'%')
 const words=select('Text',[['look','Keep how it looks'],['edit','Make it editable']],{get:()=>text,set:x=>{text=x;build()}});let answer,turn=0,d
 const build=async()=>{
  const mine=++turn;go.disabled=true;info.textContent='Reading the layers';await new Promise(r=>setTimeout(r));if(ready)discard(app,ready.art);ready=null;made=fromPsd(psd,{text});words.hidden=!made.words
  if(made.layers.length>designLimits.layers){info.textContent='This file has '+made.layers.length+' layers. An artboard holds up to '+designLimits.layers+', so it can only be opened as one picture.';return}
  room(app,made.layers.length);const got=await settle(app,made);if(mine!==turn)return discard(app,got.art);ready=got
  // The same drawing code that shows the artboard draws it here, next to the finished picture inside the file.
  const probe={id:'probe',w:made.w,h:made.h,ppi:made.ppi,background:null,layers:got.layers.map(l=>cleanDesignLayer(l,got.art)).filter(Boolean)};await Promise.all([app.sources.all([probe]),fontsOf([probe])]);if(mine!==turn)return
  const k=Math.min(1,900/made.w,900/made.h),ours=app.painter.picture(probe,Math.max(made.w,made.h)*k),notes=[...made.notes]
  if(whole){const c=canvasOf(ours.width,ours.height),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(whole,0,0,c.width,c.height);const same=likeness(ours,c);box.replaceChildren(ours,c,line,h('b',{},'Original'),h('b',{},'Studio'));info.textContent=same>.995?'It looks the same as the original.':'It looks '+Math.floor(same*100)+'% like the original. Pull the line to compare.';if(same<.93)notes.unshift({level:'fair',title:'It does not look like the original',text:'If the looks matter more than separate layers, open it as one picture.'})}
  else{box.replaceChildren(ours);info.textContent='This file holds no finished picture to compare with.'}
  list.replaceChildren(notes.length?noteList(notes):note('Everything in this file could be read.'));go.disabled=false
 }
 busy('');const choiceMade=await new Promise(resolve=>{answer=pick(()=>d,resolve);d=dialog('Open “'+base(file)+'”',h('div.bring',{},h('div',{},box,info),h('div',{},note(psd.width+' × '+psd.height+' pixels. The file on your computer stays as it is, and a copy is kept with this project in this browser.'),words,list)),{cls:'wide',onclose:()=>resolve(''),actions:[button('Cancel',()=>d.close(),{cls:'outline'}),one,!only&&go].filter(Boolean)})
  words.hidden=true;if(only){box.replaceChildren(whole);list.replaceChildren(noteList([{level:broken?'fair':'info',title:'One picture',text:broken||'This file has no separate layers.'}]))}else build().catch(e=>{info.textContent='This file '+e.message})})
 turn++;if(!choiceMade){if(ready)discard(app,ready.art);return}
 if(choiceMade==='flat'){if(ready)discard(app,ready.art);room(app,1);ready=await settle(app,flat);made=flat}
 if(add(app,{...made,...ready,name:base(file)})){keepOriginal(app,file);app.tell('Opened as an artboard of '+made.w+' × '+made.h+' pixels.')}
}
// How alike two pictures are, from 0 to 1. Where nothing is drawn in both, nothing is counted.
export function likeness(a,b){
 const w=Math.min(300,a.width),t=Math.max(1,Math.round(a.height*w/a.width)),read=c=>{const s=canvasOf(w,t),x=s.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';x.drawImage(c,0,0,w,t);return x.getImageData(0,0,w,t).data},p=read(a),q=read(b);let n=0,off=0
 for(let i=0;i<p.length;i+=4){const u=p[i+3]/255,v=q[i+3]/255;if(!u&&!v)continue;n++;let d=Math.abs(u-v);for(let k=0;k<3;k++)d=Math.max(d,Math.abs(p[i+k]*u-q[i+k]*v)/255);off+=Math.max(0,d-.02)}return n?1-off/n:1
}
// ----- TIFF
async function bringTiff(app,file,{point,board}={}){
 if(file.size>500e6)throw Error('is over 500 MB. Save a smaller copy.');const {UTIF}=await formats(),bytes=await file.arrayBuffer();let pages;try{pages=UTIF.decode(bytes).filter(p=>p.t256?.[0]&&p.t257?.[0])}catch{pages=[]}if(!pages.length)throw Error('could not be read. It may be damaged.')
 const p=pages[0],w=p.t256[0],t=p.t257[0];sizeOk(w,t);let data;try{UTIF.decodeImage(bytes,p);data=UTIF.toRGBA8(p)}catch(e){console.warn(e);throw Error('uses a kind of TIFF the studio can’t read. Save it as PNG in the other program.')}if(data?.length!==w*t*4)throw Error('uses a kind of TIFF the studio can’t read. Save it as PNG in the other program.')
 const c=canvasOf(w,t);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(data.buffer,data.byteOffset,data.length),w,t),0,0);const per=p.t282?.[0],unit=p.t296?.[0]??2,ppi=Math.round(per>=1&&unit>1?Math.min(1200,Math.max(30,unit===3?per*2.54:per)):300),more=[pages.length>1&&'Only the first of its '+pages.length+' pictures was opened.',p.t262?.[0]===5&&'It is a CMYK file, so its colors were turned into RGB and can look different.',(p.t258?.[0]||8)>8&&'It has more than 8 bits per color. The studio works with 8.'].filter(Boolean)
 room(app,1);const made=await settle(app,{layers:[{id:uid(),type:'image',name:base(file),canvas:c,m:move(w/2,t/2)}]});busy('')
 // On an artboard it becomes a layer, like any other picture.
 if(!board&&app.state.design){const id=made.layers[0].art,info=made.art[id];app.pictures.info={...app.pictures.info,[id]:info};await app.sources.load(id);E.addImage(app,id,info,point);keepOriginal(app,file);if(more.length)app.tell(more.join(' '),false,{time:9000});return}
 if(add(app,{...made,name:base(file),w,h:t,ppi})){keepOriginal(app,file);app.tell(['Opened at '+w+' × '+t+' pixels, '+ppi+' PPI.',...more].join(' '),false,{time:more.length?9000:5200})}
}
// ----- PDF
async function bringPdf(app,file){
 if(file.size>300e6)throw Error('is over 300 MB. Save a smaller copy.');const {getDocument}=await pdfKit();let doc;const task=getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false,enableXfa:false,stopAtErrors:false,maxImageSize:120e6})
 try{doc=await task.promise}catch(e){task.destroy();throw Error(/password/i.test(e.name+e.message)?'is locked with a password. Save a copy without one.':'could not be read. It may be damaged.')}
 const o={page:1,ppi:300,ground:'clear'},view=h('canvas'),info=h('p.note',{role:'status'}),go=button('Open this page',()=>run(),{cls:'primary'});let d,turn=0,size=null
 const paint=async(page,c,k)=>{const viewport=page.getViewport({scale:k});c.width=Math.max(1,Math.round(viewport.width));c.height=Math.max(1,Math.round(viewport.height));await page.render({canvas:c,canvasContext:c.getContext('2d'),viewport,background:o.ground==='white'?'#ffffff':'rgba(0,0,0,0)',annotationMode:0}).promise}
 const show=async()=>{const mine=++turn,page=await doc.getPage(o.page),v=page.getViewport({scale:1});size={w:v.width,h:v.height};const c=canvasOf(1);await paint(page,c,Math.min(620/v.width,620/v.height));if(mine!==turn)return;view.width=c.width;view.height=c.height;view.getContext('2d').drawImage(c,0,0);mark()}
 const mark=()=>{const w=Math.round(size.w/72*o.ppi),t=Math.round(size.h/72*o.ppi),bad=sizeProblem(w,t);go.disabled=!!bad;info.textContent=(size.w/72*2.54).toFixed(1)+' × '+(size.h/72*2.54).toFixed(1)+' cm, '+w+' × '+t+' pixels. '+bad}
 const run=async()=>{go.disabled=true;info.textContent='Drawing the page';try{const c=canvasOf(1);await paint(await doc.getPage(o.page),c,o.ppi/72);room(app,1);const made=await settle(app,{layers:[{id:uid(),type:'image',name:base(file),canvas:c,m:move(c.width/2,c.height/2)}]});if(add(app,{...made,name:base(file),w:c.width,h:c.height,ppi:o.ppi})){keepOriginal(app,file);app.tell('The page is a picture on its own artboard now.')}d.close()}catch(e){console.warn(e);info.textContent='This page could not be drawn.';go.disabled=false}}
 busy('');d=dialog('Open “'+base(file)+'”',h('div.bring',{},h('div',{},h('div.sheet',{},view),info),h('div',{},doc.numPages>1&&slider('Page',{get:()=>o.page,set:v=>{o.page=Math.round(v);show()},min:1,max:doc.numPages,step:1,show:v=>v,read:v=>v,unit:' of '+doc.numPages}),select('Sharpness',[[150,'150 PPI'],[300,'300 PPI'],[600,'600 PPI']],{get:()=>o.ppi,set:v=>{o.ppi=+v;mark()}}),select('Paper',[['clear','See-through'],['white','White']],{get:()=>o.ground,set:v=>{o.ground=v;show()}}),note('A PDF page opens as one picture. Its lines and letters can’t be edited afterwards. To keep editable outlines, save the artwork as SVG in the other program.'),note('The file on your computer stays as it is.'))),{cls:'wide',onclose:()=>{turn++;task.destroy()},actions:[button('Cancel',()=>d.close(),{cls:'outline'}),go]});await show().catch(e=>{console.warn(e);info.textContent='This page could not be drawn.';go.disabled=true})
}
// ----- SVG: as one picture, or as outlines.
async function bringSvg(app,file,{point,board}={}){
 const s=app.state,into=!board&&s.design,made=await fromSVG(file,into&&{w:s.design.w,h:s.design.h}),lost=(await readArt(file)).lost;let d
 if(!into)sizeOk(made.w,made.h);const picture=async()=>{const {info,blob}=await readArt(file),id=await app.pictures.keep(blob);app.pictures.info={...app.pictures.info,[id]:info};await app.sources.load(id);if(into)E.addImage(app,id,info,point);else add(app,{name:base(file),w:info.w,h:info.h,ppi:made.ppi,layers:[{id:uid(),type:'image',art:id,name:base(file),m:move(info.w/2,info.h/2)}],art:{[id]:info}})}
 busy('');if(!made.layers.length)return picture()
 const got=await settle(app,made);const view=async c=>{const probe={w:s.design&&into?s.design.w:made.w,h:s.design&&into?s.design.h:made.h,background:null,layers:got.layers.map(l=>cleanDesignLayer(l,got.art)).filter(Boolean)};await Promise.all([app.sources.all([probe]),fontsOf([probe])]);c.replaceChildren(app.painter.picture(probe,620))},shape=into?s.design:made,small=Math.min(1,620/Math.max(shape.w,shape.h)),box=h('div.sheet',{},canvasOf(Math.max(1,Math.round(shape.w*small)),Math.max(1,Math.round(shape.h*small)))) // An empty sheet of the same size keeps every button in its place while the picture is made.

 const how=await new Promise(resolve=>{const a=pick(()=>d,resolve);d=dialog('Open “'+base(file)+'”',h('div.bring',{},box,h('div',{},h('p.lead',{},made.layers.length===1?'One layer you can edit':made.layers.length+' layers you can edit'),made.notes.length?noteList(made.notes):made.layers.every(l=>l.type==='image')?note('This file holds a picture and no outlines.'):note('Every part of this drawing could be read as outlines.'),note('As one picture, it looks exactly like the file'+(lost?.image||lost?.link?', apart from the parts that are left out for safety':'')+', but its outlines can’t be edited.'))),{cls:'wide',onclose:()=>resolve(''),actions:[button('Cancel',()=>d.close(),{cls:'outline'}),button('One picture',a('picture'),{cls:'outline'}),button('Editable shapes',a('layers'),{cls:'primary'})]});view(box)})
 if(how!=='layers')discard(app,got.art);if(how==='picture')return picture();if(how!=='layers')return
 room(app,Object.keys(got.art).length);made.layers=got.layers;if(!into)return add(app,{...made,name:base(file),art:got.art})
 const g=made.layers.filter(l=>!l.parent).length>1&&{id:uid(),type:'group',name:base(file),parent:undefined};if(g)for(const l of made.layers)l.parent||=g.id;if(point){const by=move(point.x-s.design.w/2,point.y-s.design.h/2);for(const l of made.layers)E.shift(l,by)}
 s.edit('Import '+file.name,p=>{Object.assign(p.art,got.art)});const added=E.insert(app,'Import '+file.name,[...(g?[g]:[]),...made.layers]);if(added.length)s.past.pop();app.space.use('select')
}
// Takes the files that need a window of their own, one after the other, and gives back the rest.
export async function bring(app,files,options={}){
 const rest=[],bad=[]
 for(const f of files){try{
  const kind=await foreign(f),svg=!kind&&options.svg!==false&&(f.type==='image/svg+xml'||/\.svg$/i.test(f.name||''));if(!kind&&!svg){rest.push(f);continue}
  busy('Reading '+f.name);if(kind==='stak')await app.openPack(f);else await ({psd:bringPsd,tiff:bringTiff,pdf:bringPdf}[kind]||bringSvg)(app,f,options)
 }catch(e){console.warn(e);bad.push('“'+f.name+'” '+(e.message||'could not be read.'))}finally{busy('')}}
 if(bad.length)app.tell(bad.join(' '),true,{time:9000});return rest
}
