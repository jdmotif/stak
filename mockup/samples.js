import {cleanLayer,uid} from '../mockup-core.mjs'
import {garments} from './garments.js'
import {fitIn} from './layers.js'

// Keep sample placement identical in the gallery and editable project.
// The older pictures (gothic, tokyo, racing, desert, club, golden) stay in dist: templates and saved projects use them.
export const arts={heart:[1359,1700],street:[1593,1700],doberman:[1346,1700],butterfly:[1358,1700],phone:[1364,1700],dice:[1383,1700]}
export function addSample(p,art){
 if(!Object.hasOwn(arts,art))return
 const [w,h]=arts[art],key=uid(),place=garments[p.garment].places.find(x=>x.id==='full-front');p.art[key]={src:'/mockup-art-'+art+'.webp',name:'Sample '+art,type:'image/webp',w,h,size:0,alpha:true}
 p.layers=[cleanLayer({id:uid(),type:'art',art:key,panel:'front',x:place.x,y:place.y,...fitIn(w/h,Math.min(place.w,30),Math.min(place.h,36))})]
}
