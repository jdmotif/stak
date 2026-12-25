// The project as a file, its earlier versions, and the files it was made from.
import {fit} from './touch.js'
import {cleanProject,renamePictures,uid} from '../mockup-core.mjs'
import {readArt} from '../mockup/art.js'
import {save,slug} from '../mockup/export.js'
import {canvasOf} from '../mockup/noise.js'
import {copyProject,local,originals,versions} from '../mockup/storage.js'
import {fonts,fontsIn} from '../mockup/type.js'
import {ask,button,dialog,h,note,section,tool} from '../mockup/ui.js'
import {noteList} from './bring.js'
import {pack,PackError,packLimits,unpack} from './pack.js'
import {fontsOf} from './painter.js'
import {askText} from './sides.js'

const HOME='/tools/design-studio',bytesOf=async b=>new Uint8Array(await b.arrayBuffer()),png=c=>new Promise(r=>c.toBlob(r,'image/png'))
export async function packFile(app){
 await app.space.store();await app.shot?.();const p=app.state.project,files={},previews={};for(const [id,a] of Object.entries(p.art))if(!a.src){const b=await app.pictures.source(id);files[id]={type:b.type,data:await bytesOf(b)}}
 await Promise.all([app.sources.all(p.designs||[]),fontsOf(p.designs||[])]);for(const [i,d] of (p.designs||[]).entries())previews[String(i+1).padStart(2,'0')+'-'+slug(d.name).slice(0,50)+'.png']=await bytesOf(await png(app.painter.picture(d,800)))
 const used=new Set([...(p.designs||[]).flatMap(d=>d.layers.filter(l=>l.text).flatMap(l=>fontsIn(l.text))),...p.layers.filter(l=>l.text).map(l=>l.text.font)]),ownFonts=fonts.filter(f=>f.own&&used.has(f.name)).map(f=>f.name),thumb=app.thumb&&await fetch(app.thumb).then(r=>r.blob()).then(async b=>({type:b.type,data:await bytesOf(b)})).catch(()=>null)
 return {name:slug(p.name)+'.stak',blob:new Blob([pack(p,files,{previews,thumb,ownFonts})],{type:'application/zip'}),ownFonts}
}
export async function download(app){try{const f=await packFile(app);save(f);app.lastFile=f;app.tell('Project file saved. Keep it somewhere safe.'+(f.ownFonts.length?' Your own '+(f.ownFonts.length>1?'fonts are':'font “'+f.ownFonts[0]+'” is')+' not in it, because fonts have licenses.':''),false,{time:f.ownFonts.length?9000:5200})}catch(e){console.warn(e);app.tell('The project file could not be made because a picture is missing.',true)}}
// An empty frame of the right size stands in for a picture that is gone.
async function frame(w,t){const c=canvasOf(w,t),x=c.getContext('2d'),n=Math.max(2,Math.min(w,t)/80);x.strokeStyle='#8e9196';x.lineWidth=n;x.strokeRect(n/2,n/2,w-n,t-n);x.beginPath();x.moveTo(0,0);x.lineTo(w,t);x.moveTo(w,0);x.lineTo(0,t);x.stroke();return png(c)}
export async function openPack(app,file){
 try{
  if(file.size>packLimits.file)throw new PackError('This file is over 1 GB, which is more than the studio can open.')
  const {project,pictures,missing,notes,fonts:needed}=unpack(await bytesOf(file)),ids=new Map()
  for(const [id,a] of Object.entries(project.art)){
   if(a.src){ids.set(id,id);continue}const next=uid();ids.set(id,next);let blob=null
   if(pictures[id])try{const got=await readArt(new File([pictures[id].data],a.name,{type:pictures[id].type}),{painted:!!a.paint});blob=got.blob;a.w=got.info.w;a.h=got.info.h}catch{notes.push({level:'low',title:'“'+a.name+'” is damaged',text:a.paint?'That layer or mask is empty now.':'An empty frame keeps its place.'})}
   if(!blob){if(a.paint){a.gone=true;continue}blob=await frame(a.w,a.h)}
   await local.put('art',next,blob)
  }
  renamePictures(project,id=>ids.get(id));for(const [id,a] of Object.entries(project.art))if(a.gone)delete project.art[id]
  const lost=needed.filter(n=>!fonts.some(f=>f.name===n));if(lost.length)notes.push({level:'fair',title:lost.length>1?'Fonts are missing':'A font is missing',text:lost.map(n=>'“'+n+'”').join(', ')+' came from the designer’s own computer and is not in the file. Add it under Text, or choose another one.'})
  const now=Date.now(),mine=cleanProject({...project,id:uid(),created:now,updated:now,published:[]});if(!mine)throw new PackError('This is not a STAK project file.');if(!app.fresh)await app.saver.save();await local.put('projects',mine.id,{project:mine,thumb:'',rev:0,dirty:true})
  const go=()=>{app.safe=true;location.href=HOME+'/project/'+mine.id};if(!notes.length&&!missing.length)return go()
  let left=false;const d=dialog('Opened with a few losses',h('div',{},note('The file on your computer is not changed.'),noteList(notes)),{cls:'wide slim',onclose:()=>{if(!left)local.drop('projects',mine.id)},actions:[button('Cancel',()=>d.close(),{cls:'outline'}),button('Open the project',()=>{left=true;go()},{cls:'primary'})]})
 }catch(e){console.warn(e);app.tell(e instanceof PackError?e.message:'This is not a STAK project file, or it is damaged.',true,{time:9000})}
}
export function openFile(app){const i=openFile.field=h('input',{type:'file',accept:'.stak,.stakmockup,.zip'});i.onchange=()=>i.files[0]&&openPack(app,i.files[0]);i.click()}
const when=t=>new Date(t).toLocaleString([],{dateStyle:'medium',timeStyle:'short'})
// Earlier states that were saved. Going back to one is a step in the history, so it can be undone.
export function versionsOf(app){
 const {state,saver}=app,id=state.project.id,list=h('ul.where.versions'),old=h('ul.where'),box=h('section.block',{hidden:true},h('h3',{},'Files this project was made from'),old,note('These copies are kept in this browser only.'));let d
 const back=async v=>{const data=cleanProject(await versions.load(id,v));if(!data)return app.tell('This version can’t be read.',true);d.close();app.space.desk.stop();app.pictures.info={...app.pictures.info,...data.art};state.edit('Go to '+(v.name||'an earlier version'),p=>{for(const k of Object.keys(p))if(!['id','created'].includes(k))delete p[k];Object.assign(p,{...data,id,created:p.created})});app.tell('This is the version from '+when(v.at)+' again. Undo brings back what you had.')}
 const paint=async()=>{let all=[];try{all=await versions.list(id,saver.rev)}catch(e){list.replaceChildren(note(e.message));return}
  list.replaceChildren(...all.map(v=>h('li',{},h('button',{type:'button',onclick:()=>back(v).catch(e=>app.tell(e.message,true))},v.thumb&&h('img',{src:v.thumb,alt:'',width:'44',height:'44'}),h('span',{},h('b',{},v.name||'Kept by the studio'),h('small',{},when(v.at)))),tool('trash','Delete the version from '+when(v.at),async()=>{if(await ask('Delete this version?','The project itself stays as it is. This cannot be undone.',{yes:'Delete',danger:true})){await versions.drop(id,v);paint()}}))));if(!all.length)list.append(h('li',{},note('No earlier versions yet. The studio keeps one from time to time while you work.')))
  const files=await originals.list(id);box.hidden=!files.length;old.replaceChildren(...files.map(o=>h('li',{},h('button',{type:'button',onclick:()=>save({name:o.name,blob:o.blob})},h('span',{},h('b',{},o.name),h('small',{},(o.blob.size/1e6).toFixed(1)+fit(' MB. Click to save it.')))),tool('trash','Delete the copy of '+o.name,async()=>{await originals.drop(o.id);paint()}))))}
 d=dialog('Versions',h('div',{},section('',list,button('Keep this version',async()=>{const n=await askText('Keep this version','Name','Version '+(list.querySelectorAll('button[type=button] b').length+1));if(!n)return;try{app.fresh=false;app.saver.dirty=true;await app.shot?.();await saver.save();await versions.keep(id,n,saver.rev);paint()}catch(e){app.tell(e.message,true)}},{name:'camera',cls:'outline'})),box,note('The studio keeps a version every 20 minutes of work, up to 12, and up to 20 that you name. '+(saver.rev?'They are in your account.':'They are in this browser only.'))),{cls:'small'});paint();return d
}
export async function saveAs(app){
 const n=await askText('Save as a new project','Name',(app.state.project.name+' copy').slice(0,80));if(!n)return;app.fresh=false;app.saver.dirty=true;await app.shot?.();await app.saver.save();if(['failed','conflict'].includes(app.saver.now))return
 const id=await copyProject(app.state.project.id,n);app.safe=true;location.href=HOME+'/project/'+id
}
