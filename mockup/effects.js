// Simulated print methods. Each one changes the picture and writes a second image that tells the cloth how the ink sits:
// red is height (255 = 3 mm), green is shine and blue is metal.
import {canvasOf,wearTile} from './noise.js'

export const effectLooks={
 standard:{name:'Standard print',about:'Flat ink on the cloth',set:[]},
 screen:{name:'Screen print',about:'A thin, solid layer of ink',set:['amount','crack','wear','fade']},
 dtf:{name:'DTF',about:'A smooth film with a light shine',set:['amount','gloss']},
 dtg:{name:'DTG',about:'Ink that soaks into the cloth',set:['amount']},
 embroidery:{name:'Embroidery',about:'Raised stitched threads',set:['depth','density','angle','gloss']},
 puff:{name:'Puff print',about:'Ink that swells into rounded shapes',set:['depth','wear']},
 vintage:{name:'Vintage print',about:'Cracked, faded and worn in',set:['crack','wear','fade','grain']},
 reflective:{name:'Reflective',about:'Silver that lights up in a flash',set:['amount']},
 metallic:{name:'Metallic',about:'Gold, silver or chrome foil',set:['metal','gloss','texture']}
}
export const effectControls={amount:'Ink strength',crack:'Cracks',fade:'Fading',wear:'Wear',grain:'Grain',depth:'Height',density:'Thread density',angle:'Stitch direction',gloss:'Shine',metal:'Metal',texture:'Foil texture'}
export const effectPresets={vintage:{crack:.45,wear:.35,fade:.35,grain:.3},metallic:{gloss:.7,texture:.35},embroidery:{gloss:.35,depth:.5,density:.5,angle:35},puff:{depth:.6},screen:{amount:.5},dtf:{amount:.5,gloss:.45},dtg:{amount:.4},reflective:{amount:.7}}

// Shrinks and grows the picture to soften it. It works in every browser, unlike canvas filters.
export function soften(source,radius){
 const w=source.width,h=source.height,k=Math.max(1,radius/1.6),a=canvasOf(w/k,h/k),x=a.getContext('2d')
 x.imageSmoothingQuality='high';x.drawImage(source,0,0,a.width,a.height)
 const b=canvasOf(a.width/2,a.height/2),y=b.getContext('2d');y.imageSmoothingQuality='high';y.drawImage(a,0,0,b.width,b.height)
 const out=canvasOf(w,h),z=out.getContext('2d');z.imageSmoothingQuality='high';z.drawImage(b,0,0,w,h)
 return out
}
const metals={gold:[255,212,112],silver:[204,208,214],chrome:[238,242,246]}
function erase(ctx,w,h,ppcm,effect){
 for(const [kind,span] of [['crack',11],['wear',26],['grain',5]])if(effect[kind]>.01){
  const pattern=ctx.createPattern(wearTile(kind,effect[kind]),'repeat'),k=span*ppcm/512
  pattern.setTransform(new DOMMatrix([k,0,0,k,0,0]))
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle=pattern;ctx.fillRect(0,0,w,h)
 }
 if(effect.fade>.01){ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,'+effect.fade*.6+')';ctx.fillRect(0,0,w,h)}
 ctx.globalCompositeOperation='source-over'
}
const flat=(art,r,g,b)=>{const c=canvasOf(art.width,art.height),x=c.getContext('2d');x.drawImage(art,0,0);x.globalCompositeOperation='source-in';x.fillStyle=`rgb(${r*255},${g*255},${b*255})`;x.fillRect(0,0,c.width,c.height);return c}
// Takes the drawn layer and gives back what to print and how it sits. `ppcm` is the number of pixels in a centimeter.
export function applyEffect(art,effect,ppcm){
 const w=art.width,h=art.height,ctx=art.getContext('2d'),type=effect.type,k=effect.amount
 const uses=effectLooks[type].set
 erase(ctx,w,h,ppcm,Object.fromEntries(['crack','wear','grain','fade'].map(n=>[n,uses.includes(n)?effect[n]:0])))
 if(type==='standard')return {art,fx:flat(art,.008,.06,0)}
 if(type==='screen')return {art,fx:flat(art,.02+k*.07,.12+k*.16,0)}
 if(type==='dtf')return {art,fx:flat(art,.03+k*.06,.25+effect.gloss*.5,0)}
 if(type==='vintage')return {art,fx:flat(art,.015,.05,0)}
 if(type==='dtg'){
  ctx.globalCompositeOperation='destination-out';ctx.fillStyle='rgba(0,0,0,'+(.04+k*.16)+')';ctx.fillRect(0,0,w,h)
  const p=ctx.createPattern(wearTile('grain',.12+k*.2),'repeat'),s=2.4*ppcm/512;p.setTransform(new DOMMatrix([s,0,0,s,0,0]));ctx.globalAlpha=.45;ctx.fillStyle=p;ctx.fillRect(0,0,w,h);ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  return {art,fx:flat(art,0,0,0)}
 }
 const image=ctx.getImageData(0,0,w,h),d=image.data,fx=canvasOf(w,h),fc=fx.getContext('2d'),fi=fc.createImageData(w,h),f=fi.data
 if(type==='reflective'){
  for(let i=0;i<d.length;i+=4)if(d[i+3]){
   const l=(d[i]*.3+d[i+1]*.59+d[i+2]*.11)*.35+120,m=.6+k*.36
   d[i]+=(l-d[i])*m;d[i+1]+=(l+2-d[i+1])*m;d[i+2]+=(l+6-d[i+2])*m
   f[i]=14;f[i+1]=.34*255;f[i+2]=(.35+k*.35)*255;f[i+3]=d[i+3]
  }
 }else if(type==='metallic'){
  const base=metals[effect.metal],crush=wearTile('wear',.75).getContext('2d').getImageData(0,0,512,512).data,scale=512/(ppcm*9)
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4)if(d[i+3]){
   if(base){const l=.5+.62*(d[i]*.3+d[i+1]*.59+d[i+2]*.11)/255;d[i]=base[0]*l;d[i+1]=base[1]*l;d[i+2]=base[2]*l}
   const n=crush[((Math.floor(y*scale)&511)*512+(Math.floor(x*scale)&511))*4+3]/255
   f[i]=(.03+effect.texture*.09*n)*255;f[i+1]=(.5+effect.gloss*.42-effect.texture*.12*(1-n))*255;f[i+2]=(effect.metal==='chrome'?1:.92)*255;f[i+3]=d[i+3]
  }
 }else{
  // Puff and stitches need to know how far a point is from the edge.
  const reach=(type==='puff'?.34:.2)*ppcm,a=soften(art,reach*.5).getContext('2d').getImageData(0,0,w,h).data,b=soften(art,reach*1.6).getContext('2d').getImageData(0,0,w,h).data
  if(type==='puff'){
   for(let i=0;i<d.length;i+=4)if(d[i+3]){
    const t=Math.min(1,Math.max(0,(a[i+3]/255-.42)*1.5)*.6+Math.max(0,(b[i+3]/255-.35)*1.5)*.4),dome=Math.sqrt(t)
    const s=.9+.1*dome;d[i]*=s;d[i+1]*=s;d[i+2]*=s
    f[i]=(.05+dome*(.25+effect.depth*.7))*255;f[i+1]=.16*255;f[i+3]=d[i+3]
   }
  }else{
   const thread=Math.max(2.6,(.16-effect.density*.1)*ppcm),stitch=.42*ppcm,turn=effect.angle*Math.PI/180
   for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){
    if(d[i+3]<90){d[i+3]=0;continue}
    // A border of stitches runs across the edge, the middle follows the chosen direction.
    const edge=a[i+3]/255,left=b[i-1]??b[i+3],right=b[i+7]??b[i+3],up=b[i+3-w*4]??b[i+3],down=b[i+3+w*4]??b[i+3],gx=right-(x?left:right),gy=down-up
    let ang=turn;const rim=b[i+3]<205&&gx*gx+gy*gy>.5;if(rim)ang=Math.round(Math.atan2(gy,gx)/(Math.PI/8))*(Math.PI/8)
    const cos=Math.cos(ang),sin=Math.sin(ang),along=x*cos+y*sin,across=y*cos-x*sin,row=Math.floor(across/thread),t=across/thread-row
    const bow=Math.sin(Math.PI*t),phase=((along/stitch+(row*.382)%1)%1+1)%1,end=rim?1:Math.min(1,Math.min(phase,1-phase)*9),lift=bow*(.55+.45*end)
    const odd=(Math.sin(row*127.1)*43758.5%1)*.05,s=.66+.38*lift+odd
    d[i]=Math.min(255,d[i]*s+lift*6);d[i+1]=Math.min(255,d[i+1]*s+lift*6);d[i+2]=Math.min(255,d[i+2]*s+lift*6);d[i+3]=255
    const dome=Math.min(1,Math.max(0,(edge-.35)*1.9))
    f[i]=(.06+Math.sqrt(dome)*(.1+effect.depth*.45)+lift*.13)*255;f[i+1]=(.12+effect.gloss*.5*lift)*255;f[i+3]=255
   }
  }
 }
 ctx.putImageData(image,0,0);fc.putImageData(fi,0,0)
 return {art,fx}
}
