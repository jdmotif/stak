import {cleanLayer,uid} from '../mockup-core.mjs'
import {garments} from './garments.js'
import {fitIn} from './layers.js'

// Keep sample placement identical in the gallery and editable project.
export const arts={gothic:[1356,1700],tokyo:[1347,1700],racing:[1692,1667],desert:[1396,1472],club:[1267,1700],golden:[1385,1700]}
export function addSample(p,art){
 if(!Object.hasOwn(arts,art))return
 const [w,h]=arts[art],key=uid(),place=garments[p.garment].places.find(x=>x.id==='full-front');p.art[key]={src:'/mockup-art-'+art+'.webp',name:'Sample '+art,type:'image/webp',w,h,size:0,alpha:true}
 p.layers=[cleanLayer({id:uid(),type:'art',art:key,panel:'front',x:place.x,y:place.y,...fitIn(w/h,Math.min(place.w,30),Math.min(place.h,36))})]
}
