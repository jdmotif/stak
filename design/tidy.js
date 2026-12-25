// The sums behind Clean Artwork: specks, small gaps, rough steps and leftover rims. Only numbers go in and out. `k` is pixels per pixel of
// the artboard, and `d` changes in place.
import {halo,harden,round} from './backdrop.js'
import {at,edgeOf,islands} from './contour.js'
import {calmEdge,feather} from './cut.js'

export function tidy(d,w,h,s,k){
 const n=w*h;let m=new Uint8Array(n);for(let i=0;i<n;i++)m[i]=d[i*4+3];const plain=a=>Float32Array.from(a,v=>v/255)
 // The haze that is too faint to print, and the pinprick gaps in what should be solid.
 if(s.haze)for(let i=0;i<n;i++){const v=m[i];if(v<s.haze*110)m[i]=0;else if(v>255-s.haze*70)m[i]=255}
 // Specks: islands smaller than the size. Everything soft around them goes too.
 if(s.specks*k>=.7){const a=plain(m),near=a.map(v=>v>0?1:0),{id,size}=islands(near,w,h),least=Math.max(1.5,(s.specks*k)**2*.8),most=Math.max(...size);for(let i=0;i<n;i++)if(id[i]&&size[id[i]]<least&&size[id[i]]<most)m[i]=0}
 const old=m.slice()
 if(s.gaps*k>=.7){
  // Holes smaller than the size, and slits narrower than it.
  const r=s.gaps*k/2,a=plain(m).map(v=>v<.12?0:v),open=a.map(v=>v>.92?0:1),{id,size}=islands(open,w,h),least=(s.gaps*k)**2*.8,shut=at(edgeOf(at(edgeOf(a,w,h,r*1.6+2),r),w,h,r*1.6+2),-r);for(let i=0;i<n;i++)m[i]=Math.max(m[i],id[i]&&size[id[i]]<least?255:shut[i]*255)
 }
 if(s.smooth*k>=.5)m=round(m,w,h,s.smooth*k,feather)
 if(s.white||s.black)m=halo(d,m,w,h,{white:s.white,black:s.black,reach:Math.max(1.2,s.reach*k)})
 if(s.crisp)m=harden(m,s.crisp)
 // New parts get the color of what is next to them, and soft edges lose what was mixed into them.
 spread(d,old,m,w,h);if(s.pure){calmEdge(d,m,w,h,Math.max(1,Math.round(s.reach*k)));}
 for(let i=0;i<n;i++)d[i*4+3]=m[i]
}
// Gives every pixel that was clear the color of the nearest one that was not.
function spread(d,was,m,w,h){
 const n=w*h,done=new Uint8Array(n);let front=[],left=0;for(let i=0;i<n;i++){if(was[i]>96)done[i]=1;else if(m[i])left++}if(!left)return
 for(let i=0;i<n;i++)if(done[i]){const x=i%w;if(x&&!done[i-1]||x<w-1&&!done[i+1]||i>=w&&!done[i-w]||i<n-w&&!done[i+w])front.push(i)}
 while(front.length&&left>0){const next=[];for(const i of front){const x=i%w,o=i*4;for(const j of [x?i-1:-1,x<w-1?i+1:-1,i>=w?i-w:-1,i<n-w?i+w:-1])if(j>=0&&!done[j]){done[j]=1;if(m[j])left--;else if(!was[j])continue;const q=j*4;if(!was[j]){d[q]=d[o];d[q+1]=d[o+1];d[q+2]=d[o+2]}next.push(j)}}front=next}
}
// What would help this picture, found by counting: loose specks, pinholes, haze and pale or dark rims.
export function needs(d,w,h){
 const n=w*h,a=new Float32Array(n);let haze=0,some=0;for(let i=0;i<n;i++){a[i]=d[i*4+3]/255;if(a[i]>0){some++;if(a[i]<.12)haze++}}if(!some)return {}
 const {id,size}=islands(a.map(v=>v>.08?1:0),w,h),most=Math.max(...size),tiny=Math.max(3,most*.0006),specks=size.filter((v,i)=>i&&v<tiny).length,holes=islands(a.map(v=>v>.92?0:1),w,h).size.filter((v,i)=>i&&v<tiny).length
 // The rim: how much lighter or darker the outer ring is than what lies a few pixels further in.
 const far=edgeOf(a,w,h,8),luma=i=>(d[i*4]*.2126+d[i*4+1]*.7152+d[i*4+2]*.0722);let rim=0,inn=0,c=0,e=0;for(let i=0;i<n;i++){if(far[i]>-1.6&&far[i]<.4&&a[i]>.1){rim+=luma(i);c++}else if(far[i]<-4&&far[i]>-7){inn+=luma(i);e++}}rim/=c||1;inn/=e||1
 let first=[0,0,0],m=0;for(let i=0;i<n;i++)if(far[i]>-1.6&&far[i]<.4&&a[i]>.1){const o=i*4,lo=Math.min(d[o],d[o+1],d[o+2]),hi=Math.max(d[o],d[o+1],d[o+2]);if(lo>200)first[0]++;if(hi<50)first[1]++;m++}
 return {specks:specks>4,gaps:holes>4,haze:haze/some>.02,white:m>0&&first[0]/m>.3&&rim-inn>50,black:m>0&&first[1]/m>.3&&inn-rim>50}
}
