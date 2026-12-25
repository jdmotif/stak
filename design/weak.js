// Where artwork nearly has the color of the garment. Only numbers go in and out, so it can run away from the page.
import {lab} from './palette.js'

const line=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,light=(r,g,b)=>.2126*line(r)+.7152*line(g)+.0722*line(b)
// How far a color stands out from the cloth: 0 is the same, 1 and more is easy to see. Lightness counts most, a different hue helps.
export function standsOut(cloth){
 const [r,g,b]=cloth.map(v=>v/255),L=light(r,g,b),q=lab(r,g,b);return (R,G,B)=>{const l=light(R,G,B),ratio=(Math.max(l,L)+.05)/(Math.min(l,L)+.05),p=lab(R,G,B),hue=Math.hypot(p[1]-q[1],p[2]-q[2]);return Math.max((ratio-1)/.6,hue/.13)}
}
// `mask` marks the weak places. `share` is how much of the artwork that is, `edge` how much of its outline melts into the garment.
export function weak(d,w,h,cloth){
 const n=w*h,mask=new Uint8Array(n),out=standsOut(cloth),seen=new Map(),sums=new Map();let ink=0,bad=0,rim=0,soft=0
 for(let i=0,o=0;i<n;i++,o+=4){if(d[o+3]<128)continue;ink++;const k=(d[o]>>3)<<10|(d[o+1]>>3)<<5|d[o+2]>>3;let v=seen.get(k);if(v===undefined)seen.set(k,v=out(d[o]/255,d[o+1]/255,d[o+2]/255));if(v<1){mask[i]=1;bad++;const s=sums.get(k)||[0,0,0,0];s[0]+=d[o];s[1]+=d[o+1];s[2]+=d[o+2];s[3]++;sums.set(k,s)}}
 // The outline: solid pixels a few steps from where the garment shows. The outermost ones are half cloth, so the look goes a little further in.
 const reach=Math.max(2,Math.round(Math.max(w,h)/400)),clear=(x,y)=>x<0||y<0||x>=w||y>=h||d[(y*w+x)*4+3]<64
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(d[i*4+3]<200||!(clear(x-reach,y)||clear(x+reach,y)||clear(x,y-reach)||clear(x,y+reach)))continue;rim++;if(mask[i])soft++}
 return {mask,share:ink?bad/ink:0,edge:rim?soft/rim:0,empty:!ink,colors:[...sums.values()].sort((a,b)=>b[3]-a[3]).slice(0,40).map(s=>[s[0]/s[3]|0,s[1]/s[3]|0,s[2]/s[3]|0,s[3]/ink])}
}
// In words. Parts inside the artwork that match the garment are often meant that way, a melting outline seldom is.
export const weakSays=r=>r.empty?['info','There is no artwork here yet.']:r.edge>.3?['low','Much of the outline melts into this color']:r.edge>.08?['fair','Some of the outline is hard to see']:r.share>.12?['info','Parts inside have nearly this color']:['good','Easy to see']
