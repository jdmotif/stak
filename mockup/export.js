// Turns a project into finished pictures. Each one is drawn again at its full size, never enlarged from the screen.
import {zipSync} from 'fflate'
import {canvasOf} from './noise.js'
import {paintBackdrop} from './backdrop.js'
import {camerasOf} from './people.js'
export const sizes=[['square','Square',2048,2048],['portrait','Portrait 4:5',2160,2700],['story','Story 9:16',2160,3840],['wide','Wide 16:9',3840,2160],['shop','Shop 3:4',3000,4000],['print','Large square',4096,4096],['small','Small square',1080,1080]]
export const kinds={png:['PNG','image/png','png'],clear:['Transparent PNG','image/png','png'],jpg:['JPG','image/jpeg','jpg'],webp:['WebP','image/webp','webp']}
export const slug=s=>s.toLowerCase().normalize('NFKD').replace(/[^\w]+/g,'-').replace(/^-|-$/g,'')||'mockup'
export class Stopped extends Error{}
export const rest=()=>new Promise(r=>setTimeout(r))
export async function renderShot(engine,project,{colorway,view,width,height,clear=false,shadow=true,backdrop,mode,signal,step=()=>{}}){
 const scene={...project.scene,mode:mode||project.scene.mode},detail=Math.min(4096,engine.renderer.capabilities.maxTextureSize,Math.max(width,height)>1600&&!engine.low?4096:2048)
 engine.sync({...project,scene},{colorway,size:detail})
 const picture=await engine.render({width,height,view,shadow,step:async p=>{step(p);await rest();if(signal?.aborted)throw new Stopped()}})
 const out=canvasOf(width,height),ctx=out.getContext('2d');if(!clear)paintBackdrop(ctx,width,height,scene.background,backdrop);ctx.drawImage(picture,0,0);picture.width=1
 return out
}
export const toBlob=(canvas,kind,quality=.92)=>new Promise((resolve,reject)=>canvas.toBlob(b=>b&&b.type===kinds[kind][1]?resolve(b):b?reject(Error('This browser can’t save '+kinds[kind][0]+' files. Choose another format.')):reject(Error('The picture is too large for this browser. Choose a smaller size.')),kinds[kind][1],quality))
export const viewsOf=(ids,current,project)=>ids.map(id=>id==='current'?{id,name:'Current view',view:{...current}}:id==='pair'?{id,name:'Front and back',view:{yaw:0,pitch:0,zoom:1,x:0,y:0},mode:'pair'}:(([,name,view])=>({id,name,view,mode:'single'}))(camerasOf(project).find(c=>c[0]===id)))
// Makes every wanted picture, one after another, and packs them together when there is more than one.
export async function exportAll({engine,project,colorways,views,width,height,kind,shadow,quality,backdrop,signal,progress,after}){
 const files=[],used=new Set(),total=colorways.length*views.length;let n=0
 try{
  for(const c of colorways)for(const v of views){
   if(signal.aborted)throw new Stopped()
   const canvas=await renderShot(engine,project,{colorway:c,view:v.view,mode:v.mode,width,height,clear:kind==='clear'||project.scene.background.type==='transparent'&&kind!=='jpg',shadow,backdrop,signal,step:p=>progress((n+p*.9)/total,c.name+', '+v.name.toLowerCase())})
   const blob=await toBlob(canvas,kind,quality);canvas.width=1
   let name=[slug(project.name),colorways.length>1&&slug(c.name),views.length>1&&v.id].filter(Boolean).join('-'),base=name,i=2;while(used.has(name))name=base+'-'+i++;used.add(name)
   files.push({name:name+'.'+kinds[kind][2],blob});progress(++n/total,'')
  }
 }finally{after()}
 if(files.length===1)return files[0]
 const packed={};for(const f of files)packed[f.name]=new Uint8Array(await f.blob.arrayBuffer())
 return {name:slug(project.name)+'.zip',blob:new Blob([zipSync(packed,{level:0})],{type:'application/zip'}),count:files.length}
}
export function save({name,blob}){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
// The whole project in one file: its settings and its pictures.
export async function packProject(project,pictures){
 const files={'project.json':new TextEncoder().encode(JSON.stringify(project))}
 for(const [id,a] of Object.entries(project.art))if(!a.src){const b=await pictures.source(id);files['art/'+id+'.'+b.type.split('/')[1]]=new Uint8Array(await b.arrayBuffer())}
 return {name:slug(project.name)+'.stakmockup',blob:new Blob([zipSync(files,{level:0})],{type:'application/zip'})}
}
