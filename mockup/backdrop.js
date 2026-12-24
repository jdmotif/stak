// Paints the background behind the garment. The editor and the exports use the same function, so they always match.
import {canvasOf,field,once} from './noise.js'
import {soften} from './effects.js'
export const backdropLooks={transparent:'Transparent',solid:'Solid color',linear:'Linear gradient',radial:'Radial gradient',studio:'Studio',concrete:'Concrete',industrial:'Industrial',street:'Street',cathedral:'Cathedral',forest:'Forest',desert:'Desert',image:'Your own image'}
export const sceneFiles={industrial:'scene-2.webp',street:'scene-4.webp',cathedral:'scene-0.webp',forest:'scene-1.webp',desert:'scene-3.webp'}
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('')
const wall=()=>once('concrete',()=>{
 const S=512,c=canvasOf(S),x=c.getContext('2d'),im=x.createImageData(S,S),a=field('wear'),b=field('grain'),p=field('patch')
 for(let i=0;i<S*S;i++){const v=128+(a[i]-.5)*70+(b[i]-.5)*22+(p[i]-.5)*46;im.data.set([v,v,v,255],i*4)}
 x.putImageData(im,0,0);return c
})
export function paintBackdrop(ctx,w,h,b,picture){
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h)
 if(b.type==='transparent'){ctx.restore();return}
 const fill=s=>{ctx.fillStyle=s;ctx.fillRect(0,0,w,h)},most=Math.max(w,h)
 if(b.type==='solid')fill(b.color)
 else if(b.type==='linear'){const a=(b.angle-90)*Math.PI/180,l=(Math.abs(Math.cos(a))*w+Math.abs(Math.sin(a))*h)/2,g=ctx.createLinearGradient(w/2-Math.cos(a)*l,h/2-Math.sin(a)*l,w/2+Math.cos(a)*l,h/2+Math.sin(a)*l);g.addColorStop(0,b.color);g.addColorStop(1,b.color2);fill(g)}
 else if(b.type==='radial'){const g=ctx.createRadialGradient(w/2,h*.46,0,w/2,h*.46,Math.hypot(w,h)*.56);g.addColorStop(0,b.color);g.addColorStop(1,b.color2);fill(g)}
 else if(b.type==='studio'){
  // A wall that curves into a floor, lit from the middle.
  const g=ctx.createLinearGradient(0,0,0,h);g.addColorStop(0,mix(b.color,b.color2,.62));g.addColorStop(.62,b.color);g.addColorStop(.8,mix(b.color,'#ffffff',.05));g.addColorStop(1,mix(b.color,b.color2,.5));fill(g)
  const r=ctx.createRadialGradient(w/2,h*.44,0,w/2,h*.44,most*.62);r.addColorStop(0,mix(b.color,'#ffffff',.17)+'cc');r.addColorStop(.5,b.color+'55');r.addColorStop(1,b.color2+'dd');fill(r)
 }else if(b.type==='concrete'){
  const p=ctx.createPattern(wall(),'repeat'),k=most/1100;p.setTransform(new DOMMatrix([k,0,0,k,0,0]));fill(p)
  ctx.globalCompositeOperation='overlay';fill(b.color);ctx.globalCompositeOperation='multiply'
  const r=ctx.createRadialGradient(w/2,h*.42,most*.1,w/2,h*.42,most*.72);r.addColorStop(0,'#fff');r.addColorStop(1,'#4a4c50');fill(r);ctx.globalCompositeOperation='source-over'
 }else if(picture){
  let from=picture,iw=picture.width,ih=picture.height
  if(b.blur>.01){const k=Math.min(1,1100/Math.max(iw,ih)),s=canvasOf(iw*k,ih*k);s.getContext('2d').drawImage(picture,0,0,s.width,s.height);from=soften(s,b.blur*22+1);iw=from.width;ih=from.height}
  const k=Math.max(w/iw,h/ih);ctx.imageSmoothingQuality='high';ctx.drawImage(from,(w-iw*k)/2,(h-ih*k)/2,iw*k,ih*k)
 }else fill('#17181b')
 if(b.brightness<1){fill(`rgba(0,0,0,${1-b.brightness})`)}
 else if(b.brightness>1){ctx.globalCompositeOperation='soft-light';fill(`rgba(255,255,255,${Math.min(1,b.brightness-1)})`)}
 ctx.restore()
}
