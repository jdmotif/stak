// Brings pictures into a project: checks them, cleans SVG files and keeps the originals untouched.
import DOMPurify from 'dompurify'
import {limits,uid} from '../mockup-core.mjs'
import {canvasOf} from './noise.js'
import {artBlob,local} from './storage.js'
export const formats={'image/png':'PNG','image/jpeg':'JPG','image/webp':'WebP','image/svg+xml':'SVG'}
export const accept='image/png,image/jpeg,image/webp,image/svg+xml,.svg',acceptMore=accept+',.psd,.tif,.tiff,.pdf,image/tiff,application/pdf,image/vnd.adobe.photoshop'
const start=async(blob,n=16)=>new Uint8Array(await blob.slice(0,n).arrayBuffer())
// The type comes from the file itself, because a name can say anything.
async function typeOf(file){
 const b=await start(file),has=(at,...v)=>v.every((x,i)=>b[at+i]===x)
 if(has(0,0x89,0x50,0x4e,0x47))return 'image/png'
 if(has(0,0xff,0xd8,0xff))return 'image/jpeg'
 if(has(0,0x52,0x49,0x46,0x46)&&has(8,0x57,0x45,0x42,0x50))return 'image/webp'
 if(file.type==='image/svg+xml'||/\.svg$/i.test(file.name||''))return 'image/svg+xml'
 return ''
}
const image=blob=>new Promise((resolve,reject)=>{const url=URL.createObjectURL(blob),i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(Error('broken'));i.src=url;i.done=()=>URL.revokeObjectURL(url)})
// Scripts, links and outside files are removed before anything of a drawing is used. `lost` counts what had to go.
export async function cleanSVG(file){
 if(file.size>60e6)throw Error('is over 60 MB. Save a simpler SVG or a PNG.')
 // Pieces that the drawing repeats are written out, because links are not kept.
 const raw=new DOMParser().parseFromString(await file.text(),'image/svg+xml'),lost={};if(raw.querySelector('parsererror')||raw.documentElement.localName!=='svg')throw Error('is not a drawing that can be read.')
 // Pictures are only kept when they are inside the file. They wait outside while everything else is cleaned.
 const kept=[];for(const i of raw.querySelectorAll('image')){const v=(i.getAttribute('href')||i.getAttribute('xlink:href')||'').replace(/\s/g,'');if(!/^data:image\/(png|jpeg|webp);base64,[\w+/=]+$/.test(v))continue;const g=raw.createElementNS('http://www.w3.org/2000/svg','rect');for(const a of ['x','y','width','height','transform','opacity','style','class','data-name','clip-path','preserveAspectRatio'])if(i.hasAttribute(a))g.setAttribute(a,i.getAttribute(a));g.setAttribute('data-kept',kept.push(v)-1);i.replaceWith(g)}
 for(let n=0,left=3000,deep=0;deep<6;deep++){
  const all=[...raw.querySelectorAll('use')];if(!all.length)break
  for(const u of all){const id=(u.getAttribute('href')||u.getAttribute('xlink:href')||'').trim(),t=id.startsWith('#')&&raw.getElementById(id.slice(1));if(!t||t.contains(u)||(left-=t.querySelectorAll('*').length+1)<0||++n>1500){lost.use=(lost.use||0)+1;u.remove();continue}
   const g=raw.createElementNS('http://www.w3.org/2000/svg','g');for(const a of u.attributes)if(!['x','y','width','height','href','xlink:href','id'].includes(a.name))g.setAttribute(a.name,a.value);g.setAttribute('transform',(u.getAttribute('transform')||'')+' translate('+(parseFloat(u.getAttribute('x'))||0)+' '+(parseFloat(u.getAttribute('y'))||0)+')')
   const c=t.cloneNode(true);c.removeAttribute('id');for(const e of c.querySelectorAll('[id]'))e.removeAttribute('id');if(c.localName==='symbol'){const s=raw.createElementNS('http://www.w3.org/2000/svg','g');s.append(...c.childNodes);g.append(s)}else g.append(c);u.replaceWith(g)}
 }
 for(const [k,q] of [['image','image,feImage'],['link','foreignObject'],['animate','animate,animateTransform,animateMotion,set']]){const n=raw.querySelectorAll(q).length;if(n)lost[k]=n}
 const markup=new XMLSerializer().serializeToString(raw);if(markup.length>5e6)throw Error('has too much detail. Save a simpler SVG or a PNG.')
 const clean=DOMPurify.sanitize(markup,{USE_PROFILES:{svg:true,svgFilters:true},FORBID_TAGS:['foreignObject','script','a','image','feImage','use'],FORBID_ATTR:['href','xlink:href'],RETURN_DOM:true}).querySelector('svg')
 if(!clean)throw Error('is not a drawing that can be read.')
 for(const s of clean.querySelectorAll('style'))s.textContent=s.textContent.replace(/@import[^;]*;?|url\((?!\s*['"]?#)[^)]*\)/gi,'')
 for(const e of clean.querySelectorAll('*'))for(const a of [...e.attributes])if(/url\((?!\s*['"]?#)/i.test(a.value))e.removeAttribute(a.name)
 for(const r of clean.querySelectorAll('[data-kept]')){const v=kept[r.getAttribute('data-kept')];if(!v){r.remove();continue}const i=document.createElementNS('http://www.w3.org/2000/svg','image');for(const a of r.attributes)if(a.name!=='data-kept')i.setAttribute(a.name,a.value);i.setAttribute('href',v);r.replaceWith(i)}
 return {clean,lost}
}
async function fromSVG(file){
 const {clean,lost}=await cleanSVG(file),box=(clean.getAttribute('viewBox')||'').split(/[\s,]+/).map(Number),w=parseFloat(clean.getAttribute('width'))||box[2]||1000,h=parseFloat(clean.getAttribute('height'))||box[3]||w,real=box.length===4&&box.every(Number.isFinite)&&box[2]>0&&box[3]>0?[box[2],box[3]]:[w,h],k=4096/Math.max(...real)
 if(!clean.getAttribute('viewBox'))clean.setAttribute('viewBox','0 0 '+w+' '+h)
 clean.setAttribute('xmlns','http://www.w3.org/2000/svg');clean.setAttribute('width',real[0]*k);clean.setAttribute('height',real[1]*k)
 const i=await image(new Blob([new XMLSerializer().serializeToString(clean)],{type:'image/svg+xml'})),c=canvasOf(real[0]*k,real[1]*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);i.done()
 const blob=await new Promise((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(Error('could not be drawn.')),'image/png'));return {blob,lost}
}
function clear(source){const c=canvasOf(Math.min(256,source.width),Math.min(256,source.height)),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(source,0,0,c.width,c.height);const d=x.getImageData(0,0,c.width,c.height).data;for(let i=3;i<d.length;i+=4)if(d[i]<250)return true;return false}
// Checks one file. Returns what the project remembers about it and the picture to keep, or throws a plain reason.
export async function readArt(file,{painted=false}={}){
 const type=await typeOf(file);if(!type)throw Error('is not a PNG, JPG, WebP or SVG file.')
 if(file.size>(painted?limits.paintBytes:limits.artBytes))throw Error('is over 25 MB.')
 let blob=file.type===type?file:new Blob([file],{type});let lost;if(type==='image/svg+xml')({blob,lost}=await fromSVG(file))
 let i;try{i=await image(blob)}catch{throw Error('could not be opened. It may be damaged.')}
 const w=i.naturalWidth,h=i.naturalHeight
 if(!w||!h||w*h>limits.artPixels||Math.max(w,h)>limits.artSide){i.done();throw Error('is larger than 64 megapixels.')}
 const alpha=type!=='image/jpeg'&&clear(i);i.done()
 // A plain copy, so the kept file does not depend on the one on disk.
 return {lost,info:{name:(file.name||'Pasted artwork').slice(0,120),type,w,h,size:file.size,alpha},blob:new Blob([await blob.arrayBuffer()],{type:blob.type})}
}
// Loaded pictures. A picture that is still loading gives null and calls `ready` when it is there.
export class Pictures{
 constructor(ready){this.map=new Map();this.blobs=new Map();this.urls=new Map();this.ready=ready;this.info={}}
 async keep(blob){const id=uid();this.blobs.set(id,blob);await local.put('art',id,blob).catch(()=>{});return id}
 get=id=>{const x=this.map.get(id);if(x?.width)return x;if(!x)this.load(id);return null}
 load(id){
  const wait=this.source(id).then(async blob=>{const i=await image(blob);i.done();const m=Math.max(i.naturalWidth,i.naturalHeight)>4096?4096/Math.max(i.naturalWidth,i.naturalHeight):1,c=canvasOf(i.naturalWidth*m,i.naturalHeight*m),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(i,0,0,c.width,c.height);this.map.set(id,c);this.ready(id);return c}).catch(()=>{this.map.set(id,{failed:true});this.ready(id,true)})
  this.map.set(id,wait);return wait
 }
 async source(id){const src=this.info[id]?.src;if(src)return (await fetch(src)).blob();const b=this.blobs.get(id)||await artBlob(id);this.blobs.set(id,b);return b}
 // The most detailed picture is kept for exports; every picture has to be there first.
 all(ids){return Promise.all(ids.map(id=>{const x=this.map.get(id);return x?.width?x:x?.then?x:this.load(id)}))}
 async url(id){if(this.info[id]?.src)return this.info[id].src;if(!this.urls.has(id))this.urls.set(id,URL.createObjectURL(await this.source(id)));return this.urls.get(id)}
 failed(id){return !!this.map.get(id)?.failed}
}
