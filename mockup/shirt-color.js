// Another color for the shirt on a photo. dist/mockup-shirt-{id}.webp says how much of each pixel is shirt, with soft edges.
// It loads only when somebody picks a color. See mockup/prepare/shirt.py for how it is made.
import {canvasOf} from './noise.js'

const toLinear=Float32Array.from({length:256},(_,i)=>{const x=i/255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4})
const toScreen=v=>255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055)
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const luma=(r,g,b)=>r*.2126+g*.7152+b*.0722
const STEPS=4096,SMALL=240,kept=new Map()

async function outline(id){
 if(!kept.has(id)){
  const picture=new Image();picture.src='/mockup-shirt-'+id+'.webp?v=mask2'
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
// The cloth's own color around every place, without what is next to it: red, green, blue and brightness.
function clothAround(photo,mask,w,h){
 let a=new Float32Array(w*h*4),b=new Float32Array(w*h*4)
 for(let i=0;i<w*h*4;i+=4)if(mask[i]>250){for(let k=0;k<3;k++)a[i+k]=toLinear[photo[i+k]];a[i+3]=1}
 for(let pass=0;pass<3;pass++)for(const [lines,length,line,step] of [[h,w,w*4,4],[w,h,4,w*4]]){
  for(let j=0;j<lines;j++)for(let k=0;k<4;k++)for(let i=0;i<length;i++){
   let sum=0
   for(let r=-2;r<=2;r++)if(i+r>=0&&i+r<length)sum+=a[j*line+(i+r)*step+k]
   b[j*line+i*step+k]=sum/5
  }
  [a,b]=[b,a]
 }
 return a
}

export async function dye(ctx,model,color){
 if(!/^#[0-9a-f]{6}$/i.test(color))return false
 const {width:W,height:H}=ctx.canvas,shape=await outline(model.id),w=SMALL,h=Math.round(SMALL*H/W)
 const near=clothAround(pixelsOf(ctx.canvas,w,h),pixelsOf(shape,w,h),w,h)
 const image=ctx.getImageData(0,0,W,H),d=image.data,mask=pixelsOf(shape,W,H)
 // Keep the folds as they are on the photo. A black shirt has deep shadows and a white one hardly any, so bring the range to that of normal cotton.
 const log=[]
 for(let y=1;y<H;y+=5)for(let x=1;x<W;x+=5){const i=(y*W+x)*4;if(mask[i]>250)log.push(Math.log(luma(toLinear[d[i]],toLinear[d[i+1]],toLinear[d[i+2]])+.0015))}
 if(!log.length)return false
 const sorted=Float32Array.from(log).sort(),high=sorted[Math.floor(sorted.length*.85)],range=high-sorted[Math.floor(sorted.length*.12)],power=clamp(.72/range,.38,1.25)
 const ink=[1,3,5].map(k=>.01+toLinear[parseInt(color.slice(k,k+2),16)]*.93)
 // From the brightness of the cloth on the photo to the new color. Highlights roll off, so white keeps its folds.
 const table=ink.map(c=>Float32Array.from({length:STEPS+1},(_,i)=>{
  let e=(Math.log((i/STEPS)**2+.0015)-high)*power
  e=e>0?.28*Math.tanh(e/.28):Math.max(e,-2.4)
  const v=c*Math.exp(e);return v>.75?.75+.25*Math.tanh((v-.75)/.25):v
 }))
 const at=l=>Math.sqrt(clamp(l,0,1))*STEPS+.5|0,screen=table.map(t=>Uint8ClampedArray.from(t,toScreen))
 const old=[0,0,0],cloth=[0,0,0,0]
 for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){
  const part=mask[i]
  if(part<3)continue
  if(part>252){
   const l=at(luma(toLinear[d[i]],toLinear[d[i+1]],toLinear[d[i+2]]))
   for(let k=0;k<3;k++)d[i+k]=screen[k][l]
   continue
  }
  // On the edge, take out the old shirt color and put in the new one. What is behind the shirt stays.
  const X=clamp((x+.5)*w/W-.5,0,w-1.001),Y=clamp((y+.5)*h/H-.5,0,h-1.001),x0=X|0,y0=Y|0,fx=X-x0,fy=Y-y0,o=(y0*w+x0)*4
  for(let k=0;k<4;k++)cloth[k]=(near[o+k]*(1-fx)+near[o+4+k]*fx)*(1-fy)+(near[o+w*4+k]*(1-fx)+near[o+w*4+4+k]*fx)*fy
  if(cloth[3]<.002)continue
  const alpha=part/255,own=clamp((alpha-.75)/.25,0,1)
  for(let k=0;k<3;k++){old[k]=toLinear[d[i+k]];cloth[k]/=cloth[3]}
  const shade=clamp(luma(...old)/Math.max(luma(cloth[0],cloth[1],cloth[2]),1e-4),.15,1)
  for(let k=0;k<3;k++)cloth[k]=cloth[k]*shade*(1-own)+old[k]*own
  const l=at(luma(cloth[0],cloth[1],cloth[2]))
  for(let k=0;k<3;k++)d[i+k]=toScreen(clamp(old[k]+alpha*(table[k][l]-cloth[k]),0,1))
 }
 ctx.putImageData(image,0,0)
 return true
}
