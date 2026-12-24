// Runs inside the browser that worn.mjs opens. It dresses a model with the same code as the editor.
import {cleanLayer,newProject,uid} from '../../mockup-core.mjs'
import {Pictures} from '../art.js'
import {garments} from '../garments.js'
import {fitIn} from '../layers.js'
import {models,wear} from '../models.js'
const arts={gothic:[1356,1700],tokyo:[1347,1700],racing:[1692,1667],desert:[1396,1472],club:[1267,1700],golden:[1385,1700]}
// The largest print on a photo 1000 wide, with room for the bend of the chest.
const box=({quad})=>{const x=quad.map(p=>p[0]),y=quad.map(p=>p[1]),l=Math.floor(Math.min(...x)-16),t=Math.floor(Math.min(...y)-26),w=Math.ceil(Math.max(...x)+16)-l;return [l,t,w,Math.min(1250-t,Math.ceil(Math.max(w*1.32,Math.max(...y)-t+30)))]}
globalThis.cast={arts:Object.keys(arts),models:models.map(({id,name,look,garment,dark,quad})=>({id,name,look,garment,dark,box:box({quad})}))}
globalThis.dress=async(id,art)=>{
 const model=models.find(m=>m.id===id),p=newProject({garment:model.garment}),pictures=new Pictures(()=>{})
 if(art){
  const [w,h]=arts[art],key=uid(),place=garments[model.garment].places.find(x=>x.id==='full-front');p.art[key]={src:'/mockup-art-'+art+'.webp',name:'Sample',type:'image/webp',w,h,size:0,alpha:true}
  p.layers=[cleanLayer({id:uid(),type:'art',art:key,panel:'front',x:place.x,y:place.y,...fitIn(w/h,Math.min(place.w,30),Math.min(place.h,36))})]
 }
 pictures.info=p.art;await pictures.all(Object.keys(p.art))
 const {canvas}=await wear(p,model,pictures.get,'front'),c=document.createElement('canvas');c.width=1000;c.height=1250;const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(canvas,0,0,1000,1250)
 return c.toDataURL('image/png')
}
