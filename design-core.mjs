// The rules of an artboard: a graphic made of layers. The server and the editor both clean artboards with this file.
// A place in an artboard is a number of its own pixels, from the top left. Pictures are named by id, like everywhere in a project.
import {cleanText,hex,isHex,isId,list,num,object,pick,text} from './mockup-core.mjs'
import {cleanSep} from './print-core.mjs'
import {fxKinds,fxLimit} from './design-fx.mjs'

export const designLimits={designs:40,layers:200,smallest:16,side:12_000,pixels:64_000_000,points:6000,saved:12}
export const designBlends=['normal','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','hard-light','soft-light','difference','exclusion','hue','saturation','color','luminosity']
export const blendNames={through:'Pass through',normal:'Normal',multiply:'Multiply',screen:'Screen',overlay:'Overlay',darken:'Darken',lighten:'Lighten','color-dodge':'Color dodge','color-burn':'Color burn','hard-light':'Hard light','soft-light':'Soft light',difference:'Difference',exclusion:'Exclusion',hue:'Hue',saturation:'Saturation',color:'Color',luminosity:'Luminosity'}
export const designLayers=['image','paint','text','shape','path','fill','adjust','linked','group']
export const designShapes=['rect','ellipse','triangle','polygon','star','line','burst','ring','bolt','sigil']
export const layerTags=['','blue','green','yellow','red','violet']
const kindNames={image:'Picture',paint:'Paint',text:'Text',shape:'Shape',path:'Path',fill:'Color fill',adjust:'Adjustment',linked:'Reusable artwork',group:'Group'}
// Starting sizes. They are not printing rules: every printer has its own.
export const presets=[
 {id:'standard',name:'Standard graphic',w:3600,h:4500,ppi:300,place:'front',use:'Front of a T-shirt'},
 {id:'oversized',name:'Oversized back print',w:4500,h:5400,ppi:300,place:'back',use:'Large print on the back'},
 {id:'chest',name:'Left chest',w:1200,h:1200,ppi:300,place:'chest',use:'Small logo on the chest'},
 {id:'hoodie',name:'Hoodie graphic',w:3600,h:3600,ppi:300,place:'front',garment:'hoodie',use:'Above the pocket'},
 {id:'sleeve',name:'Sleeve graphic',w:1200,h:3000,ppi:300,place:'sleeve',use:'Left sleeve'},
 {id:'neck',name:'Neck label',w:900,h:600,ppi:300,use:'Printed label'},
 {id:'poster',name:'Poster',w:5400,h:7200,ppi:300,use:'18 × 24 inches'},
 {id:'cover',name:'Album cover',w:3000,h:3000,ppi:300,use:'Square artwork'},
 {id:'square',name:'Social square',w:1080,h:1080,ppi:72,use:'Post'},
 {id:'portrait',name:'Social portrait',w:1080,h:1350,ppi:72,use:'Tall post'}
]
// Says what is wrong with a size before any memory is used, or nothing when it is fine.
export function sizeProblem(w,h){
 const {smallest,side,pixels}=designLimits
 if(!Number.isFinite(w)||!Number.isFinite(h)||w<smallest||h<smallest)return 'Each side needs at least '+smallest+' pixels.'
 if(w>side||h>side)return 'Each side can be up to '+side.toLocaleString('en')+' pixels.'
 if(w*h>pixels)return 'This is '+Math.round(w*h/1e6)+' megapixels. An artboard can have up to '+pixels/1e6+'.'
 return ''
}
function matrix(v){
 const m=Array.isArray(v)&&v.length===6&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e6)?[...v]:[1,0,0,1,0,0]
 return Math.abs(m[0]*m[3]-m[1]*m[2])<1e-9?[1,0,0,1,m[4],m[5]]:m
}
export const designText={value:'YOUR TEXT',font:'STAK Display',size:400,weight:400,color:'#f5f5f7',align:'center',spacing:0,line:1,caps:false,stroke:0,strokeColor:'#1d1d1f',outline:false,shadow:0,shadowColor:'#1d1d1f',shape:'none',bend:50}
// ----- Colors. An ink is one color, or a gradient between two to eight.
export const inkOf=(v,or)=>{
 const x=object(v);if(!Array.isArray(x.stops))return hex(v,or)
 const stops=cleanStops(x.stops);return stops?{kind:pick(x.kind,['linear','radial'],'linear'),angle:num(x.angle,-360,360,90),stops}:or
}
export function cleanStops(input){
 const out=list(input,8).filter(s=>Array.isArray(s)&&isHex(s[1])).map(s=>[num(s[0],0,1,0),s[1].toLowerCase(),num(s[2],0,1,1)]);return out.length>1?out.sort((a,b)=>a[0]-b[0]):null
}
// ----- Paths. A point is [x, y, handle in x, y, handle out x, y, smooth]. Handles count from their own point.
export function cleanPath(input,most=designLimits.points){
 const out=[];let left=most
 for(const part of list(input,600)){
  const v=object(part),points=[];for(const p of list(v.points,left)){if(!Array.isArray(p)||p.length<2||!p.slice(0,6).every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e6))continue;const q=[0,1,2,3,4,5].map(i=>Math.round((p[i]||0)*1000)/1000);if(p[6])q.push(1);points.push(q)}
  if(points.length){left-=points.length;out.push({closed:!!v.closed,points})}
 }return out
}
export const strokeEnds=['butt','round','square'],strokeJoins=['miter','round','bevel'],strokeSides=['center','inside','outside']
const lineLook=v=>({fill:v.fill===null?null:inkOf(v.fill,'#007aff'),stroke:hex(v.stroke,null),strokeWidth:num(v.strokeWidth,0,2000,12),
 ...(strokeSides.includes(v.side)&&v.side!=='center'&&{side:v.side}),...(strokeEnds.includes(v.cap)&&v.cap!=='butt'&&{cap:v.cap}),...(strokeJoins.includes(v.join)&&v.join!=='miter'&&{join:v.join}),
 ...(Array.isArray(v.dash)&&v.dash.some(n=>n>0)&&{dash:v.dash.slice(0,6).map(n=>num(n,0,5000,0))})})
// ----- Masks. What is painted on a mask is hidden. With `show` it is the other way around: only what is painted can be seen.
export function cleanMask(input,art={}){
 const v=object(input);if(!v.kind)return null
 const out={kind:pick(v.kind,['paint','path'],'paint'),m:matrix(v.m),show:!!v.show,density:num(v.density,0,1,1),feather:num(v.feather,0,400,0),on:v.on!==false,linked:v.linked!==false}
 if(out.kind==='path')out.path=cleanPath(v.path);else out.art=Object.hasOwn(art,v.art)&&art[v.art].paint?v.art:null
 return out
}
// ----- Adjustments. Each number is [smallest, largest, start].
const band=[0,1],ink4=[-1,1]
export const adjustKinds={
 light:{name:'Brightness and contrast',set:{light:[-1,1,0],contrast:[-1,1,0]}},
 levels:{name:'Levels',set:{all:'levels',red:'levels',green:'levels',blue:'levels'}},
 curves:{name:'Curves',set:{all:'curve',red:'curve',green:'curve',blue:'curve'}},
 exposure:{name:'Exposure',set:{stops:[-5,5,0],lift:[-.5,.5,0],gamma:[.1,5,1]}},
 hue:{name:'Hue and saturation',set:{turn:[-180,180,0],sat:[-1,1,0],light:[-1,1,0],tone:'flag'}},
 vibrance:{name:'Vibrance',set:{vibrance:[-1,1,0],sat:[-1,1,0]}},
 balance:{name:'Color balance',set:{dark:[ink4,0,0,0],middle:[ink4,0,0,0],bright:[ink4,0,0,0],keep:'flag'}},
 warmth:{name:'Temperature and tint',set:{warmth:[-1,1,0],tint:[-1,1,0]}},
 mono:{name:'Black and white',set:{red:[-1,2,.4],yellow:[-1,2,.6],green:[-1,2,.4],cyan:[-1,2,.6],blue:[-1,2,.2],magenta:[-1,2,.8]}},
 mixer:{name:'Channel mixer',set:{red:[[-2,2],1,0,0,0],green:[[-2,2],0,1,0,0],blue:[[-2,2],0,0,1,0]}},
 selective:{name:'Selective color',set:Object.fromEntries(['reds','yellows','greens','cyans','blues','magentas','whites','grays','blacks'].map(k=>[k,[ink4,0,0,0,0]]))},
 map:{name:'Gradient map',set:{stops:'stops',turn:'flag'}},
 threshold:{name:'Threshold',set:{level:[0,1,.5]}},
 posterize:{name:'Posterize',set:{steps:[2,32,4]}},
 invert:{name:'Invert',set:{}}
}
export function cleanAdjust(kind,input){
 const v=object(input),out={}
 for(const [k,rule] of Object.entries(adjustKinds[kind].set)){
  const x=v[k]
  if(rule==='flag')out[k]=!!x
  // Low, middle, high of what goes in, then the lowest and highest that comes out.
  else if(rule==='levels'){const a=Array.isArray(x)?x:[],lo=num(a[0],0,.98,0);out[k]=[lo,num(a[1],.1,10,1),Math.max(lo+.01,num(a[2],.02,1,1)),num(a[3],...band,0),num(a[4],...band,1)]}
  else if(rule==='curve'){const pts=new Map();for(const p of list(x,16))if(Array.isArray(p))pts.set(num(p[0],0,1,0),num(p[1],0,1,0));out[k]=pts.size>1?[...pts].sort((a,b)=>a[0]-b[0]):[[0,0],[1,1]]}
  else if(rule==='stops')out[k]=cleanStops(x)||[[0,'#1d1d1f',1],[1,'#f5f5f7',1]]
  else if(Array.isArray(rule[0]))out[k]=rule.slice(1).map((d,i)=>num(list(x,8)[i],...rule[0],d))
  else out[k]=num(x,...rule)
 }return out
}
// ----- Bending a layer. The points of `corners` and `mesh` are parts of the layer's own frame, row by row.
export const warpKinds={arch:'Arch',arc:'Arc',flag:'Flag',wave:'Wave',rise:'Rise',bulge:'Bulge',squeeze:'Squeeze',fish:'Fish',lens:'Lens',twist:'Twist',tilt:'Tilt',corners:'Perspective',mesh:'Mesh'}
const flatMesh=n=>Array.from({length:n*n},(_,i)=>[i%n/(n-1),Math.floor(i/n)/(n-1)])
export function cleanWarp(input){
 const v=object(input);if(!Object.hasOwn(warpKinds,v.kind))return null
 const out={kind:v.kind,bend:num(v.bend,-1,1,v.kind==='corners'||v.kind==='mesh'?0:.5)}
 for(const k of ['across','down'])if(num(v[k],-1,1,0))out[k]=num(v[k],-1,1,0)
 const n={corners:2,mesh:4}[v.kind];if(n){const start=flatMesh(n),p=list(v.points,16);out.points=start.map((q,i)=>q.map((d,j)=>num(p[i]?.[j],-4,5,d)))}
 return out
}
// ----- Effects. A layer wears a list of them, and the first one works first.
export function cleanFxSet(kind,input){
 const v=object(input),out={}
 for(const [k,r] of Object.entries(fxKinds[kind].set)){
  const x=v[k];out[k]=r.t==='flag'?typeof x==='boolean'?x:r.start:r.t==='color'?hex(x,r.start):r.t==='ink'?inkOf(x,r.start):r.t==='stops'?cleanStops(x)||r.start:r.t==='colors'?(c=>c.length?c:r.start)([...new Set(list(x,16).filter(isHex).map(c=>c.toLowerCase()))]):r.t==='pairs'?list(x,16).filter(q=>Array.isArray(q)&&isHex(q[0])&&isHex(q[1])).map(q=>[q[0].toLowerCase(),q[1].toLowerCase()]):r.t==='pick'?pick(x,Object.keys(r.options),r.start):r.whole?Math.round(num(x,r.min,r.max,r.start)):num(x,r.min,r.max,r.start)
 }return out
}
export function cleanFx(input,art={}){
 const seen=new Set();return list(input,fxLimit).map(object).filter(f=>Object.hasOwn(fxKinds,f.kind)&&isId(f.id)&&!seen.has(f.id)&&seen.add(f.id)).map(f=>{const mask=cleanMask(f.mask,art);return {id:f.id,kind:f.kind,on:f.on!==false,opacity:num(f.opacity,0,1,1),blend:pick(f.blend,designBlends,'normal'),set:cleanFxSet(f.kind,f.set),...(mask&&{mask})}})
}
// What an effect starts with on an artboard of this size.
export function fxStart(kind,design,set={}){
 const k=Math.max(design.w,design.h)/4500,out={};for(const [n,r] of Object.entries(fxKinds[kind].set)){const v=set[n]??r.start;out[n]=r.unit==='px'?Math.max(r.min,k<.2?Math.round(v*k*10)/10:Math.round(v*k)):v}return cleanFxSet(kind,out)
}
// Everything on a layer that has a mask.
export const masksOf=l=>[l.mask,...(l.fx||[]).map(f=>f.mask)].filter(Boolean)
// ----- Letters. The garment's own text uses only the first set of fields, artboards all of them. What is not set is left out.
const partLook=v=>{const o={};if(typeof v.font==='string')o.font=text(v.font,40);if(typeof v.weight==='number')o.weight=num(v.weight,100,900,400);if(isHex(v.color))o.color=v.color.toLowerCase();if(typeof v.size==='number')o.size=num(v.size,.1,8,1);if(typeof v.lift==='number')o.lift=num(v.lift,-3,3,0);if(typeof v.spacing==='number')o.spacing=num(v.spacing,-1,3,0);for(const k of ['italic','under','strike'])if(typeof v[k]==='boolean')o[k]=v[k];return o}
export function cleanDesignText(input){
 const v=object(input),out=cleanText({...designText,...v},[4,8000],2000)
 for(const k of ['italic','under','strike','fit','lower'])if(v[k])out[k]=true
 for(const [k,a,b,d] of [['lift',-3,3,0],['wide',.2,5,1],['tall',.2,5,1],['box',0,3e4,0],['pad',0,3,.25],['start',-1,1,0],['side',-3,3,0]]){const n=num(v[k],a,b,d);if(n!==d)out[k]=n}
 if(isHex(v.ground))out.ground=v.ground.toLowerCase()
 if(v.kern===false)out.kern=false
 const kerns=Object.entries(object(v.kerns)).slice(0,400).filter(([i,n])=>/^\d{1,4}$/.test(i)&&typeof n==='number'&&n).map(([i,n])=>[i,num(n,-1,2,0)]);if(kerns.length)out.kerns=Object.fromEntries(kerns)
 // Parts with a look of their own, from one letter to another.
 const parts=list(v.parts,60).map(object).map(p=>({from:Math.round(num(p.from,0,2000,0)),to:Math.round(num(p.to,0,2000,0)),...partLook(p)})).filter(p=>p.to>p.from&&Object.keys(p).length>2);if(parts.length)out.parts=parts
 const along=cleanPath(v.along,400);if(along.length)out.along=along.slice(0,1)
 const r=object(v.repeat);if(r.count>1)out.repeat={count:Math.round(num(r.count,2,30,3)),x:num(r.x,-10,10,0),y:num(r.y,-10,10,1),fade:num(r.fade,0,1,0),hollow:!!r.hollow}
 return out
}
export function cleanDesignLayer(input,art={}){
 const v=object(input),type=pick(v.type,designLayers,null)
 if(!type||!isId(v.id)||type==='image'&&!Object.hasOwn(art,v.art)||type==='linked'&&!isId(v.design))return null
 // `m` places the layer: from its own middle and pixels to those of the artboard.
 const out={id:v.id,type,name:text(v.name,60)||kindNames[type],visible:v.visible!==false,locked:!!v.locked,fixed:!!v.fixed,opacity:num(v.opacity,0,1,1),blend:pick(v.blend,type==='adjust'?['normal']:type==='group'?['through',...designBlends]:designBlends,type==='group'?'through':'normal'),
  parent:isId(v.parent)&&v.parent!==v.id?v.parent:null,tag:pick(v.tag,layerTags,'')}
 // Only the layer right below shows where a clipped layer can be seen.
 if(v.clip)out.clip=true
 const mask=cleanMask(v.mask,art);if(mask)out.mask=mask
 if(type!=='adjust'){const fx=cleanFx(v.fx,art);if(fx.length)out.fx=fx;const solid=num(v.solid,0,1,1);if(solid<1)out.solid=solid}
 if(type==='group')return {...out,closed:!!v.closed}
 if(type==='adjust'){out.adjust=pick(v.adjust,Object.keys(adjustKinds),'light');out.set=cleanAdjust(out.adjust,v.set);return out}
 out.m=matrix(v.m)
 const warp=type!=='fill'&&cleanWarp(v.warp);if(warp)out.warp=warp
 if(type==='image'){out.art=v.art;if(v.crisp===true)out.crisp=true}
 if(type==='linked')out.design=v.design
 // A paint layer without a picture is still empty.
 if(type==='paint')Object.assign(out,{art:Object.hasOwn(art,v.art)&&art[v.art].paint?v.art:null,alphaLock:!!v.alphaLock})
 if(type==='text')out.text=cleanDesignText(v.text)
 if(type==='fill')out.color=inkOf(v.color,'#007aff')
 if(type==='path')Object.assign(out,{path:cleanPath(v.path),...lineLook(v),...(v.rule==='nonzero'&&{rule:'nonzero'})})
 if(type==='shape')Object.assign(out,{shape:pick(v.shape,designShapes,'rect'),w:num(v.w,.5,3e4,400),h:num(v.h,.5,3e4,400),radius:num(v.radius,0,1,0),sides:Math.round(num(v.sides,3,24,6)),inner:num(v.inner,.05,.98,.45),...lineLook(v)})
 return out
}
export function cleanDesign(input,art={}){
 const v=object(input),w=Math.round(num(v.w,0,1e6,0)),h=Math.round(num(v.h,0,1e6,0))
 if(!isId(v.id)||sizeProblem(w,h))return null
 const layers=[],seen=new Map()
 for(const l of list(v.layers,designLimits.layers)){const c=cleanDesignLayer(l,art);if(c&&!seen.has(c.id)){seen.set(c.id,c);layers.push(c)}}
 for(const l of layers){
  if(l.parent&&seen.get(l.parent)?.type!=='group')l.parent=null
  // A group can't end up inside itself.
  for(let up=seen.get(l.parent),n=0;up;up=seen.get(up.parent))if(up===l||++n>20){l.parent=null;break}
 }
 // Selections that were kept for later. Each is a painted sheet.
 const saved=list(v.saved,designLimits.saved).map(object).filter(x=>isId(x.id)&&Object.hasOwn(art,x.art)&&art[x.art].paint).map(x=>({id:x.id,name:text(x.name,60)||'Selection',art:x.art}))
 const sep=v.sep&&cleanSep(v.sep)
 return {id:v.id,name:text(v.name,60).trim()||'Artboard',w,h,ppi:num(v.ppi,30,1200,300),background:hex(v.background,null),layers,...(sep&&{sep}),...(saved.length&&{saved}),...(v.part&&{part:true})}
}
export function cleanDesigns(input,art){
 const out=[],seen=new Set()
 for(const d of list(input,designLimits.designs)){const c=cleanDesign(d,art);if(c&&!seen.has(c.id)){seen.add(c.id);out.push(c)}}
 // Reusable artwork shows another artboard. It can't show itself, not even through others.
 for(const d of out)d.layers=d.layers.filter(l=>l.type!=='linked'||seen.has(l.design))
 for(const d of out)for(const l of [...d.layers])if(l.type==='linked'&&reaches(out,l.design,d.id))d.layers.splice(d.layers.indexOf(l),1)
 return out
}
// Whether one artboard shows another one somewhere inside.
export function reaches(designs,from,to,seen=new Set()){
 if(from===to)return true;if(seen.has(from))return false;seen.add(from)
 return !!designs.find(d=>d.id===from)?.layers.some(l=>l.type==='linked'&&reaches(designs,l.design,to,seen))
}
// Whether an older copy of the studio would lose something of these artboards.
export const isModern=designs=>designs.some(d=>d.saved||d.sep||d.part||d.layers.some(l=>['path','adjust','linked'].includes(l.type)||l.clip||l.mask||l.warp||l.fx||l.solid<1||l.side||l.cap||l.join||l.dash||typeof l.fill==='object'&&l.fill||typeof l.color==='object'||l.text&&Object.keys(l.text).length>Object.keys(designText).length))
// The printed size in centimeters.
export const inchesOf=(px,ppi)=>px/ppi
export const cmOf=(px,ppi)=>px/ppi*2.54
export const toPixels=(v,unit,ppi)=>Math.round(unit==='in'?v*ppi:unit==='cm'?v/2.54*ppi:unit==='mm'?v/25.4*ppi:v)
export const fromPixels=(px,unit,ppi)=>unit==='in'?px/ppi:unit==='cm'?px/ppi*2.54:unit==='mm'?px/ppi*25.4:px
// Pictures that an artboard still uses.
export const artOf=design=>[...design.layers.flatMap(l=>[l.art,...masksOf(l).map(m=>m.art)]),...(design.saved||[]).map(s=>s.art)].filter(Boolean)
export const renameArt=(design,name)=>{for(const l of design.layers){if(l.art)l.art=name(l.art);for(const m of masksOf(l))if(m.art)m.art=name(m.art)}for(const s of design.saved||[])s.art=name(s.art)}
