import {cleanLayer,uid} from '../mockup-core.mjs'
import {garments} from './garments.js'
import {fitIn} from './layers.js'

// Keep sample placement identical in the gallery and editable project.
// Older pictures (dist/mockup-art-*.webp that are not listed here) stay: templates and saved projects use them.
export const arts={apex:[627,627],relic:[627,627],panther:[627,627],chrome:[627,627],fox:[1304,1700],saint:[1356,1700],dragon:[1156,1700],medusa:[1404,1700],ronin:[1309,1700],veil:[1321,1700]}
export function addSample(p,art){
 if(!Object.hasOwn(arts,art))return
 const [w,h]=arts[art],key=uid(),place=garments[p.garment].places.find(x=>x.id==='full-front');p.art[key]={src:'/mockup-art-'+art+'.webp',name:'Sample '+art,type:'image/webp',w,h,size:0,alpha:true}
 p.layers=[cleanLayer({id:uid(),type:'art',art:key,panel:'front',x:place.x,y:place.y,...fitIn(w/h,Math.min(place.w,30),Math.min(place.h,36))})]
}
