// Another background behind the person on a photo. dist/mockup-cutout-{id}.webp says how much of each pixel is the person, hair included.
// It loads only when somebody picks a color. See mockup/prepare/cutout.py for how it is made.
import {canvasOf} from './noise.js'

const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const toLinear=Float32Array.from({length:256},(_,i)=>{const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4})
const toScreen=Uint8ClampedArray.from({length:16385},(_,i)=>{const v=i/16384;return 255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)+.5|0})
const SMALL=300,kept=new Map()

async function outline(id){
 if(!kept.has(id)){
  const picture=new Image();picture.src='/mockup-cutout-'+id+'.webp?v=mask2'
  kept.set(id,picture.decode().then(()=>picture,e=>{kept.delete(id);throw e}))
  if(kept.size>6)kept.delete(kept.keys().next().value)
 }
 return kept.get(id)
}
const pixelsOf=(source,w,h)=>{
 const c=canvasOf(w,h),x=c.getContext('2d',{willReadFrequently:true})
 x.imageSmoothingQuality='high';x.drawImage(source,0,0,w,h)
 const {data}=x.getImageData(0,0,w,h);c.width=1
 return data
}
// The light around every place on one side of the outline: red, green and blue, without the other side.
// Close places count first. Where there are none, such as deep inside a head of hair, it looks further away.
function around(photo,mask,w,h,person){
 const n=w*h,out=new Float32Array(n*3),done=new Float32Array(n)
 for(const reach of [2,7,24]){
  let a=new Float32Array(n*4),b=new Float32Array(n*4)
  for(let i=0,o=0;i<n;i++,o+=4)if(person?mask[o]>250:mask[o]<4){for(let k=0;k<3;k++)a[o+k]=toLinear[photo[o+k]];a[o+3]=1}
  for(let pass=0;pass<2;pass++)for(const [lines,length,line,step] of [[h,w,w*4,4],[w,h,4,w*4]]){
   for(let j=0;j<lines;j++)for(let k=0;k<4;k++){
    let sum=0
    for(let i=0;i<reach;i++)sum+=a[j*line+i*step+k]
    for(let i=0;i<length;i++){
     if(i+reach<length)sum+=a[j*line+(i+reach)*step+k]
     b[j*line+i*step+k]=sum/(reach*2+1)
     if(i>=reach)sum-=a[j*line+(i-reach)*step+k]
    }
   }
   [a,b]=[b,a]
  }
  for(let i=0;i<n;i++){
   const found=a[i*4+3],part=(1-done[i])*clamp(found*12,0,1)
   if(part<=0||found<1e-4)continue
   for(let k=0;k<3;k++)out[i*3+k]+=a[i*4+k]/found*part
   done[i]+=part
  }
 }
 for(let i=0;i<n;i++)if(done[i]>0)for(let k=0;k<3;k++)out[i*3+k]/=done[i]
 return out
}

// A paper backdrop in a photo studio: the chosen color, a little darker towards the corners and at the bottom.
const shade=(x,y)=>1-.13*clamp((Math.hypot((x-.5)*.8,y-.36)-.22)/.62,0,1)**1.6

export const locations={'scene-2':'Warehouse','scene-3':'Desert','scene-4':'Pit lane'}
async function environment(key,W,H){
 const img=new Image()
 img.src='/'+key+'.webp'
 await img.decode()
 const c=canvasOf(W,H),x=c.getContext('2d',{willReadFrequently:true})
 const scale=Math.max(W/img.width,H/img.height)*1.04
 x.filter='blur('+Math.max(1,W/450)+'px)'
 x.drawImage(img,(W-img.width*scale)/2,(H-img.height*scale)/2,img.width*scale,img.height*scale)
 // Capture only broad light and color, so scenery never appears on skin or fabric.
 const light=canvasOf(4,5),sample=light.getContext('2d')
 sample.imageSmoothingQuality='high'
 sample.drawImage(c,0,0,4,5)
 const data=x.getImageData(0,0,W,H).data
 c.width=1
 return {data,light}
}

export async function backdrop(ctx,model,color){
 const scene=Object.hasOwn(locations,color)
 if(!scene&&!/^#[0-9a-f]{6}$/i.test(color))return false
 const {width:W,height:H}=ctx.canvas,shape=await outline(model.id),w=SMALL,h=Math.round(SMALL*H/W)
 const small=pixelsOf(ctx.canvas,w,h),part=pixelsOf(shape,w,h),behind=around(small,part,w,h,false),front=around(small,part,w,h,true)
 const image=ctx.getImageData(0,0,W,H),d=image.data,mask=pixelsOf(shape,W,H)
 const room=scene?await environment(color,W,H):null,photo=room?.data
 const paint=scene?[0,0,0]:[1,3,5].map(k=>toLinear[parseInt(color.slice(k,k+2),16)])
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
  const alpha=mask[i]/255
  if(alpha>.992)continue
  if(photo)for(let k=0;k<3;k++)paint[k]=toLinear[photo[i+k]]
  const light=(photo?1:shade(x/W,y/H))*(1+(((i*16807)&255)/255-.5)*.012)
  if(alpha<.012){for(let k=0;k<3;k++)d[i+k]=toScreen[clamp(paint[k]*light,0,1)*16384|0];continue}
  // On the edge and between the hairs, take out the light of the old background, so no rim of it stays around the person.
  const X=clamp((x+.5)*w/W-.5,0,w-1.001),Y=clamp((y+.5)*h/H-.5,0,h-1.001),x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,o=(y0*w+x0)*3
  const own=clamp((alpha-.55)/.45,0,1)
  for(let k=0;k<3;k++){
   const mixed=m=>(m[o+k]*(1-fx)+m[o+3+k]*fx)*(1-fy)+(m[o+w*3+k]*(1-fx)+m[o+w*3+3+k]*fx)*fy
   const near=mixed(front),clean=clamp((toLinear[d[i+k]]-(1-alpha)*mixed(behind))/alpha,near*.35,near*1.6+.02)
   d[i+k]=toScreen[clamp((clean*own+near*(1-own)*.5+clean*(1-own)*.5)*alpha+paint[k]*light*(1-alpha),0,1)*16384|0]
  }
 }
 ctx.putImageData(image,0,0)
 return room?.light||true
}
