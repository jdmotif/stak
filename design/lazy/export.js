// Draws a file away from the page, so the page keeps moving. One worker makes one file and is then closed.
import './bare.js'
import {fontsIn,hasFont,loadFont,ownFont} from '../../mockup/type.js'
import {drawFile} from '../filed.js'
import {Painter} from '../painter.js'
import {Sources} from '../sources.js'
onmessage=async({data:{d,designs,blobs,info,fonts,options}})=>{
 try{
  for(const f of fonts)await ownFont(f.name,f.blob)
  const sources=new Sources({info,source:async id=>{if(!blobs.has(id))throw Error('missing');return blobs.get(id)}},()=>{},()=>designs),names=[...new Set(sources.inside([d]).flatMap(b=>b.layers.filter(l=>l.text).flatMap(l=>fontsIn(l.text))))]
  // Letters in a stand-in font would be a wrong file, so then the page does the work.
  await Promise.all(names.map(loadFont));if(!names.every(hasFont))throw Error('font')
  if(options.size){
   // Not a file but the picture that goes on the garment.
   const [w,h]=options.size,c=new OffscreenCanvas(w,h),painter=new Painter(sources);await sources.all([d]);painter.draw(c.getContext('2d'),d,[w/d.w,0,0,h/d.h,0,0],{clip:null});if(painter.missing)throw Error('missing');const f=c.transferToImageBitmap();return postMessage({f},[f])
  }
  const f=await drawFile({sources,painter:new Painter(sources)},d,{...options,step:p=>postMessage({p})});postMessage({f})
 }catch(e){postMessage({error:String(e?.message||e)})}
}
