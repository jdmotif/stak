// The rules of an artboard: a graphic made of layers. The server and the editor both clean artboards with this file.
// A place in an artboard is a number of its own pixels, from the top left. Pictures are named by id, like everywhere in a project.
import {cleanText,hex,isId,list,num,object,pick,text} from './mockup-core.mjs'

export const designLimits={designs:16,layers:200,smallest:16,side:12_000,pixels:64_000_000}
export const designBlends=['normal','multiply','screen','overlay','darken','lighten','color-dodge','color-burn','hard-light','soft-light','difference','exclusion','hue','saturation','color','luminosity']
export const blendNames={through:'Pass through',normal:'Normal',multiply:'Multiply',screen:'Screen',overlay:'Overlay',darken:'Darken',lighten:'Lighten','color-dodge':'Color dodge','color-burn':'Color burn','hard-light':'Hard light','soft-light':'Soft light',difference:'Difference',exclusion:'Exclusion',hue:'Hue',saturation:'Saturation',color:'Color',luminosity:'Luminosity'}
export const designLayers=['image','paint','text','shape','fill','group']
export const designShapes=['rect','ellipse','triangle','polygon','star','line','burst','ring','bolt','sigil']
export const layerTags=['','blue','green','yellow','red','violet']
const kindNames={image:'Picture',paint:'Paint',text:'Text',shape:'Shape',fill:'Color fill',group:'Group'}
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
const matrix=v=>{
 const m=Array.isArray(v)&&v.length===6&&v.every(n=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<1e6)?[...v]:[1,0,0,1,0,0]
 return Math.abs(m[0]*m[3]-m[1]*m[2])<1e-9?[1,0,0,1,m[4],m[5]]:m
}
export const designText={value:'YOUR TEXT',font:'STAK Display',size:400,weight:400,color:'#f5f5f7',align:'center',spacing:0,line:1,caps:false,stroke:0,strokeColor:'#1d1d1f',outline:false,shadow:0,shadowColor:'#1d1d1f',shape:'none',bend:50}
export function cleanDesignLayer(input,art={}){
 const v=object(input),type=pick(v.type,designLayers,null)
 if(!type||!isId(v.id)||type==='image'&&!Object.hasOwn(art,v.art))return null
 // `m` places the layer: from its own middle and pixels to those of the artboard.
 const out={id:v.id,type,name:text(v.name,60)||kindNames[type],visible:v.visible!==false,locked:!!v.locked,fixed:!!v.fixed,opacity:num(v.opacity,0,1,1),blend:pick(v.blend,type==='group'?['through',...designBlends]:designBlends,type==='group'?'through':'normal'),
  parent:isId(v.parent)&&v.parent!==v.id?v.parent:null,tag:pick(v.tag,layerTags,'')}
 if(type==='group')return {...out,closed:!!v.closed}
 out.m=matrix(v.m)
 if(type==='image')out.art=v.art
 // A paint layer without a picture is still empty.
 if(type==='paint')Object.assign(out,{art:Object.hasOwn(art,v.art)&&art[v.art].paint?v.art:null,alphaLock:!!v.alphaLock})
 if(type==='text')out.text=cleanText({...designText,...object(v.text)},[4,8000])
 if(type==='fill')out.color=hex(v.color,'#007aff')
 if(type==='shape')Object.assign(out,{shape:pick(v.shape,designShapes,'rect'),w:num(v.w,.5,3e4,400),h:num(v.h,.5,3e4,400),radius:num(v.radius,0,1,0),sides:Math.round(num(v.sides,3,24,6)),inner:num(v.inner,.05,.98,.45),
  fill:v.fill===null?null:hex(v.fill,'#007aff'),stroke:hex(v.stroke,null),strokeWidth:num(v.strokeWidth,0,2000,12)})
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
 return {id:v.id,name:text(v.name,60).trim()||'Artboard',w,h,ppi:num(v.ppi,30,1200,300),background:hex(v.background,null),layers}
}
export function cleanDesigns(input,art){
 const out=[],seen=new Set()
 for(const d of list(input,designLimits.designs)){const c=cleanDesign(d,art);if(c&&!seen.has(c.id)){seen.add(c.id);out.push(c)}}
 return out
}
// The printed size in centimeters.
export const inchesOf=(px,ppi)=>px/ppi
export const cmOf=(px,ppi)=>px/ppi*2.54
export const toPixels=(v,unit,ppi)=>Math.round(unit==='in'?v*ppi:unit==='cm'?v/2.54*ppi:unit==='mm'?v/25.4*ppi:v)
export const fromPixels=(px,unit,ppi)=>unit==='in'?px/ppi:unit==='cm'?px/ppi*2.54:unit==='mm'?px/ppi*25.4:px
// Pictures that an artboard still uses.
export const artOf=design=>design.layers.map(l=>l.art).filter(Boolean)
