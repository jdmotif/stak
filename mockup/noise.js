// Repeating patterns used for cloth, wear and texture layers. Each one is made once, when it is first needed.
export const canvasOf=(w,h=w)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c}
function random(seed){return ()=>{seed|=0;seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// Smooth noise that repeats after `size` pixels, from 0 to 1.
export function fractal(size,cells,rounds,seed){
 const out=new Float32Array(size*size);let total=0
 for(let r=0,amp=1,n=cells;r<rounds;r++,amp*=.55,n*=2){
  const rnd=random(seed+r*97),grid=Float32Array.from({length:n*n},rnd),step=n/size;total+=amp
  for(let y=0;y<size;y++){
   const gy=y*step,y0=Math.floor(gy)%n,y1=(y0+1)%n;let fy=gy%1;fy=fy*fy*(3-2*fy)
   for(let x=0;x<size;x++){
    const gx=x*step,x0=Math.floor(gx)%n,x1=(x0+1)%n;let fx=gx%1;fx=fx*fx*(3-2*fx)
    const a=grid[y0*n+x0],b=grid[y0*n+x1],c=grid[y1*n+x0],d=grid[y1*n+x1]
    out[y*size+x]+=amp*(a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy)
   }
  }
 }
 let min=1e9,max=-1e9;for(const v of out){if(v<min)min=v;if(v>max)max=v}
 for(let i=0;i<out.length;i++)out[i]=(out[i]-min)/(max-min)
 return out
}
// Distance to the nearest crack, from 0 on the crack to 1 in the middle of a flake.
export function cracks(size,cells,seed){
 const rnd=random(seed),pts=Array.from({length:cells*cells},(_,i)=>[(i%cells+rnd())/cells,(Math.floor(i/cells)+rnd())/cells]),out=new Float32Array(size*size),warp=fractal(size,8,3,seed+5)
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const w=(warp[y*size+x]-.5)*.09,px=((x/size+w)%1+1)%1,py=((y/size-w)%1+1)%1,cx=Math.floor(px*cells),cy=Math.floor(py*cells);let a=9,b=9
  for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){
   const gx=cx+i,gy=cy+j,q=pts[((gy+cells)%cells)*cells+(gx+cells)%cells],dx=q[0]+Math.floor(gx/cells)-px,dy=q[1]+Math.floor(gy/cells)-py,d=dx*dx+dy*dy
   if(d<a){b=a;a=d}else if(d<b)b=d
  }
  out[y*size+x]=Math.min(1,(Math.sqrt(b)-Math.sqrt(a))*cells*1.6)
 }
 return out
}
const kept=new Map()
export const once=(key,make)=>{if(!kept.has(key))kept.set(key,make());return kept.get(key)}
export const field=kind=>once('field-'+kind,()=>kind==='crack'?cracks(512,11,7):kind==='wear'?fractal(512,6,5,31):kind==='grain'?fractal(512,128,2,53):fractal(512,3,2,71))
// A tile that is solid where print has come off. More `amount` removes more.
export function wearTile(kind,amount){
 const step=Math.round(amount*20)
 return once(kind+step,()=>{
  const c=canvasOf(512),ctx=c.getContext('2d'),image=ctx.createImageData(512,512),d=image.data,k=step/20,main=field(kind),mix=field(kind==='crack'?'wear':'grain'),part=kind==='fade'?null:field('patch')
  for(let i=0;i<main.length;i++){
   let v
   if(kind==='crack')v=1-Math.min(1,main[i]/(.02+k*.2*(part[i]*1.2+mix[i]*.5)))
   else if(kind==='wear')v=Math.min(1,Math.max(0,(main[i]*.7+mix[i]*.3-(1-k*.62))*9))
   else v=Math.min(1,Math.max(0,(main[i]-(1-k*.55))*6))
   d[i*4+3]=v*255
  }
  ctx.putImageData(image,0,0)
  return c
 })
}
