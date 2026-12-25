// Gives artwork other inks. Every color goes to the ink it is closest to, and colors between two inks end up between the new ones, so
// soft edges and blends stay smooth.
import {lab} from '../design/palette.js'
import {rgbOf} from '../design/adjust.js'
export function inkSwapper(inks){
 const from=inks.map(([c])=>lab(...rgbOf(c))),move=inks.map(([a,b])=>{const p=rgbOf(a),q=rgbOf(b);return q.map((v,i)=>(v-p[i])*255)}),known=new Map()
 return (r,g,b)=>{
  const key=(r>>2)<<12|(g>>2)<<6|b>>2;let d=known.get(key)
  if(!d){const v=lab(r/255,g/255,b/255);let all=0;const w=from.map(c=>{const n=1/(1e-7+((c[0]-v[0])**2+(c[1]-v[1])**2+(c[2]-v[2])**2)**2);all+=n;return n});d=[0,0,0];w.forEach((n,i)=>{for(let c=0;c<3;c++)d[c]+=move[i][c]*n/all});known.set(key,d)}
  return d
 }
}
export function swapInks(ctx,w,h,inks){
 const image=ctx.getImageData(0,0,w,h),d=image.data,to=inkSwapper(inks)
 for(let i=0;i<d.length;i+=4)if(d[i+3]){const m=to(d[i],d[i+1],d[i+2]);d[i]+=m[0];d[i+1]+=m[1];d[i+2]+=m[2]}
 ctx.putImageData(image,0,0)
}
