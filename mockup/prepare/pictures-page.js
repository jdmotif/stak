// Runs inside the browser that pictures.mjs opens. It uses the same engine as the editor.
import {cleanLayer,newProject,uid} from '../../mockup-core.mjs'
import {Pictures} from '../art.js'
import {sceneFiles} from '../backdrop.js'
import {Engine} from '../engine.js'
import {garments} from '../garments.js'
import {fitIn} from '../layers.js'
import {arts} from '../samples.js'
import {renderShot} from '../export.js'
import {clearPictures} from '../raster.js'
import {fromTemplate} from '../templates.js'
const load=src=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=src})
globalThis.picture=async({template,garment,color='#efece4',view={},width,height,mode,back,shadow=true,hero})=>{
 const p=template?await fromTemplate(template):newProject({garment,color});if(back)Object.assign(p.scene.background,back)
 if(hero){const id=uid(),[w,h]=arts.heart,place=garments.tee.places.find(x=>x.id==='full-front'),art={src:'/mockup-art-heart.webp',name:'Sample',type:'image/webp',w,h,size:0,alpha:true};p.art[id]=art;p.layers=[cleanLayer({id:uid(),type:'art',art:id,panel:'front',x:place.x,y:place.y,...fitIn(w/h,place.w,place.h),effect:{type:'screen'}})]}
 const pictures=new Pictures(()=>{});pictures.info=p.art;await pictures.all(Object.keys(p.art));clearPictures()
 const engine=new Engine(document.createElement('canvas'),{pictures:pictures.get});engine.resize(400,400);await engine.setGarment(p.garment)
 const file=sceneFiles[p.scene.background.type],canvas=await renderShot(engine,p,{colorway:p.colorways[0],view:{yaw:0,pitch:0,zoom:1,x:0,y:0,...view},width,height,mode,shadow,clear:p.scene.background.type==='transparent',backdrop:file&&await load('/'+file)});engine.dispose()
 return canvas.toDataURL('image/png')
}
