// The rules of a mockup project: its shape, limits and checks. The server and the editor both use this file.
// A project never holds pictures. It names them by id, and the files are kept separately.
import {cleanDesigns,isModern,renameArt} from './design-core.mjs'
import {cleanPrint} from './print-core.mjs'
// Version 2 can hold artboards. A project without any is still written as version 1, so nothing changes for older mockups.
export const VERSION=3
export const limits={
 projects:100,layers:60,others:11,inks:16,colorways:24,arts:400,paintBytes:90_000_000,artBytes:25_000_000,artPixels:64_000_000,artSide:12_000,ownerBytes:1_000_000_000,projectBytes:2_000_000,
 name:80,text:400
}
export const effects=['standard','screen','dtf','dtg','embroidery','puff','vintage','reflective','metallic','chenille','patch','flock','applique','wornstitch']
const newEffects=effects.slice(9)
export const blends=['normal','multiply','screen','overlay','darken','lighten']
export const fabrics=['cotton','heavy','terry','fleece','polyester','mesh','nylon','rib','denim','twill','canvas','shell']
export const finishes=['standard','dyed','vintage','acid','stone','faded','distressed','heather','washed','worn']
export const layerTypes=['art','text','shape','fill','texture','design']
export const shapes=['rect','round','ellipse','triangle','star','burst','line','ring','bolt','sigil']
export const textures=['halftone','grain','stripes','checker','grid','scratches']
// People from the Models panel who can stand in the studio in 3D.
export const persons=['inked'],bodyPoses=['pocket','relaxed','open']
export const backgrounds=['transparent','solid','linear','radial','studio','concrete','industrial','street','cathedral','forest','desert','image']
export const modes=['single','pair']
// A panel is one piece of fabric that can be printed on. Its size in centimeters comes from the garment's model. The first panel is where a
// design starts. `own` names parts that keep their own color when the whole product is recolored, such as the thread on jeans.
export const garmentParts={
 tee:{panels:['front','back','sleeveL','sleeveR'],parts:['front','back','sleeveL','sleeveR','collar']},
 cap:{panels:['front','sideL','sideR','back','brim'],parts:['front','sideL','sideR','back','brim','underbrim','button','strap','band','stitch'],fabric:'twill'},
 dadcap:{panels:['front','sideL','sideR','back','brim'],parts:['front','sideL','sideR','back','brim','underbrim','button','strap','band','stitch'],fabric:'twill',finish:'washed',start:['#1d1e20','Washed Black']},
 tote:{panels:['front','back'],parts:['front','back','handles','stitch'],fabric:'canvas',start:['#e9dfc9','Natural']},
 jeans:{panels:['frontL','frontR','backL','backR','pocketL','pocketR'],parts:['frontL','frontR','backL','backR','pocketL','pocketR','waistband','stitch','metal'],fabric:'denim',finish:'worn',start:['#2a3a55','Indigo'],own:{stitch:'#b98242',metal:'#a9744a'}},
 shorts:{panels:['frontL','frontR','backL','backR'],parts:['frontL','frontR','backL','backR','waistband','cords','stitch','metal'],fabric:'mesh',own:{metal:'#9a9ca1'}},
 jorts:{panels:['frontL','frontR','backL','backR','pocketL','pocketR'],parts:['frontL','frontR','backL','backR','pocketL','pocketR','waistband','stitch','metal','fray'],fabric:'denim',finish:'worn',start:['#5f7ea3','Light Blue'],own:{stitch:'#c79a5c',metal:'#a9744a',fray:'#dfe4e8'}},
 tracksuit:{panels:['front','back','sleeveL','sleeveR','frontL','frontR','backL','backR'],parts:['front','back','sleeveL','sleeveR','frontL','frontR','backL','backR','accent','piping','collar','waistband','cuffs','zip','stitch','metal'],fabric:'shell',start:['#23282b','Black'],own:{accent:'#c8152d',piping:'#f1f1ee',metal:'#9a9ca1'}},
 trackjacket:{panels:['front','back','sleeveL','sleeveR'],parts:['front','back','sleeveL','sleeveR','accent','piping','collar','waistband','cuffs','zip','stitch','metal'],fabric:'shell',start:['#23282b','Black'],own:{accent:'#c8152d',piping:'#f1f1ee',metal:'#9a9ca1'}},
 trackpants:{panels:['frontL','frontR','backL','backR'],parts:['frontL','frontR','backL','backR','accent','piping','waistband','cuffs','cords','stitch','metal'],fabric:'shell',start:['#23282b','Black'],own:{accent:'#c8152d',piping:'#f1f1ee',metal:'#9a9ca1'}},
 hoodie:{fabric:'fleece',panels:['front','back','sleeveL','sleeveR','hoodL','hoodR','pocket'],parts:['front','back','sleeveL','sleeveR','hood','pocket','cuffs','waistband','cords']}
}
export const uid=()=>globalThis.crypto.randomUUID()
const idText=/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/
export const isId=v=>typeof v==='string'&&idText.test(v)
export const isHex=v=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v)

export const num=(v,min,max,or)=>typeof v==='number'&&Number.isFinite(v)?Math.min(max,Math.max(min,v)):or
export const pick=(v,list,or)=>list.includes(v)?v:or
export const hex=(v,or)=>isHex(v)?v.toLowerCase():or
export const text=(v,max,or='')=>typeof v==='string'?v.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g,'').slice(0,max):or
export const object=v=>v&&typeof v==='object'&&!Array.isArray(v)?v:{}
export const list=(v,max)=>Array.isArray(v)?v.slice(0,max):[]

export const defaultEffect={type:'standard',amount:.5,crack:0,fade:0,wear:0,grain:0,depth:.5,density:.5,angle:35,gloss:.3,metal:'silver',texture:.5}
export function cleanEffect(input){
 const v=object(input),d=defaultEffect,out={type:pick(v.type,effects,d.type),metal:pick(v.metal,['gold','silver','chrome','custom'],d.metal),angle:num(v.angle,-180,180,d.angle)}
 for(const key of ['amount','crack','fade','wear','grain','depth','density','gloss','texture'])out[key]=num(v[key],0,1,d[key])
 return out
}
export const defaultText={value:'YOUR TEXT',font:'STAK Display',size:8,weight:400,color:'#f5f5f7',align:'center',spacing:0,line:1,caps:false,stroke:0,strokeColor:'#1d1d1f',outline:false,shadow:0,shadowColor:'#1d1d1f',shape:'none',bend:50}
export function cleanText(input,[small,large]=[.3,80],most=limits.text){
 const v=object(input),d=defaultText
 return {value:text(v.value,most,d.value),font:text(v.font,40,d.font),size:num(v.size,small,large,d.size),weight:num(v.weight,100,900,d.weight),color:hex(v.color,d.color),align:pick(v.align,['left','center','right'],d.align),
  spacing:num(v.spacing,-.3,2,d.spacing),line:num(v.line,.5,3,d.line),caps:!!v.caps,stroke:num(v.stroke,0,1,d.stroke),strokeColor:hex(v.strokeColor,d.strokeColor),outline:!!v.outline,shadow:num(v.shadow,0,1,d.shadow),shadowColor:hex(v.shadowColor,d.shadowColor),
  shape:pick(v.shape,['none','arc','valley','circle','vertical'],d.shape),bend:num(v.bend,5,100,d.bend)}
}
const typeNames={art:'Artwork',text:'Text',shape:'Shape',fill:'Color fill',texture:'Texture',design:'Artboard'}
export function cleanLayer(input,garment='tee'){
 const v=object(input),type=pick(v.type,layerTypes,null)
 if(!type||!isId(v.id)||type==='art'&&!isId(v.art)||type==='design'&&!isId(v.design))return null
 const out={id:v.id,type,panel:pick(v.panel,garmentParts[garment].panels,garmentParts[garment].panels[0]),name:text(v.name,60)||typeNames[type],
  x:num(v.x,-200,200,0),y:num(v.y,-200,200,0),w:num(v.w,.2,300,20),h:num(v.h,.2,300,20),r:num(v.r,-3600,3600,0),ratio:v.ratio!==false,
  flipX:!!v.flipX,flipY:!!v.flipY,opacity:num(v.opacity,0,1,1),blend:pick(v.blend,blends,'normal'),visible:v.visible!==false,locked:!!v.locked,group:isId(v.group)?v.group:null,effect:cleanEffect(v.effect)}
 if(type==='art')Object.assign(out,{art:v.art,tint:hex(v.tint,null)})
 if(type==='design')Object.assign(out,{design:v.design,tint:hex(v.tint,null)})
 if(type==='text')out.text=cleanText(v.text)
 if(type==='shape')Object.assign(out,{shape:pick(v.shape,shapes,'rect'),color:hex(v.color,'#007aff')})
 if(type==='fill')out.color=hex(v.color,'#007aff')
 if(type==='texture')Object.assign(out,{texture:pick(v.texture,textures,'halftone'),color:hex(v.color,'#1d1d1f'),scale:num(v.scale,.1,10,1)})
 return out
}
function cleanColorway(input,garment,layerIds){
 const v=object(input),colors={},over={}
 for(const part of garmentParts[garment].parts)colors[part]=hex(object(v.colors)[part],garmentParts[garment].own?.[part]||'#1b1b1d')
 for(const [id,o] of Object.entries(object(v.over)))if(layerIds.has(id)){
  const x={}
  if(typeof object(o).visible==='boolean')x.visible=o.visible
  if(isHex(object(o).color))x.color=o.color.toLowerCase()
  if(typeof object(o).opacity==='number')x.opacity=num(o.opacity,0,1,1)
  // The colors of the artwork and what each one becomes in this colorway.
  const inks=list(object(o).inks,limits.inks).filter(p=>Array.isArray(p)&&isHex(p[0])&&isHex(p[1])).map(p=>[p[0].toLowerCase(),p[1].toLowerCase()]);if(inks.some(p=>p[0]!==p[1]))x.inks=inks
  if(Object.keys(x).length)over[id]=x
 }
 return {id:isId(v.id)?v.id:uid(),name:text(v.name,40)||'Colorway',colors,linked:v.linked!==false,fabric:pick(v.fabric,fabrics,garmentParts[garment].fabric||'heavy'),finish:pick(v.finish,finishes,garmentParts[garment].finish||'standard'),finishAmount:num(v.finishAmount,0,1,.6),over}
}
export const defaultScene={
 light:{preset:'soft',intensity:1,angle:-35,height:45,temp:0,ambient:1,fill:1,rim:1,shadow:.5,softness:.5,exposure:1,turn:0},
 person:'',pose:'pocket',background:{type:'studio',color:'#26292e',color2:'#101113',angle:180,image:null,blur:0,brightness:1},
 mode:'single',pair:{gap:.1,scale:1,layout:'row',flip:false},
 camera:{yaw:0,pitch:0,zoom:1,x:0,y:0},turn:{on:false,speed:.4,back:false,resume:true}
}
export const lightNames=['soft','bright','dark','daylight','golden','industrial','underground','neon','editorial','flash']
function cleanScene(input){
 const v=object(input),l=object(v.light),b=object(v.background),p=object(v.pair),c=object(v.camera),t=object(v.turn),d=defaultScene
 return {
  light:{preset:pick(l.preset,lightNames,'soft'),intensity:num(l.intensity,0,3,1),angle:num(l.angle,-180,180,d.light.angle),height:num(l.height,-10,90,d.light.height),temp:num(l.temp,-1,1,0),ambient:num(l.ambient,0,3,1),fill:num(l.fill,0,3,1),rim:num(l.rim,0,3,1),shadow:num(l.shadow,0,1,.5),softness:num(l.softness,0,1,.5),exposure:num(l.exposure,.2,3,1),turn:num(l.turn,-180,180,0)},
  person:pick(v.person,persons,''),pose:pick(v.pose,bodyPoses,'pocket'),background:{type:pick(b.type,backgrounds,'studio'),color:hex(b.color,d.background.color),color2:hex(b.color2,d.background.color2),angle:num(b.angle,0,360,180),image:isId(b.image)?b.image:null,blur:num(b.blur,0,1,0),brightness:num(b.brightness,.1,2,1)},
  mode:pick(v.mode,modes,'single'),pair:{gap:num(p.gap,-.4,1,.1),scale:num(p.scale,.4,1.4,1),layout:pick(p.layout,['row','column'],'row'),flip:!!p.flip},
  camera:{yaw:num(c.yaw,-1e4,1e4,0),pitch:num(c.pitch,-1.5,1.5,0),zoom:num(c.zoom,.3,12,1),x:num(c.x,-3,3,0),y:num(c.y,-3,3,0)},
  turn:{on:!!t.on,speed:num(t.speed,.05,2,.4),back:!!t.back,resume:t.resume!==false}
 }
}
export const defaultGuides={snap:true,smart:true,grid:false,rulers:true,safe:true,area:true}
// What is on one garment, and the colors it comes in.
function cleanWear(v,garment,art,designs){
 const layers=[],seen=new Set()
 for(const l of list(v.layers,limits.layers)){
  const c=cleanLayer(l,garment)
  if(c&&!seen.has(c.id)&&(c.type!=='art'||art[c.art])&&(c.type!=='design'||designs.some(d=>d.id===c.design))){seen.add(c.id);layers.push(c)}
 }
 const groups={}
 for(const [id,g] of Object.entries(object(v.groups)))if(layers.some(l=>l.group===id))groups[id]={name:text(object(g).name,40)||'Group',closed:!!object(g).closed}
 for(const l of layers)if(l.group&&!groups[l.group])l.group=null
 const colorways=list(v.colorways,limits.colorways).map(c=>cleanColorway(c,garment,seen))
 if(!colorways.length)colorways.push(cleanColorway({name:'Jet Black'},garment,seen))
 return {layers,groups,colorways,active:colorways.some(c=>c.id===v.active)?v.active:colorways[0].id}
}
// Every layer on every garment of a project.
export const wearsOf=p=>[p,...(p.others||[])]
// Gives every picture of a project another name.
export function renamePictures(p,name){
 p.art=Object.fromEntries(Object.entries(p.art).map(([k,v])=>[name(k),v]));for(const w of wearsOf(p))for(const l of w.layers)if(l.art)l.art=name(l.art)
 for(const d of p.designs||[])renameArt(d,name);if(p.scene.background.image)p.scene.background.image=name(p.scene.background.image)
}
// Rebuilds a project from anything, keeping only what is known and within limits. Returns null for something that is no project.
export function cleanProject(input){
 const v=object(input)
 if(!isId(v.id)||typeof v.v!=='number'||v.v>VERSION||!Object.hasOwn(garmentParts,v.garment))return null
 const garment=v.garment,art={}
 for(const [id,a] of Object.entries(object(v.art)).slice(0,limits.arts)){
  const x=object(a)
  if(isId(id))art[id]={name:text(x.name,120)||'Artwork',type:pick(x.type,['image/png','image/jpeg','image/webp','image/svg+xml'],'image/png'),w:num(x.w,1,limits.artSide,1),h:num(x.h,1,limits.artSide,1),size:num(x.size,0,limits.artBytes*4,0),alpha:!!x.alpha,...(x.paint&&{paint:true,ox:Math.round(num(x.ox,-limits.artSide,limits.artSide,0)),oy:Math.round(num(x.oy,-limits.artSide,limits.artSide,0))}),...(/^\/mockup-art-[\w-]+\.(webp|svg)$/.test(x.src)&&{src:x.src})}
 }
 const designs=cleanDesigns(v.designs,art),{layers,groups,colorways,active}=cleanWear(v,garment,art,designs)
 // The same artboards on more garments. Each keeps its own placement and colorways, and one garment is open at a time.
 const ids=new Set([v.id]),others=list(v.others,limits.others).map(object).filter(o=>isId(o.id)&&!ids.has(o.id)&&Object.hasOwn(garmentParts,o.garment)&&ids.add(o.id)).map(o=>({id:o.id,garment:o.garment,garmentVersion:num(o.garmentVersion,1,1000,1),...cleanWear(o,o.garment,art,designs)}))
 const scene=cleanScene(v.scene)
 if(scene.background.image&&!art[scene.background.image])scene.background={...scene.background,image:null,type:scene.background.type==='image'?'studio':scene.background.type}
 const g=object(v.guides),guides={}
 for(const key in defaultGuides)guides[key]=typeof g[key]==='boolean'?g[key]:defaultGuides[key]
 return {v:isModern(designs)||others.length||v.print||layers.concat(others.flatMap(o=>o.layers)).some(l=>newEffects.includes(l.effect.type))||colorways.some(c=>Object.values(c.over).some(o=>o.inks))?3:designs.length?2:1,id:v.id,name:text(v.name,limits.name).trim()||'Untitled project',garment,garmentVersion:num(v.garmentVersion,1,1000,1),created:num(v.created,0,1e15,Date.now()),updated:num(v.updated,0,1e15,Date.now()),
  template:text(v.template,40),art,...(designs.length&&{designs}),layers,groups,colorways,active,...(others.length&&{others}),...(v.print&&{print:cleanPrint(v.print)}),scene,units:pick(v.units,['cm','in','px'],'cm'),guides,
  palette:list(v.palette,40).filter(isHex).map(c=>c.toLowerCase()),published:list(v.published,50).filter(isId)}
}
export function newProject({garment='tee',name='Untitled project',color,colorName,...rest}={}){
 const now=Date.now(),{own={},start=['#1b1b1d','Jet Black'],parts}=garmentParts[garment];colorName||=start[1];color||=start[0]
 const colors=Object.fromEntries(parts.map(p=>[p,own[p]||color]))
 return cleanProject({v:VERSION,id:uid(),garment,name,created:now,updated:now,layers:[],art:{},colorways:[{id:uid(),name:colorName,colors}],scene:defaultScene,...rest})
}
// What the project looks like in one colorway: its own changes to a layer come before the shared ones.
export function layersIn(project,colorway){
 return project.layers.map(l=>{
  const o=colorway.over?.[l.id]
  if(!o)return l
  const out={...l}
  if('visible' in o)out.visible=o.visible
  if('opacity' in o)out.opacity=o.opacity
  if(o.inks&&(l.type==='art'||l.type==='design'))out.inks=o.inks
  if(o.color){
   if(l.type==='text')out.text={...l.text,color:o.color}
   else if(l.type==='art'||l.type==='design')out.tint=o.color
   else out.color=o.color
  }
  return out
 })
}
// Where a project stands on the dashboard. This is kept beside the project, so sorting never counts as a change to the work.
export function cleanShelf(input){
 const v=object(input),folder=text(v.folder,40).trim(),out={};if(v.fav===true)out.fav=true;if(folder)out.folder=folder;if(v.pattern===true)out.pattern=true
 for(const k of ['archived','deleted'])if(Number.isFinite(v[k])&&v[k]>0&&v[k]<1e15)out[k]=v[k];return out
}
// Earlier versions: the studio keeps one by itself now and then, and the designer can keep more by name.
export const versionLimits={auto:12,named:20,gap:20*60_000}
// Which of the kept versions have to go to make room, the oldest first.
export const surplus=list=>[true,false].flatMap(auto=>list.filter(v=>!!v.auto===auto).sort((a,b)=>b.at-a.at).slice(versionLimits[auto?'auto':'named']))
export const activeColorway=project=>project.colorways.find(c=>c.id===project.active)||project.colorways[0]
// Printed dots per inch: the picture's own pixels over the printed size.
export const dpiOf=(art,layer)=>Math.min(art.w/(layer.w/2.54),art.h/(layer.h/2.54))
export const dpiGrade=dpi=>dpi>=299.5?'good':dpi>=149.5?'fair':'low'
