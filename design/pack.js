// The .stak project file: one ZIP that holds a project with everything that belongs to it. This file only reads and writes bytes,
// so the same rules run in tests without a browser.
import {inflateSync,unzipSync,zipSync} from 'fflate'
import {cleanProject,garmentParts,isId,limits,uid,VERSION,wearsOf} from '../mockup-core.mjs'
import {artOf,masksOf} from '../design-core.mjs'
import {crc} from './png.js'

export const PACK=1,packLimits={file:1_000_000_000,total:2_000_000_000,entries:1500,json:12_000_000}
const ends={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'},types={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp'}
// Only these places exist in a project file. Anything else in the ZIP is never read.
const known=/^(manifest\.json|document\.json|project\.json|(artboards|garments)\/[\da-f-]{36}\.json|(layers|sources|masks|art)\/[\da-f-]{36}\.(png|jpe?g|webp)|(previews|thumbnails)\/[\w-]{1,60}\.(png|jpg|webp))$/
const write=v=>new TextEncoder().encode(JSON.stringify(v,null,1)),parse=b=>JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(b))
// Which pictures are painted layers and which are masks. Everything else is an original.
export function placesOf(p){
 const out={};for(const [id,a] of Object.entries(p.art))if(!a.src)out[id]=a.paint?'layers':'sources'
 for(const d of p.designs||[]){for(const l of d.layers)for(const m of masksOf(l))if(m.art)out[m.art]='masks';for(const s of d.saved||[])out[s.art]='masks'}return out
}
// `files` gives each picture as {type,data}. `previews` are finished looks, `ownFonts` the names of fonts the designer added, which stay out of the file.
export function pack(project,files,{previews={},thumb=null,ownFonts=[],made=Date.now()}={}){
 const p=structuredClone(project),out={},level={},put=(name,data,l=0)=>{out[name]=data;level[name]=l},places=placesOf(p),paths={}
 for(const [id,place] of Object.entries(places)){const f=files[id];if(!f)throw Error('A picture is missing.');paths[id]=place+'/'+id+'.'+(ends[f.type]||'png');put(paths[id],f.data)}
 const {designs=[],others=[],...doc}=p;for(const d of designs)put('artboards/'+d.id+'.json',write(d),6);for(const o of others)put('garments/'+o.id+'.json',write(o),6)
 put('document.json',write({...doc,artboards:designs.map(d=>d.id),garments:others.map(o=>o.id)}),6);for(const [name,data] of Object.entries(previews))put('previews/'+name,data);if(thumb)put('thumbnails/project.'+(ends[thumb.type]||'png'),thumb.data)
 const sums=Object.fromEntries(Object.entries(out).map(([k,v])=>[k,{size:v.length,crc:crc(v)}]))
 put('manifest.json',write({format:'stak-project',version:PACK,project:p.v,name:p.name,made,app:'STAK Design Studio',files:sums,pictures:paths,...(ownFonts.length&&{ownFonts})}),6)
 return zipSync(Object.fromEntries(Object.entries(out).map(([k,v])=>[k,[v,{level:level[k]}]])))
}
// Goes through a damaged ZIP from the front and takes every file that is still whole.
export function salvage(bytes){
 const v=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength),out={};let total=0
 for(let i=0,n=0;i+30<bytes.length&&n<packLimits.entries;){
  if(v.getUint32(i,true)!==0x04034b50){i++;continue}
  const flags=v.getUint16(i+6,true),how=v.getUint16(i+8,true),sum=v.getUint32(i+14,true),small=v.getUint32(i+18,true),big=v.getUint32(i+22,true),nl=v.getUint16(i+26,true),from=i+30+nl+v.getUint16(i+28,true),name=new TextDecoder().decode(bytes.subarray(i+30,i+30+nl))
  if(known.test(name)&&!(flags&9)&&from+small<=bytes.length&&(total+=big)<=packLimits.total&&big<=roomOf(name))try{const raw=bytes.subarray(from,from+small),data=how===8?inflateSync(raw,{out:new Uint8Array(big)}):how===0?raw:null;if(data?.length===big&&crc(data)===sum){out[name]=data;n++;i=from+small;continue}}catch{}
  i+=4
 }return out
}
const roomOf=name=>name.endsWith('.json')?packLimits.json:limits.paintBytes
export class PackError extends Error{}
// Opens a project file of any version. Never throws away something quietly: every loss is one line in `notes`.
export function unpack(bytes){
 const notes=[],say=(level,title,text)=>notes.push({level,title,text});if(bytes.length>packLimits.file)throw new PackError('This file is over 1 GB, which is more than the studio can open.')
 if(bytes[0]!==0x50||bytes[1]!==0x4b)throw new PackError('This is not a STAK project file.')
 let all,total=0,count=0,extra=0,tooBig=false;try{all=unzipSync(bytes,{filter:f=>{if(f.name.endsWith('/'))return false;if(!known.test(f.name)){extra++;return false}if(++count>packLimits.entries||(total+=f.originalSize)>packLimits.total||f.originalSize>roomOf(f.name)){tooBig=true;return false}return true}})}catch{all=null}
 if(tooBig)throw new PackError('This file unpacks to more than the studio can open safely.')
 if(!all){all=salvage(bytes);if(!Object.keys(all).length)throw new PackError('This file is damaged and nothing in it can be read.');say('fair','The file is damaged','Everything that is still whole was taken out of it.')}
 if(extra)say('info','Unknown files',extra+(extra===1?' file':' files')+' in the ZIP do not belong to a STAK project and were left out.')
 const json=name=>{try{return all[name]?parse(all[name]):null}catch{return null}},manifest=json('manifest.json')
 if(manifest&&(manifest.format!=='stak-project'||!(manifest.version>=1)))throw new PackError('This is not a STAK project file.')
 if(manifest?.version>PACK)throw new PackError('This file was made with a newer version of the studio. Reload the page and try again.')
 // A file whose content is not what was written is left out, so a broken picture never lands in a project.
 for(const [name,f] of Object.entries(manifest?.files||{}))if(all[name]&&(all[name].length!==f?.size||crc(all[name])!==f?.crc))delete all[name]
 let doc=json('document.json')||json('project.json');const old=!manifest&&!!json('project.json'),parts=folder=>Object.keys(all).filter(k=>k.startsWith(folder)).map(json).filter(Boolean)
 if(!doc){
  const boards=parts('artboards/');if(!boards.length)throw new PackError(manifest?'The main part of this file is damaged, so it can’t be opened.':'This is not a STAK project file.')
  doc={v:VERSION,id:uid(),garment:'tee',name:manifest?.name||'Rescued project',art:{},designs:boards};say('low','The project settings are gone','The artboards could be saved. Garments, colorways and placement start again.')
  for(const [id,path] of Object.entries(manifest?.pictures||{}))if(isId(id))doc.art[id]={name:'Artwork',w:1,h:1,alpha:true,...(!String(path).startsWith('sources/')&&{paint:true})}
 }else if(!old){
  const find=(folder,ids)=>(Array.isArray(ids)?ids:[]).filter(isId).map(id=>json(folder+id+'.json')||(say('low',folder==='artboards/'?'An artboard is missing':'A garment is missing','This part of the file is damaged.'),null)).filter(Boolean)
  doc={...doc,designs:find('artboards/',doc.artboards),others:find('garments/',doc.garments)}
 }
 if(typeof doc.v==='number'&&doc.v>VERSION)throw new PackError('This project was made with a newer version of the studio. Reload the page and try again.')
 if(!Object.hasOwn(garmentParts,doc.garment)){say('fair','Unknown garment','The project now shows a T-shirt.');doc={...doc,garment:'tee',layers:(doc.layers||[]).filter(l=>l?.type==='design'||l?.type==='art')}}
 const before=(doc.designs||[]).map(d=>d?.layers?.length||0).reduce((a,b)=>a+b,0),project=cleanProject({...doc,id:isId(doc.id)?doc.id:uid(),v:typeof doc.v==='number'?doc.v:1});if(!project)throw new PackError('This is not a STAK project file.')
 const after=(project.designs||[]).reduce((n,d)=>n+d.layers.length,0);if(before>after)say('fair','Some layers could not be read',(before-after)+' of '+before+' layers were damaged and are left out.')
 const pictures={},missing=[],used=new Set([project.scene.background.image,...wearsOf(project).flatMap(w=>w.layers.map(l=>l.art)),...(project.designs||[]).flatMap(artOf)].filter(Boolean))
 for(const [id,a] of Object.entries(project.art)){if(a.src)continue;const name=Object.keys(all).find(k=>/^(layers|sources|masks|art)\//.test(k)&&k.split('/')[1].startsWith(id+'.'));if(name)pictures[id]={type:types[name.split('.').pop()],data:all[name]};else if(used.has(id))missing.push(id);else delete project.art[id]}
 for(const id of missing)say('low','“'+project.art[id].name+'” is missing','Its picture is not in the file. '+(project.art[id].paint?'That layer or mask is empty now.':'An empty frame keeps its place, so you can put the picture back.'))
 const fonts=(Array.isArray(manifest?.ownFonts)?manifest.ownFonts:[]).filter(f=>typeof f==='string').slice(0,40).map(f=>f.slice(0,60))
 return {project,pictures,missing,notes,fonts,version:old?0:manifest?.version||PACK}
}
