// Turns a stored project into a .stak file for the list of projects, without opening the studio.
// It has no pictures of the artboards inside, because painting them needs the studio.
import {allProjects,artBlob,loadProject} from '../../mockup/storage.js'
import {fonts,fontsIn} from '../../mockup/type.js'
import {pack} from '../pack.js'
const bytesOf=async b=>new Uint8Array(await b.arrayBuffer())
export async function packStored(id){
 const {project}=await loadProject(id),files={},item=(await allProjects()).items.find(p=>p.id===id)
 for(const [key,a] of Object.entries(project.art))if(!a.src){const b=await artBlob(key);files[key]={type:b.type,data:await bytesOf(b)}}
 const thumb=item?.thumb?await fetch(item.thumb).then(r=>r.blob()).then(async b=>({type:b.type,data:await bytesOf(b)})).catch(()=>null):null
 const used=new Set([...(project.designs||[]).flatMap(d=>d.layers.filter(l=>l.text).flatMap(l=>fontsIn(l.text))),...project.layers.filter(l=>l.text).map(l=>l.text.font)].filter(Boolean)),ownFonts=[...used].filter(n=>!fonts.some(f=>f.name===n))
 return {blob:new Blob([pack(project,files,{thumb,ownFonts})],{type:'application/zip'}),ownFonts}
}
